const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const app = require('../server');
const authController = require('../controllers/authController');
const StorageEngine = require('../storage/storageEngine');

function postJson(port, reqPath, body) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(body || {});
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: reqPath,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload)
        }
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => { raw += chunk; });
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(raw) });
          } catch {
            resolve({ status: res.statusCode, body: raw });
          }
        });
      }
    );
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

test('Google Auth enforces env config, verified token, and server-side student+pending defaults', async () => {
  const prevClientId = process.env.GOOGLE_CLIENT_ID;
  const origGetUsers = StorageEngine.getUsers;
  const origAddUser = StorageEngine.addUser;
  const origLogAction = StorageEngine.logAction;

  const mockUsers = [
    {
      id: 'usr_admin_1',
      uid: 'usr_admin_001',
      name: 'Director Marcus Vance',
      email: 'admin@athleteed.com',
      role: 'admin',
      status: 'active',
      approvalStatus: 'approved',
      studentId: null
    }
  ];

  StorageEngine.getUsers = () => mockUsers;
  StorageEngine.addUser = (user) => {
    mockUsers.push(user);
    return user;
  };
  StorageEngine.logAction = () => ({ id: 'AUD-TEST' });

  const server = await new Promise((resolve) => {
    const srv = app.listen(0, '127.0.0.1', () => resolve(srv));
  });
  const { port } = server.address();

  try {
    // 1. Missing GOOGLE_CLIENT_ID returns 503
    delete process.env.GOOGLE_CLIENT_ID;
    const missingEnvRes = await postJson(port, '/api/v1/auth/google', { credential: 'fake-token' });
    assert.equal(missingEnvRes.status, 503);

    // Configure test Client ID
    process.env.GOOGLE_CLIENT_ID = 'test-client-id.apps.googleusercontent.com';

    // 2. Missing credential returns 400
    const missingCredRes = await postJson(port, '/api/v1/auth/google', {});
    assert.equal(missingCredRes.status, 400);

    // 3. Invalid token signature returns 401
    authController.setGoogleTokenVerifier(async () => {
      throw new Error('Wrong number of segments in token');
    });
    const invalidTokenRes = await postJson(port, '/api/v1/auth/google', { credential: 'bad.jwt' });
    assert.equal(invalidTokenRes.status, 401);

    // 4. Unverified Google email returns 401
    authController.setGoogleTokenVerifier(async () => ({
      email: 'unverified@example.com',
      email_verified: false,
      name: 'Unverified User',
      sub: 'sub_000'
    }));
    const unverifiedRes = await postJson(port, '/api/v1/auth/google', { credential: 'valid.jwt' });
    assert.equal(unverifiedRes.status, 401);

    // 5. New verified Google user -> strictly role: 'student', approvalStatus: 'pending' (ignores forged role: 'admin')
    authController.setGoogleTokenVerifier(async (token, aud) => {
      assert.equal(aud, 'test-client-id.apps.googleusercontent.com');
      assert.equal(token, 'valid-new-user-jwt');
      return {
        email: 'New.Athlete@Example.com',
        email_verified: true,
        name: 'New Athlete',
        sub: 'google_sub_123',
        picture: 'https://example.com/avatar.png'
      };
    });
    const newUserRes = await postJson(port, '/api/v1/auth/google', {
      credential: 'valid-new-user-jwt',
      role: 'admin',
      approvalStatus: 'approved'
    });
    assert.equal(newUserRes.status, 201);
    assert.equal(newUserRes.body.success, true);
    assert.equal(newUserRes.body.isNewUser, true);
    assert.ok(newUserRes.body.token);
    assert.equal(newUserRes.body.user.email, 'new.athlete@example.com');
    assert.equal(newUserRes.body.user.role, 'student');
    assert.equal(newUserRes.body.user.approvalStatus, 'pending');
    assert.equal(newUserRes.body.user.status, 'pending');

    // 6. Existing admin user signing in with Google retains server-side role 'admin'
    authController.setGoogleTokenVerifier(async () => ({
      email: 'admin@athleteed.com',
      email_verified: true,
      name: 'Director Marcus Vance',
      sub: 'google_sub_admin'
    }));
    const existingRes = await postJson(port, '/api/v1/auth/google', { credential: 'valid-admin-jwt' });
    assert.equal(existingRes.status, 200);
    assert.equal(existingRes.body.isNewUser, false);
    assert.equal(existingRes.body.user.role, 'admin');
    assert.equal(existingRes.body.user.approvalStatus, 'approved');
  } finally {
    authController.setGoogleTokenVerifier(null);
    StorageEngine.getUsers = origGetUsers;
    StorageEngine.addUser = origAddUser;
    StorageEngine.logAction = origLogAction;
    if (prevClientId !== undefined) {
      process.env.GOOGLE_CLIENT_ID = prevClientId;
    } else {
      delete process.env.GOOGLE_CLIENT_ID;
    }
    await new Promise((resolve) => server.close(resolve));
  }
});
