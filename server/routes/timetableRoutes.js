const express = require('express');
const router = express.Router();
const {
  getTimetable,
  addTimetableEntry,
  simulateConflict,
  resolveConflict
} = require('../controllers/timetableController');
const { verifyToken, checkRole } = require('../middleware/auth');

router.get('/', getTimetable);
router.post('/', verifyToken, checkRole(['admin', 'coach', 'teacher']), addTimetableEntry);
router.post('/simulate-conflict', verifyToken, checkRole(['admin', 'coach', 'teacher']), simulateConflict);
router.post('/resolve-conflict', verifyToken, checkRole(['admin', 'coach', 'teacher']), resolveConflict);

module.exports = router;
