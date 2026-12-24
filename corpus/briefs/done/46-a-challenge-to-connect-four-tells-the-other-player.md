# Task 46: A challenge to Connect Four tells the other player

**Drawing:** design/46-a-challenge-to-connect-four-tells-the-other-player/, approved 2026-12-23. Where a number here and
the drawing differ, the drawing wins.

**Depends on:** build [task 43](43-names-and-letters-instead-of-codes.md) first: both change the Connect Four view
and its command.

**Builder:** Sonnet: one line of text, one option and a test.

**Before you start:** run `brief-board guide`.

Filed 2026-12-23 by the third improvements sweep over the estate's repos. The code was read again before filing. Line
numbers are from that day.

## Context

`/c42` starts a match against another person. The message is an embed and buttons, nothing else (`startMatch`,
`bots/discord/src/commands/connect-four.ts:96-100`). Both players are named in the embed's description
(`bots/discord/src/connect-four/view.ts:59-62`), and Discord sends no notification for a mention inside an embed. That
part is known behaviour of Discord and was not run.

Each move has 90 seconds (`TIMEOUT_MS`, `bots/discord/src/commands/connect-four.ts:12`). When they run out, the player
whose turn it is loses (`forfeitOnTimeout`, `bots/discord/src/commands/connect-four.ts:28-44`). So the challenged
player can lose a match they never heard of: the challenger moves, and 90 seconds later the message says that the
other one ran out of time.

The owner's call of 2026-12-23: name the other player in a line above the board, so that Discord tells them.

**To draw:** the message of a fresh challenge, as it is today and with the new line, at a desktop width and at a
phone's width. Discord can't be run in a copy, so the drawing is a rebuilt message with the bot's own text, board and
buttons.

## Decisions

All settled. None is open.

All settled. None is open.

- **A match between two people gets one line of text above the embed:** "@Mara, @Tudor challenges you to Connect Four.
  You have 90 seconds for each move." The names are mentions of the challenged player and the challenger, in that
  order.
- **Only the challenged player is notified:** `allowedMentions: { users: [<their id>] }`. The challenger's mention
  shows as a name and notifies nobody.
- **The number of seconds comes from `TIMEOUT_MS`,** so the two can't differ.
- **The line stays for the whole match and after it.** The moves edit the embed and the buttons only, as today, and an
  edit notifies nobody.
- **A match against the bot (`/c4`) gets no line.**
- **The embed, the buttons and the 90 seconds don't change.**

## Files you OWN

- `bots/discord/src/commands/connect-four.ts`, `bots/discord/src/connect-four/view.ts`, a new
  `bots/discord/src/connect-four/view.test.ts`
- `docs/discord/README.md` (the line about `/c42`)

## Files you must NOT touch

- `bots/discord/src/connect-four/game.ts`, `bots/discord/src/connect-four/ai.ts`
- Every other command

## What to do

1. Add a function to `view.ts` that gives the line for a match, and nothing for a match against the bot. Test both,
   and that the seconds in the text are `TIMEOUT_MS / 1000`.
2. Send it as `content` in `startMatch`, with `allowedMentions` for the challenged player alone.
3. Check that a move's `interaction.update` and the time-out's `message.edit` leave the line in place.
4. Update the docs' line.

## Acceptance

- The reply of `/c42` carries the line and allows a mention of the challenged player only. The test reads both from
  the payload.
- The reply of `/c4` carries no `content`.
- After a move and after a time-out the message still starts with the line.
- The message looks like the drawing. The builder's own picture of a real match in a test server lies beside it in the
  outcome note, or the note says that no test server was at hand.
- The repo's check exits 0. Deploy step: the bot's server, the owner's.

## Outcome (2026-12-24)

Built as written and as drawn; the commit's subject ends in `(brief 46)`. `TIMEOUT_MS` moved into `view.ts`, so the
line and the timer read one number. The `/c42` reply carries the line with `allowedMentions` for the challenged player,
and neither a move nor the time-out sends `content`, so Discord keeps it. No test server was at hand: there is no
picture of a real match, and nothing was tried in Discord. Not deployed.

Owner step: `node cli.ts just-a-bot server` from vps-deploy.
