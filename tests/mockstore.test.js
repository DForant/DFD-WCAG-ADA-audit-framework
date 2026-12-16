import test from 'node:test';
import assert from 'node:assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const storeDir = path.resolve(__dirname, 'fixtures/mock-store');

test('Mock storefront fixture suite files exist and validate correctly', () => {
  const expectedFiles = [
    'index.html',
    'about.html',
    'contact.html',
    'products.html',
    'product-detail.html',
    'checkout.html',
    'styles.css',
    'expected-rules.json'
  ];

  for (const file of expectedFiles) {
    const filePath = path.join(storeDir, file);
    assert.ok(fs.existsSync(filePath), `Mock store asset ${file} must exist`);
  }

  const rulesJsonPath = path.join(storeDir, 'expected-rules.json');
  const rulesData = JSON.parse(fs.readFileSync(rulesJsonPath, 'utf8'));
  assert.strictEqual(typeof rulesData, 'object');
  assert.ok(Object.keys(rulesData).length >= 6);
});
