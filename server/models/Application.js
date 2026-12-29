const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  id: { type: String, unique: true, sparse: true },
  studentName: { type: String, required: true },
  dob: { type: String, required: true },
  gender: { type: String },
  gradeApplying: { type: String, required: true },
  sport: { type: String, required: true },
  primaryPosition: { type: String },
  currentRating: { type: String },
  parentName: { type: String, required: true },
  parentEmail: { type: String, required: true },
  parentPhone: { type: String },
  previousSchool: { type: String },
  status: {
    type: String,
    enum: ['Submitted', 'Under Review', 'Trial Scheduled', 'Offer Extended', 'Accepted', 'Approved', 'Enrolled', 'Rejected', 'Pending', 'New Applications'],
    default: 'Submitted'
  },
  trialDate: { type: mongoose.Schema.Types.Mixed, default: null },
  trialLocation: { type: String },
  notes: [{
    author: String,
    text: String,
    date: { type: mongoose.Schema.Types.Mixed }
  }],
  documents: [{
    name: String,
    url: String,
    size: String
  }],
  submittedAt: { type: mongoose.Schema.Types.Mixed, default: () => new Date().toISOString() }
}, { strict: false, id: false, versionKey: false });

applicationSchema.index({ status: 1 });
applicationSchema.index({ submittedAt: -1 });
applicationSchema.index({ parentEmail: 1 });

module.exports = mongoose.models.Application || mongoose.model('Application', applicationSchema);
