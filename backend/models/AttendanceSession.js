const mongoose = require('mongoose');

const attendanceSessionSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // Base64-encoded PNG of the QR code
  qrData: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  // QR is valid for 30 seconds
  expiresAt: { type: Date, required: true },
  isActive: { type: Boolean, default: true },
});

module.exports = mongoose.model('AttendanceSession', attendanceSessionSchema);
