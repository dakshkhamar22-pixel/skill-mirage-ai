const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  createClass,
  getClasses,
  getClassDetails,
  generateQR,
  getAttendanceRecords,
  exportCSV,
} = require('../controllers/teacherController');

// All teacher routes require authentication and the 'teacher' role
router.use(authMiddleware, roleMiddleware('teacher'));

router.post('/classes', createClass);
router.get('/classes', getClasses);
router.get('/classes/:classId', getClassDetails);
router.post('/classes/:classId/generate-qr', generateQR);
router.get('/attendance', getAttendanceRecords);
router.get('/classes/:classId/export-csv', exportCSV);

module.exports = router;
