# Task 34: A blackjack hand takes one click at a time

**Depends on:** Task 31, whose model and replay this changes.

**Builder:** Sonnet: one guard in one file, a test and two lines of a model.

**Before you start:** run `brief-board guide`.

Filed 2026-12-22 by the builder of Task 31. The model found the path and a test replayed it on the real code.

## Context

Double takes a second bet from the wallet. The wallet writes its file before Double goes on, and the hand stays open
while it waits. `handleBlackjackButton` in `bots/discord/src/commands/blackjack.ts` checks `game.doubled`, and
`doubleDown` in `bots/discord/src/gambling/blackjack.ts` only sets it after the write.

1. You press Double. The check passes, and the second bet leaves your wallet.
2. You press Double again before the file is written. The check passes again, and a third bet leaves.

**What it costs a player:** one more bet than the hand is about. With 100 coins, a bet of 10 and a lost hand you have 70
in place of 80, and the message says you lost 20.

## Decisions

All settled. None is open.

- **The hand takes one click at a time, whichever button it is.** The handler marks the hand before its first `await` and
  clears the mark in a `finally`, after the message is updated. A click on a marked hand gets a private "Your last click
  is still being played." and changes nothing. One rule for all buttons means no pair of clicks needs a rule of its own.
- **The mark is not a field of `Game`.** It belongs to the handler, not to the cards. A `Set<Game>` beside `games` holds
  it.
- **`game.doubled = true` before the write is not the fix.** It leaves the hand open to the other buttons while Double
  waits.

`Hand.fixed.cfg` of `verify-wagers` is this fix, and it holds. It was also tried in a copy of the code: the replay's
result was 80.

## Files you OWN

- `bots/discord/src/commands/blackjack.ts`
- `bots/discord/src/gambling/wagers.replay.test.ts`, the test "/blackjack: two quick clicks on Double take one more bet"
- `.claude/skills/verify-wagers/`
- `corpus/`

## Files you must NOT touch

- `bots/discord/src/gambling/wallet.ts`, `bots/discord/src/commands/blackjack2.ts`
- The running bot: never start it for this

## What to do

1. Add the mark, and split what a click does into a function of its own, so that the `finally` is easy to see.
2. Take `failsToday(70, 80)` out of the replay's test.
3. Follow "When a finding is fixed" in the skill's `SKILL.md`: `OneClickAtATime` becomes `TRUE` in every `Hand.today`
   config, and one config with `FALSE` stays to break the rule.

## Acceptance

- `npm run check` exits 0, with the replay's test as a plain test.
- `node vendor/house-style/bin/check-models.mjs run verify-wagers` gives the recorded result for every config.
- **Owner:** after the deploy, play one hand and press Double once. It plays as before.

## Outcome (2026-12-22)

Built in the commit ending in "(brief 34)". `handleBlackjackButton` marks the hand in a `Set<Game>` before it plays a
click and clears the mark in a `finally`; the click itself is `playClick`. A click on a marked hand gets a private "Your
last click is still being played." and changes nothing.

In `verify-wagers`, `OneClickAtATime` is `TRUE` in the three `Hand.today` configs, `Hand.today-double.cfg` holds, and
`Hand.both-run.cfg` still breaks `DoubleTakesOneBet`. The replay of two clicks on Double is a plain test.

**Added beside the brief:** a second test, that the hand takes the next click after a Double the player can't pay for. It
fails when the mark is not cleared.

**Checks.** `check:fast`, `wagers.replay.test.ts` and `check-models.mjs run verify-wagers` pass. The full `npm run check`
runs after brief 35. Not run in Discord.

**Owner:** deploy from vps-deploy (`node cli.ts just-a-bot server`), then play one hand and press Double once.
