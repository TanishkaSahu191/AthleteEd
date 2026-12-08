const crypto = require('crypto');
const AuditLog = require('../models/AuditLog');
const StorageEngine = require('../storage/storageEngine');
const { getDBStatus } = require('../config/db');

async function logAction(actor, action, category = 'General') {
  if (getDBStatus()) {
    const id = `AUD-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    return AuditLog.create({
      id,
      timestamp: new Date().toISOString(),
      actor,
      action,
      category,
    });
  }

  return StorageEngine.logAction(actor, action, category);
}

module.exports = {
  logAction,
};

