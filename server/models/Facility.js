const mongoose = require('mongoose');

const facilitySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  type: { type: String },
  currentAllocation: { type: String },
  coach: { type: String },
  timeSlot: { type: String },
  status: { type: String, default: 'Available' }
}, { strict: false, id: false, versionKey: false });

module.exports = mongoose.models.Facility || mongoose.model('Facility', facilitySchema);
