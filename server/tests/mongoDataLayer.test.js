const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const mongoose = require('mongoose');

const serverDir = path.resolve(__dirname, '..');

function requestJson(port, reqPath, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: reqPath,
        method,
        headers: payload
          ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) }
          : {}
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(data) });
          } catch {
            resolve({ status: res.statusCode, body: data });
          }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

test('db.js exits with non-zero code in production when MONGODB_URI is missing', () => {
  const result = spawnSync(
    process.execPath,
    ['-e', "require('./config/db').connectDB();"],
    {
      cwd: serverDir,
      env: { ...process.env, NODE_ENV: 'production', MONGODB_URI: '' },
      encoding: 'utf-8'
    }
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /MONGODB_URI environment variable is not set/i);
});

test('db.js exits with non-zero code in production when MongoDB connection fails', () => {
  const result = spawnSync(
    process.execPath,
    ['-e', "require('./config/db').connectDB();"],
    {
      cwd: serverDir,
      env: {
        ...process.env,
        NODE_ENV: 'production',
        MONGODB_URI: 'mongodb://127.0.0.1:27999/unreachable_test_db',
        MONGODB_CONNECT_TIMEOUT_MS: '500'
      },
      encoding: 'utf-8'
    }
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /MongoDB connection failed in production/i);
});

test('StorageEngine rejects JSON fallback when NODE_ENV=production', () => {
  const prevEnv = process.env.NODE_ENV;
  try {
    process.env.NODE_ENV = 'production';
    const StorageEngine = require('../storage/storageEngine');
    assert.throws(() => StorageEngine.getAthletes(), /JSON-file fallback is disabled in production/i);
  } finally {
    process.env.NODE_ENV = prevEnv;
  }
});

test('/api/v1/health returns HTTP 503 when disconnected and HTTP 200 when connected', async () => {
  const app = require('../server');
  const dbConfig = require('../config/db');

  const server = await new Promise((resolve) => {
    const srv = app.listen(0, '127.0.0.1', () => resolve(srv));
  });

  const { port } = server.address();
  const originalReadyState = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');

  try {
    // Disconnected check -> expect 503
    const resDown = await requestJson(port, '/api/v1/health');
    assert.equal(resDown.status, 503);
    assert.equal(resDown.body.databaseConnected, false);
    assert.equal(resDown.body.status, 'degraded');

    // Connected check -> expect 200
    mongoose.connection.emit('connected');
    Object.defineProperty(mongoose.connection, 'readyState', { configurable: true, get: () => 1 });
    assert.equal(dbConfig.getDBStatus(), true);

    const resUp = await requestJson(port, '/api/v1/health');
    assert.equal(resUp.status, 200);
    assert.equal(resUp.body.databaseConnected, true);
    assert.equal(resUp.body.status, 'healthy');
    assert.equal(resUp.body.storageEngine, 'MongoDB (Mongoose)');
  } finally {
    if (originalReadyState) {
      Object.defineProperty(mongoose.connection, 'readyState', originalReadyState);
    } else {
      delete mongoose.connection.readyState;
    }
    mongoose.connection.emit('disconnected');
    await new Promise((resolve) => server.close(resolve));
  }
});

test('Controllers read and write via Mongoose models when MongoDB is connected', async () => {
  const Athlete = require('../models/Athlete');
  const AuditLog = require('../models/AuditLog');
  const academyController = require('../controllers/academyController');

  const originalReadyState = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');
  const origFind = Athlete.find;
  const origCreate = Athlete.create;
  const origAuditCreate = AuditLog.create;

  let findCalled = false;
  let createPayload = null;
  let auditCreated = null;

  try {
    mongoose.connection.emit('connected');
    Object.defineProperty(mongoose.connection, 'readyState', { configurable: true, get: () => 1 });

    Athlete.find = () => ({
      sort: () => ({
        lean: async () => {
          findCalled = true;
          return [{ id: 'ATH-901', name: 'Test Runner', sport: 'Athletics' }];
        }
      }),
      lean: async () => [{ id: 'ATH-901' }]
    });

    Athlete.create = async (doc) => {
      createPayload = doc;
      return { toObject: () => doc };
    };

    AuditLog.create = async (doc) => {
      auditCreated = doc;
      return doc;
    };

    // Read path
    let readStatus = null;
    let readBody = null;
    await academyController.getAthletes({}, {
      status: (code) => {
        readStatus = code;
        return { json: (body) => { readBody = body; } };
      }
    });
    assert.equal(findCalled, true);
    assert.equal(readStatus, 200);
    assert.equal(readBody.data[0].id, 'ATH-901');

    // Write path
    let writeStatus = null;
    let writeBody = null;
    await academyController.createAthlete(
      { body: { name: 'Neeraj Singh', sport: 'Athletics' }, user: { name: 'Admin' } },
      {
        status: (code) => {
          writeStatus = code;
          return { json: (body) => { writeBody = body; } };
        }
      }
    );
    assert.equal(writeStatus, 201);
    assert.equal(createPayload.name, 'Neeraj Singh');
    assert.equal(auditCreated.category, 'Athlete Management');
    assert.equal(writeBody.data.name, 'Neeraj Singh');
  } finally {
    Athlete.find = origFind;
    Athlete.create = origCreate;
    AuditLog.create = origAuditCreate;
    if (originalReadyState) {
      Object.defineProperty(mongoose.connection, 'readyState', originalReadyState);
    } else {
      delete mongoose.connection.readyState;
    }
    mongoose.connection.emit('disconnected');
  }
});

test('migrateJsonToMongo prepares idempotent bulk upserts for all JSON store collections', async () => {
  const { COLLECTION_SPECS, migrateJsonToMongo } = require('../scripts/migrateJsonToMongo');
  const originals = new Map();
  const recordedCalls = {};

  try {
    for (const spec of COLLECTION_SPECS) {
      originals.set(spec.model, spec.model.bulkWrite);
      spec.model.bulkWrite = async (ops) => {
        recordedCalls[spec.name] = ops.length;
        for (const op of ops) {
          assert.ok(op.updateOne, `Expected updateOne op for ${spec.name}`);
          assert.equal(op.updateOne.upsert, true, `Expected upsert:true for ${spec.name}`);
        }
        return { upsertedCount: ops.length, modifiedCount: 0, matchedCount: 0 };
      };
    }

    const summary = await migrateJsonToMongo();
    assert.ok(summary.users.sourceCount > 0);
    assert.ok(summary.athletes.sourceCount > 0);
    assert.ok(summary.timetableEntries.sourceCount > 0);
    assert.equal(summary.users.upserted, recordedCalls.users);
    assert.equal(summary.athletes.upserted, recordedCalls.athletes);
  } finally {
    for (const [model, fn] of originals.entries()) {
      model.bulkWrite = fn;
    }
  }
});
