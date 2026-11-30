const express = require('express');
const router = express.Router();
const paymentService = require('../services/paymentService');
const StorageEngine = require('../storage/storageEngine');
const { verifyToken } = require('../middleware/auth');

// Get all invoices
router.get('/invoices', (req, res) => {
  try {
    const invoices = StorageEngine.getInvoices();
    res.status(200).json({ success: true, count: invoices.length, data: invoices });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Pay invoice
router.post('/pay', verifyToken, async (req, res) => {
  try {
    const { invoiceId, amount, paymentMethod } = req.body;
    if (!invoiceId) {
      return res.status(400).json({ success: false, message: 'Invoice ID is required' });
    }

    const result = await paymentService.processPayment({
      invoiceId,
      amount: amount || 18000,
      paymentMethod: paymentMethod || 'Online Card Payment',
      payerEmail: req.user?.email || 'parent@athleteed.com',
      studentName: req.user?.name || 'Athlete'
    });

    res.status(200).json({ success: true, message: 'Payment processed successfully', data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Webhook endpoint
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const event = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const result = await paymentService.handleWebhook(event, req.headers['stripe-signature']);
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

module.exports = router;
