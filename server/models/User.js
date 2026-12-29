const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  id: { type: String, unique: true, sparse: true },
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
    default: 'pending'
  },
  status: {
    type: String,
    enum: ['active', 'pending', 'suspended'],
    default: 'pending'
  },
  avatar: { type: String },
  studentId: { type: String, default: null },
  assignedCoachId: { type: String, default: null },
  assignedCoachName: { type: String, default: null },
  authProvider: { type: String, default: 'local' },
  googleSub: { type: String, default: null },
  resetTokenHash: { type: String, default: null },
  resetTokenExpires: { type: Date, default: null },
  phone: { type: String },
  gradeLevel: { type: String },
  sport: { type: String },
  squad: { type: String },
  roomNo: { type: String },
  specialization: { type: String },
  department: { type: String },
  hall: { type: String },
  licenseNo: { type: String },
  createdAt: { type: Date, default: Date.now },
  approvedAt: { type: Date },
  approvedBy: { type: String }
}, { strict: false, id: false, versionKey: false });

userSchema.index({ googleSub: 1 }, { sparse: true });
userSchema.index({ approvalStatus: 1, role: 1 });
userSchema.index({ resetTokenHash: 1 }, { sparse: true });

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
