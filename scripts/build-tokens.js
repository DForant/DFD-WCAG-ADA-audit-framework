import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function resolveTokens() {
  const primitivesPath = path.resolve(rootDir, 'data/tokens/primitives.json');
  const interimsPath = path.resolve(rootDir, 'data/tokens/interims.json');
  const semanticsPath = path.resolve(rootDir, 'data/tokens/semantics.json');

  const readJson = (p) => {
    if (fs.existsSync(p)) {
      return JSON.parse(fs.readFileSync(p, 'utf8'));
    }
    return {};
  };

  const primitives = readJson(primitivesPath);
  const interims = readJson(interimsPath);
  const semantics = readJson(semanticsPath);

  const flatTokens = {};

  const flatten = (obj, prefix = '') => {
    for (const key of Object.keys(obj)) {
      const val = obj[key];
      const name = prefix ? `${prefix}-${key}` : key;
      if (val !== null && typeof val === 'object' && !Array.isArray(val)) {
        flatten(val, name);
      } else {
        flatTokens[name] = val;
      }
    }
  };

  flatten(primitives, 'primitive');
  flatten(interims, 'interim');
  flatten(semantics, 'semantic');

  // Add default Inter font semantic token if missing
  if (!flatTokens['semantic-typography-font-family']) {
    flatTokens['semantic-typography-font-family'] = 'Inter, sans-serif';
  }

  let css = ':root {\n';
  for (const [key, val] of Object.entries(flatTokens)) {
    let resolvedVal = String(val);
    // Resolve any {primitive.xxx} or {interim.yyy} references
    resolvedVal = resolvedVal.replace(/\{([\w-]+)\}/g, (match, refKey) => {
      if (flatTokens[refKey] !== undefined) {
        return `var(--${refKey})`;
      }
      return match;
    });
    css += `  --${key}: ${resolvedVal};\n`;
  }
  css += '}\n';

  const outDir = path.resolve(rootDir, 'client/src/styles');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const outPath = path.resolve(outDir, 'tokens.css');
  fs.writeFileSync(outPath, css, 'utf8');
  console.log(`[tokens] Successfully built tokens.css at ${outPath}`);
}

resolveTokens();
