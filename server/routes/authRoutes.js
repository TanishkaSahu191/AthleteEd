const express = require('express');
const router = express.Router();
const {
  register,
  login,
  googleAuth,
  getMe,
  forgotPassword,
  getAllUsers,
  updateUserRole,
  updateUserApproval
} = require('../controllers/authController');
const { verifyToken, checkRole } = require('../middleware/auth');

// Public authentication routes
router.post('/register', register);
router.post('/login', login);
router.post('/google', googleAuth);
router.post('/forgot-password', forgotPassword);

// Authenticated user session
router.get('/me', verifyToken, getMe);

// Admin-only User & Role & Approval Management (RBAC)
router.get('/users', verifyToken, checkRole(['admin']), getAllUsers);
router.patch('/users/:id/role', verifyToken, checkRole(['admin']), updateUserRole);
router.patch('/users/:id/approval', verifyToken, checkRole(['admin']), updateUserApproval);

module.exports = router;
