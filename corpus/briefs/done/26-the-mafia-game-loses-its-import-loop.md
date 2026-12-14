# Task 26: The mafia game loses its import loop

**Depends on:** nothing.

**Builder:** Opus: timers that survive a restart run through this code, and the game has no tests.

**Before you start:** run `brief-board guide`. Never run or register the bot: the local `.env` is production's.

## Context

The mafia game's command, its day and night phases and its messages import each other in a circle, held together by imports that happen while the game runs. It works, but the load order matters and the "no cycles" rule is only a warning in this repo. This brief puts the parts in one direction, with tests around the timers first, and makes the rule an error again. The owner asked for the leftover lint work on 2026-12-12.

## What is there (read 2026-12-12)

`npx depcruise bots --config .dependency-cruiser.cjs --output-type err` reports three cycles, all of `commands/mafia.ts`, `mafia/phases.ts` and `mafia/dm.ts` (under `bots/discord/src/`):

- `phases.ts` imports `dm.ts` for `postToThread` and `sendNightActionDms`; `dm.ts` imports `phases.ts` at run time in `handleNightDone` and `handleDayDone`.
- `commands/mafia.ts` imports `phases.ts`; `phases.ts` imports the command at run time for `armLobbyExpiry`, when `rearmMafiaTimers` (called by `index.ts` at start) finds a saved lobby.

## Decisions

All settled. None is open.

- **One direction:** command → lobby → phases → dm → render, roles, store.
- **`handleNightDone` and `handleDayDone` leave `dm.ts`.** Nothing calls them, so they are deleted.
- **The lobby becomes `mafia/lobby.ts`:** `armLobbyExpiry`, `lobbyExpire`, `launchGame`, `launchClaimedGame` and `refreshLobbyMessage` move there from the command, unchanged.
- **`rearmMafiaTimers` moves to `mafia/rearm.ts`**, which may import both the lobby and the phases. `index.ts` imports it from there.
- **No dynamic import is left in the game.** Each becomes a normal one.
- **Nothing a player sees changes**: no text, button, timing or saved-file change.

## Files you OWN

- `bots/discord/src/commands/mafia.ts`, `bots/discord/src/mafia/**`, the one import in `bots/discord/src/index.ts`
- `bots/discord/src/mafia/*.test.ts` (new)
- `.dependency-cruiser.cjs`
- `corpus/todos/the-rules-and-flags-left-lowered-for-now.md` (its only item goes, so it closes), `corpus/wiki/status.md`, `corpus/log.md`

## Files you must NOT touch

- `bots/discord/.env`, `env.ts`, the other games, the saved game's format

## Steps

1. Tests first, with a fake client, a temporary data folder and a fake clock: a lobby that expires with too few players and with enough; a night that ends when everyone has acted; a day that ends on its deadline; and `rearmMafiaTimers` for a saved lobby, day and night, each with time left and with none. They pass on today's code.
2. Move the functions, a commit per move.
3. Delete the `no-circular` override in `.dependency-cruiser.cjs`.

## Acceptance

- The depcruise command above reports no violation, and `grep -rn "await import" bots/discord/src/mafia bots/discord/src/commands/mafia.ts` finds nothing.
- The new tests pass before and after the moves.
- `npm run check` passes.

## Owner steps

- Deploy just-a-bot when no mafia game is running.

## Outcome (2026-12-14)

Built in six commits: `c3d43bf` the tests, `9ca47f5` `handleNightDone` and `handleDayDone` deleted, `3eb8748` the lobby
to `mafia/lobby.ts`, `6cd4fdf` `rearmMafiaTimers` to `mafia/rearm.ts`, `bbab228` the four run-time imports made
static, `6c5e3a9` the `no-circular` override dropped. The depcruise command reports no violation (155 modules), the
`await import` grep finds nothing, and a cycle added by hand now fails as an error.

- **Tests.** `bots/discord/src/mafia/timers.test.ts`, ten tests: the lobby closing short and full, a day ending on its
  deadline, a night ending once the mafia and the doctor have acted, and `rearmMafiaTimers` for a saved lobby, day and
  night with 30 seconds left and with none. They go through the command and its buttons with a fake client and a fake
  clock (`setTimeout` and `Date`), and read and seed the saved JSON files. They passed on the old code, after each
  move and in the gate. Three deliberate breaks (lobby at 30 s, doctor ignored, a rearmed day given a full day) each
  failed a test.
- **The temporary data folder** is the store's own `bots/discord/data/mafia`, inside the copy `test:clean` makes: the
  store fixes its folder from its own path, and a seam only for the tests was not added. A run by hand refuses to start
  if that folder exists, and removes what it made.
- **Beyond the brief's list.** `MIN_PLAYERS` and the `launching` claim moved with the lobby, because `launchGame` and
  `lobbyExpire` use them; the command reads the claim through `isLaunching` and imports `MIN_PLAYERS`. The phases now
  export `armDayTimer`, `armNightTimer`, `DAY_MS` and `NIGHT_MS` for `rearm.ts`. The test file's import of
  `rearmMafiaTimers` changed in the rearm commit; nothing else in it did.
- **Checks.** `npm run check` exits 0: 5 tests in `shared` (1 file) and 131 in `bots/discord` (28 files), up from 121.
  Nothing a player sees changed; no command text changed, so no `discord:register`.
- **Owner step.** `node cli.ts just-a-bot server` from vps-deploy, when no mafia game is running. Briefs 27 and 28
  change the same bot, so one deploy after 28 can cover 26 to 28.
