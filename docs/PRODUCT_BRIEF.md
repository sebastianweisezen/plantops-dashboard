# Product Brief - PlantOps (Lite scope)

**Tagline:** Keep production running - know which components are running out.

A lightweight web application for a *fictional* manufacturing company. Maintenance and engineering staff use it to
spot components that are approaching end of life (obsolescence), see which assets are affected, review replacement
candidates and check how fresh the lifecycle information is. All data is fictional demo data served from static JSON.

**Scope note:** The project is deliberately small (about 5 short sessions). Anything not listed under "Pages" is out of scope.

## Users
- **Maintenance manager** - wants to see at a glance where action is needed.
- **Maintenance engineer** - researches affected assets and replacement candidates and records notes.

## Goals
1. Show which assets need attention (health overview).
2. Detect components with lifecycle risk (NRND, End of Life, Discontinued) and the assets they affect.
3. Show components whose lifecycle information has not been verified recently.

## Out of scope (state this honestly in the README under "Possible next steps")
Assets and Maintenance pages, maintenance tasks, backend, database, authentication/roles, real integrations, CSV import,
reports, settings, notifications, verification history, i18n, native app. Docker is an optional last step.

## Pages and routes (all lazy-loaded)
| Route | Page |
|---|---|
| `/dashboard` | KPI cards, asset health donut, lifecycle alerts |
| `/components` | Searchable, filterable, sortable, paginated component table |
| `/components/:id` | Lifecycle info, affected assets, replacement candidates, notes form |
| `**` | Not-found page |

Navigation shows exactly: Dashboard, Components. `/` redirects to `/dashboard`.

## Data model (TypeScript, English names)
```ts
type LifecycleStatus = 'active' | 'nrnd' | 'end-of-life' | 'discontinued'; // display: Active, NRND, End of Life, Discontinued
type AssetStatus = 'operational' | 'needs-attention' | 'critical';          // display: Operational, Needs attention, Critical
type Priority = 'low' | 'medium' | 'high';                                   // asset criticality
type Compatibility = 'high' | 'review' | 'low';

interface Component {
  id: string; name: string; description: string; manufacturer: string; partNumber: string; category: string;
  lifecycleStatus: LifecycleStatus;
  eolAnnouncedOn?: string;   // ISO date
  eolDate?: string;          // ISO date
  lastVerifiedAt: string;    // ISO date - the ONLY verification info; no history
  informationSource: 'manufacturer-notice' | 'distributor-bulletin' | 'internal-review'; // label only, no URLs
}
interface Asset {
  id: string; name: string; facility: string; status: AssetStatus; criticality: Priority;
  componentIds: string[];    // installed components (affected assets are DERIVED from this)
}
interface ReplacementCandidate {
  componentId: string; candidateComponentId: string; compatibility: Compatibility; leadTimeWeeks: number;
}
interface ComponentNote { id: string; componentId: string; author: string; text: string; createdOn: string; } // in-memory only
```
Dates are ISO strings (`YYYY-MM-DD`) in JSON; parse at the edge. Compatibility is a *suggestion requiring engineering
review*, never an automatic approval - say so in the UI.

## Demo data (static JSON in `public/mock-api/`)
Hand-written, internally consistent, fictional: ~10 assets across 3 facilities, ~24 components (mix of all four lifecycle
statuses, at least 5 non-active, at least 3 with `lastVerifiedAt` more than 90 days before `2026-12-08`, one exactly 90 days
for a boundary test), ~6 replacement candidate links. Use fictional manufacturers and part numbers only.
Fixed demo "today": `2026-12-08` via `APP_TODAY`. Numbers on screen differ from the mockups (they are derived from the data) - that is intended.

## Derived values (pure functions, unit-tested, never hard-coded)
- `lifecycleAlerts` = components whose status is not `active`; breakdown counts per status.
- `affectedAssets(componentId)` = assets whose `componentIds` contain it.
- `isStale(component, today)` = more than 90 days since `lastVerifiedAt` (exactly 90 days is NOT stale).
- `assetHealthBreakdown` = counts per `AssetStatus` with percentages.
- `componentsTracked`, `assetsMonitored`, `facilityCount` (distinct facilities).

## Pages - behaviour
**Dashboard:** 4 KPI cards (Assets monitored, Components tracked, Lifecycle alerts with status breakdown, Not verified in 90+ days);
asset-health donut (SVG, no chart library) with legend; lifecycle alerts list (non-active components, most urgent first: End of Life, NRND, Discontinued;
each shows "Affects N assets" and links to the detail page).
**Components:** header KPIs (total, alerts, not verified 90+ days); search (name/part number/manufacturer), filters (lifecycle, manufacturer, facility),
sortable columns, pagination, row highlight for NRND/EOL, row click opens detail. Filter state lives in URL query params so links are shareable.
**Component detail:** header with status badge; fact cards; lifecycle information card with a warning panel for End of Life / NRND;
affected assets table; replacement candidates table with compatibility badge and the review disclaimer; **notes form**: author (required, 2-40 chars)
and text (required, 3-300 chars), clear English validation messages linked to the inputs, notes kept in local state only (labelled as lost on reload).
Unknown id -> clear not-found state.
**All pages:** loading skeleton, error state with retry (HTTP load can fail), empty state, usable at 390px width, keyboard accessible.

## Acceptance criteria (global)
- `npx ng build` (production), lint and unit tests pass locally and in GitHub Actions.
- All UI text, data, identifiers and docs in English.
- No `any`, no business logic in templates, no hard-coded KPI numbers.
- App works under a sub-path (GitHub Pages base href).
- README contains only features that really exist and lists the cuts under "Possible next steps".
