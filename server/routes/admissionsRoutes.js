const express = require('express');
const router = express.Router();
const {
  submitApplication,
  getApplications,
  updateApplicationStatus
} = require('../controllers/admissionsController');
const { verifyToken, checkRole } = require('../middleware/auth');

router.post('/', submitApplication);
router.get('/', verifyToken, checkRole(['admin', 'coach']), getApplications);
router.patch('/:id/status', verifyToken, checkRole(['admin']), updateApplicationStatus);

module.exports = router;
