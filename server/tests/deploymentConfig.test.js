const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const serverDir = path.resolve(__dirname, '..');

test('Production throws if JWT_SECRET is missing', () => {
  const result = spawnSync(
    process.execPath,
    ['-e', "require('./middleware/auth');"],
    {
      cwd: serverDir,
      env: { ...process.env, NODE_ENV: 'production', JWT_SECRET: '' },
      encoding: 'utf-8'
    }
  );
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /JWT_SECRET environment variable must be set/i);
});

test('Production CORS rejects unlisted browser origins and allows CLIENT_ORIGIN', () => {
  const script = `
    const http = require('http');
    const app = require('./server');
    const srv = app.listen(0, '127.0.0.1', async () => {
      const { port } = srv.address();
      const allowed = await fetch('http://127.0.0.1:' + port + '/', { headers: { Origin: 'https://athleteed.netlify.app' } });
      const denied = await fetch('http://127.0.0.1:' + port + '/', { headers: { Origin: 'https://evil.example.com' } });
      console.log('CORS_RESULT:' + JSON.stringify({
        allowedOriginHeader: allowed.headers.get('access-control-allow-origin'),
        deniedStatus: denied.status
      }));
      srv.close();
    });
  `;
  const result = spawnSync(process.execPath, ['-e', script], {
    cwd: serverDir,
    env: {
      ...process.env,
      NODE_ENV: 'production',
      JWT_SECRET: 'strong_test_jwt_secret_for_prod_check',
      CLIENT_ORIGIN: 'https://athleteed.netlify.app,https://athleteed.vercel.app'
    },
    encoding: 'utf-8'
  });
  assert.equal(result.status, 0, result.stderr);
  const corsLine = result.stdout
    .split(/\r?\n/)
    .find(line => line.startsWith('CORS_RESULT:'));
  assert.ok(corsLine, `Expected CORS_RESULT line in stdout, got: ${result.stdout}`);
  const parsed = JSON.parse(corsLine.slice('CORS_RESULT:'.length));
  assert.equal(parsed.allowedOriginHeader, 'https://athleteed.netlify.app');
  assert.equal(parsed.deniedStatus, 403);
});
