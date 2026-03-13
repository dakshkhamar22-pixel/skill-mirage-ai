const { v4: uuidv4 } = require('uuid');
const Class = require('../models/Class');
const AttendanceSession = require('../models/AttendanceSession');
const Attendance = require('../models/Attendance');
const { generateQRCode } = require('../utils/qrGenerator');
const { exportAttendanceCSV } = require('../utils/csvExporter');

// QR session lifetime in milliseconds (default 30 s, configurable via env)
const QR_TTL_MS = parseInt(process.env.QR_TTL_MS || '30000', 10);

// Lazy-load io and sessions from server to avoid circular-require issues
const getServer = () => require('../server');

// POST /api/teacher/classes
const createClass = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Class name is required' });

    // Generate a unique 6-char alphanumeric code (retry on collision)
    let code;
    let attempts = 0;
    do {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      code = Array.from({ length: 6 }, () => chars.charAt(Math.floor(Math.random() * chars.length))).join('');
      attempts++;
      if (attempts > 10) return res.status(500).json({ message: 'Could not generate unique class code' });
    } while (await Class.findOne({ code }));

    const newClass = await Class.create({ name, code, teacher: req.user._id });
    res.status(201).json({ class: newClass });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/teacher/classes
const getClasses = async (req, res) => {
  try {
    const classes = await Class.find({ teacher: req.user._id }).lean();

    // Attach student count to each class
    const result = classes.map((c) => ({ ...c, studentCount: c.students.length }));
    res.json({ classes: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/teacher/classes/:classId
const getClassDetails = async (req, res) => {
  try {
    const cls = await Class.findOne({ _id: req.params.classId, teacher: req.user._id })
      .populate('students', 'name email');

    if (!cls) return res.status(404).json({ message: 'Class not found' });
    res.json({ class: cls });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/teacher/classes/:classId/generate-qr
const generateQR = async (req, res) => {
  try {
    const { classId } = req.params;
    const { sessions, io } = getServer();

    const cls = await Class.findOne({ _id: classId, teacher: req.user._id });
    if (!cls) return res.status(404).json({ message: 'Class not found' });

    const sessionId = uuidv4();
    const expiresAt = new Date(Date.now() + QR_TTL_MS);

    // Store session in memory for fast lookup during attendance marking
    sessions.set(sessionId, {
      classId: classId.toString(),
      teacherId: req.user._id.toString(),
      expiresAt: expiresAt.getTime(),
    });

    // QR payload: minimal data needed to identify the session
    const payload = { sessionId, classId, timestamp: Date.now() };
    const qrData = await generateQRCode(payload);

    // Persist session to DB for historical records
    await AttendanceSession.create({
      sessionId,
      classId,
      teacherId: req.user._id,
      qrData,
      expiresAt,
      isActive: true,
    });

    // Notify all clients listening on this class room
    io.to(`class-${classId}`).emit('qr-generated', { sessionId, expiresAt });

    res.json({ qrData, sessionId, expiresAt });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/teacher/attendance
const getAttendanceRecords = async (req, res) => {
  try {
    // Fetch all classes owned by this teacher
    const classes = await Class.find({ teacher: req.user._id }).select('_id');
    const classIds = classes.map((c) => c._id);

    const records = await Attendance.find({ class: { $in: classIds } })
      .populate('student', 'name email')
      .populate('class', 'name code')
      .populate('session', 'sessionId createdAt expiresAt')
      .sort({ markedAt: -1 })
      .lean();

    // Group records by sessionId for convenient frontend rendering
    const grouped = records.reduce((acc, record) => {
      const sid = record.session?.sessionId || 'unknown';
      if (!acc[sid]) acc[sid] = { session: record.session, class: record.class, attendees: [] };
      acc[sid].attendees.push({ student: record.student, markedAt: record.markedAt, present: record.present });
      return acc;
    }, {});

    res.json({ grouped, total: records.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/teacher/classes/:classId/export-csv
const exportCSV = async (req, res) => {
  try {
    const { classId } = req.params;

    const cls = await Class.findOne({ _id: classId, teacher: req.user._id });
    if (!cls) return res.status(404).json({ message: 'Class not found' });

    const records = await Attendance.find({ class: classId })
      .populate('student', 'name email')
      .populate('class', 'name')
      .populate('session', 'sessionId')
      .lean();

    const csv = exportAttendanceCSV(records);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="attendance-${cls.code}.csv"`);
    res.send(csv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createClass, getClasses, getClassDetails, generateQR, getAttendanceRecords, exportCSV };
