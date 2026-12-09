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

## ADR-007 - Lite scope (2026-12-08)
**Context:** The person has only a few days, working in parallel with other tasks. A finished small project is worth more than a large unfinished one.
**Decision:** Dashboard, Components list, Component detail (with a validated note form), CI and a live demo. No Assets/Maintenance pages, no Docker (optional last step), no GitLab/Capacitor.
**Consequences:** Forms are demonstrated by the note form; the Asset entity exists as data only (health donut, affected assets). Cuts are listed in the README under "Possible next steps".
