# Task 54: A flag letter on its own is always drawn

**Depends on:** 53, which changes the same file.

**Builder:** Sonnet: one function that finds the flag letters, and its tests.

**Before you start:** run `brief-board guide`.

Filed 2026-12-27 from this repo's open todos, which the owner had read and asked to be built: stored data stays as it
is, and nothing a person sees changes without an approved drawing. The code was read again before filing. Line numbers
are from that day.

## Context

Someone who writes 🇱 🇴 🇱 on a card gets some of the letters and an empty box for the others. A single letter can
also turn a real flag after it into a box. Which ones are drawn depends on how many letters stand in the text.

satori collects every emoji that no font has, joins them into one text, and cuts that text into emoji again. Two
letters that stood apart become one flag that way. A small script showed what it asks for: 🇱 🇴 🇱 asks for "🇱🇴"
and "🇱", so both 🇱 are drawn and 🇴 is a box. 🇱 🇮🇹 asks for "🇱🇮" and "🇹", so the flag of Italy is a box. The
set has a drawing for each of the 26 letters, and a letter alone on a card already gets it.
`bots/discord/src/img/render.ts:15` only answers what satori asks.

## Decisions

All settled. None is open.

- **`renderToPng` finds the flag letters itself.** It goes through the texts of the tree it draws, cuts each one with
  `Intl.Segmenter`, and hands the drawing of every piece that starts with a flag letter to satori as `graphemeImages`.
  In the script this drew all three letters, and the letter with the flag after it.
- **Only flags and flag letters go this way.** Every other emoji is still asked for by satori. Some signs, such as ↔,
  are in the font and in the set, and they stay with the font.
- **Two letters side by side that name no country stay a box,** as a test holds today.
- **No drawing is needed.** The letters' pictures are the ones a card shows today when the letter stands alone, and
  brief 50's approved drawing settled that emoji are the set's pictures.
- Nothing is stored.

## Files you OWN

- `bots/discord/src/img/render.ts`, `bots/discord/src/img/emoji.ts`, `bots/discord/src/img/emoji.test.ts`,
  `docs/discord/img/README.md` (the point about single flag letters goes)

## Files you must NOT touch

- `bots/discord/src/img/templates/`, `bots/discord/src/img/upload.ts`, any env file

## What to do

1. Failing tests: 🇱 🇴 🇱 has no box and three letters, 🇱 🇮🇹 has the flag's green and red, and a letter in the
   title with another one in the body draws both.
2. The function and its use in `renderToPng`.
3. Draw a card and a meme with letters, flags and other emoji mixed, and look at them.

## Acceptance

- The outcome says what the card and the meme of step 3 show, letter by letter.
- A card without emoji, one with three emoji and one with a flag are the same picture before and after, byte for byte.
- The tests that exist in `bots/discord/src/img/emoji.test.ts` pass unchanged, the flag of no country among them.
- `npm run check` exits 0.
