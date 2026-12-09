const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Athlete = require('../models/Athlete');
const Coach = require('../models/Coach');
const Program = require('../models/Program');
const Student = require('../models/Student');
const Application = require('../models/Application');
const Timetable = require('../models/Timetable');
const Fee = require('../models/Fee');
const Invoice = require('../models/Invoice');
const LeaveRequest = require('../models/LeaveRequest');
const MedicalRecord = require('../models/MedicalRecord');
const AttendanceLog = require('../models/AttendanceLog');
const AuditLog = require('../models/AuditLog');
const Facility = require('../models/Facility');
const TelemetryProfile = require('../models/TelemetryProfile');

const DEFAULT_STORE_DIR = path.join(__dirname, '../data/store');

const COLLECTION_SPECS = [
  {
    name: 'users',
    file: 'users.json',
    model: User,
    normalize: (doc) => ({
      ...doc,
      uid: doc.uid || doc.id || `usr_${Date.now()}`,
      email: String(doc.email || '').trim().toLowerCase(),
    }),
    getFilter: (doc) => ({ uid: doc.uid }),
  },
  {
    name: 'athletes',
    file: 'athletes.json',
    model: Athlete,
    getFilter: (doc) => ({ id: doc.id }),
  },
  {
    name: 'coaches',
    file: 'coaches.json',
    model: Coach,
    getFilter: (doc) => ({ id: doc.id }),
  },
  {
    name: 'programs',
    file: 'programs.json',
    model: Program,
    getFilter: (doc) => ({ id: doc.id }),
  },
  {
    name: 'students',
    file: 'students.json',
    model: Student,
    getFilter: (doc) => (doc.admissionNo ? { admissionNo: doc.admissionNo } : { id: doc.id }),
  },
  {
    name: 'applications',
    file: 'applications.json',
    model: Application,
    getFilter: (doc) => ({ id: doc.id }),
  },
  {
    name: 'timetableEntries',
    file: 'timetableEntries.json',
    model: Timetable,
    getFilter: (doc) => ({ id: doc.id }),
  },
  {
    name: 'fees',
    file: 'fees.json',
    model: Fee,
    getFilter: (doc) => (doc.invoiceNo ? { invoiceNo: doc.invoiceNo } : { id: doc.id }),
  },
  {
    name: 'invoices',
    file: 'invoices.json',
    model: Invoice,
    getFilter: (doc) => ({ id: doc.id }),
  },
  {
    name: 'leaveRequests',
    file: 'leaveRequests.json',
    model: LeaveRequest,
    getFilter: (doc) => ({ id: doc.id }),
  },
  {
    name: 'medicalRecords',
    file: 'medicalRecords.json',
    model: MedicalRecord,
    getFilter: (doc) => ({ id: doc.id }),
  },
  {
    name: 'attendanceLogs',
    file: 'attendance.json',
    model: AttendanceLog,
    getFilter: (doc) => ({ sessionId: doc.sessionId }),
  },
  {
    name: 'auditLogs',
    file: 'auditLogs.json',
    model: AuditLog,
    getFilter: (doc) => ({ id: doc.id }),
  },
  {
    name: 'facilities',
    file: 'facilities.json',
    model: Facility,
    getFilter: (doc) => ({ id: doc.id }),
  },
  {
    name: 'telemetryProfiles',
    file: 'telemetryProfiles.json',
    model: TelemetryProfile,
    getFilter: (doc) => ({ id: doc.id }),
  },
];

function readJsonArray(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, 'utf-8').trim();
  if (!raw) return [];
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

async function migrateJsonToMongo({ storeDir = DEFAULT_STORE_DIR, dropExisting = false } = {}) {
  const summary = {};

  for (const spec of COLLECTION_SPECS) {
    const filePath = path.join(storeDir, spec.file);
    const rows = readJsonArray(filePath);

    if (dropExisting) {
      await spec.model.deleteMany({});
    }

    if (rows.length === 0) {
      summary[spec.name] = { sourceCount: 0, upserted: 0, modified: 0, matched: 0 };
      continue;
    }

    const operations = rows.map((rawDoc) => {
      const normalized = spec.normalize ? spec.normalize(rawDoc) : rawDoc;
      const { _id, ...cleanDoc } = normalized;
      return {
        updateOne: {
          filter: spec.getFilter(cleanDoc),
          update: { $set: cleanDoc },
          upsert: true,
        },
      };
    });

    const result = await spec.model.bulkWrite(operations, { ordered: false });
    summary[spec.name] = {
      sourceCount: rows.length,
      upserted: result.upsertedCount || 0,
      modified: result.modifiedCount || 0,
      matched: result.matchedCount || 0,
    };
  }

  return summary;
}

async function main() {
  const mongoURI = process.env.MONGODB_URI;
  if (!mongoURI) {
    console.error('[Migration Error] MONGODB_URI is not set in environment or server/.env.');
    process.exit(1);
  }

  const dropExisting = process.argv.includes('--drop');

  try {
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: Number(process.env.MONGODB_CONNECT_TIMEOUT_MS) || 8000,
    });
    console.log(`Connected to MongoDB: ${mongoose.connection.host}/${mongoose.connection.name}`);

    const summary = await migrateJsonToMongo({ dropExisting });
    console.log('JSON -> MongoDB migration completed successfully:');
    console.table(summary);
  } catch (err) {
    console.error('[Migration Failed]', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  COLLECTION_SPECS,
  readJsonArray,
  migrateJsonToMongo,
};
