const express = require('express');
const router = express.Router();
const paymentService = require('../services/paymentService');
const notificationService = require('../services/notificationService');
const StorageEngine = require('../storage/storageEngine');
const { getDBStatus } = require('../config/db');
const Invoice = require('../models/Invoice');
const Athlete = require('../models/Athlete');
const { logAction } = require('../services/auditService');
const { verifyToken, checkRole } = require('../middleware/auth');

// Get invoices (Admin sees all; Parent/Student see own matching studentId)
router.get('/invoices', verifyToken, checkRole(['admin', 'parent', 'student']), async (req, res) => {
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

// Pay invoice using authoritative server invoice amount
router.post('/pay', verifyToken, checkRole(['admin', 'parent', 'student']), async (req, res) => {
  try {
    const { invoiceId, paymentMethod } = req.body;
    if (!invoiceId) {
      return res.status(400).json({ success: false, message: 'Invoice ID is required' });
    }

    const invoice = getDBStatus()
      ? await Invoice.findOne({ id: invoiceId }).lean()
      : StorageEngine.getInvoiceById(invoiceId);

    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    if (invoice.status === 'Paid') {
      return res.status(400).json({ success: false, message: 'Invoice is already marked as Paid' });
    }

    if (req.user.role !== 'admin' && req.user.studentId && invoice.studentId && invoice.studentId !== req.user.studentId) {
      return res.status(403).json({ success: false, message: 'Forbidden: invoice belongs to another student.' });
    }

    const authoritativeAmount = Number(invoice.amount);

    const result = await paymentService.processPayment({
      invoiceId: invoice.id,
      amount: authoritativeAmount,
      paymentMethod: paymentMethod || 'Online Card Payment',
      payerEmail: req.user?.email || 'parent@athleteed.com',
      studentName: invoice.athlete || req.user?.name || 'Athlete'
    });

    res.status(200).json({
      success: true,
      message: 'Payment processed successfully',
      data: result
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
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
    const result = await paymentService.handleWebhook(event, req.headers['stripe-signature'], rawPayload);
    res.status(200).json(result);
  } catch (err) {
    res.status(err.status || 400).json({ success: false, message: err.message });
  }
});

module.exports = router;
