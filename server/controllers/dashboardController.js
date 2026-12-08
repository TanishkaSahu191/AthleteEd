const StorageEngine = require('../storage/storageEngine');
const { getDBStatus } = require('../config/db');
const Athlete = require('../models/Athlete');
const Coach = require('../models/Coach');
const Application = require('../models/Application');
const Invoice = require('../models/Invoice');
const User = require('../models/User');

// GET /api/v1/dashboard/admin-metrics
const getAdminMetrics = async (req, res) => {
  try {
    let athletes, coaches, applications, invoices, users;

    if (getDBStatus()) {
      [athletes, coaches, applications, invoices, users] = await Promise.all([
        Athlete.find().lean(),
        Coach.find().lean(),
        Application.find().lean(),
        Invoice.find().lean(),
        User.find({}, 'role').lean()
      ]);
    } else {
      athletes = StorageEngine.getAthletes();
      coaches = StorageEngine.getCoaches();
      applications = StorageEngine.getApplications();
      invoices = StorageEngine.getInvoices();
      users = StorageEngine.getUsers();
    }

    const totalStudents = athletes.length;
    const totalApplications = applications.length;
    const pendingTrials = applications.filter(a => a.status === 'Trial Scheduled' || a.status === 'Under Review').length;
    const underReview = applications.filter(a => a.status === 'Under Review' || a.status === 'Submitted' || a.status === 'New Applications').length;

    const totalFeesExpected = invoices.reduce((sum, f) => sum + Number(f.amount || 0), 0);
    const totalFeesCollected = invoices.filter(f => f.status === 'Paid').reduce((sum, f) => sum + Number(f.amount || 0), 0);
    const collectionRate = totalFeesExpected > 0 ? Math.round((totalFeesCollected / totalFeesExpected) * 100) : 100;

    const averageAttendance = athletes.length > 0
      ? Number((athletes.reduce((sum, a) => sum + Number(a.attendance || 0), 0) / athletes.length).toFixed(1))
      : 0;

    const sportsMap = {};
    athletes.forEach(a => {
      const sport = a.sport || 'Other';
      sportsMap[sport] = (sportsMap[sport] || 0) + 1;
    });
    const sportsBreakdown = Object.entries(sportsMap).map(([sport, count]) => ({ sport, count }));

    const recentApplications = applications.slice(0, 5);

    return res.status(200).json({
      success: true,
      metrics: {
        totalStudents,
        activeCoaches: coaches.length,
        totalApplications,
        pendingTrials,
        underReview,
        totalFeesCollected,
        totalFeesExpected,
        collectionRate,
        averageAttendance,
        sportsBreakdown,
        recentApplications,
        activeStaffCount: users.filter(u => u.role !== 'parent' && u.role !== 'student').length
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getAdminMetrics
};
