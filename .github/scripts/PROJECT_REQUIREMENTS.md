# Project Requirements — DFD-WCAG-ADA-audit-framework

## 1. Purpose & Compliance Standard
A hybrid, systems-driven accessibility audit and remediation framework targeting **WCAG 2.1 Level A and Level AA** compliance. It pairs a zero-licensing Node.js/Playwright automated scanning engine with a 5-step human-in-the-loop React/Vite wizard to produce actionable remediation reports.

## 2. Automated Engine Pipeline (Node.js)
The backend pipeline runs in three sequential phases:
1. **`scanner.js` (Capture):** Launches Playwright Chromium with `@axe-core/playwright`. Resolves targets from CLI arguments or `targets.json`, and uses `url.pathToFileURL` to intercept local filesystem paths as `file://` URIs. Outputs raw Axe-core telemetry (`violations`, `passes`, `incomplete`, `inapplicable`).
2. **`normalizer.js` (Process):** Standardizes and flattens raw JSON from `scanner.js` into a consistent schema (`audit-results.json`) to prevent downstream crashes.
3. **`reporter.js` & `utils/remediation.js` (Output):** Cross-references each `violation.id` against `data/wcag-rule-dictionary.json` (`RULE_METADATA`) for WCAG criteria and impact statements, passes offending DOM nodes to `generateFixedSnippet()` for compliant HTML fixes, and writes `REMEDIATION_REPORT.md`.

## 3. Page Sampling Strategy
Audits are scoped to **5 representative page templates** to balance coverage and execution speed:
- **Homepage:** Global navigation, primary landmarks, and skip-link functionality.
- **Content Page:** Heading hierarchy, text contrast, and readability.
- **Conversion Page:** Form inputs, label associations, and error state announcements.
- **Dynamic UI:** ARIA states, focus management, and interactive widgets (modals, tabs, sliders).
- **Promo / Landing Page:** Media-heavy layouts, video captions, and image alt-text parity.

## 4. 5-Step Audit Workflow (Client Wizard UX)
The React/Vite frontend (`client/src/`) guides the auditor through five gated phases with `localStorage` persistence via `AuditContext.jsx`, `AuditLayout.jsx`, and `PillStepper.jsx`:
1. **Target Setup:** Configure up to 5 target URLs or local paths.
2. **Automated Execution:** Trigger `scanner.js` and display categorized results (Critical, Serious, Moderate, Minor).
3. **Hybrid Analysis:** Human-in-the-loop verification for contextual flags (e.g., decorative vs. informative images).
4. **Manual Testing (3-Phase Checklist):**
   - *Phase 1 — Media & Alternatives:* Alt-text accuracy, synchronized video captions, audio transcripts.
   - *Phase 2 — Visual & Layout Constraints:* 200%–400% zoom reflow without horizontal scroll, visible `:focus-visible` indicators, 4.5:1 standard / 3:1 large text & UI contrast.
   - *Phase 3 — Keyboard & Screen Reader Operability:* Working "Skip to Main Content" bypass blocks, logical tab order with no keyboard traps, accurate ARIA state announcements.
5. **Report Generation:** Aggregate automated, hybrid, and manual logs into the final client-ready deliverable (`REMEDIATION_REPORT.md` / PDF export).

## 5. Styling & Frontend Architecture
- **Frontend Root:** `client/src/` (Vite + React, ES Modules).
- **Hybrid CSS:** Global design tokens (`tokens.css`), resets, and base rules live in `client/src/styles/`; component-, layout-, and step-specific CSS files remain co-located with their `.jsx` files.
- **Design Tokens:** Source tokens are maintained in `tokens/` and consumed via CSS custom properties—no hardcoded colors or duplicated `:root` blocks in component stylesheets.
- **Accessibility:** The audit UI itself must strictly meet WCAG 2.1 Level A/AA.

## 6. Verification & Unit Test Baselines
- All code changes must pass `npm test` at the repo root and `npm run build` inside `client/`.
- `tests/unit/index.html` maintains intentional WCAG failure baselines to validate the reporting engine:
  - `2.4.2` Page Titled (missing/empty `<title>`)
  - `3.1.1` Language of Page (missing `lang` on `<html>`)
  - `1.4.3` Contrast Minimum (`#777777` text on `#AAAAAA` background)
  - `2.4.1` Bypass Blocks (no skip link; 20+ nav links before main content)
  - `1.3.1` Info and Relationships (div-soup tables and lists)
  - `1.1.1` Non-text Content (missing or placeholder `alt` attributes)