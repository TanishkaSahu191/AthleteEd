const express = require('express');
const router = express.Router();
const academyController = require('../controllers/academyController');
const { verifyToken, checkRole } = require('../middleware/auth');

// Public or Authenticated endpoints
// Athletes
router.get('/athletes', academyController.getAthletes);
router.post('/athletes', verifyToken, checkRole(['admin', 'coach']), academyController.createAthlete);
router.patch('/athletes/:id', verifyToken, checkRole(['admin', 'coach']), academyController.updateAthlete);

// Coaches
router.get('/coaches', academyController.getCoaches);
router.post('/coaches', verifyToken, checkRole(['admin']), academyController.createCoach);

// Programs
router.get('/programs', academyController.getPrograms);
router.post('/programs', verifyToken, checkRole(['admin']), academyController.createProgram);

// Attendance
router.get('/attendance', academyController.getAttendanceHistory);
router.post('/attendance', verifyToken, checkRole(['admin', 'coach']), academyController.recordAttendance);

// Audit Logs
router.get('/audit', verifyToken, checkRole(['admin']), academyController.getAuditLogs);

module.exports = router;
