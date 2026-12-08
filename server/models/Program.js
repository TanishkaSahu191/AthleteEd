const mongoose = require('mongoose');

const programSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  program: { type: String, required: true },
  ageGroup: { type: String, default: 'U-16' },
  assignedCoach: { type: String },
  enrolledAthletes: { type: Number, default: 0 },
  capacity: { type: Number, default: 30 },
  venue: { type: String },
  fee: { type: String },
  status: { type: String, default: 'Active' }
}, { strict: false, id: false, versionKey: false });

module.exports = mongoose.models.Program || mongoose.model('Program', programSchema);
