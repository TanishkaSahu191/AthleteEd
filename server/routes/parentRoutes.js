const express = require('express');
const router = express.Router();
const {
  getChildOverview,
  updateLeaveRequest,
  payFee
} = require('../controllers/parentController');
const { verifyToken, checkRole, checkApproved } = require('../middleware/auth');

// Scoped parent routes: student and parent can only see their own dashboard if approved
router.get('/child-overview', verifyToken, checkRole(['parent', 'admin', 'student']), checkApproved, getChildOverview);
router.patch('/leave-requests/:id', verifyToken, checkRole(['parent', 'admin']), checkApproved, updateLeaveRequest);
router.post('/pay-fee', verifyToken, checkRole(['parent', 'admin']), checkApproved, payFee);

module.exports = router;
