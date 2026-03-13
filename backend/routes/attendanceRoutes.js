const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { getLiveAttendance } = require('../controllers/attendanceController');

// Accessible to both teachers and students as long as they are authenticated
router.get('/live/:classId', authMiddleware, getLiveAttendance);

module.exports = router;
