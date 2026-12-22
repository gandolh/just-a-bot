# Task 33: Exports nobody uses go

**Depends on:** task 31, which reads the same bot, only if both are built at the same time.

**Builder:** Sonnet: deletions with a check after each.

**Before you start:** run `brief-board guide`.

Filed 2026-12-22 by an improvements sweep over the estate's repos. The code was read again before filing. Line numbers
are from that day.

## Context

Thirteen exported names in the bot appear nowhere but in their own file, most of them in the RPG. They go.

Found on 2026-12-22 by listing every export and searching the repo for its name, tests included:

- `bots/discord/src/clock/timezones.ts`: `getTimezone`
- `bots/discord/src/img/templates/_styles.ts`: `memeTextSquare`
- `bots/discord/src/rpg/items.ts`: `itemLabel`, `isArmor`
- `bots/discord/src/rpg/trade.ts`: `sideOf`, `toggleItem`
- `bots/discord/src/rpg/world.ts`: `MS_PER_TICK`, `TICKS_PER_SECOND`, `flushWorld`, `lootAt`, `findOpenCell`,
  `statsFor`, `Terrain`

## Decisions

All settled. None is open.

- **Delete the code, or only the word `export`** where the same file uses the name.
- **`flushWorld` is looked at twice:** if the shutdown should write the world and doesn't, that is a finding for the
  outcome note, not a repair here.
- **`rpg-buttons.ts` isn't split here.** The Watch list has it.

## Files you OWN

- The files above

## Files you must NOT touch

- `bots/discord/src/gambling/`

## What to do

1. For each name, search the whole repo again, then delete.
2. Follow what becomes unused because of it, one level down.

## Acceptance

- None of the names is left, except where the file itself uses it.
- `npm run check` exits 0. Nothing to deploy on its own.

## Outcome (2026-12-22)

Built in the commit ending in "(brief 33)". Each of the thirteen names was searched again, appeared only in its own file
and was used by nothing there, so the code is deleted. One level down, `terrainAt`, `isWalkable` and `entityAt` in
`world.ts` were used only by `findOpenCell` and went with it.

**`flushWorld`:** no finding. The shutdown in `index.ts` writes the worlds with `flushAllWorlds`.

**Left:** `void MessageFlags;` at the end of `commands/blackjack.ts` keeps an unused import alive. It is not an export, and
the file is not one this brief owns.

**Checks.** `npm run check` exits 0 with 5 + 146 tests, after briefs 38, 32 and 33. Nothing to deploy on its own.
