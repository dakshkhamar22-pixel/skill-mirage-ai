const { Parser } = require('json2csv');

/**
 * Converts an array of attendance records into a CSV string.
 * @param {Array<object>} records - Attendance documents (populated).
 * @returns {string} CSV-formatted string.
 */
const exportAttendanceCSV = (records) => {
  const rows = records.map((r) => ({
    student_name: r.student?.name || 'N/A',
    student_email: r.student?.email || 'N/A',
    class_name: r.class?.name || 'N/A',
    session_id: r.session?.sessionId || 'N/A',
    marked_at: r.markedAt ? new Date(r.markedAt).toISOString() : 'N/A',
    present: r.present ? 'Yes' : 'No',
  }));

  const fields = ['student_name', 'student_email', 'class_name', 'session_id', 'marked_at', 'present'];
  const parser = new Parser({ fields });
  return parser.parse(rows);
};

module.exports = { exportAttendanceCSV };
