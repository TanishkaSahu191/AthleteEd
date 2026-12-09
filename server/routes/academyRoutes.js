const express = require('express');
const router = express.Router();
const academyController = require('../controllers/academyController');
const { verifyToken, checkRole, checkApproved } = require('../middleware/auth');

// Athletes (Protected PII)
router.get('/athletes', verifyToken, checkRole(['admin', 'coach', 'medical', 'warden', 'teacher']), academyController.getAthletes);
router.post('/athletes', verifyToken, checkRole(['admin', 'coach']), academyController.createAthlete);
router.patch('/athletes/:id', verifyToken, checkRole(['admin', 'coach']), academyController.updateAthlete);

// Coaches
router.get('/coaches', verifyToken, academyController.getCoaches);
router.post('/coaches', verifyToken, checkRole(['admin']), academyController.createCoach);

// Programs
router.get('/programs', academyController.getPrograms);
router.post('/programs', verifyToken, checkRole(['admin']), academyController.createProgram);

// Attendance
router.get('/attendance', verifyToken, checkRole(['admin', 'coach']), academyController.getAttendanceHistory);
router.post('/attendance', verifyToken, checkRole(['admin', 'coach']), academyController.recordAttendance);

// Audit Logs
router.get('/audit', verifyToken, checkRole(['admin']), academyController.getAuditLogs);

// Facilities
router.get('/facilities', verifyToken, checkRole(['admin', 'coach', 'medical', 'warden', 'teacher']), academyController.getFacilities);
router.patch('/facilities/:id', verifyToken, checkRole(['admin']), academyController.updateFacility);

// Telemetry & Multi-sport Performance
router.get('/telemetry', verifyToken, checkApproved, academyController.getTelemetry);
router.post('/telemetry/sessions', verifyToken, checkApproved, academyController.logTelemetrySession);

module.exports = router;
