# CLAUDE.md

## Project
PlantOps - Asset & Component Lifecycle Dashboard. A portfolio project (fictional data only) that demonstrates modern
Angular frontend work for an industrial spare-parts / obsolescence context. It is NOT affiliated with any company.
**Scope is deliberately small ("Lite"): about 5 short sessions. Do not add features beyond the brief; propose cuts rather than extensions.**
Read `docs/PRODUCT_BRIEF.md` (what), `docs/IMPLEMENTATION_PLAN.md` (order of work), `docs/DESIGN_REFERENCE.md` (visuals)
and `docs/DECISIONS.md` (why) before planning any work.

## The person you work with
- A senior C#/C++ desktop developer (WPF, WinUI3, Qt) who is NEW to web development and learning from this code.
- AI-first workflow: you write most of the code, the person reviews, runs and understands it.
- Chat explanations: German. Everything inside the repository: English (code, comments, UI text, docs, commits, tests).
- Compare web concepts to WPF/C# concepts when explaining (component = view + code-behind, service + DI, etc.).

## Stack (do not change without asking)
- Angular 21 (standalone components, signals, zoneless, new control flow `@if/@for`), TypeScript strict, SCSS.
- PrimeNG 21 + `@primeuix/themes` + `primeicons`. PrimeNG 21 is the last MIT release line - do NOT upgrade to PrimeNG 22.
- Node 24. Unit tests: use whatever runner the CLI configured (Vitest by default in Angular 21) - inspect, do not swap.
- `@angular/cdk` 21 is also allowed: it is a required peer dependency of PrimeNG 21.
- No other runtime dependency (no chart libraries, no CSS frameworks, no state libraries) without explaining why and getting approval.

## Working rules
1. Plan first, then implement ONE small vertical slice. List files you intend to touch before editing.
2. Follow `docs/IMPLEMENTATION_PLAN.md` phase by phase. Do not start the next phase unprompted.
3. Always inspect before assuming: read `package.json`, `angular.json`, installed package versions and the official docs
   for the installed version. Never copy config from another major version.
4. After every change run: `npx ng build` and the unit tests in non-watch mode. Report exact commands and results.
5. Keep business rules (lifecycle alerts, overdue/stale logic) in pure, tested TypeScript functions or services - never in templates.
6. Never infer lifecycle status from dates. Status is a stored field. Only `lastVerifiedAt` is stored (no verification history).
7. Never use the real current date in logic: inject the `APP_TODAY` token (fixed demo date 2026-12-08) so tests are deterministic.
8. Components: standalone, `ChangeDetectionStrategy.OnPush`, `inject()` for DI, `input()/output()` signal APIs, typed everything, no `any`.
9. Accessibility: semantic HTML, labelled form controls, visible focus, keyboard operable, status never conveyed by colour alone.
10. Fictional data only. No secrets, no personal data, no third-party logos/screenshots/code, no copied company assets.
11. Do not modify unrelated files. No large refactors without asking.

## Git workflow
- `main` is always green. Work on `feature/<name>` branches, one per phase or sub-feature.
- Conventional Commits in English: `feat:`, `fix:`, `test:`, `docs:`, `build:`, `ci:`, `chore:`, `refactor:`.
- Commit small, coherent steps. Do NOT push, merge or open PRs unless the person asks in that moment.
- When asked for a PR description: what/why, screenshots for UI changes, how it was tested, AI-assistance note.

## Definition of done (per phase)
Build passes, tests pass, feature works in the browser, empty/loading/error states handled, README/docs updated if behaviour changed,
and the person received a German explanation (`/explain`) plus a session log entry (`/wrap-up`).

## Slash commands in `.claude/commands/`
`/explain` (German walkthrough + 5 quiz questions), `/review` (critical review, no edits), `/wrap-up` (session log + German learning summary).
