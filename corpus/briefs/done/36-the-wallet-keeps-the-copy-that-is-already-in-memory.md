# Task 36: The wallet keeps the copy that is already in memory

**Depends on:** Task 31, whose model and replay this changes.

**Builder:** Sonnet: two lines, a test and one line of a model.

**Before you start:** run `brief-board guide`.

Filed 2026-12-22 by the builder of Task 31. The model found the path and a test replayed it on the real code.

## Context

`load` in `bots/discord/src/gambling/wallet.ts` reads `wallets.json` once and keeps it in memory. While the first read
runs there is nothing in memory, so a second command reads the file too.

1. Right after a start, two commands come at the same moment, and both start to read.
2. The first one gets its copy, puts it in memory, adds 50 coins and saves.
3. The second one gets its copy, from before the change, and puts it in memory in place of the first.
4. The next save writes the second copy, and the 50 coins are gone from the file.

A command that only looks, such as `/coins balance` or `/top`, can be the second one.

**What it costs a player:** a change they saw confirmed is gone. It needs two commands within a few milliseconds of each
other, on the first use of the wallet after a start.

## Decisions

All settled. None is open.

- **The copy that is in memory first stays:** `state ??= …` in the two places where `load` sets it. The second command
  then goes on with the first one's copy.
- **No shared promise for the read.** Reading the file twice costs nothing, and a failed read would need a rule of its
  own.

`Wallet.fixed.cfg` of `verify-wagers` is this fix, and it holds. It was also tried in a copy of the code: both changes
were in the file.

## Files you OWN

- `bots/discord/src/gambling/wallet.ts`
- `bots/discord/src/gambling/wagers.replay.test.ts`, the test that starts with "the wallet"
- `.claude/skills/verify-wagers/`
- `docs/discord/gambling/README.md`, only if a sentence of "Wallet model" is still wrong after the fix
- `corpus/`

## Files you must NOT touch

- The commands
- `bots/discord/data/`, and the running bot

## What to do

1. Change the two lines.
2. Take `failsToday(250, 300)` out of the test.
3. Follow "When a finding is fixed" in the skill's `SKILL.md`: `Wallet.today.cfg` gets `FirstCopyStays = TRUE`, and a
   config with `FALSE` stays to break the rule.

## Acceptance

- `npm run check` exits 0, with the replay's test as a plain test.
- `node vendor/house-style/bin/check-models.mjs run verify-wagers` gives the recorded result for every config.

## Outcome (2026-12-22)

Built in the commit ending in "(brief 36)". `load` in `gambling/wallet.ts` sets `state` with `??=` in both places, so a
read that ends second keeps the copy that is already there.

In `verify-wagers`, `Wallet.today.cfg` has `FirstCopyStays = TRUE` and holds, and the new `Wallet.second-copy.cfg` keeps
`FALSE` and still breaks the rule. The wallet's replay is a plain test: with the old lines it saved 250, not 300. The
sentence under "Wallet model" in `docs/discord/gambling/README.md` is right after the fix and stays.

**Checks.** `check:fast`, the replay file (9 of 9) and `check-models.mjs run verify-wagers` pass. The full
`npm run check` ran after brief 37. Not run in Discord.

**Owner:** deploy from vps-deploy (`node cli.ts just-a-bot server`).
