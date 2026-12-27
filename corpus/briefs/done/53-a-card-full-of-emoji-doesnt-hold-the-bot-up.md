# Task 53: A card full of emoji doesn't hold the bot up

**Depends on:** none.

**Builder:** Sonnet: one call of the same library, and a test that the bot goes on.

**Before you start:** run `brief-board guide`.

Filed 2026-12-27 from this repo's open todos, which the owner had read and asked to be built: stored data stays as it
is, and nothing a person sees changes without an approved drawing. The code was read again before filing. Line numbers
are from that day.

## Context

While the bot draws a picture for `/img` it does nothing else. With a card full of emoji that is up to two seconds, in
which no command is answered and the Jukebox's sound can stutter.

`bots/discord/src/img/render.ts:17-18` draws with `new Resvg(...).render()`, which runs on the bot's only thread. A
card takes up to 420 emoji. The builder of brief 50 measured 2 seconds for that, and a small script on invented text
showed where the time goes: 22 ms in satori and 1.7 s in `render()`. The Jukebox's player sends its sound from the
same thread (`bots/discord/src/jukebox/speaker.ts:65`).

The library can also draw on a thread of its own: `renderAsync(svg, options)` in `@resvg/resvg-js` 2.6.2, the version
that is installed. In a second script 420 emoji held the thread up for 676 ms with `render()` and for 11 ms with
`renderAsync()`, which is the time to write the PNG. Both gave the same bytes.

## Decisions

All settled. None is open.

- **`renderAsync` with today's options takes the place of `render()`.** A worker of our own would load the fonts and
  satori a second time and need its own start, stop and errors, for the same result.
- **No limit on the number of emoji,** and no queue. Node has four threads for such work, so a fifth full card at one
  moment waits for the first.
- **satori and the writing of the PNG stay where they are.** Together they take about 30 ms for the fullest card.
- **The picture doesn't change,** and an SVG that can't be drawn still rejects, so `/img` answers with the apology it
  has.
- Nothing is stored.

## Files you OWN

- `bots/discord/src/img/render.ts`, a new test file beside it, `docs/discord/img/README.md`

## Files you must NOT touch

- `bots/discord/src/img/emoji.ts`, `bots/discord/src/img/upload.ts`, `bots/discord/src/commands/img.ts`,
  `bots/discord/src/jukebox/`, any env file

## What to do

1. The test first: a timer of 1 ms runs while a card with one emoji 120 times over is drawn, and it goes off at least
   10 times. In the script it went off 0 times with `render()` and 114 times with `renderAsync()`. It counts turns,
   not time, so a slow machine doesn't fail it. See it fail on today's code.
2. Change the call.
3. Draw four cards before and after and compare the bytes: one without emoji, one with three, one with 420, and a
   meme.
4. One sentence in the manual: where the picture is drawn, and why.

## Acceptance

- The four pictures are the same before and after, byte for byte.
- The outcome says how long the thread was held up by the card with 420 emoji, before and after, measured in a run of
  its own.
- `bots/discord/src/img/emoji.test.ts` and `bots/discord/src/img/render.test.ts` pass unchanged.
- A production install in a scratch copy (`npm ci --omit=dev`) draws the card with 420 emoji.
- `npm run check` exits 0.

## Outcome

Built on 2026-12-27, in the commit ending "(brief 53)". Not deployed, and not tried in Discord.

- **How long the thread is held up**, measured three times each in a run of its own, on a busy laptop: the card with 420
  emoji took 2.64 to 2.70 seconds before, all but 10 ms of it in one piece. Now it takes 2.74 to 2.95 seconds, and the
  longest piece is 29 to 35 ms. A timer of 1 ms went off once before and about 2,400 times now.
- **Ten pictures are the same byte for byte** before and after: cards without emoji, with three, with 420 of one kind,
  with 420 of thirty kinds, with a flag, with a flag of no country, with a single flag letter and with signs, and two
  memes.
- **A production install** (`npm ci --omit=dev` in a scratch copy) draws the same ten pictures.
- **The test** draws 120 emoji and counts how often a timer of 1 ms goes off. It went off twice with the old call. A
  second test holds that a picture that can't be drawn is an error, which `/img` answers with its apology.

Owner step: `node cli.ts just-a-bot server` from vps-deploy.
