const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const StorageEngine = require('../storage/storageEngine');
const { getDBStatus } = require('../config/db');
const { JWT_SECRET, buildUserQuery } = require('../middleware/auth');
const { logAction } = require('../services/auditService');
const notificationService = require('../services/notificationService');

function serializeUser(user) {
  return {
    id: user.id || user._id,
    uid: user.uid,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status || 'active',
    approvalStatus: user.approvalStatus || (user.status === 'active' ? 'approved' : 'pending'),
    avatar: user.avatar,
    studentId: user.studentId || null,
    assignedCoachId: user.assignedCoachId || null,
    assignedCoachName: user.assignedCoachName || null,
    authProvider: user.authProvider || 'local',
    createdAt: user.createdAt || null
  };
}

let customGoogleVerifier = null;
function setGoogleTokenVerifier(fn) {
  customGoogleVerifier = typeof fn === 'function' ? fn : null;
}

async function verifyGoogleCredential(credential, clientId) {
  if (customGoogleVerifier) {
    return customGoogleVerifier(credential, clientId);
  }
  const client = new OAuth2Client(clientId);
  const ticket = await client.verifyIdToken({
    idToken: credential,
    audience: clientId
  });
  return ticket.getPayload();
}

// Generate JWT Helper
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id || user._id,
      uid: user.uid,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status || 'pending',
      approvalStatus: user.approvalStatus || (user.status === 'active' ? 'approved' : 'pending'),
      studentId: user.studentId || null,
      assignedCoachId: user.assignedCoachId || null,
      assignedCoachName: user.assignedCoachName || null
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// POST /api/v1/auth/register
// Roles must NOT be selectable at sign-up. New users default to "student".
// Approval Requirement: New student accounts are registered with approvalStatus: 'pending'
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check if user already exists
    let existingUser = null;
    if (getDBStatus()) {
      existingUser = await User.findOne({ email: cleanEmail });
    } else {
      existingUser = StorageEngine.getUsers().find(u => u.email.toLowerCase() === cleanEmail);
    }

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    // Hash password with bcrypt
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Enforce role: 'student' strictly & approvalStatus: 'pending'
    const assignedRole = 'student';
    const timestamp = Date.now();
    const uid = `usr_${timestamp}`;
    const id = `usr_student_${timestamp}`;

    const newUserData = {
      id,
      uid,
      name: name.trim(),
      email: cleanEmail,
      passwordHash,
      role: assignedRole,
      status: 'pending',
      approvalStatus: 'pending',
      studentId: null, // Admin links studentId upon approval
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(cleanEmail)}`,
      createdAt: new Date()
    };

    let createdUser = null;
    if (getDBStatus()) {
      createdUser = await User.create(newUserData);
    } else {
      createdUser = StorageEngine.addUser(newUserData);
    }
    await logAction(createdUser.name, `Registered new student account (${createdUser.email})`, 'Authentication');

    const token = generateToken(createdUser);

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully. Your account is pending administrator approval before dashboard access is activated.',
      token,
      user: {
        id: createdUser.id || createdUser._id,
        uid: createdUser.uid,
        name: createdUser.name,
        email: createdUser.email,
        role: createdUser.role,
        status: createdUser.status,
        approvalStatus: createdUser.approvalStatus,
        studentId: createdUser.studentId,
        avatar: createdUser.avatar
      }
    });
  } catch (error) {
    console.error('Registration Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Internal error during registration.'
    });
  }
};

// POST /api/v1/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Look up user
    let user = null;
    if (getDBStatus()) {
      user = await User.findOne({ email: cleanEmail });
    } else {
      user = StorageEngine.getUsers().find(u => u.email.toLowerCase() === cleanEmail);
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // Compare bcrypt password
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user: {
        id: user.id || user._id,
        uid: user.uid,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status || 'active',
        approvalStatus: user.approvalStatus || (user.status === 'active' ? 'approved' : 'pending'),
        avatar: user.avatar,
        studentId: user.studentId || null
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Internal error during authentication.'
    });
  }
};

// GET /api/v1/auth/me
const getMe = async (req, res) => {
  try {
    const queryId = req.user.id;
    const queryEmail = req.user.email;

    let user = null;
    if (getDBStatus()) {
      user = await User.findOne(buildUserQuery(queryId || req.user.uid, queryEmail))
        .select('-passwordHash');
    } else {
      user = StorageEngine.getUsers().find(u => u.id === queryId || u.email.toLowerCase() === queryEmail.toLowerCase());
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found.' });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      token,
      user: serializeUser(user)
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/v1/auth/forgot-password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const useMongo = getDBStatus();
    const user = useMongo
      ? await User.findOne({ email: cleanEmail })
      : StorageEngine.getUsers().find(u => u.email.toLowerCase() === cleanEmail);

    let deliveryMode = null;

    if (user) {
      const resetToken = crypto.randomBytes(24).toString('hex');
      const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
      const resetTokenExpires = new Date(Date.now() + 30 * 60 * 1000);

      if (useMongo) {
        await User.updateOne(
          { email: cleanEmail },
          { $set: { resetTokenHash, resetTokenExpires } }
        );
      } else {
        StorageEngine.updateUser(user.id || user.uid, {
          resetTokenHash,
          resetTokenExpires: resetTokenExpires.toISOString()
        });
      }

      const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:3001';
      const resetUrl = `${clientOrigin}/forgot-password?token=${resetToken}&email=${encodeURIComponent(cleanEmail)}`;

      const emailResult = await notificationService.sendEmail({
        to: cleanEmail,
        subject: 'AthleteEd Password Reset Instructions',
        htmlContent: `<p>Hello ${user.name || 'Athlete'},</p><p>Use the link below within 30 minutes to reset your AthleteEd password:</p><p><a href="${resetUrl}">${resetUrl}</a></p>`
      });
      deliveryMode = emailResult?.mode || 'dispatched';

      await logAction(
        cleanEmail,
        `Password reset email dispatched (${deliveryMode})`,
        'Authentication'
      );
    }

    return res.status(200).json({
      success: true,
      deliveryMode,
      message: 'If an account exists with this email address, password recovery instructions have been dispatched.'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/v1/auth/reset-password
const resetPassword = async (req, res) => {
  try {
    const { email, token, newPassword } = req.body || {};
    if (!email || !token || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email, reset token, and new password are required.'
      });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const tokenHash = crypto.createHash('sha256').update(String(token)).digest('hex');
    const useMongo = getDBStatus();

    const user = useMongo
      ? await User.findOne({ email: cleanEmail })
      : StorageEngine.getUsers().find(u => u.email.toLowerCase() === cleanEmail);

    const expiresAt = user?.resetTokenExpires ? new Date(user.resetTokenExpires).getTime() : 0;
    if (!user || !user.resetTokenHash || user.resetTokenHash !== tokenHash || expiresAt <= Date.now()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset token.'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    if (useMongo) {
      await User.updateOne(
        { email: cleanEmail },
        { $set: { passwordHash, resetTokenHash: null, resetTokenExpires: null } }
      );
    } else {
      StorageEngine.updateUser(user.id || user.uid, {
        passwordHash,
        resetTokenHash: null,
        resetTokenExpires: null
      });
    }

    await logAction(cleanEmail, 'Completed password reset via recovery token', 'Authentication');

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully. You can now sign in with your new password.'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/v1/auth/users (Admin only - complete access)
const getAllUsers = async (req, res) => {
  try {
    let allUsers = [];
    if (getDBStatus()) {
      allUsers = await User.find().select('-passwordHash').sort({ createdAt: -1 });
    } else {
      allUsers = StorageEngine.getUsers().map(u => ({
        ...serializeUser(u),
        sport: u.sport || null,
        gradeLevel: u.gradeLevel || null,
        createdAt: u.createdAt || new Date()
      }));
    }

    return res.status(200).json({
      success: true,
      users: allUsers
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/v1/auth/users/:id/role (Admin only)
const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, studentId } = req.body;

    const allowedRoles = ['admin', 'parent', 'student', 'coach', 'teacher', 'warden', 'medical'];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: `Invalid role. Allowed roles are: ${allowedRoles.join(', ')}`
      });
    }

    let updatedUser = null;
    const updateData = { role };
    if (studentId !== undefined) updateData.studentId = studentId;

    if (getDBStatus()) {
      updatedUser = await User.findOneAndUpdate(
        buildUserQuery(id),
        updateData,
        { new: true }
      ).select('-passwordHash');
    } else {
      updatedUser = StorageEngine.updateUser(id, updateData);
    }

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: `User ${updatedUser.name} successfully updated to role '${role}'.`,
      user: updatedUser
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/v1/auth/users/:id/approval (Admin only - approve/reject account + assign role/coach/studentId)
const updateUserApproval = async (req, res) => {
  try {
    const { id } = req.params;
    const { approvalStatus, status, role, studentId, assignedCoachId, assignedCoachName } = req.body;

    const validApprovals = ['approved', 'pending', 'rejected'];
    if (approvalStatus && !validApprovals.includes(approvalStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid approvalStatus. Must be one of: ${validApprovals.join(', ')}`
      });
    }

    const validStatuses = ['active', 'pending', 'suspended'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    const allowedRoles = ['admin', 'parent', 'student', 'coach', 'teacher', 'warden', 'medical'];
    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: `Invalid role. Allowed roles are: ${allowedRoles.join(', ')}`
      });
    }

    const updateFields = {};
    if (approvalStatus) {
      updateFields.approvalStatus = approvalStatus;
      if (approvalStatus === 'approved') {
        updateFields.status = 'active';
        updateFields.approvedAt = new Date();
        updateFields.approvedBy = req.user?.email || 'admin@athleteed.com';
      } else if (approvalStatus === 'rejected') {
        updateFields.status = 'suspended';
      }
    }
    if (status) updateFields.status = status;
    if (role) updateFields.role = role;
    if (studentId !== undefined) updateFields.studentId = studentId;
    if (assignedCoachId !== undefined) updateFields.assignedCoachId = assignedCoachId;
    if (assignedCoachName !== undefined) updateFields.assignedCoachName = assignedCoachName;

    let updatedUser = null;
    if (getDBStatus()) {
      updatedUser = await User.findOneAndUpdate(
        buildUserQuery(id),
        updateFields,
        { new: true }
      ).select('-passwordHash');
    } else {
      updatedUser = StorageEngine.updateUser(id, updateFields);
    }

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    await logAction(
      req.user?.name || 'Administrator',
      `Updated user ${updatedUser.email} -> approval: ${updatedUser.approvalStatus}, role: ${updatedUser.role}${updatedUser.assignedCoachName ? `, coach: ${updatedUser.assignedCoachName}` : ''}`,
      'Access Governance'
    );

    if (updatedUser.approvalStatus === 'approved' && updatedUser.email) {
      notificationService.sendEmail({
        to: updatedUser.email,
        subject: 'Your AthleteEd Account Has Been Approved',
        htmlContent: `<p>Welcome ${updatedUser.name},</p><p>Your AthleteEd account is now active (${updatedUser.role.toUpperCase()}).${updatedUser.assignedCoachName ? ` Assigned Coach: <strong>${updatedUser.assignedCoachName}</strong>.` : ''} Sign in or refresh your portal to begin.</p>`
      }).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      message: `Account for ${updatedUser.name} has been updated to '${updatedUser.approvalStatus}' (${updatedUser.status}).`,
      user: serializeUser(updatedUser)
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/v1/auth/google
// Verifies Google ID token against GOOGLE_CLIENT_ID; new users default strictly to student + pending approval.
const googleAuth = async (req, res) => {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      return res.status(503).json({
        success: false,
        message: 'Google Sign-In is not configured on the server (GOOGLE_CLIENT_ID missing).'
      });
    }

    const { credential } = req.body || {};
    if (!credential || typeof credential !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Google ID token credential is required.'
      });
    }

    let payload;
    try {
      payload = await verifyGoogleCredential(credential, clientId);
    } catch (verifyErr) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired Google Sign-In token.'
      });
    }

    if (!payload || !payload.email || payload.email_verified !== true) {
      return res.status(401).json({
        success: false,
        message: 'Google account email must be verified.'
      });
    }

    const cleanEmail = payload.email.trim().toLowerCase();
    const useMongo = getDBStatus();

    let user = useMongo
      ? await User.findOne({ email: cleanEmail })
      : StorageEngine.getUsers().find(u => u.email.toLowerCase() === cleanEmail);

    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      const timestamp = Date.now();
      const newUserData = {
        id: `usr_student_${timestamp}`,
        uid: `usr_${timestamp}`,
        name: (payload.name || cleanEmail.split('@')[0]).trim(),
        email: cleanEmail,
        passwordHash: `google_oauth_${crypto.randomBytes(24).toString('hex')}`,
        role: 'student',
        status: 'pending',
        approvalStatus: 'pending',
        studentId: null,
        authProvider: 'google',
        googleSub: payload.sub || null,
        avatar: payload.picture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(cleanEmail)}`,
        createdAt: new Date()
      };

      user = useMongo
        ? await User.create(newUserData)
        : StorageEngine.addUser(newUserData);

      await logAction(
        user.name,
        `Registered new student account via Google Sign-In (${user.email})`,
        'Authentication'
      );
    } else {
      await logAction(
        user.name,
        `Signed in via Google OAuth (${user.email})`,
        'Authentication'
      );
    }

    const token = generateToken(user);

    return res.status(isNewUser ? 201 : 200).json({
      success: true,
      isNewUser,
      message: isNewUser
        ? 'Google account linked. Your student account is pending administrator approval.'
        : `Welcome back, ${user.name}!`,
      token,
      user: serializeUser(user)
    });
  } catch (error) {
    console.error('Google Auth Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Internal error during Google authentication.'
    });
  }
};

module.exports = {
  register,
  login,
  googleAuth,
  getMe,
  forgotPassword,
  resetPassword,
  getAllUsers,
  updateUserRole,
  updateUserApproval,
  setGoogleTokenVerifier
};
