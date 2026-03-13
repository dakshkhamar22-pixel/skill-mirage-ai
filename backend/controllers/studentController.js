const Class = require('../models/Class');
const Attendance = require('../models/Attendance');
const AttendanceSession = require('../models/AttendanceSession');

const getServer = () => require('../server');

// POST /api/student/join-class
const joinClass = async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ message: 'Class code is required' });

    const cls = await Class.findOne({ code: code.toUpperCase() });
    if (!cls) return res.status(404).json({ message: 'Class not found' });

    // Prevent duplicate enrollment
    if (cls.students.includes(req.user._id)) {
      return res.status(409).json({ message: 'Already enrolled in this class' });
    }

    cls.students.push(req.user._id);
    await cls.save();

    res.json({ message: 'Successfully joined class', class: cls });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/student/classes
const getMyClasses = async (req, res) => {
  try {
    const classes = await Class.find({ students: req.user._id })
      .populate('teacher', 'name email')
      .lean();

    res.json({ classes });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/student/mark-attendance
const markAttendance = async (req, res) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) return res.status(400).json({ message: 'sessionId is required' });

    const { sessions, io } = getServer();

    // Validate session exists in memory and has not expired
    const sessionData = sessions.get(sessionId);
    if (!sessionData) {
      return res.status(400).json({ message: 'Invalid or expired QR session' });
    }
    if (Date.now() > sessionData.expiresAt) {
      sessions.delete(sessionId); // clean up
      return res.status(400).json({ message: 'QR session has expired' });
    }

    const { classId } = sessionData;

    // Verify the student is enrolled in this class
    const cls = await Class.findById(classId);
    if (!cls) return res.status(404).json({ message: 'Class not found' });

    const isEnrolled = cls.students.some((s) => s.equals(req.user._id));
    if (!isEnrolled) {
      return res.status(403).json({ message: 'You are not enrolled in this class' });
    }

    // Fetch the persisted session document for the FK reference
    const sessionDoc = await AttendanceSession.findOne({ sessionId });
    if (!sessionDoc) return res.status(404).json({ message: 'Session record not found' });

    // Check for duplicate attendance within this session
    const duplicate = await Attendance.findOne({ student: req.user._id, session: sessionDoc._id });
    if (duplicate) {
      return res.status(409).json({ message: 'Attendance already marked for this session' });
    }

    const attendance = await Attendance.create({
      student: req.user._id,
      class: classId,
      session: sessionDoc._id,
    });

    // Broadcast real-time update to teacher and other class members
    io.to(`class-${classId}`).emit('attendance-marked', {
      studentId: req.user._id,
      studentName: req.user.name,
      sessionId,
      markedAt: attendance.markedAt,
    });

    res.status(201).json({ message: 'Attendance marked successfully', attendance });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Attendance already marked for this session' });
    }
    res.status(500).json({ message: err.message });
  }
};

// GET /api/student/attendance
const getMyAttendance = async (req, res) => {
  try {
    const records = await Attendance.find({ student: req.user._id })
      .populate('class', 'name code')
      .populate('session', 'sessionId createdAt')
      .sort({ markedAt: -1 })
      .lean();

    // Group by class for convenient display
    const grouped = records.reduce((acc, record) => {
      const classId = record.class?._id?.toString() || 'unknown';
      if (!acc[classId]) acc[classId] = { class: record.class, records: [] };
      acc[classId].records.push({ session: record.session, markedAt: record.markedAt, present: record.present });
      return acc;
    }, {});

    res.json({ grouped, total: records.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/student/attendance/stats
const getAttendanceStats = async (req, res) => {
  try {
    const classes = await Class.find({ students: req.user._id }).lean();

    const stats = await Promise.all(
      classes.map(async (cls) => {
        // Total sessions ever created for this class
        const totalSessions = await AttendanceSession.countDocuments({ classId: cls._id });
        // Sessions in which this student was present
        const attended = await Attendance.countDocuments({
          student: req.user._id,
          class: cls._id,
          present: true,
        });

        const percentage = totalSessions > 0 ? Math.round((attended / totalSessions) * 100) : 0;

        return {
          classId: cls._id,
          className: cls.name,
          classCode: cls.code,
          totalSessions,
          attended,
          percentage,
        };
      })
    );

    res.json({ stats });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { joinClass, getMyClasses, markAttendance, getMyAttendance, getAttendanceStats };
