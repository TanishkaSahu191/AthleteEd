const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'athleteed_super_secret_jwt_key_2026';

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

// Middleware to ensure students and parents are approved by admin
// Requirement: "the student and parent can only see the dashboard of their own only if their account is approved by the admin. admin has the complete access"
const checkApproved = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Unauthorized. Please login.' });
  }

  // Admin has complete access
  if (req.user.role === 'admin') {
    return next();
  }

  // Student and Parent require admin approval
  if (['student', 'parent'].includes(req.user.role)) {
    const isApproved = req.user.approvalStatus === 'approved' || req.user.status === 'active';
    if (!isApproved) {
      return res.status(403).json({
        success: false,
        code: 'ACCOUNT_PENDING_APPROVAL',
        message: 'Your account is pending institutional administrator approval. Access to dashboard data is restricted until approved by an Academy Administrator.'
      });
    }
  }

  next();
};

module.exports = {
  verifyToken,
  checkRole,
  checkApproved,
  JWT_SECRET
};
