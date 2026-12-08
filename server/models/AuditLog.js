const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  timestamp: { type: String, required: true },
  actor: { type: String, required: true },
  action: { type: String, required: true },
  category: { type: String, default: 'General' }
}, { strict: false, id: false, versionKey: false });

module.exports = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);
