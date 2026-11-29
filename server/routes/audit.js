import express from 'express';
import { runScan } from '../../scanner.js';
import { normalizeAxeResults } from '../../normalizer.js';
import { writeReportToFile } from '../../reporter.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router();

router.post('/scan', requireAuth, async (req, res) => {
  const { targets } = req.body || {};
  
  if (!targets || !Array.isArray(targets) || targets.length === 0) {
    return res.status(400).json({ error: 'Invalid or missing targets array in request body.' });
  }

  const results = [];
  for (const target of targets) {
    try {
      const rawResults = await runScan(target);
      const normalized = normalizeAxeResults(rawResults);
      writeReportToFile(normalized);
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

  return res.json({ timestamp: new Date().toISOString(), results });
});

export default router;
