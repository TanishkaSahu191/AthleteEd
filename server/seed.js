/**
 * Seed script to initialize all persistent StorageEngine JSON collections on disk.
 * Usage: npm run seed
 */
const StorageEngine = require('./storage/storageEngine');

function seedStore() {
  const athletes = StorageEngine.getAthletes();
  const coaches = StorageEngine.getCoaches();
  const programs = StorageEngine.getPrograms();
  const invoices = StorageEngine.getInvoices();
  const applications = StorageEngine.getApplications();
  const medicalRecords = StorageEngine.getMedicalRecords();
  const students = StorageEngine.getStudents();
  const fees = StorageEngine.getFees();
  const leaveRequests = StorageEngine.getLeaveRequests();
  const users = StorageEngine.getUsers();
  const timetable = StorageEngine.getTimetableEntries();
  const auditLogs = StorageEngine.getAuditLogs();
  const facilities = StorageEngine.getFacilities();
  const telemetryProfiles = StorageEngine.getTelemetryProfiles();

  console.log('AthleteEd StorageEngine seeded successfully:');
  console.log({
    athletes: athletes.length,
    coaches: coaches.length,
    programs: programs.length,
    invoices: invoices.length,
    applications: applications.length,
    medicalRecords: medicalRecords.length,
    students: students.length,
    fees: fees.length,
    leaveRequests: leaveRequests.length,
    users: users.length,
    timetableEntries: timetable.length,
    auditLogs: auditLogs.length,
    facilities: facilities.length,
    telemetryProfiles: telemetryProfiles.length
  });
}

seedStore();
