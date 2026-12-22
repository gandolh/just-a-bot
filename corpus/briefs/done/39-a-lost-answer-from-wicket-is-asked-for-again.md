# Task 39: A lost answer from Wicket is asked for again

**Depends on:** none here. It helps once Wicket runs its task 35; until then the header changes nothing.

**Builder:** Sonnet: one function in one file and its tests.

**Before you start:** run `brief-board guide`.

Filed 2026-12-22 from the hand-back of Wicket's task 35, which gave `POST /v1/jobs` an `Idempotency-Key`.

## Context

`/ask` hands its question to Wicket with one POST (`submit` in `bots/discord/src/wicket/client.ts`). When the POST gets no
answer, because the connection broke or 15 seconds passed, the command says so and stops. Wicket may have taken the call
all the same. Then a ticket stands in the line that nobody waits for, everybody behind it waits longer, and the person
asks again and gets a second one.

Wicket now takes a name for each call. A second POST with the same name gets the first ticket back and makes no new one.

## Decisions

All settled. None is open.

- **Every `submit` makes one `randomUUID()`** and sends it as `Idempotency-Key`.
- **No answer means one more POST with the same key,** at once. Still none: the error of today.
- **An answer is an answer.** A 4xx, a 503 or any other status is never sent again.
- **`get` and `cancel` stay as they are.** They change nothing when they are repeated by the person.
- **A cancelled job can come back** when somebody ended it on Wicket's page between the two POSTs. The command already
  has a text for a cancelled job, so nothing new is shown.

## Files you OWN

- `bots/discord/src/wicket/client.ts`, `bots/discord/src/wicket/client.test.ts`
- `corpus/`

## Files you must NOT touch

- `bots/discord/.env`, the `/ask` command

## What to do

1. Test first, with a stand-in `fetch`: a first call that throws and a second that answers 202; two that throw; a 503; two
   separate questions.
2. Send the header, and post once more in `submit`.

## Acceptance

- [ ] After a broken first POST the ticket of the second is used, and both carried the same key.
- [ ] After two broken POSTs the error is today's, and there were two calls.
- [ ] A 503 is sent once. Two questions have two keys.
- [ ] `npm run check` exits 0. Deploy step: `server`, the owner's, after Wicket's task 35 is live.

## Outcome (2026-12-22)

Built as written; the commit's subject ends in `(brief 39)`. `submit` sends a `randomUUID()` as `Idempotency-Key` and
posts once more when the POST gets no answer, each POST with its own 15 seconds, so a failure can take 30 seconds to
show. `/ask` has deferred its reply by then, and its 14-minute deadline counts from the question. A 202 whose body
breaks off counts as no answer too; until now that error left `submit` as a raw error and the reply was never edited.
Not deployed, and not run against a live Wicket.

Owner step, once Wicket's task 35 is live: `node cli.ts just-a-bot server` from vps-deploy.
