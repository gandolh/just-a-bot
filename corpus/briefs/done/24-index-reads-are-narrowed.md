# Task 24: Indexed reads are narrowed

**Depends on:** nothing.
**Builder:** Sonnet.
**Before you start:** run `brief-board guide` (the repo's `CLAUDE.md` says so).

Filed 2026-12-11 from [todos/the-rules-and-flags-left-lowered-for-now.md](../../todos/the-rules-and-flags-left-lowered-for-now.md),
its `tsconfig.base.json` and `eslint.config.mjs` items.

## Context

`tsconfig.base.json` has `noUncheckedIndexedAccess: false` where the house default
(`vendor/house-style/tsconfig.base.json`) is `true`. With it on, `npm run typecheck` reports 161 errors in 40 files
(checked 2026-12-11), each an indexed read (`xs[i]`, `record[key]`, a regex match group, a tuple destructure) that
may be `undefined`. The biggest areas: `commands/rpg-buttons.ts` (23), `commands/blackjack2.ts` (20),
`trivia/api.ts` (13), `rpg/locationui.ts` (9).

`eslint.config.mjs` carries a `just-a-bot/until-unchecked-index-access` block that turns
`@typescript-eslint/no-unnecessary-type-assertion` off, because without the flag the rule calls every `!` on an indexed
read unnecessary and its fix strips them. When the flag is on, the block goes.

## Decisions

All settled, none open. These are the controller's calls, 2026-12-11.

- Fix each compiler error by narrowing: a guard (`if (x === undefined) ...`), a destructure with a default where today's
  code already treats absence as a default, or `.at()` / `?.` where the surrounding code already copes with `undefined`.
- No new `!` in source: the vendored house config makes `@typescript-eslint/no-non-null-assertion` an error there.
  Tests follow the vendored test-file override as it stands.
- Behaviour for present values never changes. Where today's code would throw a `TypeError` on a missing entry, the guard
  throws an `Error` with a plain message saying what was missing, unless the function already has a defined "not found"
  path (return `null` / `undefined`, a reply with an error message), which it then uses.
- Work by compiler output: run `npm run typecheck`, fix file by file, rerun. A helper only if the repo already has one
  or the same shape repeats ten times or more in one area, named plainly and put with that area's helpers.
- Existing `!` that the re-enabled rule flags as unnecessary are removed by the rule's own autofix
  (`eslint --fix --rule` limited to that rule), then the diff is read.
- Tests keep their meaning; a test changes only where its own indexed reads need narrowing.

## Steps

1. Set `noUncheckedIndexedAccess` to `true` in `tsconfig.base.json`; remove the `until-unchecked-index-access` block
   from `eslint.config.mjs`.
2. Narrow the errors area by area (typecheck after each area).
3. Autofix the now-unnecessary `!`; read the diff.
4. Prettier on the touched files, then `npm run check` once.
5. In the todo, mark the two items with this brief.

## Files you OWN

- `tsconfig.base.json`, `eslint.config.mjs`, and the source and test files the compiler names.
- The closeout: outcome note, `corpus/log.md`, the todo.

## Files you must NOT touch

- `bots/discord/.env`, ever. Never run the bot or anything that calls `loadEnv()`.

## Acceptance

- [ ] `noUncheckedIndexedAccess` is `true` and the eslint block is gone.
- [ ] `npm run check` exits 0; `npm run corpus:lint` passes.
- [ ] End move `ready_for_deploy`.

## Owner steps

- `node cli.ts just-a-bot server` from vps-deploy. No `discord:register`: no command text changes.

## Outcome (2026-12-11)

Built in `3537b70`. `noUncheckedIndexedAccess` is on and the eslint block is gone. The 161 errors (40 files) are fixed:
30 guards throw an `Error` with a plain message, about 40 use a default or `?.`/`??` (destructure defaults for button
ids and regex groups, `?? null`/`?? ""`), none adds a `!`. Where a defined not-found path existed (unknown duel, trade,
session or guild id from a button) the id defaults to `""` and takes that path. New `hubLocation(world)` in
`rpg/locations.ts` replaces `buildLocations(world).plaza`. The rule found no unnecessary `!`; it found four unnecessary
`as` casts, which were removed. Tests: tuple type for the jukebox playlist, `assert.ok` narrowing, no meaning changed.
