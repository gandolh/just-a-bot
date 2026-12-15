# Task 29: The docs site drops TypeDoc

**Depends on:** nothing.

**Builder:** Sonnet: a dependency out, and the lines and links that named its pages.

**Before you start:** run `brief-board guide`.

Filed 2026-12-15 from the todo [typedoc-keeps-minimatch-10](../../todos/typedoc-keeps-minimatch-10.md).

## Context

`npm audit` reports two moderate findings, both `minimatch` 10.2.6 nested under `typedoc` 0.28.20
(GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4), accepted in the todo. No 10.x carries the fixes, and typedoc 0.28.20,
the newest (2026-07-05), breaks on minimatch 11.

On 2026-12-15, typedoc 0.28.20 on minimatch 11.0.13 was run against this repo's `docs-site/typedoc.json` (output to
a scratch folder): it failed in `expandGlobs` with `mini.matchOne is not a function`. typedoc's own glob calls
`matchOne` whenever it walks into a subfolder, so an override can't work here. No more widely used generator
replaces it (Microsoft's API Extractor is heavier and made for libraries). Asked the same day, the owner chose to
drop typedoc (rejected: waiting for a typedoc release, keeping it in some repos).

What goes is the generated `@bots/shared` reference at `/just-a-bot/docs/reference/`. The pages rendered from the
corpus and the diagrams stay.

| Where | Today | To |
|---|---|---|
| `docs-site/package.json` | `typedoc` 0.28.20; `"ref": "typedoc"`; `docs` runs `npm run ref` | all three go |
| `docs-site/typedoc.json` | the settings | deleted |
| `docs-site/.gitignore:9-10` | `static/reference/` and its comment | the entries go |
| `docs-site/sidebars.ts:53-56` | the "@bots/shared (TypeDoc) ↗" link and the comment above it | both go; the "Reference and state" group keeps Status and Change log |
| `corpus/wiki/status.md:14-16` | "`npm audit` shows 2 moderate findings under typedoc, accepted in the todo" | `npm audit` reports 0; typedoc dropped on the owner's call, 2026-12-15 |

## Decisions

All settled. None is open.

- **typedoc goes, with everything that exists only for it.** Nothing replaces the reference.
- **`npm uninstall typedoc --workspace docs-site`**, so the lockfile drops it and the nested minimatch 10.
- **The group's label stays "Reference and state"**, with the two pages left in it. Renaming it is not this brief.
- **`vendor/house-style/` is a generated copy**: its changelog keeps naming typedoc.
- **History stays.** Done briefs and past log entries keep naming TypeDoc.

## What to do

1. The table's edits, and `npm uninstall typedoc --workspace docs-site`.
2. `npm ls minimatch` shows no 10.x, and `npm audit` reports 0.
3. `git grep -n -i "typedoc\|/reference/" -- ':!corpus/briefs/done' ':!corpus/log.md' ':!package-lock.json' ':!vendor'`
   finds nothing that describes today.
4. `npm run docs --workspace docs-site` builds, and `docs-site/dist/` has no `reference/` folder.
5. `npm run check`. Never run a script that loads the root `.env`.

## Files you OWN

- The files and lines in the table, `package-lock.json`
- `corpus/log.md` (the todo is already marked promoted)

## Files you must NOT touch

- The bots, `shared`, every other dependency, `.env`, `vendor/`
- Done briefs and past log entries

## Acceptance

- `npm audit` reports 0, and `npm ls minimatch` lists no 10.x.
- Step 3's grep finds nothing current; `npm run docs --workspace docs-site` exits 0.
- `npm run check` exits 0 with the same test count as before.
- The outcome names the owner step: `node cli.ts just-a-bot-docs deploy` from vps-deploy.
- `npm run corpus:lint` is clean.

## Outcome (2026-12-15)

Built in `ee286ae`. typedoc, `ref`, `typedoc.json`, the `static/reference/` ignore and the sidebar link are gone;
`npm uninstall typedoc --workspace docs-site` dropped 14 lockfile entries, all typedoc's own (no other dependency
touched). `npm ls minimatch` lists 3.1.5 and 11.0.13 only, `npm audit` reports 0, and the docs build exits 0 with no
`reference/` folder in `dist/`. `npm run check` passes with the same count as before: 5 tests in 1 file (shared) and
131 in 28 files (discord). Owner step: `node cli.ts just-a-bot-docs deploy` from vps-deploy. Note: a stale generated
`static/reference/` folder from earlier builds was deleted locally (it would have shown as untracked once its
ignore line went).
