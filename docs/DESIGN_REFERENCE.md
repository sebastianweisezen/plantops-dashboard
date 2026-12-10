# Design Reference

Visual direction lives in `docs/design-reference/` (`dashboard.png`, `components.png`, `component-detail.png`,
or the PDF `UI_Design_Reference.pdf`). They are references, not pixel specs, and not to be embedded as images in the app.
**Read all images before writing UI code.** Where this file and the images disagree, this file wins.

## Look and feel
Calm, light enterprise UI with a dark navigation sidebar; teal as the primary accent; dense but readable tables; generous card radius and soft borders.
Desktop-first, fully usable at 390px width (sidebar collapses to a menu button; tables scroll horizontally or reflow).

## Tokens (define once as CSS custom properties in `src/styles/_tokens.scss`; map PrimeNG preset primary to teal)
| Token | Approx. value |
|---|---|
| `--color-nav-bg` | `#13233a` |
| `--color-primary` | `#0d7a6f` (was `#0f8b7e`, which gives only 4.19:1 with white text) |
| `--color-bg` | `#f4f6fa` |
| `--color-surface` | `#ffffff` |
| `--color-border` | `#e3e8ef` |
| `--color-text` | `#14243a` |
| `--color-text-muted` | `#5b6b80` (was `#6b7a90`, which gives only 4.03:1 on `--color-bg`) |
Status colours (always pair with a text label, never colour alone):
Active = green, NRND = amber, End of Life = red, Discontinued = grey. Asset health: Operational green, Needs attention amber, Critical red.
Priority badges: High red, Medium amber, Low grey. Compatibility: High green, Review amber, Low grey.
Chart colours for graphics (donut segments): `--color-chart-success #15803d`, `--color-chart-warning #d97706`, `--color-chart-danger #dc2626`
(at least 3:1 against `--color-surface`; the legend always names the status in text).
Verify text/background contrast >= 4.5:1; adjust the approximate values if needed.

## Shared building blocks (build once, reuse)
`AppShell` (sidebar + topbar + outlet), `PageHeader` (breadcrumb, title, subtitle, actions), `KpiCard`, `StatusBadge` (typed by union),
`DataCard` (titled card), `EmptyState`, `ErrorState`, `LoadingSkeleton`, `DonutChart` (SVG).
Use PrimeNG for: `p-table` (sort/paginate), `p-select`/`p-multiselect`, `p-dialog`, `p-button`, `p-inputtext`, `p-datepicker`, `p-toast`, `p-skeleton`, `p-tag` (styled as badge).

## View notes (deviations from the mockups)
- **Sidebar:** Dashboard and Components only (two entries; no Assets/Maintenance pages in the Lite scope). Product name "PlantOps" with a simple self-made logo mark.
- **Topbar:** global search navigates to `/components?q=...` (stretch). Omit "Help center"; notifications bell and user menu are decorative - omit unless time remains. If a fictional user chip is shown, label it clearly as demo.
- **Dashboard:** "Upcoming maintenance" panel is dropped (no maintenance data); the 4th KPI card is "Not verified in 90+ days". Drop the date picker and "Add asset" button. Greeting may stay ("Good morning") with the fictional name. Trend text such as "+3.2% vs last month" must be removed (no history data exists).
- **Components:** drop "Import CSV". "Add component" is optional (stretch). Footer shows real "Showing x-y of n".
- **Component detail:** "Edit component" dropped. "Add note" = small reactive form (author + text, validated), local state only. Affected assets are listed in the table (names link nowhere in Lite). "Manage candidates" link omitted. Keep the engineering-review disclaimer text.
- Mock numbers (128 assets, 1,642 components) are NOT reproduced; counts come from the demo data.
