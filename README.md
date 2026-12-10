# PlantOps

**Keep production running - know which components are running out.**

PlantOps is a small Angular dashboard for tracking the lifecycle risk of plant components (obsolescence): which parts are
approaching end of life, which assets are affected, which replacement candidates exist and how fresh the information is.

It is a portfolio project for a **fictional** manufacturing company. All data is invented, and the project is not affiliated
with any company.

**Live demo:** <https://sebastianweisezen.github.io/plantops-dashboard/>
(rebuilt automatically after every merge into `main`; if you see an old version right after a release, reload once)

| Dashboard | Components |
|---|---|
| ![Dashboard with KPI cards, asset health donut and lifecycle alerts](docs/screenshots/dashboard.png) | ![Component list filtered to NRND](docs/screenshots/components.png) |

![Component detail with lifecycle information, affected assets, replacement candidates and notes form](docs/screenshots/component-detail.png)

## Features

- **Dashboard:** four KPI cards (assets monitored, components tracked, lifecycle alerts, components not verified in 90+ days), an asset
  health donut drawn as SVG, and a list of lifecycle alerts that link to the component pages.
- **Components list:** search by name, part number or manufacturer; filters for lifecycle status, manufacturer and facility; sortable
  columns; pagination (10 per page). Search, filters and page live in the URL, so a filtered view can be shared and survives a reload.
- **Component detail:** lifecycle information with a warning panel for End of Life and NRND, affected assets (derived from the assets, not
  stored), replacement candidates with a compatibility badge and an engineering-review note, and a clear not-found view for unknown ids.
- **Notes form:** reactive form with validation (author 2-40 characters, note 3-300 characters, spaces alone do not count). Messages are
  linked to their fields. Notes are kept in memory only and are lost on reload; the page says so.
- **Loading, error (with retry) and empty states** on every data-driven page.
- **Responsive** from 390 px phones to desktop (checked at 390, 768, 1024 and 1440 px).
- **Accessibility measures:** semantic HTML, labelled controls, visible keyboard focus, status always shown as text and never by colour
  alone, text contrast of at least 4.5:1 (checked by a unit test), live region for the result count of the list.

## Tech stack

Angular 21 (standalone components, signals, zoneless change detection, new control flow), TypeScript (strict), SCSS, PrimeNG 21 with
`@primeuix/themes`, Vitest, ESLint, Prettier, GitHub Actions and GitHub Pages. No chart library and no state library.

## Getting started

Requires Node 24.

```bash
npm ci
npm start
```

Then open <http://localhost:4200/>.

### Docker (optional)

```bash
docker compose up --build
```

Then open <http://localhost:8080/>. The multi-stage `Dockerfile` builds the app with Node 24 and serves the static files with Nginx
(`nginx.conf` falls back to `index.html` for deep links such as `/components/CMP-001`). The image runs as a non-root user and listens on port 8080.
The setup is checked by the `Docker` GitHub Actions workflow (image build, start with Compose, smoke test of the start page, a deep link and the demo
data). It has not been run on the author's machine, because Docker was not available there.

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Development server with live reload |
| `npm run build` | Production build into `dist/plantops-dashboard/browser` |
| `npm run build:pages` | Production build for GitHub Pages: base href `/plantops-dashboard/` and a `404.html` copy of `index.html` for deep links |
| `npm test` | Unit tests, single run (24 files, 263 tests at the time of writing) |
| `npm run lint` | ESLint |
| `npm run format:check` | Prettier check (`npm run format` fixes) |

CI (`.github/workflows/ci.yml`) runs lint, format check, tests and the production build on every pull request and every push to `main`.

## Architecture

```text
src/app/
  core/
    models/      TypeScript types (Component, Asset, ReplacementCandidate, ComponentNote)
    domain/      business rules as pure, unit-tested functions
    data/        DataService: loads the demo JSON and exposes read-only signals
    notes/       NotesService: in-memory notes
  shared/        small reusable UI blocks (KPI card, status badge, donut chart, states, page header)
  layout/        app shell: sidebar, top bar, responsive menu
  pages/         lazy-loaded pages: dashboard, components, component detail, not found
public/mock-api/ demo data (components, assets, replacement candidates) as static JSON
docs/            product brief, implementation plan, design reference, decisions (ADRs), session log
```

- **Data flow:** `DataService` loads the three JSON files with `HttpClient` (`forkJoin`) and exposes signals plus a load state
  (`idle`, `loading`, `loaded`, `error`) and `retry()`. Pages derive what they show with `computed()` from those signals. The URLs are relative,
  so the app also works under a sub-path such as GitHub Pages.
- **Rule functions:** lifecycle alerts, stale verification (more than 90 days), affected assets, asset health, list filtering and URL parsing,
  and note validation are pure functions in `core/domain/`. Templates only display values.
- **`APP_TODAY`:** nothing date-dependent uses the real clock. "Today" is the injection token `APP_TODAY`, fixed to `2026-12-08` for the demo, so
  numbers and tests are deterministic.
- **Stored, not derived:** lifecycle status is stored data and is never inferred from dates. Only the last verification date is stored.
- **Decisions** are recorded in [`docs/DECISIONS.md`](docs/DECISIONS.md); [`docs/SESSION_LOG.md`](docs/SESSION_LOG.md) lists what was done in each session.

## Deployment

`.github/workflows/deploy.yml` publishes the app to GitHub Pages. It runs after the `CI` workflow has succeeded for a push to `main`,
builds with `npm run build:pages` and deploys the result. It can also be started by hand from the Actions tab. For a fork, set
**Settings, Pages, Build and deployment, Source: GitHub Actions** once.

GitHub Pages serves static files only, so a reload on a deep link such as `/plantops-dashboard/components/CMP-001` is answered with `404.html`,
a copy of `index.html`, and the Angular router then shows the right page. The browser receives HTTP status 404 for that first response, which
users do not notice. GitHub Pages lets browsers cache the start page for about 10 minutes, so right after a release an open or
cached tab can still run the previous version until it is reloaded.

## AI-assisted development workflow

This project was built with Claude Code (Anthropic) as an AI pair: Claude wrote most of the code, tests and documentation, and I (the repository owner) planned the
scope, reviewed the results, ran the app and decided what to merge.

- **How it worked:** one small vertical slice per branch, with a written plan first ([`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md)),
  rules in [`CLAUDE.md`](CLAUDE.md) (stack, tests, accessibility, fictional data only), and a pull request per slice.
- **How the results were checked:** every slice had to pass lint, formatting, unit tests and the production build, plus a look in the browser.
  Business rules sit in pure functions so they can be tested on their own. CI runs the same checks on GitHub.
- **What this does not mean:** the AI's own review is not an independent review, and some things were not verified. See the limitations below.
  Decisions and corrections (for example a donut rendering fix and a mobile overflow fix) are documented in the session log.

## Scope and limitations

- Deliberately small: three pages plus a not-found page. Demo data is static JSON; there is no backend and no persistence.
- Notes live in memory only and are lost on reload.
- Sorting is not stored in the URL; only search, filters and page are.
- Replacement candidates that point to a missing component are skipped silently.
- Not tested with a screen reader; keyboard focus was checked, but not every flow end to end. Automated accessibility tooling was not used.
- The demo date is fixed (`APP_TODAY`), so "not verified in 90+ days" is relative to 2026-12-08, not to the real date.
- Design mockups in `docs/design-reference/` are AI-generated visual references that show fictional content only. They are not used in the app.

## Possible next steps

Everything below was cut on purpose to keep the scope small:

- Assets page and Maintenance page, maintenance tasks
- Backend and database, authentication and roles
- Real integrations, CSV import, reports, settings, notifications
- Verification history (only the last verification date is stored today)
- Internationalisation
- GitLab CI as an alternative pipeline
- A native shell with Capacitor
- Editing components and managing replacement candidates in the UI
- Reloading automatically when a new version is deployed while a tab is open

## License

The code in this repository is released under the [MIT License](LICENSE). The demo data is fictional. Third-party packages keep their own licenses.
