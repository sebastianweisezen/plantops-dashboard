---
description: Critical review of the latest change - findings only, no edits
---
Review the latest change critically (scope: $ARGUMENTS, default: `git diff main...HEAD`). Do NOT modify any files.

Check: correctness and edge cases, TypeScript strictness (no `any`), business logic leaking into templates, component size and duplication,
signals/OnPush usage, accessibility (labels, focus, keyboard, contrast, colour-only status), responsive behaviour, loading/error/empty states,
test quality (meaningful assertions, boundary cases), compliance with CLAUDE.md and docs/PRODUCT_BRIEF.md, language rules (English in repo).

Report in English as a table or list: severity (must-fix / should-fix / optional), file:line, problem, impact, suggested fix.
Be honest about things you are unsure about. End with a short German summary (3-5 sentences) for the person.
