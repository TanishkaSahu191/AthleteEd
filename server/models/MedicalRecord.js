const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  studentId: { type: String, required: true },
  studentName: { type: String },
  sport: { type: String },
  clearanceStatus: { type: String, default: 'Cleared - Full Training' },
  diagnosis: { type: String },
  restrictions: { type: String },
  cryotherapyRequired: { type: Boolean, default: false },
  maxDailyTrainingMinutes: { type: Number, default: 120 },
  attendingPhysio: { type: String },
  lastEvaluated: { type: String },
  alertHistory: { type: [mongoose.Schema.Types.Mixed], default: [] }
}, { strict: false, id: false, versionKey: false });

module.exports = mongoose.models.MedicalRecord || mongoose.model('MedicalRecord', medicalRecordSchema);
