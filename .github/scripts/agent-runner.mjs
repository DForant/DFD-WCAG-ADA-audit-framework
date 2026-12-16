import { GoogleGenAI, Type } from '@google/genai';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const apiKey = process.env.GEMINI_API_KEY;
const issueNumber = process.env.ISSUE_NUMBER;
const issueTitle = process.env.ISSUE_TITLE;
const issueBody = process.env.ISSUE_BODY;

if (!apiKey) {
  console.error('FATAL: GEMINI_API_KEY secret is not set.');
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

const DEFAULT_MODEL_CHAIN = [
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-4-hydrogen',
  'gemini-3.1-flash-lite'
];

const TRANSIENT_STATUSES = [429, 500, 502, 503, 504];
const MAX_DELAY_MS = 60000;

const CLIENT_EXTENSIONS = new Set(['.js', '.jsx', '.ts', '.tsx', '.css', '.json']);
const IGNORED_DIRS = new Set(['node_modules', 'dist', '.git']);

function loadProjectInstructions() {
  const instructionsPath = path.resolve(process.cwd(), '.github', 'copilot-instructions.md');
  if (!fs.existsSync(instructionsPath)) {
    console.warn('No .github/copilot-instructions.md found; proceeding with base system instructions.');
    return '';
  }

  console.log('Loaded project instructions from .github/copilot-instructions.md');
  return fs.readFileSync(instructionsPath, 'utf8').trim();
}

const projectInstructions = loadProjectInstructions();

function getModelChain(primaryModel) {
  if (process.env.GEMINI_MODELS) {
    return process.env.GEMINI_MODELS.split(',').map((m) => m.trim()).filter(Boolean);
  }
  return [...new Set([primaryModel, ...DEFAULT_MODEL_CHAIN].filter(Boolean))];
}

function collectFilesRecursively(dir, allowedExtensions) {
  const results = [];
  if (!fs.existsSync(dir)) return results;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;

    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursively(fullPath, allowedExtensions));
    } else if (allowedExtensions.has(path.extname(entry.name))) {
      results.push(fullPath.split(path.sep).join('/'));
    }
  }

  return results.sort();
}

function getCodebaseContext() {
  const targetFiles = [
    'package.json',
    'PROJECT_REQUIREMENTS.md',
    'scanner.js',
    'normalize.js',
    'reporter.js',
    'utils/remediation.js',
    'targets.json',
    'data/wcag-rule-dictionary.json',
    'client/package.json',
    'client/vite.config.js'
  ];

  const filesToRead = [];
  for (const file of targetFiles) {
    if (fs.existsSync(file)) {
      filesToRead.push(file);
    }
  }

  if (fs.existsSync('tests')) {
    const testFiles = fs
      .readdirSync('tests')
      .filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))
      .sort()
      .map((f) => `tests/${f}`);
    filesToRead.push(...testFiles);
  }

  filesToRead.push(...collectFilesRecursively('client/src', CLIENT_EXTENSIONS));

  let context = '';
  for (const file of filesToRead) {
    context += `\n--- File: ${file} ---\n` + fs.readFileSync(file, 'utf8') + '\n';
  }

  return context;
}

function resolveSafeRepoPath(relativePath) {
  const repoRoot = process.cwd();
  const normalized = relativePath.replace(/\\/g, '/').replace(/^\/+/, '');
  const resolved = path.resolve(repoRoot, normalized);

  if (!resolved.startsWith(repoRoot + path.sep) || normalized.startsWith('.git/')) {
    throw new Error(`Refusing unsafe file path outside repo: ${relativePath}`);
  }

  return { normalized, resolved };
}

function applyFileChanges(fileList) {
  for (const file of fileList) {
    const action = file.action || 'write';
    const { normalized, resolved } = resolveSafeRepoPath(file.filePath);

    if (action === 'delete') {
      if (fs.existsSync(resolved)) {
        fs.unlinkSync(resolved);
        console.log(`[Disk Delete] Removed: ${normalized}`);
      } else {
        console.warn(`[Disk Delete] Skipped (not found): ${normalized}`);
      }
      continue;
    }

    if (typeof file.content !== 'string') {
      console.warn(`[Disk Write] Skipped (missing content): ${normalized}`);
      continue;
    }

    const dir = path.dirname(resolved);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(resolved, file.content, 'utf8');
    console.log(`[Disk Write] Updated: ${normalized}`);
  }
}

function runVerificationSuite() {
  try {
    const pkgChanged = execSync('git status --porcelain package.json').toString().trim();
    if (pkgChanged) {
      console.log('package.json updated — running npm install...');
      execSync('npm install', { stdio: 'inherit' });
    }

    let logs = execSync('npm test', { encoding: 'utf8', stdio: 'pipe' });

    if (fs.existsSync('client/package.json')) {
      const clientPkgChanged = execSync('git status --porcelain client/package.json').toString().trim();
      if (clientPkgChanged || !fs.existsSync('client/node_modules')) {
        console.log('Installing client dependencies...');
        execSync('npm install', { cwd: 'client', stdio: 'inherit' });
      }

      console.log('Running client Vite build check...');
      const buildOutput = execSync('npm run build', {
        cwd: 'client',
        encoding: 'utf8',
        stdio: 'pipe'
      });
      logs += '\n--- Client Build ---\n' + buildOutput;
    }

    return { success: true, logs };
  } catch (error) {
    return {
      success: false,
      logs: (error.stdout || '') + '\n' + (error.stderr || '') + '\n' + error.message
    };
  }
}

function extractErrorStatus(err) {
  const raw =
    err?.status ??
    err?.statusCode ??
    err?.code ??
    err?.cause?.status ??
    err?.cause?.statusCode ??
    err?.response?.status ??
    null;

  if (typeof raw === 'number') return raw;
  if (typeof raw === 'string' && /^\d{3}$/.test(raw.trim())) return Number(raw.trim());

  const msg = String(err?.message || '');
  const match = msg.match(/\b(429|500|502|503|504)\b/);
  return match ? Number(match[1]) : null;
}

function isTransientApiError(err) {
  const status = extractErrorStatus(err);
  if (status !== null && TRANSIENT_STATUSES.includes(status)) {
    return true;
  }

  const msg = String(err?.message || err || '').toLowerCase();
  return (
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('resource_exhausted') ||
    msg.includes('econnreset') ||
    msg.includes('etimedout') ||
    msg.includes('fetch failed')
  );
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateWithRetry(ai, params, maxRetries = 5, maxCycleRetries = 2) {
  const modelsToTry = getModelChain(params.model);

  for (let cycle = 0; cycle <= maxCycleRetries; cycle++) {
    let hitNonTransientError = false;

    for (const model of modelsToTry) {
      for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
          return await ai.models.generateContent({ ...params, model });
        } catch (err) {
          const status = extractErrorStatus(err);

          if (status === 404) {
            console.warn(`${model} returned 404 (not found). Skipping to next fallback...`);
            break;
          }

          if (!isTransientApiError(err)) {
            hitNonTransientError = true;
            throw err;
          }

          if (attempt === maxRetries) {
            console.warn(`${model} exhausted retries (${status ?? 'transient'}). Trying next fallback...`);
            break;
          }

          const baseDelay = Math.min(5000 * Math.pow(2, attempt - 1), MAX_DELAY_MS);
          const jitter = Math.floor(Math.random() * 2000);
          const delayMs = baseDelay + jitter;

          console.warn(
            `${model} returned ${status ?? 'transient error'} (attempt ${attempt}/${maxRetries}). Retrying in ${(delayMs / 1000).toFixed(1)}s...`
          );
          await sleep(delayMs);
        }
      }
    }

    if (!hitNonTransientError && cycle < maxCycleRetries) {
      const coolDownMs = (cycle + 1) * 30000 + Math.floor(Math.random() * 5000);
      console.warn(
        `All models hit transient errors on cycle ${cycle + 1}/${maxCycleRetries + 1}. Cooling down for ${(coolDownMs / 1000).toFixed(1)}s before retrying...`
      );
      await sleep(coolDownMs);
      continue;
    }

    throw new Error(`All models failed due to transient API errors: ${modelsToTry.join(', ')}`);
  }
}

async function askAgent(prompt) {
  const baseSystemInstruction = `
  You are an autonomous senior software engineer.
  You implement features, fix issues, and write tests for a WCAG/ADA audit tool (Node.js backend + React/Vite client in client/).
  You adhere strictly to ES Modules (import/export).

  IMPORT & FILE EXISTENCE RULE:
  Only import local modules/components that exist in the provided Context Codebase or that you explicitly create in this response.
  Never invent or guess non-existent step or component imports (such as DashboardStep or RemediationReportStep).

  FILE OPERATIONS RULE:
  Return ONLY a valid JSON array of file operations.
  - To create or update a file: { "action": "write", "filePath": "relative/path", "content": "full file source" }
  - To delete an obsolete or duplicate file: { "action": "delete", "filePath": "relative/path" }
  - To move/rename a file: emit BOTH a "write" entry for the new path and a "delete" entry for the old path.

  CRITICAL JAVASCRIPT SYNTAX RULE:
  Never nest unescaped backticks inside a template literal.
  INCORRECT:  markdown += \`| \`\${item.id}\` |\`;
  CORRECT:    markdown += \`| \\\`\${item.id}\\\` |\`;
  OR:         markdown += '| \`' + item.id + '\` |';

  CRITICAL NODE.JS ESM PATH RULE:
  Never pass import.meta.url directly to path.dirname(), path.join(), or path.resolve().
  INCORRECT: path.resolve(path.dirname(import.meta.url), '../data/file.json')
  CORRECT:
    import { fileURLToPath } from 'url';
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const filePath = path.resolve(__dirname, '../data/file.json');
  OR use: path.resolve(process.cwd(), 'data/file.json')
  `.trim();

  const systemInstruction = projectInstructions
    ? `${baseSystemInstruction}\n\n---\n\nREPOSITORY INSTRUCTIONS (STRICTLY FOLLOW):\n${projectInstructions}`
    : baseSystemInstruction;

  const response = await generateWithRetry(ai, {
    model: 'gemini-3.5-flash-lite',
    contents: prompt,

    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        description: 'List of file operations (write or delete)',
        items: {
          type: Type.OBJECT,
          properties: {
            action: {
              type: Type.STRING,
              enum: ['write', 'delete'],
              description: 'Use "write" to create/update a file, or "delete" to remove a file'
            },
            filePath: { type: Type.STRING, description: 'Relative file path from repo root' },
            content: {
              type: Type.STRING,
              description: 'Full updated source code (required when action is "write")'
            }
          },
          required: ['action', 'filePath']
        }
      }
    }
  });

  return JSON.parse(response.text);
}

async function run() {
  console.log(`Starting Self-Healing Agent for Issue #${issueNumber}: "${issueTitle}"`);

  let codebase = getCodebaseContext();
  let prompt = `
Context Codebase:
${codebase}

-----------------
Issue To Resolve:
Title: ${issueTitle}
Description:
${issueBody}
-----------------

Implement the necessary code, file moves/deletions, and test updates to resolve the issue. Only import existing files from the provided Context Codebase or files you create in your output. Ensure syntax, logic, 'npm test', and 'client' Vite build all pass.
`;

  const MAX_ATTEMPTS = 5;
  let attempt = 1;
  let passed = false;

  while (attempt <= MAX_ATTEMPTS && !passed) {
    console.log(`\n=== Self-Correction Cycle: Attempt ${attempt} of ${MAX_ATTEMPTS} ===`);

    const files = await askAgent(prompt);
    if (!files || files.length === 0) {
      console.warn('No modifications returned by model.');
      break;
    }

    applyFileChanges(files);

    console.log('Running verification suite (tests + client build)...');
    const verification = runVerificationSuite();

    if (verification.success) {
      console.log('✅ Verification passed. All tests and client build checks are green.');
      passed = true;
    } else {
      console.warn(`❌ Verification failed on attempt ${attempt}.`);
      console.warn(`Error Output:\n${verification.logs}`);

      if (attempt === MAX_ATTEMPTS) {
        console.error('Reached maximum retry limit without passing verification.');
        process.exit(1);
      }

      codebase = getCodebaseContext();
      prompt = `
Your previous modifications failed verification ('npm test' and/or 'client' Vite build).

Failure Log:
${verification.logs}

Current Codebase:
${codebase}

Fix the exact syntax, import path, runtime, or logic errors identified in the log so verification exits with code 0. Only import files that exist in Current Codebase or files you write in this response.

CRITICAL SYNTAX GUARD:
If the error mentions "SyntaxError: Unexpected identifier '$'" or invalid tokens in reporter.js:
You are nesting raw backticks inside a template literal.
DO NOT DO THIS:
markdown += \`| \`\${v.id}\` |\`;

DO THIS INSTEAD (escape inner backticks or use string concatenation):
markdown += '| \`' + v.id + '\` |';
OR:
markdown += \`| \\\`\${v.id}\\\` |\`;

Return ONLY the corrected JSON file operations array.
`;

      attempt++;
    }
  }

  if (!passed) {
    process.exit(1);
  }
}

run();