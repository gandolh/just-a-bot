# Task 50: A card draws its emoji

**Drawing:** design/50-a-card-draws-its-emoji/, approved 2026-12-25. Where a number here and the drawing differ, the
drawing wins.

**Depends on:** none.

**Builder:** Opus: a new package of pictures, how the renderer asks for them, and what the image gains in size.

**Before you start:** run `brief-board guide`.

Filed 2026-12-24 from this repo's open todos, which the owner had read and asked to be built: stored data stays as it
is, and nothing a person sees changes without an approved drawing. The code was read again before filing. Line numbers
are from that day.

## Context

An emoji in the text of `/img card` or `/img meme` comes out as an empty box. People who write in Discord use them all
the time, and
everybody in the channel sees the box.

`bots/discord/src/img/fonts.ts` loads three fonts and none has emoji. Brief 44 left them out on purpose, and
`docs/discord/img/README.md:121` says so. `renderToPng` (`bots/discord/src/img/render.ts:5-16`) gives the renderer
nothing else to
draw them with. Read in the code, and seen by the builder of brief 44.

## To draw first

Three pictures, each beside what the command draws today:

- a card with the title "Movie night 🍿" and a body that has 🎉 in the middle of a line and a flag at its end;
- a meme with 😂 at the end of the top caption, in the size of the capitals;
- a card without emoji, to show that nothing in it moved.

## Decisions

All settled. None is open.

- **The pictures are Discord's own set of Twemoji** (the package `@discordapp/twemoji`, SVG files). Discord shows the
  same drawings in
  the chat, so the card matches the message above it. A font would give outlines in one colour, and it splits flags
and families into
  their parts.
- **They are read from the package on the disk.** No request leaves the bot for a picture.
- **The renderer asks for them through satori's `loadAdditionalAsset`,** which it calls only for a letter that no font
  has. A text
  without emoji takes the same way as today.
- **An emoji that the set doesn't have stays an empty box,** as today. No error reaches the person.
- **The version is pinned exactly,** and the licence of the pictures (CC BY 4.0) is named beside the other two in the
  manual.
- **The image's size is written down before and after.** If the package adds more than 40 MB, the builder stops and
  says so.
- Nothing is stored.

## Files you OWN

- `bots/discord/src/img/render.ts`, a new file beside it for the emoji, and their tests
- `bots/discord/package.json`, `package-lock.json`, `docs/discord/img/README.md`, and a design folder for this brief's
  drawing

## Files you must NOT touch

- `bots/discord/src/img/upload.ts`, `bots/discord/src/img/fonts/`, any env file

## What to do

1. A failing test: a card with one emoji has pixels of more than the text's colours where the box is today.
2. The file that turns an emoji into its picture, with a test for one code point, a flag, a family and a skin tone.
3. Draw the three pictures and look at them.

## Acceptance

- The built page or window is captured beside the pictures in `design/50-a-card-draws-its-emoji/`, and the outcome
  names every difference.
- The three pictures look like the drawing.
- A card and a meme without emoji are the same picture, byte for byte, before and after.
- A production install (`npm ci --omit=dev` in a scratch copy) has the pictures, and a card drawn from it shows the
  emoji.
- `npm run check` exits 0.
