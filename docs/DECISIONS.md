# Architecture Decisions

Short ADRs. Add a new entry whenever a meaningful decision is made. Format: context, decision, consequences.

## ADR-001 - Angular 21 with PrimeNG 21 (2026-12-08)
**Context:** Angular 22 is the newest major (released June 2026), but PrimeNG 22 moved to the PrimeUI licence (free Community
licence with eligibility terms, licence-key mechanism). PrimeNG 21 remains MIT and targets Angular 21, which is in LTS until mid-2027.
**Decision:** Use Angular 21 + PrimeNG 21 for a stable, permissively licensed, mutually compatible stack.
**Consequences:** Not the very latest versions; upgrading to Angular 22 / PrimeNG 22 is a documented future step.
Code follows patterns that are also the Angular 22 defaults (standalone, signals, zoneless, explicit OnPush).

**Verified on 2026-12-09 (Phase 1a):** npm `latest` for `primeng` is 22.1.6, so always install `primeng@21` explicitly; the newest
21.x is 21.1.10 (`v21-stable`) and its `LICENSE.md` grants the MIT licence for community versions. PrimeNG 21 has a required peer
dependency on `@angular/cdk` ^21, which is therefore the one additional runtime dependency. Tooling is pinned to the Angular 21
line (`angular-eslint@21`). Installed: Angular 21.2.x, Vitest 4.1.x, TypeScript 5.9.x, Node 24, npm 11.
The PrimeNG 22 licence terms described above were not re-verified.

**Bundle budget (Phase 1a):** With PrimeNG and the Aura preset the initial bundle is about 993 kB raw (about 190 kB transferred),
which exceeded the Angular template default of 500 kB warning / 1 MB error. The production budget for `initial` was raised to
1.5 MB warning / 2 MB error so the limit still guards against accidental growth without failing on PrimeNG's normal size.

## ADR-002 - No backend; static JSON via HttpClient (2026-12-08)
**Context:** Real frontends talk to HTTP APIs, but a backend would distract from the frontend focus.
**Decision:** Serve fictional JSON from `public/mock-api/` and load it through `HttpClient` in a data service. Loading, error and retry states are therefore real.
**Consequences:** Swapping in a real REST API later only touches the data service. Edits (notes) are in-memory and reset on reload.

## ADR-003 - Signals for state, pure functions for rules (2026-12-08)
**Decision:** The data service exposes read-only signals (`components`, `assets`, `notes`, `loading`, `error`); derived values use `computed()`;
business rules are pure functions in `core/domain/` with unit tests. No external state library.
**Consequences:** Easy to test and to explain; templates stay free of logic.

## ADR-004 - Deterministic "today" (2026-12-08)
**Decision:** Date-dependent rules take `today` from an injection token `APP_TODAY` (fixed to 2026-12-08 for the demo).
**Consequences:** Stable demo data and deterministic tests; the token can later be bound to the real clock.

## ADR-005 - No chart library (2026-12-08)
**Decision:** The asset-health donut is a small SVG component. **Consequences:** No chart.js dependency, smaller bundle, a little more own code.

## ADR-006 - Lifecycle status is data, not derived (2026-12-08)
**Decision:** `lifecycleStatus` is stored per component; only `lastVerifiedAt` is stored for verification. No verification history is simulated.
**Consequences:** Mirrors how manufacturer-provided lifecycle data behaves; avoids misleading derived claims.

## ADR-008 - App shell: CSS drawer, teal preset, title strategy (2026-12-09)
**Context:** Phase 1b part 1 needs a responsive shell, a teal theme and per-route document titles.
**Decision:**
- Below 900 px the sidebar is an off-canvas menu implemented with plain CSS and a signal (no `p-drawer`). It closes on Escape, backdrop
  click and navigation; focus moves into the menu on open and back to the menu button on Escape; closed menu links are not focusable.
- PrimeNG uses `definePreset(Aura, …)` with a teal primary scale. The primary token was darkened from `#0f8b7e` (4.19:1 with white) to
  `#0d7a6f` (5.21:1), and muted text from `#6b7a90` to `#5b6b80` (5.03:1 on the page background). Design tokens live in `src/styles/_tokens.scss`.
- Document titles use route `title` plus a small `TitleStrategy` that renders "<page> · PlantOps".
- Route parameters are bound to signal `input()`s with `withComponentInputBinding()`.
**Consequences:** No extra dependency and a small bundle. While the menu is open, `<main>` is `inert` (the topbar button stays operable so the
menu can be closed), the menu closes when the viewport becomes wide (`matchMedia`), and Escape, backdrop and focus return are covered.
Focus is not trapped inside the menu itself; the document's browser chrome stays reachable. If a stricter modal behaviour is needed later, switch to `p-drawer`.
A contrast test (`src/styles/tokens.spec.ts`) reads `_tokens.scss` so that token changes cannot silently drop below WCAG AA.

## ADR-009 - Domain rules, demo data and data service (2026-12-10)
**Context:** Phase 1b part 2 adds the models, the business rules and the data loading that every page builds on.
**Decision:**
- Models are in `core/models/plantops.models.ts` exactly as in the product brief. The interface `Component` keeps the brief's name; files that also
  use Angular's `Component` decorator import it under an alias.
- Rules are pure functions in `core/domain/` (`lifecycle-rules.ts`, `asset-rules.ts`, `dates.ts`). Dates stay `YYYY-MM-DD` strings and are parsed to UTC
  midnight at the edge, so day counts do not depend on time zone or daylight saving. Malformed dates throw.
- `APP_TODAY` is an `InjectionToken<string>` with a root-level default of `2026-12-08`; tests provide other values.
- Demo data is three hand-written files in `public/mock-api/` (`components.json`, `assets.json`, `replacement-candidates.json`): 24 components,
  10 assets, 3 facilities, 6 replacement candidates. It includes one component exactly 90 days past verification (not stale), five stale ones, and an
  alert component installed in no asset.
- `DataService` loads the three files with `forkJoin`, exposes read-only signals plus `status` (`idle | loading | loaded | error`), `loading`, `loaded`
  and `error`, and offers `load()` (once, or again after an error) and `retry()`. URLs are relative (`mock-api/...`) so a sub-path base href works.
- `lifecycleAlerts` sorts End of Life, NRND, Discontinued; percentages in `assetHealthBreakdown` are exact and rounded only for display.
**Consequences:**
- Pages must call `load()` (it is idempotent). The `notes` signal named in ADR-003 is added in Phase 4, when the form exists.
- The service only checks that each response is an array, not each record. That is acceptable for trusted static files; a real API would need a
  record-level schema check.
- `mock-data.spec.ts` pins the expected demo numbers and fails when the JSON is edited. This is intended: it documents the values the dashboard shows.

## ADR-010 - Dashboard and shared building blocks (2026-12-10)
**Context:** Phase 2 builds the first real page and the blocks later pages reuse.
**Decision:**
- All dashboard figures come from one pure function, `summarizeDashboard(components, assets, today)` in `core/domain/`; the page only wraps it in a
  `computed()` and the template displays values. Text helpers (`countLabel`) are pure functions as well.
- `StatusBadge` takes a discriminated union (`{ kind: 'lifecycle' | 'asset' | 'priority' | 'compatibility', value }`) because "high" has opposite
  meanings for priority (bad) and compatibility (good). Label and tone live in `badge-presentation.ts`; the label is always visible text.
- The donut is plain SVG: one stroked arc path per status (`donut-geometry.ts`, unit-tested). A first version used dash patterns on circles and showed a seam artefact at 12 o'clock in Chrome (see the session log), so the arcs are explicit paths. The legend beside it is the text
  alternative; the SVG has `role="img"` with a label. Chart colours are separate tokens (`--color-chart-*`, 3:1 against the surface, tested).
- Loading uses PrimeNG's `p-skeleton` inside a status region with a screen-reader label, errors use `p-button` for "Try again"; everything else is
  small own components (`KpiCard`, `DataCard`, `EmptyState`, `ErrorState`, `LoadingSkeleton`, `DonutChart`).
- The page calls `DataService.load()` in its constructor; the service keeps the data, so returning to the page does not reload.
- Dropped from the mockup, as in `DESIGN_REFERENCE.md`: greeting, date picker, "Add asset", maintenance panel, trend text, "N days ago". The alert
  list shows "Last verified <ISO date>" and a text note when verification is older than 90 days.
**Consequences:** `PageHeader` is not extracted yet (the dashboard header is inline); it will be built when a second page needs it. Percentages are
rounded to one decimal for display, so they may not add up to exactly 100.0%. Any test that mounts the dashboard route needs `HttpClient` providers.

## ADR-011 - GitHub Pages deployment (2026-12-10)
**Context:** Milestone M1 needs a public live demo. GitHub Pages serves static files under `/<repository>/` and has no server-side routing.
**Decision:**
- `deploy.yml` is triggered by `workflow_run` of the `CI` workflow, only when it succeeded for a **push** to `main` (so lint, format check, tests and the
  production build have passed and a pull request can never deploy), and by `workflow_dispatch` for manual runs (needed once after the repository
  setting is switched on). It deploys exactly the commit CI checked (`head_sha`). Actions used: `checkout@v7`, `setup-node@v7`, `configure-pages@v6`,
  `upload-pages-artifact@v5`, `deploy-pages@v5` (latest majors on 2026-12-10, inputs checked in their `action.yml`).
- The Pages build is `npm run build:pages` = `ng build --base-href /plantops-dashboard/`; npm's automatic `postbuild:pages` hook runs
  `scripts/spa-fallback.mjs`, which copies `index.html` to `404.html` so deep links and reloads work. The script is Node, not `cp`, so it also runs on Windows.
- The data URLs are relative (ADR-009), so nothing else depends on the base path.
**Consequences:** The browser gets HTTP 404 for the first response of a deep link (the page works). The deployment is only verified locally
with a server that imitates Pages (sub-path, `404.html` fallback) until the first real run. A manual run skips the CI gate by design. CI does not
build with the Pages base href; a failure of that build would only show up in the deploy workflow.

## ADR-012 - Component list state lives in the URL (2026-12-10)
**Context:** The list has search, three filters, sorting and pagination; filtered views should be shareable and survive a reload.
**Decision:** Search, status, manufacturer, facility and page are query parameters (`q`, `status`, `manufacturer`, `facility`, `page`). The router binds them
to signal inputs (`withComponentInputBinding`); the page keeps no copy of its own. Changing a filter navigates, and the new URL flows back in.
`parseComponentQuery` (pure, tested) falls back to defaults for invalid values; `clampPage` keeps a stale page inside the data. Typing in the search box
replaces the history entry instead of adding one per keystroke. Sorting stays inside `p-table` (not in the URL) to keep scope small.
Facility filter: components have no facility of their own, so it matches components installed in at least one asset of that facility.
**Consequences:** Back/forward and shared links work. A sort choice is lost on reload. The table row is clickable for mouse users; the name link is the keyboard path.

## ADR-013 - Notes form: reactive form, pure rules, in-memory service (2026-12-10)
**Context:** Phase 4 needs a validated form (author 2-40, note 3-300 characters) and notes without a backend.
**Decision:** The form is a typed reactive form. The rule itself is the pure function `textError` (trimmed value, so spaces alone are "required"); a thin
validator wraps it and `errorMessage` produces the English text, so every rule is tested without Angular. Messages appear after a field was touched or after
the first submit, are linked with `aria-describedby` and `aria-invalid`, and an invalid submit moves focus to the first invalid field. Notes live in
`NotesService` (a root singleton with a signal): they survive navigation but not a reload, and the UI says so. Affected assets are derived with
`affectedAssets`, never stored.
**Consequences:** No persistence by design. A new note gets its id from a counter and its date from `APP_TODAY`, so tests are deterministic.

## ADR-014 - Optional Docker setup (2026-12-10)
**Context:** The plan lists Docker as an optional last step. Docker is not installed on the development machine, so the image cannot be built locally.
**Decision:** Multi-stage `Dockerfile` (`node:24-alpine` builds, `nginxinc/nginx-unprivileged:1.31-alpine` serves; both tags were looked up on Docker Hub),
`nginx.conf` with an `index.html` fallback, long caching only for hashed build files and no-cache for `index.html` and the demo data, `.dockerignore`
and `docker-compose.yml` (port 8080). Verification is a separate workflow, `docker.yml` (Compose build, start, smoke test of `/`, a deep link, the demo
JSON and a missing `.js` file that must be 404). It is separate from `ci.yml` so that a Docker problem cannot block the GitHub Pages deployment, which waits for CI only.
The Docker build uses the plain `npm run build` (base href `/`), not the Pages build.
**Consequences:** Until the `Docker` workflow has run green, the setup is unverified. The workflow only runs when files that affect the image change.
Image tags are pinned to minor versions, so base-image updates need a manual bump.

## ADR-007 - Lite scope (2026-12-08)
**Context:** The person has only a few days, working in parallel with other tasks. A finished small project is worth more than a large unfinished one.
**Decision:** Dashboard, Components list, Component detail (with a validated note form), CI and a live demo. No Assets/Maintenance pages, no Docker (optional last step), no GitLab/Capacitor.
**Consequences:** Forms are demonstrated by the note form; the Asset entity exists as data only (health donut, affected assets). Cuts are listed in the README under "Possible next steps".
