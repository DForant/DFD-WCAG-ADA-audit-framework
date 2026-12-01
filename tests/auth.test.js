import test from 'node:test';
import assert from 'node:assert';
import http from 'http';
import bcrypt from 'bcrypt';
import app from '../server/index.js';

let server;
let baseUrl;

test.before(async () => {
  process.env.ADMIN_USERNAME = 'admin';
  process.env.ADMIN_PASSWORD_HASH = await bcrypt.hash('admin123', 10);
  process.env.JWT_SECRET = 'test_secret';

  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, () => {
      const address = server.address();
      baseUrl = `http://localhost:${address.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => {
    if (server) {
      server.close(resolve);
    } else {
      resolve();
    }
  });
});

test('Unauthenticated request to POST /api/audit/scan returns 401', async () => {
  const res = await fetch(`${baseUrl}/api/audit/scan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ targets: ['tests/unit/index.html'] })
  });
  assert.strictEqual(res.status, 401);
});

test('Invalid credentials to POST /api/auth/login returns 401 with no cookie set', async () => {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'wrongpassword' })
  });
  assert.strictEqual(res.status, 401);
  const cookieHeader = res.headers.get('set-cookie');
  assert.ok(!cookieHeader || !cookieHeader.includes('token='));
});

test('Valid credentials to POST /api/auth/login returns 200 with HttpOnly cookie set', async () => {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' })
  });
  assert.strictEqual(res.status, 200);
  const cookieHeader = res.headers.get('set-cookie');
  assert.ok(cookieHeader, 'Expected Set-Cookie header');
  assert.ok(cookieHeader.includes('token='));
  assert.ok(cookieHeader.toLowerCase().includes('httponly'));
});

test('GET /api/auth/me with active cookie returns 200', async () => {
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' })
  });
  const cookie = loginRes.headers.get('set-cookie');

  const res = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { cookie }
  });
  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.strictEqual(data.user.username, 'admin');
});

test('POST /api/auth/logout clears cookie and subsequent GET /api/auth/me returns 401', async () => {
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' })
  });
  const cookie = loginRes.headers.get('set-cookie');

  const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
    method: 'POST',
    headers: { cookie }
  });
  assert.strictEqual(logoutRes.status, 200);
  const logoutCookie = logoutRes.headers.get('set-cookie');
  assert.ok(logoutCookie);

  const meRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { cookie: logoutCookie }
  });
  assert.strictEqual(meRes.status, 401);
});
