const StorageEngine = require('../storage/storageEngine');
const { getDBStatus } = require('../config/db');
const Application = require('../models/Application');
const { logAction } = require('../services/auditService');

// POST /api/v1/applications - Submit new student application
const submitApplication = async (req, res) => {
  try {
    const {
      studentName,
      dob,
      gender,
      gradeApplying,
      sport,
      primaryPosition,
      currentRating,
      parentName,
      parentEmail,
      parentPhone,
      previousSchool
    } = req.body;

    if (!studentName || !gradeApplying || !sport || !parentName || !parentEmail) {
      return res.status(400).json({
        success: false,
        message: 'Missing required application fields (Student name, Grade, Sport, Parent name, Parent email).'
      });
    }

    const newApp = {
      id: `app_${Date.now()}`,
      studentName,
      dob: dob || '2010-01-01',
      gender: gender || 'Unspecified',
      gradeApplying,
      sport,
      primaryPosition: primaryPosition || 'All-Rounder',
      currentRating: currentRating || 'Club / School Level',
      parentName,
      parentEmail,
      parentPhone: parentPhone || '+1 (555) 000-0000',
      previousSchool: previousSchool || 'Local High School',
      status: 'Submitted',
      trialDate: null,
      trialLocation: 'Main Sports Complex',
      notes: [
        {
          author: 'System Auto-Receipt',
          text: 'Application dossier received. Verification pending.',
          date: new Date().toISOString().split('T')[0]
        }
      ],
      documents: [
        { name: 'Application_Profile.pdf', size: '1.2 MB' }
      ],
      submittedAt: new Date().toISOString()
    };

    const savedApp = getDBStatus()
      ? (await Application.create(newApp)).toObject()
      : StorageEngine.addApplication(newApp);

    await logAction(parentName || 'Applicant', `Submitted admission application for ${studentName} (${sport})`, 'Admissions');

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully! Your admissions reference has been generated.',
      application: savedApp
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/v1/applications - List with filter by sport and status
const getApplications = async (req, res) => {
  try {
    const { status, sport, search } = req.query;

    let filtered = getDBStatus()
      ? await Application.find().sort({ submittedAt: -1, _id: -1 }).lean()
      : [...StorageEngine.getApplications()];

    if (status && status !== 'all') {
      filtered = filtered.filter(a => (a.status || '').toLowerCase() === status.toLowerCase());
    }

    if (sport && sport !== 'all') {
      filtered = filtered.filter(a => (a.sport || '').toLowerCase() === sport.toLowerCase());
    }

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(a =>
        (a.studentName || a.name || '').toLowerCase().includes(q) ||
        (a.parentName || a.guardian || '').toLowerCase().includes(q) ||
        (a.id || '').toLowerCase().includes(q)
      );
    }

    return res.status(200).json({
      success: true,
      count: filtered.length,
      applications: filtered
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/v1/applications/:id/status - Update application status (Admin/Staff)
const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, note, trialDate, trialLocation } = req.body;

    if (getDBStatus()) {
      const app = await Application.findOne({ id });
      if (!app) {
        return res.status(404).json({ success: false, message: 'Application not found' });
      }
      if (status) app.status = status;
      if (trialDate) app.trialDate = trialDate;
      if (trialLocation) app.trialLocation = trialLocation;
      if (note) {
        app.notes = Array.isArray(app.notes) ? app.notes : [];
        app.notes.push({
          author: req.user?.name || 'Admissions Committee',
          text: note,
          date: new Date().toISOString().split('T')[0]
        });
      }
      await app.save();
      await logAction(req.user?.name || 'Administrator', `Updated application ${id} (${app.studentName || app.name}) to "${app.status}"`, 'Admissions');
      return res.status(200).json({
        success: true,
        message: `Application updated to ${app.status}`,
        application: app.toObject()
      });
    }

    const apps = StorageEngine.getApplications();
    const idx = apps.findIndex(a => a.id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    const app = apps[idx];
    if (status) app.status = status;
    if (trialDate) app.trialDate = trialDate;
    if (trialLocation) app.trialLocation = trialLocation;

    if (note) {
      if (!Array.isArray(app.notes)) app.notes = [];
      app.notes.push({
        author: req.user?.name || 'Admissions Committee',
        text: note,
        date: new Date().toISOString().split('T')[0]
      });
    }

    StorageEngine.saveApplications(apps);
    await logAction(req.user?.name || 'Administrator', `Updated application ${id} (${app.studentName || app.name}) to "${app.status}"`, 'Admissions');

    return res.status(200).json({
      success: true,
      message: `Application updated to ${app.status}`,
      application: app
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  submitApplication,
  getApplications,
  updateApplicationStatus
};
