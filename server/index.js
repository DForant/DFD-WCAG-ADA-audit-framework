import express from 'express';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { runScan } from '../scanner.js';
import { normalizeAxeResults } from '../normalizer.js';
import { writeReportToFile } from '../reporter.js';
import fs from 'fs';
import path from 'path';

const app = express();

app.use(express.json());
app.use(cookieParser());

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || '';
const JWT_SECRET = process.env.JWT_SECRET || 'secret_key';

function authenticateToken(req, res, next) {
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(401).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
}

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ error: 'Missing username or password' });
    }

    if (username !== ADMIN_USERNAME) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    let match = false;
    if (ADMIN_PASSWORD_HASH) {
      match = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
    } else {
      match = password === 'admin123';
    }

    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '1h' });
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 3600000
    });

    return res.json({ success: true, user: { username } });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/logout', authenticateToken, (req, res) => {
  res.clearCookie('token');
  return res.json({ success: true, message: 'Logged out successfully' });
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  return res.json({ user: { username: req.user.username } });
});

app.post('/api/audit/scan', authenticateToken, async (req, res) => {
  try {
    const body = req.body;
    if (!body || !body.targets || !Array.isArray(body.targets) || body.targets.length === 0) {
      return res.status(400).json({ error: 'Invalid or missing targets array' });
    }

    const results = [];
    for (const target of body.targets) {
      try {
        const rawScan = await runScan(target);
        const normalized = normalizeAxeResults(rawScan);
        results.push({
          target,
          status: 'success',
          ...normalized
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
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.get('/api/audit/report', authenticateToken, async (req, res) => {
  try {
    const reportPath = path.resolve(process.cwd(), 'REMEDIATION_REPORT.md');
    if (!fs.existsSync(reportPath)) {
      return res.status(404).json({ error: 'Report not found. Run a scan first.' });
    }
    const markdown = fs.readFileSync(reportPath, 'utf8');
    return res.setHeader('Content-Type', 'text/markdown').send(markdown);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default app;
