const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const StorageEngine = require('../storage/storageEngine');
const { getDBStatus } = require('../config/db');

const isProduction = process.env.NODE_ENV === 'production';
if (isProduction && !process.env.JWT_SECRET) {
  throw new Error('[Fatal] JWT_SECRET environment variable must be set when NODE_ENV=production.');
}

const JWT_SECRET = process.env.JWT_SECRET || 'athleteed_super_secret_jwt_key_2026';

function buildUserQuery(idOrUid, email = null) {
  const conditions = [{ uid: idOrUid }, { id: idOrUid }];
  if (mongoose.Types.ObjectId.isValid(idOrUid)) {
    conditions.unshift({ _id: idOrUid });
  }
  if (email) {
    conditions.push({ email: String(email).trim().toLowerCase() });
  }
  return { $or: conditions };
}

// Middleware to verify JWT Token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required. Token missing.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ success: false, message: 'Invalid or expired token.' });
  }
};

// Middleware to enforce RBAC (Role-Based Access Control)
const checkRole = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthorized. Please login.' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden. Role '${req.user.role}' is not authorized to access this resource.`
      });
    }

    next();
  };
};

// Middleware to ensure students and parents are approved by admin (checks live DB state)
const checkApproved = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthorized. Please login.' });
    }

    // Admin has complete access
    if (req.user.role === 'admin') {
      return next();
    }

    const queryId = req.user.id || req.user.uid;
    const queryEmail = req.user.email || null;
    let liveUser = null;

    if (getDBStatus()) {
      liveUser = await User.findOne(buildUserQuery(queryId, queryEmail))
        .select('role status approvalStatus studentId assignedCoachId assignedCoachName')
        .lean();
    } else {
      liveUser = StorageEngine.getUsers().find(
        u =>
          (queryId && (u.id === queryId || u.uid === queryId)) ||
          (queryEmail && u.email.toLowerCase() === queryEmail.toLowerCase())
      ) || null;
    }

    if (!liveUser) {
      return res.status(401).json({ success: false, message: 'User account no longer exists.' });
    }

    // Sync latest server-side attributes onto request context
    req.user.role = liveUser.role;
    req.user.status = liveUser.status || req.user.status;
    req.user.approvalStatus = liveUser.approvalStatus || req.user.approvalStatus;
    if (liveUser.studentId !== undefined) req.user.studentId = liveUser.studentId;
    if (liveUser.assignedCoachId !== undefined) req.user.assignedCoachId = liveUser.assignedCoachId;

    if (liveUser.status === 'suspended' || liveUser.approvalStatus === 'rejected') {
      return res.status(403).json({
        success: false,
        code: 'ACCOUNT_SUSPENDED',
        message: 'Your account has been suspended or rejected by an administrator.'
      });
    }

    if (['student', 'parent'].includes(liveUser.role)) {
      const isApproved =
        liveUser.approvalStatus === 'approved' ||
        (liveUser.status === 'active' && liveUser.approvalStatus !== 'pending');

      if (!isApproved) {
        return res.status(403).json({
          success: false,
          code: 'ACCOUNT_PENDING_APPROVAL',
          message: 'Your account is pending institutional administrator approval. Access to dashboard data is restricted until approved by an Academy Administrator.'
        });
      }
    }

    return next();
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  verifyToken,
  checkRole,
  checkApproved,
  buildUserQuery,
  JWT_SECRET
};
