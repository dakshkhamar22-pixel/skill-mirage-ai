const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  // 6-char alphanumeric join code; generated before saving if absent
  code: { type: String, unique: true, uppercase: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now },
});

/** Generate a random uppercase 6-char alphanumeric string */
const generateCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// Auto-generate a unique 6-char code if not provided
classSchema.pre('save', function (next) {
  if (!this.code) {
    this.code = generateCode();
  }
  next();
});

module.exports = mongoose.model('Class', classSchema);
