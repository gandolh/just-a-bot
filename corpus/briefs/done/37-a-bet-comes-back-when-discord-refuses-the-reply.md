# Task 37: A bet comes back when Discord refuses the reply

**Depends on:** Tasks 34 and 35, which change the same files.

**Builder:** Sonnet: the same few lines in three commands, tests and one line of a model.

**Before you start:** run `brief-board guide`.

Filed 2026-12-22 by the builder of Task 31. The model found the path and a test replayed it on the real code.

## Context

`/blackjack`, `/blackjack2` and `/dice2` take the bet, and then send the message with the buttons. The hand goes into
memory only after Discord has answered. Discord refuses a reply that comes more than 3 seconds after the command
("Unknown interaction"), and a request can fail for other reasons.

1. The bet leaves the wallet.
2. The reply fails. `execute` throws, and `index.ts` logs it.
3. There is no message and no hand, and nothing gives the bet back.

**What it costs a player:** the whole bet, for cards they never saw. How often it happens isn't known: the log line is
"Command blackjack failed".

`/slots` and `/dice` pay out before they reply, so the coins are right there.

## Decisions

All settled. None is open.

- **A failed reply gives the bet back, and the error goes on as before,** so `index.ts` still logs it.
- **The credit is in `execute`, around the reply only.** A dealt 21 has been paid by then, and must not be paid back too.

`Hand.fixed.cfg` of `verify-wagers` has this fix (`FailurePaysBack`), and it holds. It was also tried in a copy of
`blackjack.ts`: the replay's result was 100. In `blackjack2.ts` and `dice2.ts` the loss was replayed and the fix was not
tried.

## Files you OWN

- `bots/discord/src/commands/blackjack.ts`, `blackjack2.ts` and `dice2.ts`
- `bots/discord/src/gambling/wagers.replay.test.ts`, the test about the refused reply, and one new test each for
  `/blackjack2` and `/dice2`
- `.claude/skills/verify-wagers/`
- `corpus/`

## Files you must NOT touch

- `bots/discord/src/gambling/wallet.ts`, `bots/discord/src/index.ts`
- The running bot: never start it for this

## What to do

1. Write the two new tests and see them fail.
2. Give the bet back in the three commands.
3. Take `failsToday(90, 100)` out of the refused reply's test.
4. Follow "When a finding is fixed" in the skill's `SKILL.md`: `FailurePaysBack` becomes `TRUE` in every `Hand.today`
   config, and a config with `FALSE` stays to break the rule.

## Acceptance

- `npm run check` exits 0, with the replay's tests as plain tests.
- `node vendor/house-style/bin/check-models.mjs run verify-wagers` gives the recorded result for every config.

## Outcome (2026-12-22)

Built in the commit ending in "(brief 37)". In `execute` of `/blackjack`, `/blackjack2` and `/dice2`, the reply with the
buttons has a `catch` that credits the bet back and throws the same error on. A dealt 21 replies on another line and is
untouched.

In `verify-wagers`, `FailurePaysBack` is `TRUE` in the three `Hand.today` configs, `Hand.today-refused.cfg` holds, and
the new `Hand.refused-keeps.cfg` keeps `FALSE` and still breaks the rule. The refused reply's replay is a plain test,
with one new test each for `/blackjack2` and `/dice2`. All three failed before the change (90, not 100), and each asks
for the error to come through.

**Checks.** `npm run check` exits 0 with 5 + 142 tests, and `check-models.mjs run verify-wagers` gives every recorded
result. Not run in Discord.

**Owner:** deploy from vps-deploy (`node cli.ts just-a-bot server`).
