const AttendanceSession = require('../models/AttendanceSession');
const Attendance = require('../models/Attendance');
const Class = require('../models/Class');

// GET /api/attendance/live/:classId
const getLiveAttendance = async (req, res) => {
  try {
    const { classId } = req.params;

    // Find the most recent active session for this class
    const activeSession = await AttendanceSession.findOne({
      classId,
      isActive: true,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!activeSession) {
      return res.status(404).json({ message: 'No active session found for this class' });
    }

    // Return all attendance records submitted against the active session
    const attendanceList = await Attendance.find({ session: activeSession._id })
      .populate('student', 'name email')
      .lean();

    res.json({
      session: {
        sessionId: activeSession.sessionId,
        createdAt: activeSession.createdAt,
        expiresAt: activeSession.expiresAt,
      },
      attendanceList,
      count: attendanceList.length,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getLiveAttendance };
