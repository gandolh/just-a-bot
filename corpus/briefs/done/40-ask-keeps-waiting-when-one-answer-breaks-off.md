# Task 40: /ask keeps waiting when one answer from Wicket breaks off

**Depends on:** none.

**Builder:** Sonnet: two functions and their tests.

**Before you start:** run `brief-board guide`.

Filed 2026-12-23. The owner's answer, 2026-12-23: yes to a small fix for "when Wicket's answer breaks off while the bot waits,
the question is dropped and the Discord reply stays on the ticket line". The code was read before filing. Paths are under
`bots/discord/src/`.

## Context

`/ask` hands its question in, then asks Wicket for the ticket again and again, 14 minutes at most (`ask/answer.ts:48-82`). One
lost answer on the way ends it, in two ways:

- **The answer's body breaks off.** `get` reads it with `res.json()` (`wicket/client.ts:103`), whose error isn't a
  `WicketError`. The loop cancels the question and throws the error on, so the Discord reply stays at "You're number 4" for
  good.
- **The connection breaks or runs out of time.** Then the person gets a message, but the question is cancelled too, though
  Wicket may be back a second later. A deploy of Wicket does this to everybody who waits.

## Decisions

All settled. None is open.

- **A body that breaks off is no answer,** as in `submit` since task 39: `get` throws the `WicketError` that `noAnswer` makes.
- **No answer is asked for again,** because a GET changes nothing. The loop waits 1, 2, 4 and 8 seconds and gives up at the
  fifth failure in a row. Any answer starts the count again. The deadline still ends it, whatever the count says.
- **While it tries, the reply keeps its last line.** Nothing new to read.
- **A refusal is an answer:** a 4xx or a 5xx with a body from Wicket ends it as today. A 502, 503 or 504 on `get` is the
  proxy or a start, so it counts as no answer.
- **After the fifth failure:** cancel the question, which may fail too, and show today's message.
- **Whatever else goes wrong, the reply is never left behind.** An error that isn't a `WicketError` also ends in
  `failPrivately` with "Something went wrong on my side. Ask again." and is logged.
- **An answer that has begun to show stays** (added 2026-12-23 by the third improvements sweep). `failPrivately` deletes
  the reply (`ask/reply.ts:35-42`), and the loop sends the first part with `editReply` and the others with `followUp`
  inside the same `try` (`ask/answer.ts:53-54`). So once the first part is shown, a later error is logged and the parts
  already sent are left alone: nothing is deleted and no "Something went wrong" follows.

## Files you OWN

- `wicket/client.ts`, `ask/answer.ts` and their tests

## Files you must NOT touch

- `bots/discord/.env`. Run nothing that reads it: the tests use a stand-in `fetch` and a stand-in client.

## What to do

1. Tests first, with a stand-in clock and sleep: a body that breaks off once, four failures and then an answer, five failures,
   a failure close to the deadline, a 404, a 400, a 502, and an answer in two parts whose second part
   Discord refuses.
2. The two changes.
3. The sentence in the bot's manual or wiki that says what `/ask` does when Wicket goes away.

## Acceptance

- One broken answer in the middle changes nothing for the person: the answer arrives in the same reply.
- After every way to fail, the reply says so and no longer shows the ticket line.
- An answer whose first part arrived is still there after its second part failed.
- `npm run check` exits 0. Deploy step: `server`, the owner's.

## Outcome (2026-12-24)

Built as written; the commit's subject ends in `(brief 40)`. `get` throws `WicketNoAnswer`, a `WicketError`, for a
broken connection, a time-out, a body that breaks off and a 502, 503 or 504. The wait loop asks again after 1, 2, 4 and
8 seconds, never past the deadline. An unexpected error from the hand-in or the wait is logged and takes the ticket line
away too. A second or third part that Discord refuses is logged and the first stays. The sentence for the manual is in
`docs/discord/ask/README.md`. Not deployed, and not run against a live Wicket or Discord.

Owner step: `node cli.ts just-a-bot server` from vps-deploy.
