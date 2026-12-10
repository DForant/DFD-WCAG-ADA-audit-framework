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

function getModelChain(primaryModel) {
  if (process.env.GEMINI_MODELS) {
    return process.env.GEMINI_MODELS.split(',').map((m) => m.trim()).filter(Boolean);
  }
  return [...new Set([primaryModel, ...DEFAULT_MODEL_CHAIN].filter(Boolean))];
}

function getCodebaseContext() {
  const targetFiles = [
    'package.json',
    'PROJECT_REQUIREMENTS.md',
    'scanner.js',
    'normalize.js',
    'reporter.js',
    'targets.json',
    'data/wcag-rule-dictionary.json'
  ];

  let context = '';
  for (const file of targetFiles) {
    if (fs.existsSync(file)) {
      context += `\n--- File: ${file} ---\n` + fs.readFileSync(file, 'utf8') + '\n';
    }
  }

  if (fs.existsSync('tests')) {
    const testFiles = fs.readdirSync('tests').filter(f => f.endsWith('.js') || f.endsWith('.mjs'));
    for (const file of testFiles) {
      context += `\n--- File: tests/${file} ---\n` + fs.readFileSync(`tests/${file}`, 'utf8') + '\n';
    }
  }

  return context;
}

function writeFilesToDisk(fileList) {
  for (const file of fileList) {
    const dir = path.dirname(file.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(file.filePath, file.content, 'utf8');
    console.log(`[Disk Write] Updated: ${file.filePath}`);
  }
}

function runVerificationSuite() {
  try {
    const pkgChanged = execSync('git status --porcelain package.json').toString().trim();
    if (pkgChanged) {
      console.log('package.json updated — running npm install...');
      execSync('npm install', { stdio: 'inherit' });
    }

    const output = execSync('npm test', { encoding: 'utf8', stdio: 'pipe' });
    return { success: true, logs: output };
  } catch (error) {
    return {
      success: false,
      logs: (error.stdout || '') + '\n' + (error.stderr || '') + '\n' + error.message
    };
  }
}

async function generateWithRetry(ai, params, maxRetries = 5) {
  const modelsToTry = getModelChain(params.model);
  const TRANSIENT_STATUSES = [429, 500, 502, 503, 504];
  const MAX_DELAY_MS = 60000;

  for (const model of modelsToTry) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await ai.models.generateContent({ ...params, model });
      } catch (err) {
        const status = err?.status ?? err?.statusCode;

        // Skip immediately if a fallback model ID is unavailable on this key/tier
        if (status === 404) {
          console.warn(`${model} returned 404 (not found). Skipping to next fallback...`);
          break;
        }

        const isTransient = TRANSIENT_STATUSES.includes(status);
        if (!isTransient) throw err;

        if (attempt === maxRetries) {
          console.warn(`${model} exhausted retries (${status}). Trying next fallback...`);
          break;
        }

        const baseDelay = Math.min(5000 * Math.pow(2, attempt - 1), MAX_DELAY_MS);
        const jitter = Math.floor(Math.random() * 2000);
        const delayMs = baseDelay + jitter;

        console.warn(`${model} returned ${status} (attempt ${attempt}/${maxRetries}). Retrying in ${(delayMs / 1000).toFixed(1)}s...`);
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
  }

  throw new Error(`All models failed due to transient API errors: ${modelsToTry.join(', ')}`);
}

async function askAgent(prompt) {
  const response = await generateWithRetry(ai, {
    model: 'gemini-3.5-flash-lite',
    contents: prompt,

    config: {
      systemInstruction: `
  You are an autonomous senior software engineer.
  You implement features, fix issues, and write tests for a WCAG/ADA audit tool.
  You adhere strictly to Node.js ES Modules (import/export).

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

  Return ONLY a valid JSON array of objects representing modified or created files.
  `,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        description: 'List of files modified or created',
        items: {
          type: Type.OBJECT,
          properties: {
            filePath: { type: Type.STRING, description: 'Relative file path' },
            content: { type: Type.STRING, description: 'Full updated source code' }
          },
          required: ['filePath', 'content']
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

Implement the necessary code and test updates to resolve the issue. Ensure syntax and logic will pass 'npm test'.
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

    writeFilesToDisk(files);

    console.log('Running test verification suite...');
    const verification = runVerificationSuite();

    if (verification.success) {
      console.log('✅ Verification passed. All tests and syntax checks are green.');
      passed = true;
    } else {
      console.warn(`❌ Verification failed on attempt ${attempt}.`);
      console.warn(`Error Output:\n${verification.logs}`);

      if (attempt === MAX_ATTEMPTS) {
        console.error('Reached maximum retry limit without passing tests.');
        process.exit(1);
      }

      // === UPDATED RETRY PROMPT START ===
      codebase = getCodebaseContext();
      prompt = `
Your previous code modifications failed 'npm test'.

Failure Log:
${verification.logs}

Current Codebase:
${codebase}

Fix the exact syntax, runtime, or logic errors identified in the log so that 'npm test' exits with code 0.

CRITICAL SYNTAX GUARD:
If the error mentions "SyntaxError: Unexpected identifier '$'" or invalid tokens in reporter.js:
You are nesting raw backticks inside a template literal.
DO NOT DO THIS:
markdown += \`| \`\${v.id}\` |\`;

DO THIS INSTEAD (escape inner backticks or use string concatenation):
markdown += '| \`' + v.id + '\` |';
OR:
markdown += \`| \\\`\${v.id}\\\` |\`;

Return ONLY the corrected JSON file list.
`;
      // === UPDATED RETRY PROMPT END ===

      attempt++;
    }
  }

  if (!passed) {
    process.exit(1);
  }
}

run();