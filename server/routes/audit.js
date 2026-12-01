import express from 'express';
import { runScan } from '../../scanner.js';
import { normalizeAxeResults } from '../../normalizer.js';
import { writeReportToFile } from '../../reporter.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router();

router.post('/scan', requireAuth, async (req, res) => {
  const { targets } = req.body || {};

  if (!targets || !Array.isArray(targets) || targets.length === 0) {
    return res.status(400).json({ error: 'Invalid request: "targets" array is required and must not be empty.' });
  }

  const results = [];

  for (const target of targets) {
    try {
      const raw = await runScan(target);
      const normalized = normalizeAxeResults(raw);
      const reportPath = writeReportToFile(normalized);
      results.push({
        target,
        status: 'success',
        ...normalized,
        reportPath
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

export default router;
