const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_for_razorpay_suite';

const app = require('../server');
const paymentService = require('../services/paymentService');
const StorageEngine = require('../storage/storageEngine');

function signUserToken(overrides = {}) {
  return jwt.sign(
    {
      uid: 'usr_parent_1',
      name: 'Sarah Jenkins',
      email: 'parent@athleteed.com',
      role: 'parent',
      status: 'approved',
      studentId: 'stu_101',
      ...overrides
    },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
}

function makeRequest(port, { method = 'GET', path, token, headers = {}, body }) {
  return new Promise((resolve, reject) => {
    const rawBody = body === undefined ? null : (typeof body === 'string' ? body : JSON.stringify(body));
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers: {
          ...(rawBody !== null ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(rawBody) } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...headers
        }
      },
      (res) => {
        let chunks = '';
        res.on('data', (d) => { chunks += d; });
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(chunks || '{}') });
          } catch {
            resolve({ status: res.statusCode, body: chunks });
          }
        });
      }
    );
    req.on('error', reject);
    if (rawBody !== null) req.write(rawBody);
    req.end();
  });
}

test('Razorpay payment flow: production guard, dev sandbox, order creation, HMAC verification & webhooks', async () => {
  const savedNodeEnv = process.env.NODE_ENV;
  const savedKeyId = process.env.RAZORPAY_KEY_ID;
  const savedKeySecret = process.env.RAZORPAY_KEY_SECRET;
  const savedWebhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const originalFetch = global.fetch;

  const originalFees = JSON.parse(JSON.stringify(StorageEngine.getFees()));
  const originalInvoices = JSON.parse(JSON.stringify(StorageEngine.getInvoices()));

  // Guarantee deterministic test invoices/fees in dev JSON store
  const feesCopy = JSON.parse(JSON.stringify(originalFees));
  feesCopy.unshift({
    id: 'fee_rzp_test_1',
    studentId: 'stu_101',
    invoiceNo: 'INV-RZP-TEST-1',
    title: 'Razorpay Unit Test Tuition Fee',
    amount: 2500,
    currency: 'INR',
    dueDate: '2026-12-31',
    status: 'Pending'
  });
  feesCopy.unshift({
    id: 'fee_rzp_other_stu',
    studentId: 'stu_999',
    invoiceNo: 'INV-RZP-OTHER',
    title: 'Other Student Fee',
    amount: 4000,
    currency: 'INR',
    dueDate: '2026-12-31',
    status: 'Pending'
  });
  StorageEngine.saveFees(feesCopy);

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address();

  const parentToken = signUserToken();
  const adminToken = signUserToken({ uid: 'usr_admin', name: 'Admin', role: 'admin', studentId: null });

  try {
    // 1. Public /config reports unconfigured in production when keys are missing, and /create-order fails 503
    delete process.env.RAZORPAY_KEY_ID;
    delete process.env.RAZORPAY_KEY_SECRET;
    process.env.NODE_ENV = 'production';

    const cfgProd = await makeRequest(port, { path: '/api/v1/payments/config' });
    assert.equal(cfgProd.status, 200);
    assert.equal(cfgProd.body.razorpayConfigured, false);
    assert.equal(cfgProd.body.mode, 'unconfigured');

    // Temporarily test createOrder directly for NODE_ENV=production guard without touching StorageEngine JSON assert
    await assert.rejects(
      async () => {
        const prevFind = paymentService.findPaymentRecord.bind(paymentService);
        paymentService.findPaymentRecord = async () => ({
          id: 'fee_rzp_test_1',
          invoiceNo: 'INV-RZP-TEST-1',
          studentId: 'stu_101',
          amount: 2500,
          currency: 'INR',
          status: 'Pending'
        });
        try {
          await paymentService.createOrder({ invoiceId: 'fee_rzp_test_1', payerEmail: 'parent@athleteed.com' });
        } finally {
          paymentService.findPaymentRecord = prevFind;
        }
      },
      (err) => err.status === 503 && /not configured in production/i.test(err.message)
    );

    // 2. Non-production without Razorpay keys uses sandbox_verified
    process.env.NODE_ENV = 'test';
    const sandboxOrder = await makeRequest(port, {
      method: 'POST',
      path: '/api/v1/payments/create-order',
      token: parentToken,
      body: { invoiceId: 'fee_rzp_other_stu' }
    });
    // Cross-student check must fail 403
    assert.equal(sandboxOrder.status, 403);

    // 3. Configure Razorpay test keys & mock Razorpay /v1/orders REST API
    process.env.RAZORPAY_KEY_ID = 'rzp_test_athleteed123';
    process.env.RAZORPAY_KEY_SECRET = 'rzp_test_secret_abc987';
    process.env.RAZORPAY_WEBHOOK_SECRET = 'rzp_wh_secret_xyz456';

    let capturedOrderReq = null;
    global.fetch = async (url, opts) => {
      if (String(url) === 'https://api.razorpay.com/v1/orders') {
        capturedOrderReq = { url, headers: opts.headers, body: JSON.parse(opts.body) };
        return {
          ok: true,
          status: 200,
          json: async () => ({
            id: 'order_TestRzp001',
            amount: capturedOrderReq.body.amount,
            currency: capturedOrderReq.body.currency,
            receipt: capturedOrderReq.body.receipt,
            status: 'created'
          })
        };
      }
      return originalFetch(url, opts);
    };

    const createRes = await makeRequest(port, {
      method: 'POST',
      path: '/api/v1/payments/create-order',
      token: parentToken,
      body: { invoiceId: 'fee_rzp_test_1' }
    });
    assert.equal(createRes.status, 200);
    assert.equal(createRes.body.data.mode, 'razorpay');
    assert.equal(createRes.body.data.orderId, 'order_TestRzp001');
    assert.equal(createRes.body.data.amount, 250000); // 2500 * 100 paise
    assert.equal(capturedOrderReq.body.amount, 250000);
    assert.equal(capturedOrderReq.body.notes.invoiceId, 'fee_rzp_test_1');

    // Invoice MUST remain Pending until verified!
    const preVerifyFee = StorageEngine.getFees().find(f => f.id === 'fee_rzp_test_1');
    assert.equal(preVerifyFee.status, 'Pending');
    assert.equal(preVerifyFee.gatewayOrderId, 'order_TestRzp001');

    // Direct settlement bypass routes must fail when Razorpay is configured
    const payBypass = await makeRequest(port, {
      method: 'POST',
      path: '/api/v1/payments/pay',
      token: parentToken,
      body: { invoiceId: 'fee_rzp_test_1' }
    });
    assert.equal(payBypass.status, 400);

    const legacyBypass = await makeRequest(port, {
      method: 'POST',
      path: '/api/v1/parent/pay-fee',
      token: parentToken,
      body: { invoiceId: 'fee_rzp_test_1' }
    });
    assert.equal(legacyBypass.status, 400);

    // 4. Signature verification rejects forged signature and mismatched order ID
    const badSig = await makeRequest(port, {
      method: 'POST',
      path: '/api/v1/payments/verify',
      token: parentToken,
      body: {
        invoiceId: 'fee_rzp_test_1',
        razorpay_order_id: 'order_TestRzp001',
        razorpay_payment_id: 'pay_TestRzp999',
        razorpay_signature: '0'.repeat(64)
      }
    });
    assert.equal(badSig.status, 401);

    const wrongOrder = await makeRequest(port, {
      method: 'POST',
      path: '/api/v1/payments/verify',
      token: parentToken,
      body: {
        invoiceId: 'fee_rzp_test_1',
        razorpay_order_id: 'order_WrongOrder',
        razorpay_payment_id: 'pay_TestRzp999',
        razorpay_signature: '0'.repeat(64)
      }
    });
    assert.equal(wrongOrder.status, 400);

    // Valid HMAC-SHA256 verification settles both Fee and Invoice
    const validSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update('order_TestRzp001|pay_TestRzp999', 'utf8')
      .digest('hex');

    const verifyRes = await makeRequest(port, {
      method: 'POST',
      path: '/api/v1/payments/verify',
      token: parentToken,
      body: {
        invoiceId: 'fee_rzp_test_1',
        razorpay_order_id: 'order_TestRzp001',
        razorpay_payment_id: 'pay_TestRzp999',
        razorpay_signature: validSig
      }
    });
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyRes.body.data.status, 'Paid');
    assert.equal(verifyRes.body.data.transactionRef, 'pay_TestRzp999');

    const settledFee = StorageEngine.getFees().find(f => f.id === 'fee_rzp_test_1');
    assert.equal(settledFee.status, 'Paid');
    assert.equal(settledFee.gatewayRef, 'pay_TestRzp999');

    const settledInv = StorageEngine.getInvoices().find(i => i.id === 'INV-RZP-TEST-1');
    assert.ok(settledInv);
    assert.equal(settledInv.status, 'Paid');
    assert.equal(settledInv.transactionRef, 'pay_TestRzp999');

    // 5. Razorpay Webhook settles order.paid / payment.captured via X-Razorpay-Signature
    const whPayload = JSON.stringify({
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_Webhook777',
            order_id: 'order_Wh002',
            method: 'upi',
            notes: { invoiceId: 'fee_rzp_other_stu' }
          }
        }
      }
    });

    const badWh = await makeRequest(port, {
      method: 'POST',
      path: '/api/v1/payments/webhook',
      headers: { 'x-razorpay-signature': 'deadbeef'.repeat(8) },
      body: whPayload
    });
    assert.equal(badWh.status, 401);

    const whSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(whPayload, 'utf8')
      .digest('hex');

    const goodWh = await makeRequest(port, {
      method: 'POST',
      path: '/api/v1/payments/webhook',
      headers: { 'x-razorpay-signature': whSig },
      body: whPayload
    });
    assert.equal(goodWh.status, 200);
    assert.equal(goodWh.body.provider, 'razorpay');

    const whSettledFee = StorageEngine.getFees().find(f => f.id === 'fee_rzp_other_stu');
    assert.equal(whSettledFee.status, 'Paid');
    assert.equal(whSettledFee.gatewayRef, 'pay_Webhook777');

    // Confirm admin token also has valid access to config/invoices
    const adminInv = await makeRequest(port, { path: '/api/v1/payments/invoices', token: adminToken });
    assert.equal(adminInv.status, 200);
  } finally {
    server.close();
    global.fetch = originalFetch;
    StorageEngine.saveFees(originalFees);
    StorageEngine.saveInvoices(originalInvoices);

    if (savedNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = savedNodeEnv;
    if (savedKeyId === undefined) delete process.env.RAZORPAY_KEY_ID;
    else process.env.RAZORPAY_KEY_ID = savedKeyId;
    if (savedKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = savedKeySecret;
    if (savedWebhookSecret === undefined) delete process.env.RAZORPAY_WEBHOOK_SECRET;
    else process.env.RAZORPAY_WEBHOOK_SECRET = savedWebhookSecret;
  }
});

test('Public 6-course Buy Course catalog and test-mode enrollment checkout', async () => {
  const savedKeyId = process.env.RAZORPAY_KEY_ID;
  const savedKeySecret = process.env.RAZORPAY_KEY_SECRET;
  const originalInvoices = JSON.parse(JSON.stringify(StorageEngine.getInvoices()));

  delete process.env.RAZORPAY_KEY_ID;
  delete process.env.RAZORPAY_KEY_SECRET;

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address();

  try {
    const listRes = await makeRequest(port, { path: '/api/v1/payments/courses' });
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.length, 6);

    const invalidCourse = await makeRequest(port, {
      method: 'POST',
      path: '/api/v1/payments/buy-course',
      body: { courseId: 'unknown-course', buyerName: 'Test Buyer', buyerEmail: 'test@example.com' }
    });
    assert.equal(invalidCourse.status, 400);

    const missingBuyer = await makeRequest(port, {
      method: 'POST',
      path: '/api/v1/payments/buy-course',
      body: { courseId: 'tennis-academy' }
    });
    assert.equal(missingBuyer.status, 400);

    // Server MUST ignore any client-tampered price and charge authoritative ₹25,000 for Tennis Academy
    const buyRes = await makeRequest(port, {
      method: 'POST',
      path: '/api/v1/payments/buy-course',
      body: {
        courseId: 'tennis-academy',
        amount: 1,
        buyerName: 'Riya Patel',
        buyerEmail: 'riya@example.com',
        buyerPhone: '+91 98765 43210',
        paymentMethod: 'UPI / GPay / PhonePe'
      }
    });
    assert.equal(buyRes.status, 200);
    assert.equal(buyRes.body.data.mode, 'sandbox_verified');
    assert.equal(buyRes.body.data.amount, 25000);
    assert.equal(buyRes.body.data.status, 'Paid');
    assert.ok(buyRes.body.data.invoiceId.startsWith('INV-CRS-'));
    assert.ok(buyRes.body.data.transactionRef.startsWith('TXN-CRS-'));
  } finally {
    server.close();
    StorageEngine.saveInvoices(originalInvoices);
    if (savedKeyId === undefined) delete process.env.RAZORPAY_KEY_ID;
    else process.env.RAZORPAY_KEY_ID = savedKeyId;
    if (savedKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = savedKeySecret;
  }
});
