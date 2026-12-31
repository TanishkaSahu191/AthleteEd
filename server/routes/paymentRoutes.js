const express = require('express');
const router = express.Router();
const paymentService = require('../services/paymentService');
const notificationService = require('../services/notificationService');
const StorageEngine = require('../storage/storageEngine');
const { getDBStatus } = require('../config/db');
const Invoice = require('../models/Invoice');
const Athlete = require('../models/Athlete');
const { logAction } = require('../services/auditService');
const { verifyToken, checkRole, checkApproved } = require('../middleware/auth');

function assertInvoiceOwnership(reqUser, record) {
  if (reqUser.role === 'admin') return;
  if (!reqUser.studentId || !record.studentId || record.studentId !== reqUser.studentId) {
    const err = new Error('Forbidden: invoice belongs to another student.');
    err.status = 403;
    throw err;
  }
}

// Public non-secret payment gateway readiness status
router.get('/config', (req, res) => {
  res.status(200).json({
    success: true,
    ...paymentService.getPublicStatus()
  });
});

// Public authoritative 6-course pricing catalog
router.get('/courses', (req, res) => {
  res.status(200).json({
    success: true,
    data: paymentService.getCourseCatalog()
  });
});

// Public Buy Course checkout (uses authoritative server pricing; real Razorpay when keys set, else test demo receipt)
router.post('/buy-course', async (req, res) => {
  try {
    const { courseId, buyerName, buyerEmail, buyerPhone, paymentMethod } = req.body;
    if (!courseId) {
      return res.status(400).json({ success: false, message: 'courseId is required' });
    }

    const result = await paymentService.initiateCoursePurchase({
      courseId,
      buyerName,
      buyerEmail,
      buyerPhone,
      paymentMethod,
      user: req.user || null
    });

    res.status(200).json({
      success: true,
      message: result.mode === 'razorpay'
        ? 'Razorpay checkout order created'
        : 'Test Mode enrollment confirmed (no real money charged)',
      data: result
    });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
});

// Public Razorpay signature verification strictly for course checkout orders
router.post('/verify-course', async (req, res) => {
  try {
    const {
      invoiceId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      paymentMethod
    } = req.body;

    if (!invoiceId || !String(invoiceId).startsWith('INV-CRS-')) {
      return res.status(400).json({ success: false, message: 'Valid course invoice ID is required' });
    }

    const result = await paymentService.verifyRazorpayPayment({
      invoiceId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      payerEmail: 'Course Checkout Buyer',
      paymentMethod
    });

    res.status(200).json({
      success: true,
      message: 'Course payment verified successfully!',
      data: result
    });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
});

// Get invoices (Admin sees all; Parent/Student see own matching studentId)
router.get('/invoices', verifyToken, checkRole(['admin', 'parent', 'student']), checkApproved, async (req, res) => {
  try {
    let invoices = getDBStatus()
      ? await Invoice.find().sort({ _id: -1 }).lean()
      : StorageEngine.getInvoices();

    if (req.user.role === 'parent' || req.user.role === 'student') {
      invoices = invoices.filter(inv =>
        (req.user.studentId && inv.studentId === req.user.studentId) ||
        (inv.athlete || '').toLowerCase() === (req.user.name || '').toLowerCase()
      );
    }
    res.status(200).json({ success: true, count: invoices.length, data: invoices });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Create a Razorpay checkout order (or dev sandbox receipt when unconfigured in non-production)
router.post('/create-order', verifyToken, checkRole(['admin', 'parent', 'student']), checkApproved, async (req, res) => {
  try {
    const { invoiceId, paymentMethod } = req.body;
    if (!invoiceId) {
      return res.status(400).json({ success: false, message: 'Invoice ID is required' });
    }

    const record = await paymentService.findPaymentRecord(invoiceId);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    assertInvoiceOwnership(req.user, record);

    const result = await paymentService.createOrder({
      invoiceId: record.id,
      payerName: req.user?.name || record.athlete || 'Academy Parent',
      payerEmail: req.user?.email || 'parent@athleteed.com',
      paymentMethod
    });

    res.status(200).json({
      success: true,
      message: result.mode === 'razorpay'
        ? 'Razorpay checkout order created'
        : 'Sandbox payment processed in development mode',
      data: result
    });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
});

// Verify Razorpay checkout signature and settle invoice on server
router.post('/verify', verifyToken, checkRole(['admin', 'parent', 'student']), checkApproved, async (req, res) => {
  try {
    const {
      invoiceId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      paymentMethod
    } = req.body;

    if (!invoiceId) {
      return res.status(400).json({ success: false, message: 'Invoice ID is required' });
    }

    const record = await paymentService.findPaymentRecord(invoiceId);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    assertInvoiceOwnership(req.user, record);

    const result = await paymentService.verifyRazorpayPayment({
      invoiceId: record.id,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      payerEmail: req.user?.email || 'parent@athleteed.com',
      paymentMethod
    });

    res.status(200).json({
      success: true,
      message: 'Razorpay payment verified and invoice settled!',
      data: result
    });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
});

// Legacy pay route (non-production sandbox fallback, or Admin manual offline settlement)
router.post('/pay', verifyToken, checkRole(['admin', 'parent', 'student']), checkApproved, async (req, res) => {
  try {
    const { invoiceId, paymentMethod, offlineCollection } = req.body;
    if (!invoiceId) {
      return res.status(400).json({ success: false, message: 'Invoice ID is required' });
    }

    const record = await paymentService.findPaymentRecord(invoiceId);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    if (record.status === 'Paid') {
      return res.status(400).json({ success: false, message: 'Invoice is already marked as Paid' });
    }

    assertInvoiceOwnership(req.user, record);

    // Allow Admin to explicitly record offline cash/cheque/bank-transfer settlement
    if (req.user.role === 'admin' && offlineCollection === true) {
      const ref = `OFFLINE-${Date.now()}`;
      await paymentService.markInvoiceSettled(record.id, {
        method: paymentMethod || 'Admin Desk Collection',
        transactionRef: ref
      });
      await logAction(
        req.user?.name || 'Administrator',
        `Recorded offline fee collection for ${record.invoiceNo || record.id} (${record.currency} ${record.amount})`,
        'Finance & Payments'
      );
      return res.status(200).json({
        success: true,
        message: 'Offline fee collection recorded successfully',
        data: {
          success: true,
          mode: 'offline_admin',
          transactionRef: ref,
          invoiceId: record.id,
          amount: record.amount,
          status: 'Paid'
        }
      });
    }

    const result = await paymentService.processPayment({
      invoiceId: record.id,
      amount: Number(record.amount),
      paymentMethod: paymentMethod || 'Online Card Payment',
      payerEmail: req.user?.email || 'parent@athleteed.com',
      studentName: record.athlete || req.user?.name || 'Athlete'
    });

    res.status(200).json({
      success: true,
      message: 'Payment processed successfully',
      data: result
    });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
});

// Send fee payment reminder notification (Admin only)
router.post('/remind', verifyToken, checkRole(['admin']), async (req, res) => {
  try {
    const { invoiceId, athleteName } = req.body;
    const useMongo = getDBStatus();

    const invoice = invoiceId
      ? (useMongo ? await Invoice.findOne({ id: invoiceId }).lean() : StorageEngine.getInvoiceById(invoiceId))
      : null;

    const targetName = invoice?.athlete || athleteName || 'Athlete';
    const athlete = useMongo
      ? await Athlete.findOne({ $or: [{ id: invoice?.studentId }, { name: targetName }] }).lean()
      : StorageEngine.getAthletes().find(a => a.id === invoice?.studentId || a.name === targetName);

    const smsResult = await notificationService.sendSMS({
      to: athlete?.guardianPhone || '+91 98200 00000',
      message: `AthleteEd Reminder: Tuition invoice ${invoiceId || ''} (₹${invoice?.amount || 18000}) for ${targetName} is ${invoice?.status || 'due'}. Please settle via Parent Portal.`
    });

    await logAction(
      req.user?.name || 'Administrator',
      `Dispatched fee reminder for ${invoiceId || targetName} (${targetName})`,
      'Finance & Communications'
    );

    res.status(200).json({
      success: true,
      message: `Fee reminder dispatched to guardian of ${targetName}`,
      delivery: smsResult
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Webhook endpoint (raw Buffer parsed by express.raw mounted in server.js before express.json())
router.post('/webhook', async (req, res) => {
  try {
    const rawPayload = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body || {});
    const event = typeof req.body === 'object' && !Buffer.isBuffer(req.body) ? req.body : JSON.parse(rawPayload);
    const result = await paymentService.handleWebhook(
      event,
      {
        razorpaySignature: req.headers['x-razorpay-signature'],
        stripeSignature: req.headers['stripe-signature']
      },
      rawPayload
    );
    res.status(200).json(result);
  } catch (err) {
    res.status(err.status || 400).json({ success: false, message: err.message });
  }
});

module.exports = router;
