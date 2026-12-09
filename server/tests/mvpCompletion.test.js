const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = require('../server');
const StorageEngine = require('../storage/storageEngine');
const notificationService = require('../services/notificationService');
const { JWT_SECRET } = require('../middleware/auth');

function reqJson(port, reqPath, method = 'GET', body = null, token = null) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const headers = {};
    if (payload) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(payload);
    }
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const req = http.request({ hostname: '127.0.0.1', port, path: reqPath, method, headers }, (res) => {
      let raw = '';
      res.on('data', (chunk) => { raw += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(raw) });
        } catch {
          resolve({ status: res.statusCode, body: raw });
        }
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

test('Live checkApproved, /auth/me token refresh, Admin approval with coach link, password reset, facilities & telemetry', async () => {
  const origGetUsers = StorageEngine.getUsers;
  const origUpdateUser = StorageEngine.updateUser;
  const origLogAction = StorageEngine.logAction;
  const origSendEmail = notificationService.sendEmail;
  const origGetFacilities = StorageEngine.getFacilities;
  const origUpdateFacility = StorageEngine.updateFacility;
  const origGetTelemetry = StorageEngine.getTelemetryProfiles;
  const origSaveTelemetry = StorageEngine.saveTelemetryProfiles;

  const mockUsers = [
    {
      id: 'usr_admin_1',
      uid: 'usr_admin_001',
      name: 'Admin User',
      email: 'admin@athleteed.com',
      passwordHash: bcrypt.hashSync('AdminPass1', 4),
      role: 'admin',
      status: 'active',
      approvalStatus: 'approved'
    },
    {
      id: 'usr_stu_pending',
      uid: 'usr_stu_p1',
      name: 'Pending Google Student',
      email: 'pending@example.com',
      passwordHash: bcrypt.hashSync('OldPass1', 4),
      role: 'student',
      status: 'pending',
      approvalStatus: 'pending',
      studentId: null,
      assignedCoachId: null,
      assignedCoachName: null
    }
  ];

  const mockFacilities = [
    { id: 'FAC-01', name: 'Main Ground Turf (Pitch 1)', currentAllocation: 'Football · U-16', coach: 'Coach David Miller', timeSlot: '4:00 PM – 5:30 PM', status: 'In Use' }
  ];

  const mockTelemetry = [
    {
      id: 'TEL-101',
      athleteId: 'stu_101',
      athleteName: 'Aarav Sharma',
      sport: 'Football',
      team: 'Football · U-16',
      kpis: { attendanceRate: 92, attendedSessions: 22, totalSessions: 24, trainingLoad: 620 },
      speedSeries: [78, 83, 80, 82, 85, 77, 86],
      powerSeries: [46, 60, 62, 59, 68, 56, 64],
      agilitySeries: [23, 25, 27, 24, 28, 25, 27],
      trainingLoad: [{ day: 'May 12', load: 450 }],
      recentSessions: [],
      metricBreakdown: [{ label: 'Top Speed', value: '31.4 km/h' }]
    }
  ];

  const sentEmails = [];

  StorageEngine.getUsers = () => mockUsers;
  StorageEngine.updateUser = (idOrUid, updates) => {
    const idx = mockUsers.findIndex(u => u.id === idOrUid || u.uid === idOrUid);
    if (idx === -1) return null;
    Object.assign(mockUsers[idx], updates);
    return mockUsers[idx];
  };
  StorageEngine.logAction = () => ({ id: 'AUD-MOCK' });
  notificationService.sendEmail = async (opts) => {
    sentEmails.push(opts);
    return { success: true, mode: 'test_capture', to: opts.to };
  };
  StorageEngine.getFacilities = () => mockFacilities;
  StorageEngine.updateFacility = (id, updates) => {
    const f = mockFacilities.find(item => item.id === id || item.name === id);
    if (!f) return null;
    Object.assign(f, updates);
    return f;
  };
  StorageEngine.getTelemetryProfiles = () => mockTelemetry;
  StorageEngine.saveTelemetryProfiles = () => {};

  const server = await new Promise((resolve) => {
    const srv = app.listen(0, '127.0.0.1', () => resolve(srv));
  });
  const { port } = server.address();

  try {
    const adminToken = jwt.sign(
      { id: 'usr_admin_1', uid: 'usr_admin_001', email: 'admin@athleteed.com', role: 'admin', approvalStatus: 'approved' },
      JWT_SECRET
    );
    // Stale JWT issued while student was still pending
    const staleStudentToken = jwt.sign(
      { id: 'usr_stu_pending', uid: 'usr_stu_p1', email: 'pending@example.com', role: 'student', status: 'pending', approvalStatus: 'pending' },
      JWT_SECRET
    );

    // 1. Before approval -> checkApproved rejects even /academy/telemetry with 403 ACCOUNT_PENDING_APPROVAL
    const blockedRes = await reqJson(port, '/api/v1/academy/telemetry', 'GET', null, staleStudentToken);
    assert.equal(blockedRes.status, 403);
    assert.equal(blockedRes.body.code, 'ACCOUNT_PENDING_APPROVAL');

    // 2. Admin approves student and assigns coach + studentId
    const approveRes = await reqJson(
      port,
      '/api/v1/auth/users/usr_stu_p1/approval',
      'PATCH',
      {
        approvalStatus: 'approved',
        role: 'student',
        studentId: 'stu_101',
        assignedCoachId: 'COACH-01',
        assignedCoachName: 'Coach David Miller'
      },
      adminToken
    );
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.user.approvalStatus, 'approved');
    assert.equal(approveRes.body.user.assignedCoachName, 'Coach David Miller');
    assert.ok(sentEmails.some(e => e.to === 'pending@example.com' && e.subject.includes('Approved')));

    // 3. Even with stale JWT, live checkApproved now allows access AND /auth/me returns refreshed token
    const unlockedRes = await reqJson(port, '/api/v1/academy/telemetry', 'GET', null, staleStudentToken);
    assert.equal(unlockedRes.status, 200);
    assert.equal(unlockedRes.body.data[0].athleteName, 'Aarav Sharma');

    const meRes = await reqJson(port, '/api/v1/auth/me', 'GET', null, staleStudentToken);
    assert.equal(meRes.status, 200);
    assert.ok(meRes.body.token);
    assert.equal(meRes.body.user.approvalStatus, 'approved');
    assert.equal(meRes.body.user.assignedCoachName, 'Coach David Miller');

    // 4. Forgot password dispatches email with reset link -> reset-password updates password
    const forgotRes = await reqJson(port, '/api/v1/auth/forgot-password', 'POST', { email: 'pending@example.com' });
    assert.equal(forgotRes.status, 200);
    const resetEmail = sentEmails.find(e => e.subject.includes('Password Reset'));
    assert.ok(resetEmail);
    const tokenMatch = resetEmail.htmlContent.match(/token=([a-f0-9]+)/);
    assert.ok(tokenMatch);

    const resetRes = await reqJson(port, '/api/v1/auth/reset-password', 'POST', {
      email: 'pending@example.com',
      token: tokenMatch[1],
      newPassword: 'NewStrongPass99'
    });
    assert.equal(resetRes.status, 200);

    const newLogin = await reqJson(port, '/api/v1/auth/login', 'POST', {
      email: 'pending@example.com',
      password: 'NewStrongPass99'
    });
    assert.equal(newLogin.status, 200);

    // 5. Facility update & Telemetry session logging
    const facRes = await reqJson(
      port,
      '/api/v1/academy/facilities/FAC-01',
      'PATCH',
      { currentAllocation: 'Tennis · U-16', timeSlot: '6:00 PM – 7:30 PM', status: 'Scheduled' },
      adminToken
    );
    assert.equal(facRes.status, 200);
    assert.equal(facRes.body.data.currentAllocation, 'Tennis · U-16');

    const logSessRes = await reqJson(
      port,
      '/api/v1/academy/telemetry/sessions',
      'POST',
      { profileId: 'TEL-101', sessionType: 'Speed & Agility', status: 'Attended', speed: 91, load: 740 },
      staleStudentToken
    );
    assert.equal(logSessRes.status, 201);
    assert.equal(logSessRes.body.data.kpis.trainingLoad, 740);
  } finally {
    StorageEngine.getUsers = origGetUsers;
    StorageEngine.updateUser = origUpdateUser;
    StorageEngine.logAction = origLogAction;
    notificationService.sendEmail = origSendEmail;
    StorageEngine.getFacilities = origGetFacilities;
    StorageEngine.updateFacility = origUpdateFacility;
    StorageEngine.getTelemetryProfiles = origGetTelemetry;
    StorageEngine.saveTelemetryProfiles = origSaveTelemetry;
    await new Promise((resolve) => server.close(resolve));
  }
});
