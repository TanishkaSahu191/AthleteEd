const mongoose = require('mongoose');

const attendanceLogSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  date: { type: String, required: true },
  recordedAt: { type: String },
  sport: { type: String, default: 'Football' },
  team: { type: String },
  venue: { type: String },
  recordedBy: { type: String },
  records: { type: [mongoose.Schema.Types.Mixed], default: [] }
}, { strict: false, id: false, versionKey: false });

attendanceLogSchema.index({ date: -1 });
attendanceLogSchema.index({ team: 1 });

module.exports = mongoose.models.AttendanceLog || mongoose.model('AttendanceLog', attendanceLogSchema);
