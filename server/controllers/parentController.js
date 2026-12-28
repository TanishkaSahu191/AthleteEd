const StorageEngine = require('../storage/storageEngine');
const { getDBStatus } = require('../config/db');
const Student = require('../models/Student');
const Fee = require('../models/Fee');
const LeaveRequest = require('../models/LeaveRequest');
const Invoice = require('../models/Invoice');
const { logAction } = require('../services/auditService');
const paymentService = require('../services/paymentService');

// GET /api/v1/parent/child-overview
// Scoped to parent's own child or student's own dossier
const getChildOverview = async (req, res) => {
  try {
    let targetStudentId = req.query.studentId;

    if (req.user) {
      if (req.user.role === 'parent' || req.user.role === 'student') {
        targetStudentId = req.user.studentId || null;
      }
    }

    if (!targetStudentId) {
      if (req.user?.role === 'admin' || !req.user) {
        targetStudentId = 'stu_101';
      } else {
        return res.status(200).json({
          success: true,
          student: null,
          fees: [],
          leaveRequests: []
        });
      }
    }

    if (getDBStatus()) {
      const student = await Student.findOne({
        $or: [{ id: targetStudentId }, { admissionNo: targetStudentId }]
      }).lean();

      if (!student) {
        return res.status(200).json({
          success: true,
          student: null,
          fees: [],
          leaveRequests: []
        });
      }

      const [studentFees, studentLeave] = await Promise.all([
        Fee.find({ studentId: student.id }).lean(),
        LeaveRequest.find({ studentId: student.id }).lean()
      ]);

      return res.status(200).json({
        success: true,
        student,
        fees: studentFees,
        leaveRequests: studentLeave
      });
    }

    const students = StorageEngine.getStudents();
    const fees = StorageEngine.getFees();
    const leaveRequests = StorageEngine.getLeaveRequests();

    const student = students.find(s => s.id === targetStudentId || s.admissionNo === targetStudentId);
    if (!student) {
      return res.status(200).json({
        success: true,
        student: null,
        fees: [],
        leaveRequests: []
      });
    }

    const studentFees = fees.filter(f => f.studentId === student.id);
    const studentLeave = leaveRequests.filter(l => l.studentId === student.id);

    return res.status(200).json({
      success: true,
      student,
      fees: studentFees,
      leaveRequests: studentLeave
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/v1/parent/leave-requests/:id
const updateLeaveRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, comment } = req.body; // action: 'approve' | 'reject'

    const useMongo = getDBStatus();
    let request = null;
    let leaveRequests = null;

    if (useMongo) {
      request = await LeaveRequest.findOne({ id });
    } else {
      leaveRequests = StorageEngine.getLeaveRequests();
      request = leaveRequests.find(l => l.id === id);
    }

    if (!request) {
      return res.status(404).json({ success: false, message: 'Leave request not found' });
    }

    if (req.user && req.user.role === 'parent' && req.user.studentId && request.studentId !== req.user.studentId) {
      return res.status(403).json({ success: false, message: 'Forbidden: leave request belongs to another student.' });
    }

    if (action === 'approve') {
      request.parentApprovalStatus = 'Approved';
      request.parentApprovedAt = new Date().toISOString();
      request.parentComment = comment || 'Approved by parent';
      request.wardenApprovalStatus = 'Pending Warden Review';
    } else if (action === 'reject') {
      request.parentApprovalStatus = 'Rejected';
      request.parentApprovedAt = new Date().toISOString();
      request.parentComment = comment || 'Declined by parent';
      request.wardenApprovalStatus = 'Declined';
    }

    if (useMongo) {
      await request.save();
      request = request.toObject();
    } else {
      StorageEngine.saveLeaveRequests(leaveRequests);
    }

    await logAction(
      req.user?.name || 'Parent',
      `${request.parentApprovalStatus} leave request ${id} (${request.type})`,
      'Campus Hostel'
    );

    return res.status(200).json({
      success: true,
      message: `Leave request has been ${request.parentApprovalStatus.toLowerCase()}!`,
      request
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/v1/parent/pay-fee
const payFee = async (req, res) => {
  try {
    const razorpayConfig = paymentService.getRazorpayConfig();
    if (razorpayConfig.configured || process.env.NODE_ENV === 'production') {
      return res.status(400).json({
        success: false,
        message: 'Direct fee settlement is disabled. Please complete checkout via /api/v1/payments/create-order and /api/v1/payments/verify.'
      });
    }

    const { invoiceId, paymentMethod } = req.body;
    const useMongo = getDBStatus();

    let invoice = null;
    let fees = null;

    if (useMongo) {
      invoice = await Fee.findOne({ $or: [{ id: invoiceId }, { invoiceNo: invoiceId }] });
    } else {
      fees = StorageEngine.getFees();
      invoice = fees.find(f => f.id === invoiceId || f.invoiceNo === invoiceId);
    }

    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    if (req.user && req.user.role === 'parent' && req.user.studentId && invoice.studentId !== req.user.studentId) {
      return res.status(403).json({ success: false, message: 'Forbidden: invoice belongs to another student.' });
    }

    const ref = `PAY_REF_${Date.now()}`;
    invoice.status = 'Paid';
    invoice.paidAt = new Date().toISOString();
    invoice.paymentMethod = paymentMethod || 'Online Credit Card (Visa **** 4092)';
    invoice.gatewayRef = ref;

    const targetInvId = invoice.invoiceNo || invoice.id;
    const paidDate = new Date().toISOString().split('T')[0];

    if (useMongo) {
      await invoice.save();
      const matchedInvoice = await Invoice.findOneAndUpdate(
        { id: targetInvId },
        {
          status: 'Paid',
          paidDate,
          paymentMethod: invoice.paymentMethod,
          transactionRef: ref
        },
        { new: true }
      );
      if (!matchedInvoice) {
        const matchedStudent = await Student.findOne({ id: invoice.studentId }).lean();
        await Invoice.create({
          id: targetInvId,
          athlete: matchedStudent?.name || req.user?.name || 'Academy Student',
          studentId: invoice.studentId || 'stu_101',
          sport: matchedStudent ? `${matchedStudent.sport} · ${matchedStudent.squad || 'Elite'}` : 'Academy Program',
          amount: Number(invoice.amount || 0),
          term: invoice.title || 'Tuition & Boarding',
          status: 'Paid',
          dueDate: invoice.dueDate ? String(invoice.dueDate).split('T')[0] : paidDate,
          paidDate,
          paymentMethod: invoice.paymentMethod,
          transactionRef: ref,
          discount: 'None'
        });
      }
      invoice = invoice.toObject();
    } else {
      StorageEngine.saveFees(fees);
      const marked = StorageEngine.markInvoicePaid(targetInvId, {
        method: invoice.paymentMethod,
        transactionRef: ref
      });
      if (!marked) {
        const allInvoices = StorageEngine.getInvoices();
        const students = StorageEngine.getStudents();
        const matchedStudent = students.find(s => s.id === invoice.studentId);
        allInvoices.unshift({
          id: targetInvId,
          athlete: matchedStudent?.name || req.user?.name || 'Academy Student',
          studentId: invoice.studentId || 'stu_101',
          sport: matchedStudent ? `${matchedStudent.sport} · ${matchedStudent.squad || 'Elite'}` : 'Academy Program',
          amount: Number(invoice.amount || 0),
          term: invoice.title || 'Tuition & Boarding',
          status: 'Paid',
          dueDate: invoice.dueDate ? String(invoice.dueDate).split('T')[0] : paidDate,
          paidDate,
          paymentMethod: invoice.paymentMethod,
          transactionRef: ref,
          discount: 'None'
        });
        StorageEngine.saveInvoices(allInvoices);
      }
    }

    await logAction(
      req.user?.name || 'Parent',
      `Paid tuition fee ${invoice.invoiceNo || invoice.id} ($${invoice.amount})`,
      'Finance & Payments'
    );

    return res.status(200).json({
      success: true,
      message: 'Payment processed successfully! Official digital receipt generated.',
      invoice
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getChildOverview,
  updateLeaveRequest,
  payFee
};
