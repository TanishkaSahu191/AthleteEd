const mongoose = require('mongoose');

const leaveRequestSchema = new mongoose.Schema({
  id: { type: String, unique: true, sparse: true },
  studentId: { type: String, required: true },
  studentName: { type: String, required: true },
  type: { type: String, required: true },
  fromDate: { type: mongoose.Schema.Types.Mixed, required: true },
  toDate: { type: mongoose.Schema.Types.Mixed, required: true },
  destination: { type: String },
  reason: { type: String, required: true },
  parentApprovalStatus: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  parentApprovedAt: { type: mongoose.Schema.Types.Mixed, default: null },
  parentComment: { type: String },
  wardenApprovalStatus: { type: String, default: 'Pending' },
  gatePassGenerated: { type: Boolean, default: false }
}, { strict: false, id: false, versionKey: false });

leaveRequestSchema.index({ studentId: 1 });
leaveRequestSchema.index({ parentApprovalStatus: 1 });

module.exports = mongoose.models.LeaveRequest || mongoose.model('LeaveRequest', leaveRequestSchema);
