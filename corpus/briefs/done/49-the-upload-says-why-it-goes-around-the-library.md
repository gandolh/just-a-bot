# Task 49: The upload says why it goes around the library

**Depends on:** none.

**Builder:** Sonnet: one measurement on a local stand-in and one comment.

**Before you start:** run `brief-board guide`.

Filed 2026-12-24 from this repo's open todos, which the owner had read and asked to be built: stored data stays as it
is, and nothing a person sees changes without an approved drawing. The code was read again before filing. Line numbers
are from that day.

## Context

`/img` sends its picture with a request of its own, because the Discord library hung on uploads. The comment gives
Node 24 and an
older version of the library as the reason. The repo runs Node 26 and a newer version now, and nobody knows whether
the reason
still holds.

`bots/discord/src/img/upload.ts:3-16` and `docs/discord/img/README.md:60-65` name `@discordjs/rest` 2.6.1 under Node
24. The
lockfile has 2.6.3, and `.nvmrc` says Node 26. Read in the code, not measured.

## Decisions

All settled. None is open.

- **Our own upload stays, whatever the measurement says.** It works, it sends the same edit, and going back to the
  library's upload
  could only be proved in Discord, which no builder does. A hang there would take `/img` away from everybody.
- **The library's upload is measured against a small server on this machine.** `new REST({ api: ... })` takes the
  address of a local
  stand-in that reads the multipart body and answers. Nothing goes to Discord, and no token is used.
- **Node 24 is the control.** The same script runs on Node 24 with 2.6.1, in a folder of its own outside the repo. If
  it doesn't
  hang there, the script doesn't show the fault, and the comment says that it wasn't seen again, not that it is gone.
- **The comment and the manual say what was measured:** the version, the Node version and the date.

## Files you OWN

- `bots/discord/src/img/upload.ts` (the comment only), `docs/discord/img/README.md`

## Files you must NOT touch

- `bots/discord/src/commands/img.ts`, `bots/discord/src/env.ts`, any env file, `package-lock.json`

## What to do

1. Write the script in the scratch folder: the stand-in server, a picture of 100 kB, one upload through `REST` with 10
   seconds to end.
2. Run it on Node 24 with 2.6.1, then on Node 26 with 2.6.3.
3. Write the result into the comment and the manual. If the library's upload works on Node 26, the outcome note says
   so, so that
   somebody who can try it in Discord may take our own upload out.

## Acceptance

- The outcome note has the script's output for both runs.
- `git diff` shows no line of code changed in `bots/discord/src/img/upload.ts`, only its comment.
- The tests in `bots/discord/src/img/render.test.ts` pass unchanged.
- `npm run check` exits 0.

## Outcome

Built on 2026-12-25, in the commit ending "(brief 49)". Not deployed.

One script, run twice: a stand-in server on this machine that reads the multipart body and answers, a 100 kB picture,
first a plain `fetch` to see that the stand-in works, then one upload through `REST` with 10 seconds to end. The first
run is the control.

```
node v24.22.1, @discordjs/rest 2.6.1, undici 6.24.1 (node's own 7.30.1)
  stand-in: PATCH /api/v10/webhooks/100000000000000001/stand-in/messages/@original, parts payload_json + files[0], card.png 102400 bytes, same picture: true
plain fetch: answered {"id":"1"}, 74 ms
  stand-in: PATCH /api/v10/webhooks/100000000000000001/stand-in/messages/@original, parts files[0] + payload_json, card.png 102400 bytes, same picture: true
REST upload: answered {"id":"1"}, 26 ms

node v26.15.0, @discordjs/rest 2.6.3, undici 6.29.2 (node's own 8.14.1)
  stand-in: PATCH /api/v10/webhooks/100000000000000001/stand-in/messages/@original, parts payload_json + files[0], card.png 102400 bytes, same picture: true
plain fetch: answered {"id":"1"}, 41 ms
  stand-in: PATCH /api/v10/webhooks/100000000000000001/stand-in/messages/@original, parts files[0] + payload_json, card.png 102400 bytes, same picture: true
REST upload: answered {"id":"1"}, 13 ms
```

- **The library's upload works on Node 26 against the stand-in.** Somebody who can try it in Discord may take our own
  upload out.
- The control didn't hang either, so the script doesn't show the old fault. The comment and the manual say that the
  hang wasn't seen again, not that it is gone. The stand-in speaks plain HTTP on this machine, Discord doesn't.
- In `bots/discord/src/img/upload.ts` only the comment changed.
- Not tried in Discord.
