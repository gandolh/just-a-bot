# Task 35: A blackjack2 table takes one click at a time

**Depends on:** Task 34, whose guard this repeats.

**Builder:** Sonnet: one guard in two files, tests and two lines of a model.

**Before you start:** run `brief-board guide`.

Filed 2026-12-22 by the builder of Task 31. The model found the paths and tests replayed them on the real code.

## Context

`handleBlackjack2Button` in `bots/discord/src/commands/blackjack2.ts` checks the table, waits for the wallet's file, and
changes the table afterwards. A click that comes during the wait sees the table as it was.

| What happens | What it costs a player |
|---|---|
| The opponent presses Accept & ante twice. `table.started` is set after the write, so both take an ante | The opponent pays 20 for a seat of 10, and the second click deals new cards |
| The opponent presses Accept & ante and Decline. Decline gives the challenger's ante back and removes the table; Accept takes the opponent's ante and shows cards | The opponent's 10 are gone. The message shows a table whose buttons answer "This game has expired." |
| A player presses Double twice | One more bet than the hand is about, as in Task 34 |

`handleDice2Button` in `bots/discord/src/commands/dice2.ts` has the same shape: two clicks on Accept & roll take two
antes, because `duels.delete` comes after the write. It is not in the model.

## Decisions

All settled. None is open.

- **The table takes one click at a time, whoever clicks and whichever button it is.** The handler marks the table before
  its first `await` and clears the mark in a `finally`. A click on a marked table gets a private "The last click is still
  being played." and changes nothing.
- **`/dice2` gets the same mark,** in its own file, with its own `Set`.
- **`table.started = true` before the bet is taken is not enough.** It closes Accept twice. Decline and then Accept
  still loses the opponent's ante: `Challenge.started-first.cfg` shows the path.

`Challenge.fixed.cfg` of `verify-wagers` is this fix, and it holds. It was also tried in a copy of `blackjack2.ts`: all
three replays gave the right number.

## Files you OWN

- `bots/discord/src/commands/blackjack2.ts`, `bots/discord/src/commands/dice2.ts`
- `bots/discord/src/gambling/wagers.replay.test.ts`, the three tests that start with "/blackjack2", and one new test for
  `/dice2`
- `.claude/skills/verify-wagers/`
- `corpus/`

## Files you must NOT touch

- `bots/discord/src/gambling/wallet.ts`, `bots/discord/src/commands/blackjack.ts`
- The running bot: never start it for this

## What to do

1. Write the `/dice2` test first and see it fail: two clicks on Accept & roll, and the opponent has paid one ante. The
   replay's `startBot` copies the files it needs, so `commands/dice2.ts` and `gambling/dice.ts` go on its list.
2. Add the mark to both handlers.
3. Take `failsToday(…)` out of the three tests.
4. Follow "When a finding is fixed" in the skill's `SKILL.md`: `Clicks` becomes `"one at a time"` in every
   `Challenge.today` config, and a config with `"both run"` stays to break a rule.

## Acceptance

- `npm run check` exits 0, with the replay's tests as plain tests.
- `node vendor/house-style/bin/check-models.mjs run verify-wagers` gives the recorded result for every config.
- **Owner:** after the deploy, play one `/blackjack2` and one `/dice2` with a second account.

## Outcome (2026-12-22)

Built in the commit ending in "(brief 35)". `handleBlackjack2Button` and `handleDice2Button` mark the table or the duel
in a `Set` of their own before the first `await` and clear the mark in a `finally`; the click itself is `playClick`. A
click on a marked one gets a private "The last click is still being played." and changes nothing, whoever sends it.

In `verify-wagers`, `Clicks` is `"one at a time"` in the three `Challenge.today` configs, which now hold. Three
`Challenge.both-run` configs, one for each rule, still break it. The three `/blackjack2` replays are plain tests, and a
new one covers two clicks on Accept & roll in `/dice2`: it failed before the change (the opponent had 80, not 90).

**Checks.** `npm run check` exits 0 with 5 + 140 tests, and `check-models.mjs run verify-wagers` gives every recorded
result. Not run in Discord.

**Owner:** deploy from vps-deploy (`node cli.ts just-a-bot server`), then play one `/blackjack2` and one `/dice2` with a
second account.
