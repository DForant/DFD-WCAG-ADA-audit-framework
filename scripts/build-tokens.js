import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const tokensDir = path.resolve(__dirname, '../tokens');
const outDir = path.resolve(__dirname, '../client/src/styles');
const outFile = path.resolve(outDir, 'tokens.css');

function loadJson(filename) {
  const filePath = path.resolve(tokensDir, filename);
  if (!fs.existsSync(filePath)) {
    console.warn(`[build-tokens] Warning: ${filename} not found in ${tokensDir}`);
    return {};
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function flattenTokens(obj, prefix = '') {
  const flattened = {};
  for (const [key, value] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      if ('value' in value || '$value' in value) {
        flattened[newKey] = value.value ?? value.$value;
      } else {
        Object.assign(flattened, flattenTokens(value, newKey));
      }
    } else {
      flattened[newKey] = value;
    }
  }
  return flattened;
}

const toCssVar = (dotKey) => `--${dotKey.replace(/\./g, '-')}`;

function buildTokens() {
  const flatPrimitives = flattenTokens(loadJson('primitives.json'));
  const flatInterims = flattenTokens(loadJson('interims.json'));
  const flatSemantics = flattenTokens(loadJson('semantics.json'));

  const allTokens = { ...flatPrimitives, ...flatInterims, ...flatSemantics };

  function resolveToVar(val, sourceKey) {
    if (typeof val !== 'string') return val;
    return val.replace(/\{([^}]+)\}/g, (_, refPath) => {
      if (!(refPath in allTokens)) {
        throw new Error(
          `[build-tokens] Unresolved token alias "{${refPath}}" referenced by "${sourceKey}"`
        );
      }
      return `var(${toCssVar(refPath)})`;
    });
  }

  const formatTier = (label, tokens) => {
    const entries = Object.entries(tokens);
    if (!entries.length) return '';
    const lines = entries.map(
      ([k, v]) => `  ${toCssVar(k)}: ${resolveToVar(v, k)};`
    );
    return `  /* ${label} */\n${lines.join('\n')}\n`;
  };

  const css = [
    ':root {',
    formatTier('Primitives', flatPrimitives),
    formatTier('Interims', flatInterims),
    formatTier('Semantics', flatSemantics),
    '}',
    '',
  ]
    .filter((block) => block !== '')
    .join('\n');

  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }
  fs.writeFileSync(outFile, css, 'utf8');
  console.log('[build-tokens] Successfully generated client/src/styles/tokens.css');
}

buildTokens();