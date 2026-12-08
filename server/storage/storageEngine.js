const fs = require('fs');
const path = require('path');
const initialData = require('../data/demoData');

const STORE_DIR = path.join(__dirname, '../data/store');

function assertJsonFallbackAllowed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JSON-file fallback is disabled in production (NODE_ENV=production).');
  }
}

// Ensure directory exists in non-production
if (process.env.NODE_ENV !== 'production' && !fs.existsSync(STORE_DIR)) {
  fs.mkdirSync(STORE_DIR, { recursive: true });
}

// Helper to get file path
const getFilePath = (collection) => path.join(STORE_DIR, `${collection}.json`);

// Generic read with automatic initial seed fallback (development only)
function readCollection(collection, fallbackData = []) {
  assertJsonFallbackAllowed();
  const filePath = getFilePath(collection);
  try {
    if (!fs.existsSync(filePath)) {
      writeCollection(collection, fallbackData);
      return fallbackData;
    }
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Error reading ${collection} from store:`, err);
    return fallbackData;
  }
}

// Generic atomic write (development only)
function writeCollection(collection, data) {
  assertJsonFallbackAllowed();
  if (!fs.existsSync(STORE_DIR)) {
    fs.mkdirSync(STORE_DIR, { recursive: true });
  }
  const filePath = getFilePath(collection);
  const tempPath = `${filePath}.tmp`;
  try {
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tempPath, filePath);
  } catch (err) {
    console.error(`Error writing ${collection} to store:`, err);
    try {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error(`Fatal write error for ${collection}:`, e);
    }
  }
}

// Initial Seed Datasets for Academy Entities
const defaultAthletes = [
  { id: 'ATH-101', name: 'Aarav Sharma', sport: 'Football', team: 'Football · U-16', ageGroup: 'U-16', age: 15, coach: 'Coach David Miller', attendance: 96, status: 'Active', guardian: 'Rajesh Sharma', guardianPhone: '+91 98201 44521', admissionDate: '2026-01-15' },
  { id: 'ATH-102', name: 'Rohan Verma', sport: 'Football', team: 'Football · U-16', ageGroup: 'U-16', age: 15, coach: 'Coach David Miller', attendance: 94, status: 'Active', guardian: 'Vikram Verma', guardianPhone: '+91 98202 55632', admissionDate: '2026-01-18' },
  { id: 'ATH-103', name: 'Aditya Singh', sport: 'Cricket', team: 'Cricket · U-18', ageGroup: 'U-18', age: 17, coach: 'Coach Rajesh Sharma', attendance: 91, status: 'Conditional', guardian: 'Sunita Singh', guardianPhone: '+91 98203 66743', admissionDate: '2025-11-10' },
  { id: 'ATH-104', name: 'Kabir Patel', sport: 'Basketball', team: 'Basketball · U-14', ageGroup: 'U-14', age: 13, coach: 'Coach Sarah Jenkins', attendance: 98, status: 'Active', guardian: 'Manish Patel', guardianPhone: '+91 98204 77854', admissionDate: '2026-02-01' },
  { id: 'ATH-105', name: 'Arjun Mehta', sport: 'Football', team: 'Football · U-16', ageGroup: 'U-16', age: 15, coach: 'Coach David Miller', attendance: 88, status: 'Active', guardian: 'Neha Mehta', guardianPhone: '+91 98205 88965', admissionDate: '2026-01-20' },
  { id: 'ATH-106', name: 'Vivaan Gupta', sport: 'Athletics', team: 'Athletics · Elite', ageGroup: 'Elite', age: 16, coach: 'Coach Elena Rostova', attendance: 99, status: 'Active', guardian: 'Sanjay Gupta', guardianPhone: '+91 98206 99076', admissionDate: '2025-08-14' },
  { id: 'ATH-107', name: 'Ishaan Rao', sport: 'Tennis', team: 'Tennis · U-16', ageGroup: 'U-16', age: 15, coach: 'Coach Carlos Ortiz', attendance: 92, status: 'Active', guardian: 'Priya Rao', guardianPhone: '+91 98207 11287', admissionDate: '2025-10-05' },
  { id: 'ATH-108', name: 'Reyansh Jain', sport: 'Swimming', team: 'Swimming · Junior', ageGroup: 'U-14', age: 14, coach: 'Coach Rebecca Vance', attendance: 95, status: 'Active', guardian: 'Amit Jain', guardianPhone: '+91 98208 22398', admissionDate: '2026-01-10' },
  { id: 'ATH-109', name: 'Ayaan Khan', sport: 'Cricket', team: 'Cricket · U-18', ageGroup: 'U-18', age: 17, coach: 'Coach Rajesh Sharma', attendance: 87, status: 'Injured', guardian: 'Tariq Khan', guardianPhone: '+91 98209 33409', admissionDate: '2025-09-22' },
  { id: 'ATH-110', name: 'Krish Malhotra', sport: 'Basketball', team: 'Basketball · U-14', ageGroup: 'U-14', age: 13, coach: 'Coach Sarah Jenkins', attendance: 93, status: 'Active', guardian: 'Alok Malhotra', guardianPhone: '+91 98210 44510', admissionDate: '2026-02-12' },
  { id: 'ATH-111', name: 'Dev Shah', sport: 'Tennis', team: 'Tennis · U-16', ageGroup: 'U-16', age: 15, coach: 'Coach Carlos Ortiz', attendance: 96, status: 'Active', guardian: 'Bina Shah', guardianPhone: '+91 98211 55621', admissionDate: '2025-12-01' },
  { id: 'ATH-112', name: 'Atharv Das', sport: 'Football', team: 'Football · U-16', ageGroup: 'U-16', age: 15, coach: 'Coach David Miller', attendance: 97, status: 'Active', guardian: 'Pradip Das', guardianPhone: '+91 98212 66732', admissionDate: '2026-01-25' }
];

const defaultCoaches = [
  { id: 'COACH-01', name: 'Coach David Miller', sport: 'Football & Tennis', assignedTeam: 'Football · U-16', experience: '12 Years', qualification: 'UEFA A License · PTR Master Pro', athletesCount: 32, availability: 'Mon - Fri (8:00 AM - 6:00 PM)', sessionsCompleted: 148, rating: 4.9, status: 'Active' },
  { id: 'COACH-02', name: 'Coach Rajesh Sharma', sport: 'Cricket', assignedTeam: 'Cricket · U-18', experience: '15 Years', qualification: 'BCCI Level 3 High Performance Coach', athletesCount: 28, availability: 'Tue - Sat (7:00 AM - 5:30 PM)', sessionsCompleted: 162, rating: 4.8, status: 'Active' },
  { id: 'COACH-03', name: 'Coach Sarah Jenkins', sport: 'Basketball', assignedTeam: 'Basketball · U-14', experience: '8 Years', qualification: 'FIBA Level 2 Certified Coach', athletesCount: 24, availability: 'Mon - Sat (2:00 PM - 7:00 PM)', sessionsCompleted: 120, rating: 4.9, status: 'Active' },
  { id: 'COACH-04', name: 'Coach Carlos Ortiz', sport: 'Tennis', assignedTeam: 'Tennis · U-16', experience: '11 Years', qualification: 'ITF Level 3 · ATP Certified Coach', athletesCount: 18, availability: 'Mon - Fri (7:00 AM - 4:00 PM)', sessionsCompleted: 135, rating: 4.7, status: 'Active' },
  { id: 'COACH-05', name: 'Coach Elena Rostova', sport: 'Athletics & Sprints', assignedTeam: 'Athletics · Elite', experience: '14 Years', qualification: 'World Athletics Level 3 High Performance', athletesCount: 16, availability: 'Mon - Sat (6:00 AM - 12:00 PM)', sessionsCompleted: 140, rating: 5.0, status: 'Active' },
  { id: 'COACH-06', name: 'Coach Rebecca Vance', sport: 'Swimming & Aquatics', assignedTeam: 'Swimming · Junior', experience: '9 Years', qualification: 'ASCA Level 4 · FINA Certified', athletesCount: 20, availability: 'Mon - Fri (6:00 AM - 1:00 PM)', sessionsCompleted: 110, rating: 4.8, status: 'Active' }
];

const defaultPrograms = [
  { id: 'PROG-01', program: 'Football', ageGroup: 'U-16', assignedCoach: 'Coach David Miller', enrolledAthletes: 32, capacity: 36, venue: 'Main Ground Turf (Pitch 1)', fee: '₹18,000 / term', status: 'Active' },
  { id: 'PROG-02', program: 'Cricket', ageGroup: 'U-18', assignedCoach: 'Coach Rajesh Sharma', enrolledAthletes: 28, capacity: 30, venue: 'Cricket Oval & Nets', fee: '₹20,000 / term', status: 'Active' },
  { id: 'PROG-03', program: 'Basketball', ageGroup: 'U-14', assignedCoach: 'Coach Sarah Jenkins', enrolledAthletes: 24, capacity: 25, venue: 'Indoor Arena Court 1', fee: '₹15,000 / term', status: 'Active' },
  { id: 'PROG-04', program: 'Tennis', ageGroup: 'U-16', assignedCoach: 'Coach Carlos Ortiz', enrolledAthletes: 18, capacity: 20, venue: 'Clay Tennis Courts 1-4', fee: '₹25,000 / term', status: 'Active' },
  { id: 'PROG-05', program: 'Athletics', ageGroup: 'Elite', assignedCoach: 'Coach Elena Rostova', enrolledAthletes: 16, capacity: 20, venue: 'Synthetic 8-Lane Track', fee: '₹12,000 / term', status: 'Active' },
  { id: 'PROG-06', program: 'Swimming', ageGroup: 'Junior', assignedCoach: 'Coach Rebecca Vance', enrolledAthletes: 20, capacity: 24, venue: 'Olympic Aquatic Center', fee: '₹16,000 / term', status: 'Active' }
];

const defaultInvoices = [
  { id: 'INV-2026-001', athlete: 'Aarav Sharma', studentId: 'ATH-101', sport: 'Football · U-16', amount: 18000, term: 'Term 2 (2026)', status: 'Paid', dueDate: '2026-02-15', paidDate: '2026-02-10', discount: 'None' },
  { id: 'INV-2026-002', athlete: 'Rohan Verma', studentId: 'ATH-102', sport: 'Football · U-16', amount: 18000, term: 'Term 2 (2026)', status: 'Paid', dueDate: '2026-02-15', paidDate: '2026-02-12', discount: 'None' },
  { id: 'INV-2026-003', athlete: 'Aditya Singh', studentId: 'ATH-103', sport: 'Cricket · U-18', amount: 20000, term: 'Term 2 (2026)', status: 'Pending', dueDate: '2026-03-05', paidDate: null, discount: 'None' },
  { id: 'INV-2026-004', athlete: 'Kabir Patel', studentId: 'ATH-104', sport: 'Basketball · U-14', amount: 15000, term: 'Term 2 (2026)', status: 'Paid', dueDate: '2026-02-15', paidDate: '2026-02-14', discount: 'Sibling Discount (10%)' },
  { id: 'INV-2026-005', athlete: 'Arjun Mehta', studentId: 'ATH-105', sport: 'Football · U-16', amount: 18000, term: 'Term 2 (2026)', status: 'Overdue', dueDate: '2026-02-01', paidDate: null, discount: 'None' },
  { id: 'INV-2026-006', athlete: 'Vivaan Gupta', studentId: 'ATH-106', sport: 'Athletics · Elite', amount: 6000, term: 'Term 2 (2026)', status: 'Paid', dueDate: '2026-02-15', paidDate: '2026-02-08', discount: '50% Athletic Merit Scholarship' },
  { id: 'INV-2026-007', athlete: 'Ishaan Rao', studentId: 'ATH-107', sport: 'Tennis · U-16', amount: 25000, term: 'Term 2 (2026)', status: 'Pending', dueDate: '2026-03-10', paidDate: null, discount: 'None' },
  { id: 'INV-2026-008', athlete: 'Ayaan Khan', studentId: 'ATH-109', sport: 'Cricket · U-18', amount: 20000, term: 'Term 2 (2026)', status: 'Overdue', dueDate: '2026-01-30', paidDate: null, discount: 'None' }
];

const defaultAttendanceLogs = [
  {
    sessionId: 'SESS-2026-01',
    date: new Date().toISOString().split('T')[0],
    sport: 'Football',
    team: 'Football · U-16',
    venue: 'Main Ground Turf (Pitch 1)',
    recordedBy: 'Coach David Miller',
    records: [
      { id: 1, name: 'Aarav Sharma', status: 'Present', position: 'Striker', jersey: '10' },
      { id: 2, name: 'Rohan Verma', status: 'Present', position: 'Midfielder', jersey: '08' },
      { id: 3, name: 'Aditya Singh', status: 'Absent', position: 'Defender', jersey: '04' },
      { id: 4, name: 'Kabir Patel', status: 'Present', position: 'Winger', jersey: '07' },
      { id: 5, name: 'Arjun Mehta', status: 'Late', position: 'Goalkeeper', jersey: '01' },
      { id: 6, name: 'Vivaan Gupta', status: 'Present', position: 'Center Back', jersey: '05' },
      { id: 7, name: 'Ishaan Rao', status: 'Present', position: 'Full Back', jersey: '03' },
      { id: 8, name: 'Reyansh Jain', status: 'Present', position: 'Defensive Mid', jersey: '06' },
      { id: 9, name: 'Ayaan Khan', status: 'Absent', position: 'Forward', jersey: '11' },
      { id: 10, name: 'Krish Malhotra', status: 'Present', position: 'Attacking Mid', jersey: '18' },
      { id: 11, name: 'Dev Shah', status: 'Present', position: 'Right Back', jersey: '02' },
      { id: 12, name: 'Atharv Das', status: 'Present', position: 'Left Winger', jersey: '17' }
    ]
  }
];

const defaultAuditLogs = [
  { id: 'AUD-01', timestamp: new Date().toISOString(), actor: 'Admin', action: 'System Initialized & Permanent Storage Mounted', category: 'System' }
];

// Database Engine Object
const StorageEngine = {
  // Athletes
  getAthletes: () => readCollection('athletes', defaultAthletes),
  saveAthletes: (data) => writeCollection('athletes', data),
  addAthlete: (athlete) => {
    const list = StorageEngine.getAthletes();
    list.unshift(athlete);
    StorageEngine.saveAthletes(list);
    return athlete;
  },
  updateAthlete: (id, updates) => {
    const list = StorageEngine.getAthletes();
    const idx = list.findIndex(a => a.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates };
      StorageEngine.saveAthletes(list);
      return list[idx];
    }
    return null;
  },

  // Coaches
  getCoaches: () => readCollection('coaches', defaultCoaches),
  saveCoaches: (data) => writeCollection('coaches', data),
  addCoach: (coach) => {
    const list = StorageEngine.getCoaches();
    list.unshift(coach);
    StorageEngine.saveCoaches(list);
    return coach;
  },

  // Programs
  getPrograms: () => readCollection('programs', defaultPrograms),
  savePrograms: (data) => writeCollection('programs', data),
  addProgram: (program) => {
    const list = StorageEngine.getPrograms();
    list.push(program);
    StorageEngine.savePrograms(list);
    return program;
  },

  // Invoices & Payments
  getInvoices: () => readCollection('invoices', defaultInvoices),
  getInvoiceById: (id) => StorageEngine.getInvoices().find(inv => inv.id === id) || null,
  saveInvoices: (data) => writeCollection('invoices', data),
  markInvoicePaid: (id, paymentDetails) => {
    const list = StorageEngine.getInvoices();
    const idx = list.findIndex(inv => inv.id === id);
    if (idx !== -1) {
      list[idx].status = 'Paid';
      list[idx].paidDate = new Date().toISOString().split('T')[0];
      list[idx].paymentMethod = paymentDetails?.method || 'Online Payment Gateway';
      list[idx].transactionRef = paymentDetails?.transactionRef || `TXN-${Date.now()}`;
      StorageEngine.saveInvoices(list);
      return list[idx];
    }
    return null;
  },

  // Attendance
  getAttendanceLogs: () => readCollection('attendance', defaultAttendanceLogs),
  saveAttendanceLogs: (data) => writeCollection('attendance', data),
  recordAttendanceSession: (sessionData) => {
    const list = StorageEngine.getAttendanceLogs();
    const session = {
      sessionId: `SESS-${Date.now()}`,
      recordedAt: new Date().toISOString(),
      ...sessionData
    };
    list.unshift(session);
    StorageEngine.saveAttendanceLogs(list);
    return session;
  },

  // Applications
  getApplications: () => readCollection('applications', initialData.applications || []),
  saveApplications: (data) => writeCollection('applications', data),
  addApplication: (application) => {
    const list = StorageEngine.getApplications();
    list.unshift(application);
    StorageEngine.saveApplications(list);
    return application;
  },
  updateApplicationStatus: (id, statusOrUpdates) => {
    const list = StorageEngine.getApplications();
    const idx = list.findIndex(a => a.id === id);
    if (idx !== -1) {
      if (typeof statusOrUpdates === 'string') {
        list[idx].status = statusOrUpdates;
      } else if (statusOrUpdates && typeof statusOrUpdates === 'object') {
        Object.assign(list[idx], statusOrUpdates);
      }
      StorageEngine.saveApplications(list);
      return list[idx];
    }
    return null;
  },

  // Timetable Entries
  getTimetableEntries: () => readCollection('timetableEntries', initialData.timetableEntries || []),
  saveTimetableEntries: (data) => writeCollection('timetableEntries', data),

  // Medical Records, Students, Fees & Leave Requests
  getMedicalRecords: () => readCollection('medicalRecords', initialData.medicalRecords || []),
  saveMedicalRecords: (data) => writeCollection('medicalRecords', data),
  getStudents: () => readCollection('students', initialData.students || []),
  saveStudents: (data) => writeCollection('students', data),
  getFees: () => readCollection('fees', initialData.fees || []),
  saveFees: (data) => writeCollection('fees', data),
  getLeaveRequests: () => readCollection('leaveRequests', initialData.leaveRequests || []),
  saveLeaveRequests: (data) => writeCollection('leaveRequests', data),

  // Audit Logs
  getAuditLogs: () => readCollection('auditLogs', defaultAuditLogs),
  saveAuditLogs: (data) => writeCollection('auditLogs', data),
  logAction: (actor, action, category = 'General') => {
    const list = StorageEngine.getAuditLogs();
    const entry = {
      id: `AUD-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor,
      action,
      category
    };
    list.unshift(entry);
    StorageEngine.saveAuditLogs(list);
    return entry;
  },

  // Users (Synced with Auth)
  getUsers: () => readCollection('users', initialData.users || []),
  saveUsers: (data) => writeCollection('users', data),
  addUser: (user) => {
    const list = StorageEngine.getUsers();
    list.push(user);
    StorageEngine.saveUsers(list);
    return user;
  },
  updateUser: (idOrUid, updates) => {
    const list = StorageEngine.getUsers();
    const idx = list.findIndex(u => u.id === idOrUid || u.uid === idOrUid);
    if (idx !== -1) {
      Object.assign(list[idx], updates);
      StorageEngine.saveUsers(list);
      return list[idx];
    }
    return null;
  }
};

module.exports = StorageEngine;
