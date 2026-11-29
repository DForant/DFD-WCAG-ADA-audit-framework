import test from 'node:test';
import assert from 'node:assert';
import http from 'http';
import bcrypt from 'bcrypt';
import app from '../server/index.js';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

let server;
let baseUrl;
let authCookie;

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

  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' })
  });
  authCookie = loginRes.headers.get('set-cookie');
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

test('Input Validation Test: POST /api/audit/scan with missing or empty targets returns 400', async () => {
  const res1 = await fetch(`${baseUrl}/api/audit/scan`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      cookie: authCookie
    },
    body: JSON.stringify({})
  });
  assert.strictEqual(res1.status, 400);

  const res2 = await fetch(`${baseUrl}/api/audit/scan`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      cookie: authCookie
    },
    body: JSON.stringify({ targets: [] })
  });
  assert.strictEqual(res2.status, 400);

  const res3 = await fetch(`${baseUrl}/api/audit/scan`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      cookie: authCookie
    },
    body: '{ invalid json'
  });
  assert.strictEqual(res3.status, 400);
});

test('Local File Interception Test: Windows/POSIX local file paths convert cleanly to file:// URIs', () => {
  const samplePath = 'tests/unit/index.html';
  const absolutePath = path.resolve(process.cwd(), samplePath);
  const fileUrl = pathToFileURL(absolutePath).href;
  assert.ok(fileUrl.startsWith('file://'));
});

test('Baseline Validation Test: Send tests/unit/index.html and verify 200 with baseline failures', async () => {
  const res = await fetch(`${baseUrl}/api/audit/scan`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      cookie: authCookie
    },
    body: JSON.stringify({
      targets: ['tests/unit/index.html']
    })
  });

  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.ok(data.timestamp);
  assert.ok(Array.isArray(data.results));
  assert.strictEqual(data.results.length, 1);

  const result = data.results[0];
  assert.strictEqual(result.status, 'success');
  assert.ok(result.violations.length > 0);

  const ruleIds = result.violations.map(v => v.ruleId);
  
  const expectedRules = ['document-title', 'html-has-lang', 'color-contrast', 'image-alt'];
  for (const expected of expectedRules) {
    assert.ok(ruleIds.includes(expected), `Expected rule ${expected} to be triggered in baseline test`);
  }
});

test('Partial Failure Resilience Test: Submit valid and invalid targets and assert resilience', async () => {
  const res = await fetch(`${baseUrl}/api/audit/scan`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      cookie: authCookie
    },
    body: JSON.stringify({
      targets: ['tests/unit/index.html', 'https://nonexistent.invalid.domain']
    })
  });

  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.strictEqual(data.results.length, 2);
  assert.strictEqual(data.results[0].status, 'success');
  assert.strictEqual(data.results[1].status, 'error');
  assert.ok(data.results[1].error);
});
