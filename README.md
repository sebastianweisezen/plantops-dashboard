# PlantOps

A small Angular dashboard for tracking lifecycle risk of plant components (obsolescence) and the assets they affect.
It is a portfolio project for a **fictional** manufacturing company. All data is invented, and the project is not affiliated with any company.

**Live demo:** <https://sebastianweisezen.github.io/plantops-dashboard/>
(updated automatically after every merge into `main`; see [Deployment](#deployment))

> Work in progress. This README lists only what exists today. See [Status](#status).

## Status

| Area | State |
|---|---|
| App shell: sidebar, topbar, responsive menu (390 px and up), lazy routes, document titles, not-found page | Done |
| Dashboard: four KPI cards, asset-health donut (SVG), lifecycle alerts linking to component pages, loading, error and empty states | Done |
| Domain rules (lifecycle alerts, stale verification after 90 days, affected assets, asset health) and demo data loaded over HTTP | Done |
| Components list: search, lifecycle/manufacturer/facility filters, sortable columns, pagination, filter state in the URL | Done |
| Component detail: lifecycle information, affected assets, replacement candidates, not-found state, notes form with validation (notes are kept in memory only) | Done |
| Screenshots, final README, licence | Not started |

## Tech stack

Angular 21 (standalone components, signals, zoneless), TypeScript (strict), SCSS, PrimeNG 21 with `@primeuix/themes`, Vitest, ESLint and Prettier,
GitHub Actions. No chart library: the donut is a small SVG component.

## Getting started

Requires Node 24.

```bash
npm ci
npm start
```

Then open <http://localhost:4200/>.

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Development server with live reload |
| `npm run build` | Production build into `dist/plantops-dashboard/browser` |
| `npm run build:pages` | Production build for GitHub Pages: base href `/plantops-dashboard/` and a `404.html` copy of `index.html` for deep links |
| `npm test` | Unit tests, single run |
| `npm run lint` | ESLint |
| `npm run format:check` | Prettier check (`npm run format` fixes) |

## Architecture in short

- `src/app/core/domain/`: business rules as pure, unit-tested functions. Nothing date-dependent uses the real clock: "today" is the injection
  token `APP_TODAY`, fixed to `2026-12-08` for the demo, so numbers and tests are deterministic.
- `src/app/core/data/`: `DataService` loads the demo JSON from `public/mock-api/` with `HttpClient` and exposes read-only signals plus loading,
  error and retry state. The URLs are relative so the app also works under a sub-path.
- `src/app/shared/`: small reusable UI blocks (KPI card, status badge, data card, donut chart, empty, error and loading states).
- `src/app/pages/` and `src/app/layout/`: lazy-loaded pages and the app shell.
- `docs/`: product brief, implementation plan, design reference, decisions (ADRs) and the session log.

## Deployment

The app is published to GitHub Pages by `.github/workflows/deploy.yml`. It runs after the `CI` workflow (lint, format check, tests, production
build) has succeeded for a push to `main`, builds with `npm run build:pages` and deploys the result. It can also be started by hand from the Actions tab.

One-time repository setting: **Settings, Pages, Build and deployment, Source: GitHub Actions**. Until this is switched on, the deploy workflow
fails at its Pages step; start it again from the Actions tab afterwards.

GitHub Pages serves static files only, so a reload on a deep link such as `/plantops-dashboard/components/CMP-001` is answered with `404.html`,
a copy of `index.html`, and the Angular router then shows the right page. The browser receives HTTP status 404 for that first response, which
is harmless for users.

## Notes

- Fictional data only. Part numbers and manufacturers are invented.
- Lifecycle status is stored data; it is never derived from dates. Only the last verification date is stored.
