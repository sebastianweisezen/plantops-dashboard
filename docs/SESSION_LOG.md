# Session Log

## 2026-12-09 - Phase 0: Kickoff (read-only)

No files were changed during the kickoff itself.

### What was done

- Read `CLAUDE.md`, `docs/PRODUCT_BRIEF.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/DESIGN_REFERENCE.md`, `docs/DECISIONS.md` and the three images in
  `docs/design-reference/` (`dashboard.png`, `components.png`, `component-detail.png`; there is no PDF in that folder).
- Summarised the project (four pages: Dashboard, Components, Component detail, Not-found; Angular 21 + PrimeNG 21; English in the repo) and the
  phase order (1a, 1b, 2 to 5, optional items last).
- Listed unclear, contradictory or risky points. Reality was checked against the installed and published package versions, and the docs were corrected
  where they differed (see the Phase 1a entry).

### Findings and where they are handled

| Finding | Status / planned phase |
|---|---|
| PrimeNG 21 needs `@angular/cdk` ^21 (not allowed by the "no other dependency" rule) | Resolved in 1a (CLAUDE.md, ADR-001) |
| npm `latest` for `primeng` is 22; the 21 line ends at 21.1.10 | Resolved in 1a (installed with an explicit `@21`) |
| `angular-eslint` latest targets Angular 22 | Resolved in 1a (`angular-eslint@21`) |
| `npm test` would watch; CI needs non-watch | Resolved in 1a (`ng test --no-watch`) |
| Bundle budget (500 kB / 1 MB) too small for PrimeNG | Resolved in 1a (1.5 MB / 2 MB, ADR-001) |
| Mockup vs. brief: alerts count excludes Discontinued in the mockup, "N days ago" labels have no data, KPI naming differs | Open, Phase 2 (follow the brief) |
| Aura default green may fail 4.5:1 contrast | Open, Phase 1b (teal preset, measure) |
| Components have no facility; facility filter and "Assets" column must be derived through `asset.componentIds` (a component matches if any of its assets is in the facility) | Open, Phase 1b/3 (assumption to confirm) |
| 90-day rule needs UTC-safe parsing of `YYYY-MM-DD` to avoid daylight-saving off-by-one | Open, Phase 1b (domain tests incl. exactly 90 days) |
| Mock JSON must be fetched with relative URLs to work under a sub-path | Open, Phase 1b |
| GitHub Pages needs a `404.html` SPA fallback, otherwise reloading `/components/:id` returns 404 | Open, Phase 2 (`deploy.yml`) |
| `p-table` `[value]` needs a mutable array; `let-row` is probably typed `any` | Open, Phase 3 |
| Warning panel on the detail page must depend on `lifecycleStatus`, not on dates (CLAUDE.md rule 6) | Open, Phase 4 |
| "Information source" has no URL in the data, so no external link | Open, Phase 4 (plain label) |
| Stretch items ("Add component", global search) conflict with "no features beyond the brief" | Open (treated as out of scope) |
| "About 5 sessions" vs. the 1a/1b split | Informational |
| ADR-001's claims about the PrimeNG 22 licence were not re-verified | Open (noted in ADR-001) |

### Deviations from the kickoff prompt

- The summary was written in English at the person's request (the prompt asked for German) and was longer than 15 lines.
- The Phase 1a plan was presented in the same message as the summary; implementation started only after the person approved it.

---

## 2026-12-09 - Phase 1a: Scaffold and quality gates

**Branch:** `feature/scaffold-quality-gates` (local only, not pushed)

### Implemented

- Verified the existing Angular 21 workspace (Angular 21.2.27, CLI 21.2.32, Vitest 4.1.12, TypeScript 5.9.3, Node 24.23.0, npm 11.21.3).
  Baseline build and tests passed before any change.
- Added PrimeNG 21.1.10, `@primeuix/themes`, `primeicons` and `@angular/cdk` 21 (required peer dependency of PrimeNG 21).
  Configured `providePrimeNG` with the Aura preset (light mode only) and imported the primeicons CSS.
- Temporary smoke test in `src/app/app.html`: one `p-button` and one `p-table` (replaced by the app shell in Phase 1b).
- Added ESLint via `ng add angular-eslint@21` plus the rule `@angular-eslint/prefer-on-push-component-change-detection` (CLAUDE.md rule 8).
- Added Prettier configuration (`endOfLine: auto`, `.prettierignore` for docs/`.claude`/`.vscode`/Markdown) and formatted four scaffold files.
- npm scripts: `lint`, `format`, `format:check`; `test` is now `ng test --no-watch`.
- `.github/workflows/ci.yml`: `npm ci`, lint, format check, tests, production build (Node 24, `actions/checkout@v7`, `actions/setup-node@v7`).
- `.gitignore`: added `/learning/`.
- Raised the production `initial` bundle budget to 1.5 MB warning / 2 MB error.
- Review fixes: page title `PlantOps`, `engines.node >=24`, default OnPush for generated components, removed a redundant test.

### Changed files

`package.json`, `package-lock.json`, `angular.json`, `eslint.config.js` (new), `.prettierrc`, `.prettierignore` (new), `.gitignore`,
`.github/workflows/ci.yml` (new), `src/app/app.config.ts`, `src/app/app.ts`, `src/app/app.html`, `src/app/app.spec.ts`, `src/styles.scss`,
`src/index.html`, `src/main.ts`, `tsconfig.app.json`, `tsconfig.spec.json`, `CLAUDE.md` (allow `@angular/cdk`), `docs/DECISIONS.md` (ADR-001 notes),
`docs/SESSION_LOG.md` (new).

### Commands run and results

| Command | Result |
|---|---|
| `npm ci`, `npx ng build`, `npx ng test --no-watch` (baseline) | Passed; initial bundle 214 kB |
| `npx ng build` after PrimeNG | Initial bundle 993 kB raw (190 kB transferred); warned against the old 500 kB budget |
| `npm run lint` | All files pass |
| `npm run format:check` | Passes (after the Prettier config and formatting changes) |
| `npm test` | 1 test file, 1 test passed (final state; 2 before the redundant test was removed) |
| `npm run build` | Succeeds without warnings (after the budget change) |
| `npm start` + browser check | Smoke test rendered, no console errors; server stopped afterwards |

CI was **not** run on GitHub (nothing pushed).

### Decisions

- Install `primeng@21` explicitly: npm `latest` is 22.1.6. Newest 21.x is 21.1.10 and its licence file is MIT (community version).
- `@angular/cdk` is the one extra runtime dependency (peer of PrimeNG 21). Recorded in CLAUDE.md and ADR-001.
- Bundle budget raised (documented in ADR-001): PrimeNG plus the Aura preset exceeds the template default.
- Prettier does not format hand-written Markdown, `docs/`, `.claude/` or `.vscode/`; `endOfLine: auto` avoids CRLF/LF conflicts between Windows and CI.

### AI-assistance notes

- Generated by Claude: all configuration, the smoke test, the CI workflow, the doc edits and this log.
- Reviewed by the person: the plan (approved with the three corrections: `@angular/cdk`, pinned PrimeNG, `angular-eslint@21`), the budget decision
  (option "raise budgets"), the `/review` result and the explanation. The person asked the follow-up questions about budgets and the inactive button.
- A critical review (`/review`) found no must-fix items. Four cheap findings were fixed; the rest were deliberately deferred (see below).

### Known limitations

- CI has never run on GitHub.
- Aura's default green may fail the 4.5:1 text contrast; to be measured when the teal preset is mapped (Phase 1b).
- `let-row` in `p-table` templates is probably typed `any`; to be handled in Phase 3.
- `darkModeSelector: false` was not tested with the OS in dark mode.
- No `.gitattributes`; mixed line endings are possible.
- README is still the Angular CLI boilerplate (first real README is planned for Phase 2).

### Next small task

Push the branch and open a PR only when asked, to see the first CI run. Then Phase 1b (app shell, design tokens, domain, data) after the person's go.

---

## 2026-12-09 - Phase 1b part 1: App shell and routing

**Branch:** `feature/app-shell` (local only, not pushed). Started from `main` after PR #1 had been merged by the person.

### Implemented

- `AppShell` (`src/app/layout/app-shell/`): dark sidebar with exactly Dashboard and Components, topbar with a "Demo data · fictional" label,
  skip link, responsive off-canvas menu below 900 px (Escape, backdrop and navigation close it; focus moves in and returns to the menu button).
- Design tokens in `src/styles/_tokens.scss`, base styles in `src/styles.scss`, teal PrimeNG preset in `src/app/core/plantops-preset.ts`.
- Lazy routes `/dashboard`, `/components`, `/components/:id` (placeholder pages), redirect `/` to `/dashboard`, `**` not-found page.
- Per-route document titles ("Dashboard · PlantOps") via route `title` and `PageTitleStrategy`; `withComponentInputBinding()` binds `:id`.
- Removed the Phase 1a PrimeNG smoke test (button/table) and the obsolete `app.html`/`app.scss`.
- Contrast: measured with a throwaway script (not committed). White on the documented primary `#0f8b7e` was 4.19:1 and muted text on the page
  background 4.03:1, both below 4.5:1, so the tokens were adjusted (see ADR-008 and `docs/DESIGN_REFERENCE.md`).

### Commands run and results

| Command | Result |
|---|---|
| `npm run lint` | All files pass |
| `npm run format:check` | Passes |
| `npm test` | 4 test files, 17 tests passed (first run: 2 failures caused by the test setup, fixed in the spec) |
| `npm run build` | Succeeds, no budget warnings; initial 403.5 kB raw (91.9 kB transferred), four lazy page chunks |
| `npx ng build --base-href /plantops-dashboard/ --output-path <scratch dir>` | Succeeds; `<base href="/plantops-dashboard/">` present in the output |
| `npm start` + browser check | Redirect, titles, deep link `/components/CMP-042`, not-found, desktop (1280 px) and 390 px layouts, menu open/Escape, keyboard order: no console errors |

CI was **not** run on GitHub (nothing pushed).

### Bug found during the browser check

On opening the menu, focus stayed on the menu button: with `transition: visibility 0.2s` the drawer was still hidden in the first frame, so
`focus()` was ignored. Fixed by switching visibility immediately on open and with a delay on close.

### Decisions

ADR-008: custom CSS drawer (no `p-drawer`), teal preset with adjusted primary for contrast, custom `TitleStrategy`, route-param binding to signal inputs.
The person approved the plan including the three small decisions (custom drawer, demo label, custom title strategy).

### AI-assistance notes

- Generated by Claude: all code, tests, SCSS and docs of this part.
- Reviewed by the person: the plan before implementation (approved as proposed). The person ran `/review` and asked for its fixes to be applied
  "as preferred"; the person has not yet confirmed the result in their own browser.
- German `/explain` write-ups were saved by Claude outside the repository (`01_Phase-1a_...` and `02_Phase-1b-Teil-1_...` in the person's
  Explanations folder) at the person's request; they are not part of the repo.

### Known limitations

- Focus is not trapped inside the open menu (the page behind it is inert; Escape, backdrop and focus return are implemented).
- No focus management or announcement on route changes (planned for the Phase 5 accessibility pass).
- At phone width the open menu (18 rem) covers the topbar menu button, which is still a Tab stop while the menu is open, so its focus ring is not
  visible there. Found while visualising the tab order; the person decided not to act on it for now, so it is not fixed.
- Not tested: real screen readers, Safari/Firefox, dark-mode OS setting, browser zoom.
- CI not yet run on GitHub for this branch.
- Pages are placeholders; domain, data service and `APP_TODAY` are part 2 of Phase 1b.

### Review fixes (after `/review` of this part)

- Verified that each of the first three commits builds and passes its tests, using a scratch copy of the repository outside the project folder
  (a first attempt with a `node_modules` junction was invalid and was redone).
- While the menu is open, `<main>` is `inert`; the menu closes when the viewport becomes wide. Checked in the browser: with the menu open, three
  Tab presses cycled menu link, menu link, menu button and skip link without entering the page content; widening the window closed the menu.
- New `src/styles/tokens.spec.ts` checks the contrast of the token pairs (reads `_tokens.scss` with `node:fs`; `src/node-fs.d.ts` declares the one
  function used, so no `@types/node` was added). `?raw` imports are not supported for SCSS by the Angular test builder.
- `withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })`; the active nav link no longer changes its font weight.
- Test clean-ups: focus-into-menu, inert, close-on-widen and Escape-while-closed tests added; misleading test name fixed; negative smoke-test assertions removed.
- Deliberately not done: route-change focus/announcement (Phase 5), skip-link edge case when opened in a new tab (low impact).
- Result: `npm run lint` all pass, `npm run format:check` passes, `npm test` 5 files / 39 tests passed, `npm run build` succeeds (initial 407.8 kB raw).

### Next small task

Phase 1b part 2: models, pure domain functions with tests, `APP_TODAY`, mock JSON in `public/mock-api/`, `DataService` with loading/error/retry.
