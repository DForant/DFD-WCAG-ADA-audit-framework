import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const tokensDir = path.resolve(__dirname, '../tokens');
const outDir = path.resolve(__dirname, '../client/src/styles');
const outFile = path.resolve(outDir, 'tokens.css');

function loadJson(filename) {
  const filePath = path.resolve(tokensDir, filename);
  if (fs.existsSync(filePath)) {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  }
  return {};
}

function flattenTokens(obj, prefix = '') {
  let flattened = {};
  for (const [key, value] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}-${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(flattened, flattenTokens(value, newKey));
    } else {
      flattened[newKey] = value;
    }
  }
  return flattened;
}

function buildTokens() {
  const primitives = loadJson('primitives.json');
  const interims = loadJson('interims.json');
  const semantics = loadJson('semantics.json');

  const flatPrimitives = flattenTokens(primitives);
  const flatInterims = flattenTokens(interims);
  const flatSemantics = flattenTokens(semantics);

  function resolveValue(val) {
    if (typeof val !== 'string') return val;
    return val.replace(/\{([^}]+)\}/g, (match, pathStr) => {
      const parts = pathStr.split('.');
      let curr = { ...primitives, ...interims, ...semantics };
      for (const p of parts) {
        if (curr && typeof curr === 'object' && p in curr) {
          curr = curr[p];
        } else {
          return match;
        }
      }
      if (typeof curr === 'string' && curr.includes('{')) {
        return resolveValue(curr);
      }
      return curr;
    });
  }

  const resolvedSemantics = {};
  for (const [k, v] of Object.entries(flatSemantics)) {
    resolvedSemantics[k] = resolveValue(v);
  }

  let css = ':root {\n';
  for (const [k, v] of Object.entries(resolvedSemantics)) {
    const cssVarName = `--${k.replace(/\./g, '-')}`;
    css += `  ${cssVarName}: ${v};\n`;
  }
  css += '}\n';

  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }
  fs.writeFileSync(outFile, css, 'utf8');
  console.log('[build-tokens] Successfully generated client/src/styles/tokens.css');
}

buildTokens();
