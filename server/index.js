import express from 'express';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import path from 'path';
import { runScan } from '../scanner.js';
import { normalizeAxeResults } from '../normalizer.js';
import { writeReportToFile } from '../reporter.js';
import { fileURLToPath } from 'url';

const app = express();

app.use(express.json());
app.use(cookieParser());

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD_HASH = process.
env.ADMIN_PASSWORD_HASH || '';
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

function authenticateToken(req, res, next) {
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: No token provided' });
  }
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(401).json({ error: 'Unauthorized: Invalid token' });
    }
    req.user = user;
    next();
  });
}

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  if (username !== ADMIN_USERNAME) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  let passwordValid = false;
  try {
    if (ADMIN_PASSWORD_HASH) {
      passwordValid = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
    } else {
      passwordValid = (password === 'admin123');
    }
  } catch (err) {
    passwordValid = false;
  }

  if (!passwordValid) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '8h' });
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 8 * 60 * 60 * 1000 // 28800000 ms (8 hours)
  });

  return res.json({ success: true, message: 'Logged in successfully' });
});

app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('token');
  return res.json({ success: true, message: 'Logged out successfully' });
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  return res.json({ user: req.user });
});

app.post('/api/audit/scan', authenticateToken, async (req, res) => {
  const { targets } = req.body || {};
  if (!targets || !Array.isArray(targets) || targets.length === 0) {
    return res.status(400).json({ error: 'Invalid request: targets array required' });
  }

  const results = [];
  for (const target of targets) {
    try {
      const raw = await runScan(target);
      const normalized = normalizeAxeResults(raw);
      try {
        writeReportToFile(normalized, 'REMEDIATION_REPORT.md');
      } catch (err) {}
      results.push({
        target,
        status: 'success',
        timestamp: normalized.timestamp,
        summary: normalized.summary,
        violations: normalized.violations
      });
    } catch (err) {
      results.push({
        target,
        status: 'error',
        error: err.message
      });
    }
  }

  return res.json({
    timestamp: new Date().toISOString(),
    results
  });
});

export default app;

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Express API listening on http://localhost:${PORT}`);
  });
}
