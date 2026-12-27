# Task 55: Dark emoji have a light edge on the pictures of /img

**Drawing:** design/55-dark-emoji-have-a-light-edge-on-img-pictures/, approved 2026-12-27. Where a number here and the
drawing differ, the drawing wins.

**Depends on:** 54, which changes the same file.

**Builder:** Sonnet: a list of 38 emoji and a few lines that put an edge around them.

**Before you start:** run `brief-board guide`.

Filed 2026-12-27 from this repo's open todos, which the owner had read and asked to be built: stored data stays as it
is, and nothing a person sees changes without an approved drawing. The code was read again before filing. Line numbers
are from that day.

## Context

Some of the emoji on a card or a meme are nearly as dark as the background, so ✔️, ✖️ and 🖤 can hardly be seen. The
picture is sent to a whole channel, and the writer sees it only when everybody does.

The card's background runs from `#1a1a2e` to `#0f3460` (`bots/discord/src/img/templates/_styles.ts`), and the classic
meme is black. The set draws these emoji in `#31373d`, which has a contrast of 1.04 to 1.42 on the card and 1.74 on
the black meme. Seen in pictures by the builder of brief 50. A small script went through the whole set: 38 emoji have
at least 90% of their surface below 2:1 on the card, without the flags and without ©, ® and ™, which the font draws.

## To draw first

Today and proposed, side by side:

- a card with the title "Done ✔️" and a body with 🖤, 🕷️ and 💣 in the middle of its lines;
- a classic meme with ✖️ in the top caption and 🐈‍⬛ in the bottom one;
- all 38 in two rows on the card's background, at the size of the body text.

Proposed is a light edge around the drawing, in the title's colour `#e2e8f0`, 2 of the drawing's 36 units wide. The
emoji keeps its size on the line, and the drawing inside gets a tenth smaller. A trial with ten of them read well on
both backgrounds.

## Decisions

All settled. None is open.

- **An edge, not another colour.** A black heart in white would be the white heart, which is another emoji. With the
  edge it stays black.
- **The edge is made from the drawing itself:** the same shapes once more underneath, with a line of 4 units around
  them, in a view box 2 units larger on each side. No picture is added to the repo.
- **The 38 are a fixed list** in the bot's code, with the rule that made it in a comment. They are 🐃 🐈‍⬛ 🐜 🐦‍⬛ 🐾
  👣 👾 💣 💲 📞 📿 🔙 🔚 🔛 🔜 🔝 🕶 🕷 🖤 🟰 🪮 🪾 ▪ ◼ ◾ ♟ ♠ ♣ ⚫ ✔ ✖ ✴ ➕ ➖ ➗ ➰ ⬛ 〰.
- **The same edge on every background.** The three memes are black, brown and dark red, and the edge has at least
  3.5:1 on each.
- **All other emoji stay as they are.** Flags have a shape people know, and an edge around some of the people and not
  around others would single out a skin tone.
- Nothing is stored.

## Files you OWN

- `bots/discord/src/img/emoji.ts`, `bots/discord/src/img/emoji.test.ts`, `docs/discord/img/README.md`, a design folder
  for this brief's drawing

## Files you must NOT touch

- `bots/discord/src/img/templates/`, `bots/discord/src/img/render.ts`, `bots/discord/src/img/fonts/`, any env file

## What to do

1. A failing test: a card with an empty title and ✔️ in its body has pixels of the edge's colour, and none today. The
   edge has the title's own colour, so a card with a title has such pixels already. ✔️ at body size gives only about 14
   exact pixels: test for more than 0.
2. The list and the edge. The rule that made the list counts on every colour of the card's background: on `#0f3460`
   alone, 💯 and 65 emoji with the darkest skin tone would pass it too. 🪮 has a part with a line colour of its own and
   no fill: the copy underneath drops the drawing's own fill and line colours but keeps `fill="none"`, or that part gets
   no edge.
3. Draw the three pictures of the drawing and look at them at the size Discord shows them.

## Acceptance

- The built page or picture is captured beside the pictures in
  `design/55-dark-emoji-have-a-light-edge-on-img-pictures/`, and the outcome names every difference.
- The built pictures are captured beside the drawing's, and the outcome names every difference.
- A card with ❤️, 🎉 and a flag is the same picture before and after, byte for byte.
- `bots/discord/src/img/render.test.ts` and the tests that exist in `bots/discord/src/img/emoji.test.ts` pass
  unchanged.
- `npm run check` exits 0.

## Outcome

Built on 2026-12-27, in the commit ending "(brief 55)". Not deployed, and not tried in Discord.

- **The pictures beside the drawing's.** The card, the classic meme and the sheet of all 38 were drawn again and laid
  beside the three proposed pictures. No difference can be seen. The approved sketch, run on the same three, gives the same
  files as the built code, byte for byte. The drawing's own files are WebP, which rounds
  colours: once the built pictures are saved as WebP too, no colour value is more than 20 steps of 255 away. The brown
  and the dark red meme, which the drawing doesn't show, were looked at too: ✖️ and 🐈‍⬛ stand out on both.
- **Only the 38 changed.** Of the set's 4,009 drawings, `emojiPicture` gives another picture for exactly these 38. Six
  pictures without one of them are the same byte for byte before and after: a card with ❤️, 🎉 and the flag of Italy, one
  without emoji, one with thirty emoji, one with dark skin tones, flags and flag letters, one with signs and boxes, and a
  meme.
- **The rule makes this list.** A script went through the whole set again, with 21 colours along the card's background.
  Besides the 38, only the flag of Europe, ©, ® and ™ pass it. On `#0f3460` alone, 68 more would.
- **The comb.** Its shine is a line with a colour of its own. With that colour left in the copy underneath, a part of the
  edge would be grey, and a test holds that it isn't. Keeping `fill="none"` makes no difference in the picture today,
  because the line lies on the comb's dark body. It is kept as decided.
- **A card full of dark emoji takes longer to draw:** 420 of them 2.3 to 3.4 seconds, against 2.2 to 2.6 before, on a busy
  laptop. Since task 53 that happens on a thread of the library's own.

Owner step: `node cli.ts just-a-bot server` from vps-deploy.
