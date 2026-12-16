# Project Instructions — DFD-WCAG-ADA-audit-framework

## 1. Architecture & Directory Layout
- **Frontend Root:** `client/src/` (Vite + React).
- **Folder Structure:**
  - `client/src/styles/` — Global CSS only (`tokens.css`, `reset.css`, `global.css`).
  - `client/src/components/` — Reusable UI components (e.g., `PillStepper/`).
  - `client/src/layouts/` — Page/workflow shells (e.g., `AuditLayout.jsx`).
  - `client/src/steps/` — Audit phase views (e.g., `HybridAnalysisStep.jsx`, Manual Testing).
  - `client/src/context/` — Global state providers (e.g., `AuditContext.jsx`).
- **Build Artifacts:** Never edit, generate, or commit files inside `/dist` or `/client/dist`.

## 2. Styling Rules (Hybrid CSS)
- **Global Styles:** Design tokens (`:root` CSS custom properties), resets, base typography, and shared utilities belong strictly in `client/src/styles/`.
- **Component Styles:** Keep component-, layout-, and step-specific `.css` files co-located in the same folder as their `.jsx` file.
- **Import Order:** Load global stylesheets in strict cascade order at the entry point: `tokens.css` → `reset.css` (if present) → `global.css`.
- **Design Tokens:** Never hardcode colors, spacing, or typography values when a token exists in `tokens.css`. Never duplicate `:root` token blocks inside component stylesheets.

## 3. State, Navigation & Persistence
- Preserve existing state wiring across `AuditContext.jsx`, `AuditLayout.jsx`, and `PillStepper.jsx`.
- Maintain `localStorage` persistence for audit progress and step data.
- Do not bypass or weaken step pill gating or automated-results scroll gating unless explicitly requested by the issue.

## 4. Accessibility (WCAG 2.1 Level A & AA)
- All UI changes must comply with WCAG 2.1 Level A and AA.
- Preserve visible keyboard focus indicators (`:focus-visible`), semantic HTML landmarks, and proper ARIA attributes.
- Ensure interactive controls are keyboard-operable and meet minimum color contrast ratios.

## 5. Agent & Code Change Guardrails
- **Scope:** Modify only the files required to resolve the current issue. Do not refactor unrelated components.
- **No Duplicates:** Before creating a new file, verify it does not already exist under `client/src/` or `src/`. Delete orphaned duplicates if moving a file.
- **Protected Paths:** Never modify `.github/` workflows or runner scripts unless the issue explicitly requests it.
- **Verification:** Ensure all relative import paths resolve cleanly and `npm run build` succeeds without errors.