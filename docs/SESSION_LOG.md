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

## 2026-12-10 - Phase 1b part 2: Domain, demo data, DataService

**Branch:** `feature/domain-data`. Started from `main` after PR #2 (Phase 1b part 1) had been merged by the person.

### Implemented

- Models (`core/models/plantops.models.ts`) as in the product brief; `APP_TODAY` token (`core/app-today.token.ts`, default `2026-12-08`).
- Pure rule functions in `core/domain/`: `dates.ts` (UTC-safe ISO parsing, `daysBetween`), `lifecycle-rules.ts` (`lifecycleAlerts`, `lifecycleBreakdown`,
  `isStale`, `staleComponents`, 90-day threshold), `asset-rules.ts` (`affectedAssets`, `assetHealthBreakdown`, `componentsTracked`, `assetsMonitored`,
  `facilityCount`); test builders in `test-data.ts`.
- Demo data in `public/mock-api/`: 24 components (8 non-active: 3 End of Life, 3 NRND, 2 Discontinued), 10 assets in 3 facilities, 6 replacement
  candidates. Boundary cases: `CMP-008` is exactly 90 days past verification (not stale), `CMP-020` is 89 days, five components are stale, `CMP-008`
  is installed in no asset. All names and part numbers are fictional.
- `DataService` (`core/data/data.service.ts`): `forkJoin` over the three files, read-only signals, `status` / `loading` / `loaded` / `error`, `load()` and
  `retry()`, relative URLs. `provideHttpClient()` added to `app.config.ts`.

### Commands run and results

| Command | Result |
|---|---|
| `npm run lint` | All files pass |
| `npm run format:check` | Passes |
| `npm test` | 11 test files, 102 tests passed (63 new) |
| `npm run build` | Succeeds, no budget warnings; initial 426.21 kB raw (97.62 kB transferred) |
| Mutation check: `>` to `>=` in `isStale` (reverted) | 5 tests failed, as intended |
| `npx ng build --base-href /plantops-dashboard/` + a static server answering only under `/plantops-dashboard/` + temporary debug view | Browser showed `status=loaded components=24 assets=10 candidates=6`; the three JSON files were requested under `/plantops-dashboard/mock-api/`; no console errors. The debug view was removed again and is not in any commit |

CI was **not** run on GitHub for this branch yet.

### Decisions

ADR-009 (models, UTC date handling, token default, demo data shape, `DataService` states, known validation limit).

### AI-assistance notes

- Generated by Claude: all code, data, tests and docs of this part. The plan was approved by Claude itself, as the person asked for an unattended run
  of this one step.
- `/review` (by Claude, so not independent): no must-fix; one misleading test name fixed; record-level validation of the JSON and the `notes` signal of
  ADR-003 recorded as limitations/later work in ADR-009.
- The German explanation was saved outside the repository (`03_Phase-1b-Teil-2_Erklaerung.md` in the person's Explanations folder).

### Known limitations

- `DataService` checks that each response is an array, not each record; malformed records would fail later inside a rule.
- Error and retry were tested in unit tests only, not in the browser.
- `mock-data.spec.ts` pins the demo numbers, so editing the JSON (for example the Phase 2 "change one status" check) fails that test until reverted.
- No page uses the service yet; pages must call `load()`.

### Next small task

Phase 2: dashboard (KPI cards, SVG donut, lifecycle alerts, shared building blocks), then the GitHub Pages deployment.

## 2026-12-10 - Phase 2 (part 1): Dashboard

**Branch:** `feature/dashboard`. Started from `main` after PR #3 (Phase 1b part 2) had been merged by the person. The GitHub Pages deployment of
Phase 2 is a separate, second pass and is not part of this entry.

### Implemented

- Dashboard page (`pages/dashboard/`): four KPI cards (Assets monitored, Components tracked, Lifecycle alerts with breakdown, Not verified in 90+ days),
  asset-health donut with legend, lifecycle alert list (most urgent first, each card links to `/components/:id`, shows "Affects N assets" and a text
  note for stale verification), loading skeleton, error state with retry, empty states.
- `core/domain/dashboard-summary.ts` (`summarizeDashboard`) and `core/domain/text.ts` (`countLabel`): all numbers and labels are derived, none hard-coded.
- Shared blocks in `src/app/shared/`: `KpiCard`, `StatusBadge` (+ `badge-presentation.ts`), `DataCard`, `EmptyState`, `ErrorState` (PrimeNG `p-button`),
  `LoadingSkeleton` (PrimeNG `p-skeleton`), `DonutChart` (+ `donut-geometry.ts`).
- Chart colour tokens and a global `.visually-hidden` class; the contrast test covers the new tokens.
- Existing route/title specs now provide faked `HttpClient`, because the dashboard route loads data.

### Commands run and results

| Command | Result |
|---|---|
| `npm run lint` | All files pass (one `no-inferrable-types` error fixed on the way) |
| `npm run format:check` | Passes |
| `npm test` | 19 test files, 150 tests passed (48 new). First run: 2 failures, see below |
| `npm run build` | Succeeds, no budget warnings; initial 449.01 kB raw (104.10 kB transferred), `dashboard-page` lazy chunk 95.02 kB |
| `npm start` + browser check at 1440 px and 390 px | Data shown (10 assets, 24 components, 3 facilities, 8 alerts, 5 not verified); no horizontal overflow at 390 px; focus ring on an alert card; only console errors came from the deliberate 404 test below |
| Temporarily set `CMP-009` to `end-of-life` in the JSON and reloaded | Alerts went from 8 to 9 and the breakdown from 3 to 4 End of Life; reverted (`git status` clean for `public/`) |
| Temporarily hid `assets.json` and reloaded | Error state with "Try again"; clicking it sent a new request (1 to 2) and stayed in the error state while the file was missing; restored |

### Problems found

- Test run 1: the donut legend text was read as "Operational5 (50.0%)" because label and value had no text separator. That is also an assistive
  technology problem, so the template now has an explicit space.
- `ComponentFixture.setInput` does not exist in this Angular version; specs use `fixture.componentRef.setInput`.

### Decisions

ADR-010 (single summary function, badge union, SVG donut with legend as text alternative, PrimeNG only for skeleton and button, `PageHeader` deferred).

### AI-assistance notes

- Generated by Claude: all code, tests, styles and docs of this part. The plan was approved by Claude itself (the person asked for an unattended run).
- `/review` (by Claude, so not independent): no must-fix. Optional findings are listed under known limitations. No code changes resulted from the review
  beyond the legend fix found by the tests.
- The German explanation was saved outside the repository (`04_Phase-2-Dashboard_Erklaerung.md`).

### Known limitations

- Not compared pixel-wise with the mockup; the structure follows it, with the cuts listed in ADR-010 and `DESIGN_REFERENCE.md`.
- At 390 px the four KPI cards stack in one column (tall); two columns would be denser (optional).
- With zero components but some assets the alert card says "All tracked components are active" (edge case that the demo data cannot reach).
- Dates are shown as ISO strings ("2026-11-20"), not as relative or localized text.
- The dashboard header is inline; `PageHeader` will be extracted when the next page needs it.
- No real screen reader or other browser tested. CI not yet run for this branch on GitHub.
- Retry recovery was seen after a live reload, not after a click, because the dev server reloaded the page when the file was restored.

### Next small task

Phase 2, second pass: GitHub Pages deployment (`deploy.yml`, `404.html` fallback, base href), first README, then the person's one-time repository setting.

## 2026-12-10 - Fix: donut seam at 12 o'clock

**Branch:** `fix/donut-seam`, started from `main` after PR #4 (dashboard) had been merged by the person.

The person sent a Chrome screenshot of the dashboard in which a bit of the red (Critical) arc reached into the start of the green arc at 12 o'clock.
I could not reproduce it in the built-in browser (also not at 125% zoom), so the cause is **not confirmed**. The likely cause is the way the donut was
drawn: stroked circles with `stroke-dasharray`/`stroke-dashoffset`, where the last dash ends exactly at the closing point of a closed circle. Chrome's own
path length for the circle was 301.106 against the 301.593 assumed (2 pi r), so the dash maths did not match the renderer exactly either.

- Change: each segment is now an explicit SVG arc path (`M start A r r 0 large 1 end`); a single status is drawn as two half circles.
  `donutSegments` returns `fraction`, angles and `path` instead of dash values; the spec checks exact start and end points and the large-arc flag.
- Result: `npm run lint` all pass, `npm test` 19 files / 152 tests pass, `npm run build` succeeds (initial 449.01 kB raw). Rendering in the built-in
  browser is clean (three paths, one track circle).
- Not verified: the person's Chrome. The fix removes the suspected mechanism but was not shown to remove the artefact there; the person should look at
  the dashboard in that Chrome after merging. If the seam is still there, the next step is a screenshot at the same zoom and display scaling.
- Lesson: a pass in unit tests and in one browser does not cover renderer differences; SVG dash tricks on closed shapes are fragile.

## 2026-12-10 - Phase 2 (part 2): GitHub Pages deployment and first README

**Branch:** `feature/pages-deploy`, started from `main` after PR #5 (donut fix) had been merged by the person.

### Implemented

- `.github/workflows/deploy.yml`: runs after the `CI` workflow succeeded for a push to `main`, or manually; builds with the sub-path base href and
  deploys with the official Pages actions (ADR-011).
- `npm run build:pages` (`ng build --base-href /plantops-dashboard/`) with `postbuild:pages` running `scripts/spa-fallback.mjs` (copies `index.html`
  to `404.html`).
- `README.md` rewritten: description, live demo link, status table (done / not started), tech stack, getting started, scripts, architecture,
  deployment and the one-time repository setting. It does not claim the components list, detail page, screenshots or a licence.

### Commands run and results

| Command | Result |
|---|---|
| `npm run build:pages` | Succeeds; `404.html` is identical to `index.html` and contains `<base href="/plantops-dashboard/">` |
| `npm run lint`, `npm run format:check` | Pass |
| `npm test` | 19 files, 152 tests pass |
| `npm run build` | Succeeds; initial 449.01 kB raw (104.07 kB transferred) |
| Local server imitating GitHub Pages (only `/plantops-dashboard/` is served; unknown paths answer with `404.html` and status 404) + browser | Deep links `/plantops-dashboard/dashboard` and `/plantops-dashboard/components/CMP-001` render with the right titles; the dashboard loads all three JSON files under `/plantops-dashboard/mock-api/`; clicking an alert and reloading on `/components/CMP-002` works |

The workflow itself has **not** run on GitHub: nothing was pushed to `main` and I cannot trigger or read Actions runs from here.

### Repository settings the person must change

1. **Settings, Pages, Build and deployment, Source: GitHub Actions** (one time).
2. After merging this branch the `CI` run on `main` starts the deploy workflow, which fails at the Pages step if the setting was not yet switched on.
   Then start it from **Actions, Deploy to GitHub Pages, Run workflow** (branch `main`).
3. Expected URL: `https://sebastianweisezen.github.io/plantops-dashboard/`.

### Decisions

ADR-011.

### AI-assistance notes

- Generated by Claude: workflow, script, README and docs. Action versions and inputs were read from the upstream `action.yml` files, not from memory.
- `/review` (by Claude, so not independent): no must-fix; limitations below.
- The German explanation was saved outside the repository (`05_Phase-2-GitHub-Pages_Erklaerung.md`).

### Known limitations

- The deployment is untested on GitHub until the first run; the Pages-like server only imitates it.
- CI does not run the Pages build, so a failure of `build:pages` would first show in the deploy workflow.
- A manual run of the deploy workflow bypasses the CI gate (deliberate, for the first deployment).
- The implicit `/favicon.ico` request goes to the site root and returns 404 on a project site (harmless; the page's own icon link resolves correctly).
- No dashboard screenshot yet (the person takes it from the live site, then `docs/screenshots/dashboard.png` and a README link are added).

### Next small task

Phase 3: components list (`p-table`, search, filters, sorting, pagination, URL query parameters, header KPIs).

## 2026-12-10 - Phase 3: components list

**Branch:** `feature/components-list`, from `main` after PR #6 (Pages deployment).

### Implemented
- `core/domain/component-list.ts` (pure, tested): row derivation (asset count, facilities, staleness, urgency rank), search/filter, filter options, URL query parsing and writing, page clamping.
- `pages/components/components-page.*`: header KPIs, search, Lifecycle/Manufacturer/Facility selects, `p-table` with sortable columns and paginator (10 per page), status shown as text badge plus row tint, stale flag in words, clear-filters button, empty/loading/error states, live result count for screen readers.
- Shared `PageHeader` component, now also used by the dashboard.
- ADR-012 (URL as state).

### Commands and results
| Command | Result |
|---|---|
| `npm run lint` | Pass |
| `npm test` | 21 files, 207 tests pass |
| `npm run build` | Succeeds; initial 481.31 kB raw (112.04 kB transferred); lazy `components-page` chunk 515.61 kB raw (91.39 kB) |
| Browser (dev server) | `?status=nrnd` shows 3 rows, typing writes `q` to the URL and filters, narrow width scrolls the table sideways |

### Known limitations
- Sorting is not in the URL. Not checked in the browser: keyboard walk-through of the selects and paginator, screen-reader output.
- Lazy chunk is large because of `p-table` and `p-select` (not optimised).
- Row click is mouse-only convenience; the name link is the accessible path.

### Next small task
Phase 4: component detail page and notes form.

## 2026-12-10 - Phase 4: component detail and notes form

**Branch:** `feature/component-detail`, from `main` after PR #7 (components list). The plan asks for a short plan and approval first; the person had instructed to continue through the plan autonomously, so the plan was followed directly.

### Implemented
- `core/domain/component-detail.ts` (pure, tested): `findComponent`, `buildComponentDetail` (affected assets derived and sorted, candidates resolved and sorted, staleness, warning text for End of Life and NRND, source label).
- `core/domain/note-rules.ts` (pure, tested): trimmed 2-40 / 3-300 character rules, English messages, note creation, per-component newest-first list.
- `core/notes/notes.service.ts`: in-memory notes (signal).
- `pages/components/component-detail-page.*`: header with status badge, fact cards, lifecycle card with warning panel, affected assets table, replacement candidates table with compatibility badge and engineering disclaimer, notes form and list, loading/error/not-found states (the not-found view has an `h1` and a way back).
- README status table and the outdated live-demo sentence updated. ADR-013.

### Commands and results
| Command | Result |
|---|---|
| `npm run lint` | Pass |
| `npm run format:check` | Pass |
| `npm test` | 24 files, 260 tests pass |
| `npm run build` | Succeeds; initial 480.21 kB raw (110.19 kB transferred); lazy `component-detail-page` chunk 22.05 kB raw (6.15 kB) |
| Browser (dev server, narrow pane) | `/components/CMP-001` shows all cards; empty submit shows both messages, focus goes to Author, `aria-describedby`/`aria-invalid` set; a valid note appears, form clears, "Note added." shown; the note survives following a candidate link and going back; `/components/xyz` shows the not-found view; no console errors |

### Known limitations
- Not checked: screen-reader output, keyboard walk-through of the whole page, widths other than the narrow pane.
- Notes are lost on reload (by design, labelled in the UI).
- Replacement candidates that point to a missing component are skipped silently.

### Next small task
Phase 5: quality pass (`feature/final-polish`).

## 2026-12-10 - Phase 5 (part 1): quality pass

**Branch:** `feature/final-polish`, from `main` after PR #8. The plan says to report findings first and wait for approval; the audit was reported, the person answered "Fix all", then everything below was applied.

### Audit (1440, 1024, 768, 390 px; real Tab key presses; contrast measured from the tokens)
| # | Finding | Fix |
|---|---|---|
| 1 must-fix | Detail page 484 px wide at 390 px (wide tables stretched the grid tracks) | `.stack` uses `grid-template-columns: minmax(0, 1fr)` and `min-width: 0`; tables now scroll inside their own region. A first attempt with only `min-width: 0` was not enough and was re-measured. |
| 2 | Very long unbroken names overflowed alerts and headings | `overflow-wrap: anywhere` on `h1`, `h2`, alert names and list name links |
| 3 | List name links 21 px high | Vertical padding, now 28 px |
| 4 | Thin 1 px focus outline on sortable headers | 2 px app-wide focus ring |
| 5 | Unknown id kept the title "Component detail" | Title is the component name or "Component not found" once data is loaded |

### Commands and results
| Command | Result |
|---|---|
| `npm run lint` | Pass |
| `npm run format:check` | Pass |
| `npm test` | 24 files, 263 tests pass (3 new title tests) |
| `npm run build` | Succeeds; initial 480.33 kB raw (110.41 kB transferred) |
| Browser re-check | 390 px: detail page 390 px wide, also with a 114-character heading; dashboard with long alert names 390 px; 768 and 1440 px: no sideways scroll on any page; titles correct |

### Known limitations
- Screen reader not tested. Error and loading states were covered by unit tests, not re-triggered in the browser.
- The covered menu button focus flaw (Phase 1b) is still open by the person's decision.
- Contrast: every text pair measured at least 5:1; the amber chart colour is 3.19:1 as a graphic (values are also given as text).

### Next small task
Phase 5 part 2: final README, licence, secret scan (`feature/readme`).

## 2026-12-10 - Phase 5 (part 2): final README, licence, secret scan

**Branch:** `feature/readme`, from `main` after PR #9 (quality pass).

### Implemented
- Final `README.md`: description, live demo, screenshots, features, tech stack, getting started, scripts, architecture (folders, data flow, rule functions, `APP_TODAY`), deployment, AI-assisted workflow, scope and limitations, possible next steps (everything that was cut), licence.
- `LICENSE` (MIT, 2026, Sebastian Weise). The licence covers the own code; packages keep their licences.
- `docs/screenshots/{dashboard,components,component-detail}.png`: taken with headless Chrome (1440 px wide) from the local dev server, so they match the code in this branch.

### Secret and personal-data scan (working tree and all 54 commits)
| Check | Result |
|---|---|
| Secret-like words (`password`, `secret`, `token`, `apikey`, `bearer`, `authorization`) in the tree | Only design tokens, `APP_TODAY` (`InjectionToken`) and the Pages permission `id-token: write`. No credentials. |
| Key shapes (AWS, GitHub tokens, `sk-`, Slack, private-key headers) in the tree and in every revision | 0 hits |
| Tracked `.env`, key, certificate or credential files, ever, in history | None |
| Absolute local paths (`C:\Users`, `D:\`, `AppData`, local folder names), tree and history | None |
| Email addresses in file contents, tree and history | None |
| URLs in the tree | `localhost`, Angular and TypeScript docs, Microsoft links in `.vscode`, the live demo. No CDN, font or tracking URLs. |
| `.vscode/mcp.json` | Only the Angular CLI MCP server started with `npx`; no keys |
| Git author metadata | **Finding:** 45 of 54 commits carry the personal address `sebi_weise@web.de` as author and committer; 9 use the GitHub noreply address. Commit metadata is public on a public repository. Not rewritten (that would need a force-push); see below. |
| Third-party assets | `public/favicon.ico` is the default Angular CLI icon. `docs/design-reference/*.png` are AI-generated mockups with fictional content. No third-party logos, screenshots, fonts or copied code found. Icons and fonts come from the MIT-licensed npm packages `primeicons` and `primeng`. |

### Commands and results
| Command | Result |
|---|---|
| `npm run lint`, `npm run format:check` | Pass |
| `npm test` | 24 files, 263 tests pass |
| `npm run build` | Succeeds; initial 480.33 kB raw (110.42 kB transferred) |
| README local links | All 8 targets exist |

### Open decisions for the person
- Whether to switch `git config user.email` to the GitHub noreply address for future commits (no change made here). Existing commits would only change with a history rewrite and force-push, which was not done.
- Whether to replace the default Angular favicon with an own icon.
- GitHub "About" box: description and topics (Angular, TypeScript, PrimeNG) must be set in the repository settings by the person.

### Next small task
Optional: Docker (`feature/docker`). Docker is not installed on this machine, so the image build would be checked in CI only.

## 2026-12-10 - Optional: Docker setup

**Branch:** `feature/docker`, from `main` after PR #10 (README).

### Implemented
- `Dockerfile` (multi-stage: Node 24 build, unprivileged Nginx 1.31 serving `dist/plantops-dashboard/browser`; health check), `nginx.conf`, `.dockerignore`, `docker-compose.yml` (port 8080).
- `.github/workflows/docker.yml`: builds and starts the container with Compose and smoke-tests `/`, `/components/CMP-001` (must be 200 and contain the app), `/mock-api/components.json` and a missing `.js` file (must be 404). Separate from `ci.yml` so it cannot block the Pages deployment.
- README: a short Docker section; Docker removed from "Possible next steps". ADR-014.
- Output directory taken from the actual build (`dist/plantops-dashboard/browser` exists after `npm run build`); image tags confirmed on Docker Hub (`node:24-alpine`, `nginxinc/nginx-unprivileged:1.31-alpine`).

### Commands and results
| Command | Result |
|---|---|
| `npm run format:check` | Pass (includes the new YAML and README) |
| `npm run lint`, `npm test`, `npm run build` | See the final run below |
| `docker build` / `docker compose up` | **Not run:** Docker is not installed on this machine |

### Known limitations
- The Dockerfile, the Nginx configuration and the workflow are **unverified until the `Docker` workflow has run on GitHub**. The first run may fail and need a fix.
- The Nginx configuration was not syntax-checked locally.
- The workflow only runs when image-relevant files change.

### Next small task
Look at the result of the `Docker` check on the pull request before merging; fix if red.
