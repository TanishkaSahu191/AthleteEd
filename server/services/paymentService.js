const crypto = require('crypto');
const StorageEngine = require('../storage/storageEngine');
const { getDBStatus } = require('../config/db');
const Invoice = require('../models/Invoice');
const Fee = require('../models/Fee');
const Student = require('../models/Student');
const { logAction } = require('./auditService');

const COURSE_CATALOG = [
  { id: 'tennis-academy', title: 'Tennis Academy', sport: 'Tennis · U-16', amount: 25000, currency: 'INR', term: 'Term Enrollment' },
  { id: 'elite-football', title: 'Elite Football (Soccer)', sport: 'Football · U-16', amount: 18000, currency: 'INR', term: 'Term Enrollment' },
  { id: 'basketball-prep', title: 'Basketball Prep', sport: 'Basketball · U-14', amount: 15000, currency: 'INR', term: 'Term Enrollment' },
  { id: 'olympic-swimming', title: 'Olympic Swimming', sport: 'Swimming · Junior', amount: 16000, currency: 'INR', term: 'Term Enrollment' },
  { id: 'track-field-athletics', title: 'Track & Field Athletics', sport: 'Athletics · Elite', amount: 12000, currency: 'INR', term: 'Term Enrollment' },
  { id: 'golf-performance', title: 'Golf Performance', sport: 'Golf · Junior Tour', amount: 22000, currency: 'INR', term: 'Term Enrollment' }
];

class PaymentService {
  getCourseCatalog() {
    return COURSE_CATALOG;
  }

  getCourseById(courseId) {
    return COURSE_CATALOG.find(c => c.id === courseId) || null;
  }

  async createInvoiceRecord(invoiceDoc) {
    if (getDBStatus()) {
      const created = await Invoice.create(invoiceDoc);
      return created.toObject();
    }
    const allInvoices = StorageEngine.getInvoices();
    allInvoices.unshift(invoiceDoc);
    StorageEngine.saveInvoices(allInvoices);
    return invoiceDoc;
  }

  async initiateCoursePurchase({ courseId, buyerName, buyerEmail, buyerPhone, paymentMethod, user }) {
    const course = this.getCourseById(courseId);
    if (!course) {
      const err = new Error('Invalid course selected.');
      err.status = 400;
      throw err;
    }

    const name = (buyerName || user?.name || '').trim();
    const email = (buyerEmail || user?.email || '').trim();
    if (!name || !email) {
      const err = new Error('Please enter your name and email address to proceed.');
      err.status = 400;
      throw err;
    }

    const invoiceId = `INV-CRS-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const today = new Date().toISOString().split('T')[0];

    await this.createInvoiceRecord({
      id: invoiceId,
      athlete: name,
      studentId: user?.studentId || null,
      sport: course.title,
      amount: course.amount,
      currency: course.currency,
      term: `${course.title} (${course.term})`,
      status: 'Pending',
      dueDate: today,
      paidDate: null,
      buyerEmail: email,
      buyerPhone: (buyerPhone || '').trim(),
      courseId: course.id,
      discount: 'None'
    });

    const razorpay = this.getRazorpayConfig();
    if (razorpay.configured) {
      return this.createOrder({
        invoiceId,
        payerName: name,
        payerEmail: email,
        paymentMethod
      });
    }

    // No Razorpay keys configured yet -> Test / Demo Checkout mode (zero PAN/KYC required)
    const transactionRef = `TXN-CRS-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const resolvedMethod = paymentMethod || 'Test Mode (UPI / Card Demo)';
    await this.markInvoiceSettled(invoiceId, {
      method: resolvedMethod,
      transactionRef
    });

    await logAction(
      email,
      `Completed test-mode course purchase for ${course.title} (₹${course.amount}, Ref: ${transactionRef})`,
      'Course Enrollment'
    );

    return {
      success: true,
      mode: 'sandbox_verified',
      transactionRef,
      invoiceId,
      invoiceNo: invoiceId,
      courseId: course.id,
      courseTitle: course.title,
      amount: course.amount,
      currency: course.currency,
      payer: name,
      payerEmail: email,
      paymentMethod: resolvedMethod,
      settledAt: new Date().toISOString(),
      status: 'Paid',
      receiptUrl: `/portal?receipt=${transactionRef}`
    };
  }
  getRazorpayConfig() {
    const keyId = process.env.RAZORPAY_KEY_ID || '';
    const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';
    return {
      keyId,
      keySecret,
      webhookSecret,
      configured: Boolean(keyId && keySecret)
    };
  }

  getStripeConfig() {
    const secretKey = process.env.STRIPE_SECRET_KEY || '';
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';
    return {
      secretKey,
      webhookSecret,
      configured: Boolean(secretKey)
    };
  }

  getPublicStatus() {
    const razorpay = this.getRazorpayConfig();
    const isProd = process.env.NODE_ENV === 'production';
    return {
      provider: 'razorpay',
      razorpayConfigured: razorpay.configured,
      mode: razorpay.configured ? 'razorpay' : (isProd ? 'unconfigured' : 'sandbox_verified'),
      currency: 'INR'
    };
  }

  async findPaymentRecord(invoiceId) {
    if (!invoiceId) return null;
    const useMongo = getDBStatus();

    if (useMongo) {
      const inv = await Invoice.findOne({ id: invoiceId }).lean();
      if (inv) {
        return {
          recordType: 'invoice',
          id: inv.id,
          invoiceNo: inv.id,
          studentId: inv.studentId || null,
          athlete: inv.athlete || null,
          title: inv.term || inv.sport || 'Academy Tuition Invoice',
          amount: Number(inv.amount),
          currency: (inv.currency || 'INR').toUpperCase(),
          status: inv.status,
          gatewayOrderId: inv.gatewayOrderId || null
        };
      }

      const fee = await Fee.findOne({ $or: [{ id: invoiceId }, { invoiceNo: invoiceId }] }).lean();
      if (fee) {
        return {
          recordType: 'fee',
          id: fee.id || fee.invoiceNo,
          invoiceNo: fee.invoiceNo || fee.id,
          studentId: fee.studentId || null,
          athlete: null,
          title: fee.title || 'Tuition & Boarding Fee',
          amount: Number(fee.amount),
          currency: (fee.currency || 'INR').toUpperCase(),
          status: fee.status,
          gatewayOrderId: fee.gatewayOrderId || null
        };
      }
      return null;
    }

    const inv = StorageEngine.getInvoices().find(item => item.id === invoiceId);
    if (inv) {
      return {
        recordType: 'invoice',
        id: inv.id,
        invoiceNo: inv.id,
        studentId: inv.studentId || null,
        athlete: inv.athlete || null,
        title: inv.term || inv.sport || 'Academy Tuition Invoice',
        amount: Number(inv.amount),
        currency: (inv.currency || 'INR').toUpperCase(),
        status: inv.status,
        gatewayOrderId: inv.gatewayOrderId || null
      };
    }

    const fee = StorageEngine.getFees().find(f => f.id === invoiceId || f.invoiceNo === invoiceId);
    if (fee) {
      return {
        recordType: 'fee',
        id: fee.id || fee.invoiceNo,
        invoiceNo: fee.invoiceNo || fee.id,
        studentId: fee.studentId || null,
        athlete: null,
        title: fee.title || 'Tuition & Boarding Fee',
        amount: Number(fee.amount),
        currency: (fee.currency || 'INR').toUpperCase(),
        status: fee.status,
        gatewayOrderId: fee.gatewayOrderId || null
      };
    }
    return null;
  }

  async findInvoiceIdByOrderId(orderId) {
    if (!orderId) return null;
    if (getDBStatus()) {
      const inv = await Invoice.findOne({ gatewayOrderId: orderId }).lean();
      if (inv) return inv.id;
      const fee = await Fee.findOne({ gatewayOrderId: orderId }).lean();
      if (fee) return fee.invoiceNo || fee.id;
      return null;
    }

    const inv = StorageEngine.getInvoices().find(i => i.gatewayOrderId === orderId);
    if (inv) return inv.id;
    const fee = StorageEngine.getFees().find(f => f.gatewayOrderId === orderId);
    return fee ? (fee.invoiceNo || fee.id) : null;
  }

  async saveGatewayOrderId(invoiceId, orderId) {
    if (!invoiceId || !orderId) return;
    if (getDBStatus()) {
      await Promise.all([
        Invoice.updateOne({ id: invoiceId }, { $set: { gatewayOrderId: orderId } }),
        Fee.updateOne({ $or: [{ id: invoiceId }, { invoiceNo: invoiceId }] }, { $set: { gatewayOrderId: orderId } })
      ]);
      return;
    }

    const invoices = StorageEngine.getInvoices();
    const invIdx = invoices.findIndex(i => i.id === invoiceId);
    if (invIdx !== -1) {
      invoices[invIdx].gatewayOrderId = orderId;
      StorageEngine.saveInvoices(invoices);
    }

    const fees = StorageEngine.getFees();
    const feeIdx = fees.findIndex(f => f.id === invoiceId || f.invoiceNo === invoiceId);
    if (feeIdx !== -1) {
      fees[feeIdx].gatewayOrderId = orderId;
      StorageEngine.saveFees(fees);
    }
  }

  async markInvoiceSettled(invoiceId, paymentDetails) {
    const paidDate = new Date().toISOString().split('T')[0];
    const paidAt = new Date().toISOString();
    const paymentMethod = paymentDetails?.method || 'Razorpay (UPI/Card/NetBanking)';
    const transactionRef = paymentDetails?.transactionRef || `TXN-${Date.now()}`;
    const gatewayOrderId = paymentDetails?.gatewayOrderId || null;

    if (getDBStatus()) {
      const fee = await Fee.findOneAndUpdate(
        { $or: [{ id: invoiceId }, { invoiceNo: invoiceId }] },
        {
          $set: {
            status: 'Paid',
            paidAt,
            paymentMethod,
            gatewayRef: transactionRef,
            ...(gatewayOrderId ? { gatewayOrderId } : {})
          }
        },
        { new: true }
      ).lean();

      const targetInvoiceId = fee?.invoiceNo || invoiceId;
      let invoice = await Invoice.findOneAndUpdate(
        { id: targetInvoiceId },
        {
          $set: {
            status: 'Paid',
            paidDate,
            paymentMethod,
            transactionRef,
            ...(gatewayOrderId ? { gatewayOrderId } : {})
          }
        },
        { new: true }
      ).lean();

      if (!invoice && fee) {
        const student = await Student.findOne({ id: fee.studentId }).lean();
        const created = await Invoice.create({
          id: targetInvoiceId,
          athlete: student?.name || 'Academy Student',
          studentId: fee.studentId || 'stu_101',
          sport: student ? `${student.sport} · ${student.squad || 'Elite'}` : 'Academy Program',
          amount: Number(fee.amount || 0),
          term: fee.title || 'Tuition & Boarding',
          status: 'Paid',
          dueDate: fee.dueDate ? String(fee.dueDate).split('T')[0] : paidDate,
          paidDate,
          paymentMethod,
          transactionRef,
          gatewayOrderId,
          discount: 'None'
        });
        invoice = created.toObject();
      }

      return invoice || fee;
    }

    const fees = StorageEngine.getFees();
    const feeIdx = fees.findIndex(f => f.id === invoiceId || f.invoiceNo === invoiceId);
    let targetInvoiceId = invoiceId;
    let settledFee = null;

    if (feeIdx !== -1) {
      fees[feeIdx].status = 'Paid';
      fees[feeIdx].paidAt = paidAt;
      fees[feeIdx].paymentMethod = paymentMethod;
      fees[feeIdx].gatewayRef = transactionRef;
      if (gatewayOrderId) fees[feeIdx].gatewayOrderId = gatewayOrderId;
      settledFee = fees[feeIdx];
      targetInvoiceId = settledFee.invoiceNo || settledFee.id;
      StorageEngine.saveFees(fees);
    }

    let settledInvoice = StorageEngine.markInvoicePaid(targetInvoiceId, {
      method: paymentMethod,
      transactionRef
    });

    if (settledInvoice && gatewayOrderId) {
      const allInvoices = StorageEngine.getInvoices();
      const idx = allInvoices.findIndex(i => i.id === targetInvoiceId);
      if (idx !== -1) {
        allInvoices[idx].gatewayOrderId = gatewayOrderId;
        StorageEngine.saveInvoices(allInvoices);
        settledInvoice = allInvoices[idx];
      }
    } else if (!settledInvoice && settledFee) {
      const allInvoices = StorageEngine.getInvoices();
      const students = StorageEngine.getStudents();
      const matchedStudent = students.find(s => s.id === settledFee.studentId);
      const newInv = {
        id: targetInvoiceId,
        athlete: matchedStudent?.name || 'Academy Student',
        studentId: settledFee.studentId || 'stu_101',
        sport: matchedStudent ? `${matchedStudent.sport} · ${matchedStudent.squad || 'Elite'}` : 'Academy Program',
        amount: Number(settledFee.amount || 0),
        term: settledFee.title || 'Tuition & Boarding',
        status: 'Paid',
        dueDate: settledFee.dueDate ? String(settledFee.dueDate).split('T')[0] : paidDate,
        paidDate,
        paymentMethod,
        transactionRef,
        gatewayOrderId,
        discount: 'None'
      };
      allInvoices.unshift(newInv);
      StorageEngine.saveInvoices(allInvoices);
      settledInvoice = newInv;
    }

    return settledInvoice || settledFee;
  }

  // Create Razorpay Order (when configured) or development sandbox receipt
  async createOrder({ invoiceId, payerName, payerEmail, paymentMethod }) {
    const record = await this.findPaymentRecord(invoiceId);
    if (!record) {
      const err = new Error('Invoice not found');
      err.status = 404;
      throw err;
    }
    if (record.status === 'Paid') {
      const err = new Error('Invoice is already marked as Paid');
      err.status = 400;
      throw err;
    }

    const razorpay = this.getRazorpayConfig();
    if (razorpay.configured) {
      const amountSubunits = Math.round(Number(record.amount) * 100);
      if (!Number.isFinite(amountSubunits) || amountSubunits <= 0) {
        const err = new Error('Invalid invoice amount for gateway order');
        err.status = 400;
        throw err;
      }

      const authHeader = Buffer.from(`${razorpay.keyId}:${razorpay.keySecret}`).toString('base64');
      const response = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount: amountSubunits,
          currency: record.currency || 'INR',
          receipt: String(record.invoiceNo || record.id).slice(0, 40),
          notes: {
            invoiceId: String(record.id),
            invoiceNo: String(record.invoiceNo || record.id),
            studentId: String(record.studentId || ''),
            payerEmail: String(payerEmail || '')
          }
        })
      });

      const orderData = await response.json().catch(() => ({}));
      if (!response.ok || !orderData.id) {
        const err = new Error(orderData?.error?.description || 'Razorpay order creation failed');
        err.status = response.status >= 400 && response.status < 500 ? response.status : 502;
        throw err;
      }

      await this.saveGatewayOrderId(record.id, orderData.id);
      await logAction(
        payerEmail || payerName || 'Parent',
        `Initiated Razorpay order ${orderData.id} for ${record.invoiceNo || record.id} (${record.currency} ${record.amount})`,
        'Finance & Payments'
      );

      return {
        success: true,
        mode: 'razorpay',
        keyId: razorpay.keyId,
        orderId: orderData.id,
        amount: orderData.amount,
        displayAmount: record.amount,
        currency: orderData.currency || record.currency || 'INR',
        invoiceId: record.id,
        invoiceNo: record.invoiceNo || record.id,
        description: record.title || `AthleteEd Tuition (${record.invoiceNo || record.id})`,
        status: record.status,
        prefill: {
          name: payerName || record.athlete || '',
          email: payerEmail || ''
        }
      };
    }

    if (process.env.NODE_ENV === 'production') {
      const err = new Error('Razorpay payment gateway is not configured in production (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET missing).');
      err.status = 503;
      throw err;
    }

    // Development-only sandbox fallback when Razorpay keys are not set
    const transactionRef = `TXN-AE-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const resolvedMethod = paymentMethod || 'Sandbox Card / UPI (Dev)';
    await this.markInvoiceSettled(record.id, {
      method: resolvedMethod,
      transactionRef
    });

    await logAction(
      payerEmail || payerName || 'Parent',
      `Captured development sandbox payment of ${record.currency} ${record.amount} for ${record.invoiceNo || record.id} (Ref: ${transactionRef})`,
      'Finance & Payments'
    );

    return {
      success: true,
      mode: 'sandbox_verified',
      transactionRef,
      invoiceId: record.id,
      invoiceNo: record.invoiceNo || record.id,
      amount: record.amount,
      currency: record.currency || 'INR',
      payer: payerName || record.athlete || 'Academy Student',
      payerEmail: payerEmail || 'parent@athleteed.com',
      paymentMethod: resolvedMethod,
      settledAt: new Date().toISOString(),
      status: 'Paid',
      receiptUrl: `/portal?receipt=${transactionRef}`
    };
  }

  verifyRazorpayCheckoutSignature({ orderId, paymentId, signature, keySecret }) {
    if (!keySecret) {
      const err = new Error('Razorpay secret not configured (RAZORPAY_KEY_SECRET missing).');
      err.status = 503;
      throw err;
    }
    if (!orderId || !paymentId || !signature || typeof signature !== 'string') {
      const err = new Error('Missing Razorpay order ID, payment ID, or signature.');
      err.status = 400;
      throw err;
    }

    const expectedSig = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`, 'utf8')
      .digest('hex');

    if (!/^[a-f0-9]+$/i.test(signature) || signature.length !== expectedSig.length) {
      const err = new Error('Razorpay payment signature verification failed.');
      err.status = 401;
      throw err;
    }

    const providedBuf = Buffer.from(signature, 'hex');
    const expectedBuf = Buffer.from(expectedSig, 'hex');
    if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
      const err = new Error('Razorpay payment signature verification failed.');
      err.status = 401;
      throw err;
    }
  }

  async verifyRazorpayPayment({
    invoiceId,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    payerEmail,
    paymentMethod
  }) {
    const razorpay = this.getRazorpayConfig();
    const record = await this.findPaymentRecord(invoiceId);
    if (!record) {
      const err = new Error('Invoice not found');
      err.status = 404;
      throw err;
    }
    if (record.status === 'Paid') {
      const err = new Error('Invoice is already marked as Paid');
      err.status = 400;
      throw err;
    }

    if (record.gatewayOrderId && record.gatewayOrderId !== razorpay_order_id) {
      const err = new Error('Razorpay order ID does not match this invoice.');
      err.status = 400;
      throw err;
    }

    this.verifyRazorpayCheckoutSignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
      keySecret: razorpay.keySecret
    });

    const settledMethod = paymentMethod || 'Razorpay (UPI/Card/NetBanking)';
    const settled = await this.markInvoiceSettled(record.id, {
      method: settledMethod,
      transactionRef: razorpay_payment_id,
      gatewayOrderId: razorpay_order_id
    });

    await logAction(
      payerEmail || 'Parent',
      `Verified Razorpay payment ${razorpay_payment_id} for ${record.invoiceNo || record.id} (${record.currency} ${record.amount})`,
      'Finance & Payments'
    );

    return {
      success: true,
      mode: 'razorpay',
      verified: true,
      transactionRef: razorpay_payment_id,
      orderId: razorpay_order_id,
      invoiceId: record.id,
      invoiceNo: record.invoiceNo || record.id,
      amount: record.amount,
      currency: record.currency || 'INR',
      paymentMethod: settledMethod,
      status: 'Paid',
      invoice: settled,
      receiptUrl: `/portal?receipt=${razorpay_payment_id}`
    };
  }

  // Legacy wrapper for /payments/pay (non-production sandbox fallback only)
  async processPayment({ invoiceId, paymentMethod, studentName, payerEmail }) {
    const razorpay = this.getRazorpayConfig();
    if (razorpay.configured || process.env.NODE_ENV === 'production') {
      const err = new Error('Direct settlement is disabled. Use Razorpay Checkout (/payments/create-order and /payments/verify).');
      err.status = 400;
      throw err;
    }
    return this.createOrder({
      invoiceId,
      payerName: studentName,
      payerEmail,
      paymentMethod
    });
  }

  verifyRazorpayWebhookSignature(rawPayload, signatureHeader) {
    const { webhookSecret } = this.getRazorpayConfig();
    if (!webhookSecret) {
      const err = new Error('Webhook secret not configured (RAZORPAY_WEBHOOK_SECRET missing)');
      err.status = 401;
      throw err;
    }
    if (!signatureHeader || typeof signatureHeader !== 'string') {
      const err = new Error('Missing x-razorpay-signature header');
      err.status = 400;
      throw err;
    }

    const expectedSig = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawPayload, 'utf8')
      .digest('hex');

    if (!/^[a-f0-9]+$/i.test(signatureHeader) || signatureHeader.length !== expectedSig.length) {
      const err = new Error('Razorpay webhook signature verification failed');
      err.status = 401;
      throw err;
    }

    const providedBuf = Buffer.from(signatureHeader, 'hex');
    const expectedBuf = Buffer.from(expectedSig, 'hex');
    if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
      const err = new Error('Razorpay webhook signature verification failed');
      err.status = 401;
      throw err;
    }
  }

  // Verify Stripe webhook signature (t=...,v1=...) before processing settlement events
  verifyStripeWebhookSignature(rawPayload, signatureHeader) {
    const { webhookSecret } = this.getStripeConfig();
    if (!webhookSecret) {
      const err = new Error('Webhook secret not configured (STRIPE_WEBHOOK_SECRET missing)');
      err.status = 401;
      throw err;
    }

    if (!signatureHeader || typeof signatureHeader !== 'string') {
      const err = new Error('Missing stripe-signature header');
      err.status = 400;
      throw err;
    }

    const parts = Object.fromEntries(
      signatureHeader.split(',').map(kv => {
        const idx = kv.indexOf('=');
        return idx > 0 ? [kv.slice(0, idx).trim(), kv.slice(idx + 1).trim()] : [kv, ''];
      })
    );

    const timestamp = parts.t;
    const providedSig = parts.v1;
    if (!timestamp || !providedSig) {
      const err = new Error('Invalid stripe-signature header format');
      err.status = 400;
      throw err;
    }

    const expectedSig = crypto
      .createHmac('sha256', webhookSecret)
      .update(`${timestamp}.${rawPayload}`, 'utf8')
      .digest('hex');

    if (!/^[a-f0-9]+$/i.test(providedSig) || providedSig.length !== expectedSig.length) {
      const err = new Error('Webhook signature verification failed');
      err.status = 401;
      throw err;
    }

    const providedBuf = Buffer.from(providedSig, 'hex');
    const expectedBuf = Buffer.from(expectedSig, 'hex');
    if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
      const err = new Error('Webhook signature verification failed');
      err.status = 401;
      throw err;
    }
  }

  // Webhook handler for asynchronous payment gateway callbacks (Razorpay & Stripe)
  async handleWebhook(eventData, signatureInput, rawPayload = '') {
    const signatures = typeof signatureInput === 'string'
      ? { stripeSignature: signatureInput }
      : (signatureInput || {});

    if (signatures.razorpaySignature || (!signatures.stripeSignature && this.getRazorpayConfig().webhookSecret)) {
      this.verifyRazorpayWebhookSignature(rawPayload, signatures.razorpaySignature);

      const eventType = eventData?.event || '';
      const paymentEntity = eventData?.payload?.payment?.entity || {};
      const orderEntity = eventData?.payload?.order?.entity || {};
      const orderId = paymentEntity.order_id || orderEntity.id || null;
      const paymentId = paymentEntity.id || null;

      let invoiceId = paymentEntity?.notes?.invoiceId || orderEntity?.notes?.invoiceId || null;
      if (!invoiceId && orderId) {
        invoiceId = await this.findInvoiceIdByOrderId(orderId);
      }

      if ((eventType === 'payment.captured' || eventType === 'order.paid') && invoiceId) {
        const record = await this.findPaymentRecord(invoiceId);
        if (record && record.status !== 'Paid') {
          await this.markInvoiceSettled(record.id, {
            method: `Razorpay Webhook (${paymentEntity.method || 'Online'})`,
            transactionRef: paymentId || `RZP-WH-${Date.now()}`,
            gatewayOrderId: orderId
          });
          await logAction('Razorpay Webhook', `Webhook confirmed payment ${paymentId || ''} for ${record.invoiceNo || record.id}`, 'FinTech Webhook');
        }
      }

      return { received: true, provider: 'razorpay', eventType };
    }

    this.verifyStripeWebhookSignature(rawPayload, signatures.stripeSignature);

    const eventType = eventData?.type || 'payment_intent.succeeded';
    const invoiceId = eventData?.data?.object?.metadata?.invoiceId;

    if (eventType === 'payment_intent.succeeded' && invoiceId) {
      await this.markInvoiceSettled(invoiceId, {
        method: 'Stripe Webhook',
        transactionRef: eventData.id || `TXN-${Date.now()}`
      });
      await logAction('Payment Webhook', `Webhook confirmed payment for ${invoiceId}`, 'FinTech Webhook');
    }

    return { received: true, provider: 'stripe', eventType };
  }
}

module.exports = new PaymentService();
