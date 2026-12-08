# Implementation Plan (Lite)

About 5 short sessions (roughly 2 hours each, spread over a few days; this is an estimate). One phase = one `feature/*` branch = reviewable commits.
After each phase: build + lint + tests green, `/review`, `/explain` for the person, `/wrap-up`, then STOP and wait. Never start the next phase unprompted.
For each phase: first present a short plan (files, steps, acceptance criteria) and wait for approval.
If a phase turns out too big for one session, propose a sensible split instead of rushing.

Milestone **M1** = end of Phase 2: public repo, CI, live demo of the dashboard. The person may apply for the job at this point.

## Phase 0 - Preparation (done by the person)
Tools installed, empty public GitHub repo exists, Angular workspace created and pushed, handoff files copied into the repo (one docs commit on main), Claude Code logged in. The repo folder path has no spaces or square brackets.

## Phase 1 - Setup, shell, data, tests (may take two sittings: 1a/1b)
**1a Scaffold and quality gates**
- The person already created the Angular 21 workspace with `ng new` (routing, SCSS, no SSR, default test runner) and pushed it. Verify it; do not create another workspace.
- PrimeNG 21 + `@primeuix/themes` + `primeicons`, configured for the installed version from the official docs; smoke test with a button and a table.
- ESLint (`ng add angular-eslint`, explain first) and Prettier; scripts `lint`, `format:check`, `test` (non-watch), `build`.
- Copy `CLAUDE.md`, `docs/`, `.claude/commands/`; `.gitignore` incl. `learning/`.
- GitHub Actions `ci.yml`: on push/PR run `npm ci`, lint, tests (non-watch), production build. Check output paths in `angular.json`.
**1b Shell, domain, data**
- `AppShell` (sidebar with Dashboard/Components, topbar, responsive menu), design tokens, PrimeNG preset mapped to teal, lazy routes (placeholders), not-found.
- `core/models`, `core/domain` (pure rule functions), `APP_TODAY` token, JSON in `public/mock-api/`, `DataService` with signals + loading/error/retry via `HttpClient`.
- Unit tests for every rule in PRODUCT_BRIEF "Derived values", including boundary cases.
**Done when:** CI green on GitHub, all routes reachable and deep-linkable, tests green, data loads under a sub-path base href.

## Phase 2 - Dashboard + live demo (M1)
- `KpiCard`, `StatusBadge`, `DataCard`, `DonutChart` (SVG), dashboard page per DESIGN_REFERENCE; loading/error/empty states.
- GitHub Pages workflow `deploy.yml` (runs after checks, correct base href for the repo name); document the one-time repo setting.
- First README version with one screenshot in `docs/screenshots/`.
**Done when:** dashboard resembles the reference, all numbers derived, live URL works.

## Phase 3 - Components list
- `p-table` with search, filters (lifecycle, manufacturer, facility), sorting, pagination; filters synced to URL query params; row highlight; header KPIs.
- Tests: filtering function, query-param parsing.
**Done when:** shareable filtered URLs work; empty state for no results.

## Phase 4 - Component detail and notes form
- `/components/:id`: fact cards, lifecycle card + warning panel, affected assets, replacement candidates + disclaimer, not-found state.
- Notes form (reactive form): author and text with validation and accessible error messages; notes in local state.
- Tests: unknown id, affected-assets derivation, form validation (each field, length limits), adding a note.
**Done when:** reachable from dashboard alerts and the table; reload on the detail URL works.

## Phase 5 - Finish
- Quick checks: 390px width in DevTools, keyboard-only walk-through, contrast, long text; fix what is found. Run `/review` across the app.
- README (English): what/why, screenshots, live demo link, features (only real ones), tech stack, getting started, scripts, tests, architecture overview,
  AI-assisted workflow (honest), scope and limitations, **possible next steps** (the cuts), licence (MIT for own code).
- Secret scan (`git grep`, check history), no personal data, asset licences, tidy `docs/SESSION_LOG.md`.
**Done when:** a stranger can run the project in under two minutes using only the README.

## Optional (only if time remains, in this order)
1. Dockerfile (Node build -> Nginx) + `nginx.conf` with SPA fallback + `docker-compose.yml` on port 8080; verify the output dir from `angular.json`.
   If Docker Desktop is unavailable, validate the image build in CI and say so in the README.
2. Assets page. 3. Global search. 4. Playwright smoke test. (GitLab CI / Capacitor: only if validated; otherwise list as next steps.)

## Cut order if time is short
Optional items -> Phase 5 polish (keep README and secret scan) -> Phase 4 replacement candidates table. Never cut: tests, CI, README, M1 deployment.
