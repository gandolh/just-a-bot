# Task 38: The old buttons of a dealt table draw it again

**Depends on:** Task 37, which is built.

**Builder:** Sonnet: one branch in one file and a test.

**Before you start:** run `brief-board guide`.

Filed 2026-12-22 from task 37's hand-back. Its builder saw it happen in a test on the real code, with both antes gone.

## Context

At a `/blackjack2` table the opponent presses Accept. The second ante is taken, the cards are dealt and `table.started` is
set. Then the bot changes the message (`interaction.update` in the `join` branch of `playClick`,
`bots/discord/src/commands/blackjack2.ts`). When Discord refuses that change, the message still shows Accept and Decline.

A click on either now reaches a started table. Neither button means anything there, so nothing happens. Nobody can play
the hand, and both antes stay taken.

## Decisions

All settled. None is open.

- **A click on Accept or Decline at a started table draws the table again,** with the buttons it should have. The hand goes
  on from where it is.
- **No coins move.** Giving the antes back was the other way. It would pay twice when Discord had shown the table after all
  and only its answer got lost.
- **Either player's click does it,** so the check comes before "Not your turn". Someone who isn't at the table is refused as
  today.

## Files you OWN

- `bots/discord/src/commands/blackjack2.ts`, `bots/discord/src/gambling/wagers.replay.test.ts`
- `.claude/skills/verify-wagers/`, `corpus/`

## Files you must NOT touch

- `bots/discord/src/gambling/wallet.ts`, `bots/discord/.env`

## What to do

1. Write the replay first: Accept, the update refused, then one click on Accept. See it fail.
2. Add the branch. Look at `/dice2` and `/blackjack` for the same thing and say what you found.
3. Run `check-models.mjs sync verify-wagers` and update the page of that skill if the model describes this step.

## Acceptance

- [ ] The replay passes: the second click shows the cards and Hit, Stand and Double, and the wallets don't change.
- [ ] A click by someone who isn't at the table changes nothing.
- [ ] `npm run check` exits 0. Deploy step: `server`, the owner's.

## Outcome (2026-12-22)

Built in the commit ending in "(brief 38)". In `playClick` of `/blackjack2`, a click on Accept or Decline by either player
at a started table draws the table again, before the "Not your turn" check. No coins move. The new replay failed before
the branch (no message was drawn). Someone who isn't at the table still gets "Not your turn."

**`/dice2` and `/blackjack` have no such state.** A `/dice2` duel is settled and deleted before the edit, so a refused edit
leaves old buttons that answer "This duel has expired." with nothing held. A `/blackjack` hand keeps the same buttons
through the game, so a refused edit shows old cards and the next click draws them; a finished hand is paid and deleted
first.

`verify-wagers` doesn't model the edit of the message, so its page and models are unchanged; only the recorded file
contents were updated.

**Checks.** `check:fast`, the replay file (13 tests) and `check-models.mjs run verify-wagers` pass; the full
`npm run check` ran once after brief 33. Not run in Discord.

**Owner:** deploy from vps-deploy (`node cli.ts just-a-bot server`).
