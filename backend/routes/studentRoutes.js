const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  joinClass,
  getMyClasses,
  markAttendance,
  getMyAttendance,
  getAttendanceStats,
} = require('../controllers/studentController');

// All student routes require authentication and the 'student' role
router.use(authMiddleware, roleMiddleware('student'));

router.post('/join-class', joinClass);
router.get('/classes', getMyClasses);
router.post('/mark-attendance', markAttendance);
router.get('/attendance', getMyAttendance);
router.get('/attendance/stats', getAttendanceStats);

module.exports = router;
