const mongoose = require('mongoose');

const athleteSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  sport: { type: String, required: true },
  team: { type: String },
  ageGroup: { type: String, default: 'U-16' },
  age: { type: Number, default: 15 },
  coach: { type: String },
  attendance: { type: Number, default: 100 },
  status: { type: String, default: 'Active' },
  guardian: { type: String },
  guardianPhone: { type: String },
  admissionDate: { type: String }
}, { strict: false, id: false, versionKey: false });

module.exports = mongoose.models.Athlete || mongoose.model('Athlete', athleteSchema);
