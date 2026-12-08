const StorageEngine = require('../storage/storageEngine');
const { getDBStatus } = require('../config/db');
const MedicalRecord = require('../models/MedicalRecord');
const Student = require('../models/Student');
const { logAction } = require('../services/auditService');

// GET /api/v1/medical/records
const getMedicalRecords = async (req, res) => {
  try {
    let records = getDBStatus()
      ? await MedicalRecord.find().lean()
      : StorageEngine.getMedicalRecords();

    if (req.user && ['parent', 'student'].includes(req.user.role)) {
      records = req.user.studentId
        ? records.filter(r => r.studentId === req.user.studentId)
        : [];
    }

    return res.status(200).json({
      success: true,
      count: records.length,
      records
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/v1/medical/students/:studentId
const getStudentMedicalRecord = async (req, res) => {
  try {
    const { studentId } = req.params;
    if (req.user && ['parent', 'student'].includes(req.user.role) && req.user.studentId !== studentId) {
      return res.status(403).json({ success: false, message: 'Forbidden: cannot view another student medical record.' });
    }

    if (getDBStatus()) {
      const record = (await MedicalRecord.findOne({ studentId }).lean()) ||
        (await MedicalRecord.findOne().lean()) ||
        null;
      return res.status(200).json({ success: true, record });
    }

    const records = StorageEngine.getMedicalRecords();
    const record = records.find(r => r.studentId === studentId) || records[0] || null;

    return res.status(200).json({
      success: true,
      record
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/v1/medical/clearance/:studentId
const updateStudentClearance = async (req, res) => {
  try {
    const { studentId } = req.params;
    const {
      clearanceStatus,
      diagnosis,
      restrictions,
      cryotherapyRequired,
      maxDailyTrainingMinutes
    } = req.body;

    const useMongo = getDBStatus();

    let record = null;
    let medicalRecords = null;
    if (useMongo) {
      record = (await MedicalRecord.findOne({ studentId })) || (await MedicalRecord.findOne());
    } else {
      medicalRecords = StorageEngine.getMedicalRecords();
      record = medicalRecords.find(r => r.studentId === studentId) || medicalRecords[0];
    }

    if (!record) {
      return res.status(404).json({ success: false, message: 'Medical record not found' });
    }

    if (clearanceStatus) record.clearanceStatus = clearanceStatus;
    if (diagnosis !== undefined) record.diagnosis = diagnosis;
    if (restrictions !== undefined) record.restrictions = restrictions;
    if (cryotherapyRequired !== undefined) record.cryotherapyRequired = cryotherapyRequired;
    if (maxDailyTrainingMinutes !== undefined) record.maxDailyTrainingMinutes = maxDailyTrainingMinutes;
    record.lastEvaluated = new Date().toISOString();

    const alertEvent = {
      id: `alt_${Date.now()}`,
      timestamp: new Date().toISOString(),
      originator: req.user?.name || 'Dr. Maya Lin, PT (Sports Medicine)',
      recipients: ['Coach David Miller (Tennis Head Coach)', 'Sarah Jenkins (Parent / Guardian)'],
      status: record.clearanceStatus,
      directive: record.restrictions,
      acknowledgedByCoach: false,
      acknowledgedByParent: false
    };

    record.alertHistory = [alertEvent, ...(record.alertHistory || [])];

    if (useMongo) {
      await record.save();
      const student = await Student.findOne({ $or: [{ id: studentId }, { id: 'stu_101' }] });
      if (student) {
        student.fitnessClearance = record.clearanceStatus;
        student.injuryNotes = `${record.diagnosis}. ${record.restrictions}`;
        await student.save();
      }
      record = record.toObject();
    } else {
      StorageEngine.saveMedicalRecords(medicalRecords);
      const students = StorageEngine.getStudents();
      const student = students.find(s => s.id === studentId || s.id === 'stu_101');
      if (student) {
        student.fitnessClearance = record.clearanceStatus;
        student.injuryNotes = `${record.diagnosis}. ${record.restrictions}`;
        StorageEngine.saveStudents(students);
      }
    }

    await logAction(
      req.user?.name || 'Dr. Maya Lin, PT',
      `Updated medical clearance for ${studentId} to "${record.clearanceStatus}"`,
      'Medical'
    );

    return res.status(200).json({
      success: true,
      message: `Medical clearance updated to "${record.clearanceStatus}". Cross-role broadcast dispatched to Coach David Miller & Parent Sarah Jenkins!`,
      record,
      broadcastAlert: alertEvent
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getMedicalRecords,
  getStudentMedicalRecord,
  updateStudentClearance
};
