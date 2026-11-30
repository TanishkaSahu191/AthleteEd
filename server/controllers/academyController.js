const StorageEngine = require('../storage/storageEngine');

// Athletes
exports.getAthletes = (req, res) => {
  try {
    const athletes = StorageEngine.getAthletes();
    res.status(200).json({ success: true, count: athletes.length, data: athletes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createAthlete = (req, res) => {
  try {
    const { name, sport, ageGroup, age, coach, guardian, guardianPhone } = req.body;
    if (!name || !sport) {
      return res.status(400).json({ success: false, message: 'Name and sport are required' });
    }

    const newAthlete = {
      id: `ATH-${Math.floor(100 + Math.random() * 900)}`,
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

    StorageEngine.addAthlete(newAthlete);
    StorageEngine.logAction(req.user?.name || 'Administrator', `Registered athlete ${name} into ${newAthlete.team}`, 'Athlete Management');

    res.status(201).json({ success: true, message: 'Athlete registered successfully', data: newAthlete });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateAthlete = (req, res) => {
  try {
    const { id } = req.params;
    const updated = StorageEngine.updateAthlete(id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Athlete not found' });
    }

    StorageEngine.logAction(req.user?.name || 'Administrator', `Updated athlete record ${updated.name} (${id})`, 'Athlete Management');
    res.status(200).json({ success: true, message: 'Athlete updated', data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Coaches
exports.getCoaches = (req, res) => {
  try {
    const coaches = StorageEngine.getCoaches();
    res.status(200).json({ success: true, count: coaches.length, data: coaches });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createCoach = (req, res) => {
  try {
    const { name, sport, team, experience, qualification } = req.body;
    if (!name || !sport) {
      return res.status(400).json({ success: false, message: 'Coach name and sport are required' });
    }

    const newCoach = {
      id: `COACH-${Date.now().toString().slice(-3)}`,
      name,
      sport,
      assignedTeam: team || `${sport} · U-16`,
      experience: experience || '8 Years',
      qualification: qualification || 'Certified Head Coach',
      athletesCount: 0,
      availability: 'Mon - Fri (8:00 AM - 6:00 PM)',
      sessionsCompleted: 0,
      rating: 5.0,
      status: 'Active'
    };

    StorageEngine.addCoach(newCoach);
    StorageEngine.logAction(req.user?.name || 'Administrator', `Added coach profile ${name} (${sport})`, 'Staff');

    res.status(201).json({ success: true, message: 'Coach profile created', data: newCoach });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Programs
exports.getPrograms = (req, res) => {
  try {
    const programs = StorageEngine.getPrograms();
    res.status(200).json({ success: true, count: programs.length, data: programs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createProgram = (req, res) => {
  try {
    const { program, ageGroup, coach, venue, fee, capacity } = req.body;
    if (!program) {
      return res.status(400).json({ success: false, message: 'Program name is required' });
    }

    const newProg = {
      id: `PROG-${Date.now().toString().slice(-3)}`,
      program,
      ageGroup: ageGroup || 'U-16',
      assignedCoach: coach || 'Unassigned',
      enrolledAthletes: 0,
      capacity: Number(capacity) || 30,
      venue: venue || 'Main Academy Grounds',
      fee: fee ? `₹${fee} / term` : '₹18,000 / term',
      status: 'Active'
    };

    StorageEngine.addProgram(newProg);
    StorageEngine.logAction(req.user?.name || 'Administrator', `Created sports program ${program} (${newProg.ageGroup})`, 'Program Management');

    res.status(201).json({ success: true, message: 'Program created', data: newProg });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Attendance
exports.recordAttendance = (req, res) => {
  try {
    const { sport, team, venue, records } = req.body;
    if (!records || !Array.isArray(records)) {
      return res.status(400).json({ success: false, message: 'Attendance records array required' });
    }

    const session = StorageEngine.recordAttendanceSession({
      sport: sport || 'Football',
      team: team || 'Football · U-16',
      venue: venue || 'Main Ground Turf (Pitch 1)',
      recordedBy: req.user?.name || 'Coach David Miller',
      date: new Date().toISOString().split('T')[0],
      records
    });

    const presentCount = records.filter(r => r.status === 'Present').length;
    StorageEngine.logAction(req.user?.name || 'Coach', `Logged attendance for ${team || 'squad'}: ${presentCount}/${records.length} present`, 'Attendance');

    res.status(201).json({
      success: true,
      message: `Attendance recorded: ${presentCount} present out of ${records.length}`,
      data: session
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAttendanceHistory = (req, res) => {
  try {
    const logs = StorageEngine.getAttendanceLogs();
    res.status(200).json({ success: true, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Audit Logs
exports.getAuditLogs = (req, res) => {
  try {
    const logs = StorageEngine.getAuditLogs();
    res.status(200).json({ success: true, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
