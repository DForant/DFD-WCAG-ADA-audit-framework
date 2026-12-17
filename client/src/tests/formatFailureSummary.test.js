import test from 'node:test';
import assert from 'node:assert';
import { formatFailureSummary } from '../utils/formatFailureSummary.js';

test('formatFailureSummary strips axe-core boilerplate and formats known rules cleanly', () => {
  const ariaRaw = 'Fix any of the following:\n  - Role must be one of the valid ARIA roles: invalid-live-role';
  assert.strictEqual(
    formatFailureSummary(ariaRaw),
    "This element uses an unrecognized role ('invalid-live-role')."
  );

  const contrastRaw = 'Fix all of the following:\n  Element has insufficient color contrast (1.5:1)';
  assert.ok(
    formatFailureSummary(contrastRaw).includes('contrast ratio')
  );

  const altRaw = 'Fix any of the following:\n  Element does not have an alt attribute';
  assert.ok(
    formatFailureSummary(altRaw).includes('alt text attribute')
  );

  const unknownRaw = 'Fix any of the following:\n  Some custom rule failure description';
  assert.strictEqual(
    formatFailureSummary(unknownRaw),
    'Some custom rule failure description'
  );

  assert.strictEqual(formatFailureSummary(''), '');
});
