const crypto = require('crypto');
const StorageEngine = require('../storage/storageEngine');
const { getDBStatus } = require('../config/db');
const Athlete = require('../models/Athlete');
const Coach = require('../models/Coach');
const Program = require('../models/Program');
const AttendanceLog = require('../models/AttendanceLog');
const AuditLog = require('../models/AuditLog');
const Facility = require('../models/Facility');
const TelemetryProfile = require('../models/TelemetryProfile');
const { logAction } = require('../services/auditService');

function generateUniqueId(prefix, existingItems = [], requestedId = null) {
  const existingIds = new Set(existingItems.map(item => item.id));
  if (requestedId && !existingIds.has(requestedId)) {
    return requestedId;
  }
  let candidate;
  do {
    candidate = `${prefix}-${crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 5)}`;
  } while (existingIds.has(candidate));
  return candidate;
}

// Athletes
exports.getAthletes = async (req, res) => {
  try {
    const athletes = getDBStatus()
      ? await Athlete.find().sort({ _id: -1 }).lean()
      : StorageEngine.getAthletes();
    res.status(200).json({ success: true, count: athletes.length, data: athletes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createAthlete = async (req, res) => {
  try {
    const { id, name, sport, ageGroup, age, coach, guardian, guardianPhone } = req.body;
    if (!name || !sport) {
      return res.status(400).json({ success: false, message: 'Name and sport are required' });
    }

    const useMongo = getDBStatus();
    const existingAthletes = useMongo
      ? await Athlete.find({}, 'id').lean()
      : StorageEngine.getAthletes();
    const assignedId = generateUniqueId('ATH', existingAthletes, id);

    const newAthlete = {
      id: assignedId,
      name,
      sport,
      team: `${sport} · ${ageGroup || 'U-16'}`,
      ageGroup: ageGroup || 'U-16',
      age: Number(age) || 15,
      coach: coach || 'Coach David Miller',
      attendance: 100,
      status: 'Active',
      guardian: guardian || 'Family Guardian',
      guardianPhone: guardianPhone || '+91 98200 00000',
      admissionDate: new Date().toISOString().split('T')[0]
    };

    const created = useMongo
      ? (await Athlete.create(newAthlete)).toObject()
      : StorageEngine.addAthlete(newAthlete);

    await logAction(req.user?.name || 'Administrator', `Registered athlete ${name} into ${newAthlete.team}`, 'Athlete Management');

    res.status(201).json({ success: true, message: 'Athlete registered successfully', data: created });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateAthlete = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = getDBStatus()
      ? await Athlete.findOneAndUpdate({ id }, req.body, { new: true }).lean()
      : StorageEngine.updateAthlete(id, req.body);

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Athlete not found' });
    }

    await logAction(req.user?.name || 'Administrator', `Updated athlete record ${updated.name} (${id})`, 'Athlete Management');
    res.status(200).json({ success: true, message: 'Athlete updated', data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Coaches
exports.getCoaches = async (req, res) => {
  try {
    const coaches = getDBStatus()
      ? await Coach.find().sort({ _id: -1 }).lean()
      : StorageEngine.getCoaches();
    res.status(200).json({ success: true, count: coaches.length, data: coaches });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createCoach = async (req, res) => {
  try {
    const { id, name, sport, team, assignedTeam, experience, qualification } = req.body;
    if (!name || !sport) {
      return res.status(400).json({ success: false, message: 'Coach name and sport are required' });
    }

    const useMongo = getDBStatus();
    const existingCoaches = useMongo
      ? await Coach.find({}, 'id').lean()
      : StorageEngine.getCoaches();
    const assignedId = generateUniqueId('COACH', existingCoaches, id);

    const newCoach = {
      id: assignedId,
      name,
      sport,
      assignedTeam: assignedTeam || team || `${sport} · U-16`,
      experience: experience || '8 Years',
      qualification: qualification || 'Certified Head Coach',
      athletesCount: 0,
      availability: 'Mon - Fri (8:00 AM - 6:00 PM)',
      sessionsCompleted: 0,
      rating: 5.0,
      status: 'Active'
    };

    const created = useMongo
      ? (await Coach.create(newCoach)).toObject()
      : StorageEngine.addCoach(newCoach);

    await logAction(req.user?.name || 'Administrator', `Added coach profile ${name} (${sport})`, 'Staff');

    res.status(201).json({ success: true, message: 'Coach profile created', data: created });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Programs
exports.getPrograms = async (req, res) => {
  try {
    const programs = getDBStatus()
      ? await Program.find().lean()
      : StorageEngine.getPrograms();
    res.status(200).json({ success: true, count: programs.length, data: programs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createProgram = async (req, res) => {
  try {
    const { id, program, ageGroup, coach, assignedCoach, venue, fee, capacity } = req.body;
    if (!program) {
      return res.status(400).json({ success: false, message: 'Program name is required' });
    }

    const useMongo = getDBStatus();
    const existingPrograms = useMongo
      ? await Program.find({}, 'id').lean()
      : StorageEngine.getPrograms();
    const assignedId = generateUniqueId('PROG', existingPrograms, id);
    const formattedFee = fee
      ? String(fee).includes('₹')
        ? String(fee)
        : `₹${fee} / term`
      : '₹18,000 / term';

    const newProg = {
      id: assignedId,
      program,
      ageGroup: ageGroup || 'U-16',
      assignedCoach: assignedCoach || coach || 'Unassigned',
      enrolledAthletes: 0,
      capacity: Number(capacity) || 30,
      venue: venue || 'Main Academy Grounds',
      fee: formattedFee,
      status: 'Active'
    };

    const created = useMongo
      ? (await Program.create(newProg)).toObject()
      : StorageEngine.addProgram(newProg);

    await logAction(req.user?.name || 'Administrator', `Created sports program ${program} (${newProg.ageGroup})`, 'Program Management');

    res.status(201).json({ success: true, message: 'Program created', data: created });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Attendance
exports.recordAttendance = async (req, res) => {
  try {
    const { sport, team, venue, records } = req.body;
    if (!records || !Array.isArray(records)) {
      return res.status(400).json({ success: false, message: 'Attendance records array required' });
    }

    const payload = {
      sport: sport || 'Football',
      team: team || 'Football · U-16',
      venue: venue || 'Main Ground Turf (Pitch 1)',
      recordedBy: req.user?.name || 'Coach David Miller',
      date: new Date().toISOString().split('T')[0],
      records
    };

    const session = getDBStatus()
      ? (await AttendanceLog.create({
          sessionId: `SESS-${Date.now()}`,
          recordedAt: new Date().toISOString(),
          ...payload
        })).toObject()
      : StorageEngine.recordAttendanceSession(payload);

    const presentCount = records.filter(r => r.status === 'Present').length;
    await logAction(req.user?.name || 'Coach', `Logged attendance for ${team || 'squad'}: ${presentCount}/${records.length} present`, 'Attendance');

    res.status(201).json({
      success: true,
      message: `Attendance recorded: ${presentCount} present out of ${records.length}`,
      data: session
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAttendanceHistory = async (req, res) => {
  try {
    const logs = getDBStatus()
      ? await AttendanceLog.find().sort({ recordedAt: -1, _id: -1 }).lean()
      : StorageEngine.getAttendanceLogs();
    res.status(200).json({ success: true, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Audit Logs
exports.getAuditLogs = async (req, res) => {
  try {
    const logs = getDBStatus()
      ? await AuditLog.find().sort({ timestamp: -1, _id: -1 }).lean()
      : StorageEngine.getAuditLogs();
    res.status(200).json({ success: true, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Facilities
exports.getFacilities = async (req, res) => {
  try {
    const facilities = getDBStatus()
      ? await Facility.find().lean()
      : StorageEngine.getFacilities();
    res.status(200).json({ success: true, count: facilities.length, data: facilities });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateFacility = async (req, res) => {
  try {
    const { id } = req.params;
    const { currentAllocation, coach, timeSlot, status } = req.body || {};
    const updates = {};
    if (currentAllocation !== undefined) updates.currentAllocation = currentAllocation;
    if (coach !== undefined) updates.coach = coach;
    if (timeSlot !== undefined) updates.timeSlot = timeSlot;
    if (status !== undefined) updates.status = status;

    const updated = getDBStatus()
      ? await Facility.findOneAndUpdate({ $or: [{ id }, { name: id }] }, updates, { new: true }).lean()
      : StorageEngine.updateFacility(id, updates);

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Facility not found' });
    }

    await logAction(
      req.user?.name || 'Administrator',
      `Allocated ${updated.name} (${updated.timeSlot}) to ${updated.currentAllocation}`,
      'Facilities & Scheduling'
    );

    res.status(200).json({ success: true, message: 'Facility allocation updated', data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Telemetry & Performance Profiles
exports.getTelemetry = async (req, res) => {
  try {
    let profiles = getDBStatus()
      ? await TelemetryProfile.find().lean()
      : StorageEngine.getTelemetryProfiles();

    if (req.user && ['student', 'parent'].includes(req.user.role)) {
      profiles = req.user.studentId
        ? profiles.filter(p => p.athleteId === req.user.studentId || p.id === req.user.studentId)
        : [];
    }

    res.status(200).json({ success: true, count: profiles.length, data: profiles });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.logTelemetrySession = async (req, res) => {
  try {
    const { profileId, sessionType, status, speed, power, agility, load } = req.body || {};
    const useMongo = getDBStatus();

    const profiles = useMongo
      ? await TelemetryProfile.find()
      : StorageEngine.getTelemetryProfiles();

    let target = profiles.find(p =>
      (profileId && (p.id === profileId || p.athleteId === profileId)) ||
      (req.user?.studentId && p.athleteId === req.user.studentId)
    ) || profiles[0];

    if (!target) {
      return res.status(404).json({ success: false, message: 'Telemetry profile not found' });
    }

    if (req.user && ['student', 'parent'].includes(req.user.role)) {
      if (!req.user.studentId || target.athleteId !== req.user.studentId) {
        return res.status(403).json({ success: false, message: 'Forbidden: cannot modify another athlete telemetry.' });
      }
    }

    const speedVal = Number(speed) || 84;
    const powerVal = Number(power) || 64;
    const agilityVal = Number(agility) || 26;
    const loadVal = Number(load) || 680;
    const sessionStatus = status || 'Attended';
    const drillType = sessionType || 'Speed & Agility';

    const iconType = drillType.toLowerCase().includes('strength') ? 'dumbbell'
      : drillType.toLowerCase().includes('endurance') ? 'bike'
      : drillType.toLowerCase().includes('power') ? 'zap' : 'activity';

    target.speedSeries = [...(target.speedSeries || []).slice(1), speedVal];
    target.powerSeries = [...(target.powerSeries || []).slice(1), powerVal];
    target.agilitySeries = [...(target.agilitySeries || []).slice(1), agilityVal];
    target.trainingLoad = [...(target.trainingLoad || []).slice(1), { day: 'Today', load: loadVal }];
    target.recentSessions = [
      { id: Date.now(), type: drillType, dateTime: 'Just Now', status: sessionStatus, icon: iconType },
      ...(target.recentSessions || []).slice(0, 3)
    ];

    const prevKpis = target.kpis || {};
    target.kpis = {
      ...prevKpis,
      trainingLoad: loadVal,
      attendedSessions: sessionStatus === 'Attended' ? (prevKpis.attendedSessions || 0) + 1 : (prevKpis.attendedSessions || 0),
      totalSessions: (prevKpis.totalSessions || 0) + 1
    };

    if (Array.isArray(target.metricBreakdown)) {
      target.metricBreakdown = target.metricBreakdown.map(item => {
        if (item.label?.includes('Speed') && speed) return { ...item, value: `${speed} km/h` };
        if (item.label?.includes('Power') && power) return { ...item, value: `${power} W` };
        if (item.label?.includes('Agility') && agility) return { ...item, value: `${agility} s` };
        return item;
      });
    }

    if (useMongo) {
      target.markModified('kpis');
      target.markModified('trainingLoad');
      target.markModified('recentSessions');
      target.markModified('metricBreakdown');
      await target.save();
      target = target.toObject();
    } else {
      StorageEngine.saveTelemetryProfiles(profiles);
    }

    await logAction(
      req.user?.name || 'Coach',
      `Logged telemetry session (${drillType}, ${loadVal} AU) for ${target.athleteName}`,
      'Telemetry'
    );

    res.status(201).json({ success: true, message: 'Telemetry session recorded', data: target });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
