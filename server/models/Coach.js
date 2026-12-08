const mongoose = require('mongoose');

const coachSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  sport: { type: String, required: true },
  assignedTeam: { type: String },
  experience: { type: String },
  qualification: { type: String },
  athletesCount: { type: Number, default: 0 },
  availability: { type: String },
  sessionsCompleted: { type: Number, default: 0 },
  rating: { type: Number, default: 5.0 },
  status: { type: String, default: 'Active' }
}, { strict: false, id: false, versionKey: false });

module.exports = mongoose.models.Coach || mongoose.model('Coach', coachSchema);
