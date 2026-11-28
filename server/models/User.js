const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  uid: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: {
    type: String,
    enum: ['admin', 'parent', 'student', 'coach', 'teacher', 'warden', 'medical'],
    default: 'student'
  },
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending' // Student and Parent accounts require admin approval
  },
  status: {
    type: String,
    enum: ['active', 'pending', 'suspended'],
    default: 'pending'
  },
  avatar: { type: String },
  studentId: { type: String }, // Links parent to child or student to student dossier
  phone: { type: String },
  createdAt: { type: Date, default: Date.now },
  approvedAt: { type: Date },
  approvedBy: { type: String }
});

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
