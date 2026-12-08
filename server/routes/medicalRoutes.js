const express = require('express');
const router = express.Router();
const {
  getMedicalRecords,
  getStudentMedicalRecord,
  updateStudentClearance
} = require('../controllers/medicalController');
const { verifyToken, checkRole, checkApproved } = require('../middleware/auth');

router.get('/records', verifyToken, checkRole(['admin', 'medical', 'coach', 'parent', 'student']), getMedicalRecords);
router.get('/students/:studentId', verifyToken, checkApproved, getStudentMedicalRecord);
router.patch('/clearance/:studentId', verifyToken, checkRole(['admin', 'medical']), updateStudentClearance);

module.exports = router;
