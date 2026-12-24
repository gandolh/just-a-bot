# Task 44: The card draws every letter and every line

**Depends on:** none.

**Builder:** Sonnet: two font files, three style lines and a test that reads the fonts.

**Before you start:** run `brief-board guide`.

Filed 2026-12-23 by the third improvements sweep over the estate's repos. The code was read again before filing. Line
numbers are from that day.

## Context

`/img card` draws ă, ș and ț in a different, heavier typeface in the middle of a word, and cuts off the first and last
lines of a long text. Both show in the picture everybody in the channel gets.

- **The letters.** `bots/discord/src/img/fonts/Inter-Regular.ttf` and `Inter-Bold.ttf` hold 230 characters. â and î
  are there. ă, ș, ț and their capitals are not. The renderer takes a missing letter from the next font it has, which
  is Anton, the narrow poster font of the memes.
- **The lines.** The command takes a title of 120 characters and a body of 300. The picture is always 600 by 340 and
  centres its text, so a long text runs out at the top and at the bottom. One long word also runs out at both sides.

`/img meme` is fine: Anton has the letters, and two captions of 120 normal characters fit.

## Decisions

All settled. None is open.

- **Fuller files of the same Inter.** Take the static `Inter-Regular.ttf` and `Inter-Bold.ttf` of Inter 4 from the
  Inter project's release, the version of today's files, and cut them with fonttools' subsetter (`python3 -m
  fontTools.subset`) to U+0020-024F, U+02B0-036F, U+2000-206F, U+20A0-20CF, U+2100-214F, U+2190-2199, U+2212 and
  U+FEFF. That holds every character of today's files, and Romanian and the other Latin alphabets of Europe besides.
  The names stay, so `fonts.ts` doesn't change. If the release holds no static files, make the two from its variable
  file with fontTools' instancer (`python3 -m fontTools.varLib.instancer`, weight 400 and weight 700, optical size at
  its default) and subset those. That way was tried in the sweep and gave one typeface for every letter.
- **The card is as tall as its text and never under 340.** `renderToPng` takes an optional height, the card passes
  none, and its container has `minHeight: 340` in place of `height: "100%"`. A short card looks as it does today. This
  was tried: a title of 122 characters with a body of 299 gives 600 by 556 with every line in it.
- **A word that is too long breaks:** `wordBreak: "break-word"` and `maxWidth: "100%"` on the title and the body. Also
  tried.
- **Emoji are not part of this.** No font here has them.

## Files you OWN

- `bots/discord/src/img/`, `bots/discord/src/commands/img.ts`
- One new test beside `render.ts`
- `docs/discord/img/README.md`, `docs/images/shots.md`, `corpus/`

## Files you must NOT touch

- `bots/discord/src/img/templates/meme.ts` and `Anton-Regular.ttf`
- Any `.env`

## What to do

1. Write the test first. It reads each font file's character table and asks for `ăâîșțĂÂÎȘȚ`. It renders a card and
   reads the height from the PNG: 340 for a short text, more for a title of 120 and a body of 300.
2. Change the two font files, the container and `renderToPng`.
3. Render three cards and look at them: Romanian text, the longest text, one word of 120 letters. Compare a short
   English card with the one from before the change.
4. Correct the manual where it calls the size fixed, and note the character ranges beside the font table.

## Acceptance

- "Ședință mâine" is one typeface from end to end, in the title and in the body.
- The longest title and body the command accepts are drawn in full.
- The card in the README still matches what the command draws for its text.
- `npm run check` exits 0. Deploy step: `server`, the owner's.

## Outcome (2026-12-24)

Built as written; the commit's subject ends in `(brief 44)`. The Inter files are cut from the static files of the 4.1
release (font version 4.001) and hold 809 characters each, with every character of the old files except U+0000, which
draws nothing. The longest card is 600 by 640, one with a 120-letter title and a 300-letter body without spaces 600 by
628. A short card differs from the old one by a pixel in places, so the README's picture stays. The two license texts
lie beside the fonts. An emoji is still drawn as an empty box. Not deployed, and not posted to Discord.

Owner step: `node cli.ts just-a-bot server` from vps-deploy.
