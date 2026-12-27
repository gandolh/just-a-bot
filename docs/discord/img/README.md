# `/img` — HTML-to-PNG renderer

Renders styled card and meme images as PNG attachments using **Satori** +
**@resvg/resvg-js**. Other features can call `renderToPng` directly to
produce image attachments without going through a `/img` slash command.

## Goal

Ship a two-subcommand surface (`/img meme`, `/img card`) backed by an
internal rendering API that other features can call (see
[Cross-feature hooks](#cross-feature-hooks)).

## Command surface

| Command | Effect |
| --- | --- |
| `/img meme top:<text> bottom:<text> [template:<name>]` | Top/bottom meme caption over a solid-color background. Templates: `classic` (black), `bonk` (brown), `disaster-girl` (dark red). |
| `/img card title:<text> body:<text>` | Announcement/quote card with a dark gradient background. 600 wide and at least 340 tall: a long text makes it taller, and a word too long for a line breaks. |

Replies with a PNG file attachment. The interaction is deferred first so
render time (~100 ms) doesn't hit Discord's 3-second ACK deadline.

## How it works

### Library choice: Satori + @resvg/resvg-js

[Satori](https://github.com/vercel/satori) converts a React-style element
tree (or plain `{ type, props }` objects) into an SVG string. It does not
require a DOM, a browser, or a build step.

[@resvg/resvg-js](https://github.com/yisibl/resvg-js) rasterizes the SVG
to a PNG buffer using Rust's `resvg` library via a native Node.js addon.

Total footprint: ~10 MB of dependencies, and 19 MB on disk for the
[emoji pictures](#emoji). Render time: ~100 ms. No Chromium
download required. Ships a prebuilt native binary for `linux-x64-gnu`
(the target platform for the bot).

Tradeoffs accepted: CSS subset only (no `z-index` stacking, no CSS Grid,
no JS). Sufficient for cards and memes.

### Plain object trees (no JSX)

The project runs TypeScript directly via `tsx` with no JSX transform
configured. Templates are plain `{ type, props }` objects. See
[the repo architecture](../../common/architecture.md#runtime) for the
no-build-step rationale.

### Rendering pipeline

```
memeTemplate(props) → plain object tree
  ↓
renderToPng(tree, { width, height })
  ↓  satori → SVG string, with a Twemoji picture for each emoji
  ↓  resvg, on a thread of its own → PNG buffer
editReplyWithImage(interaction, buf, 'meme.png')
  ↓  PATCH the deferred reply with global fetch, one retry
```

resvg draws on a thread of its own (`renderAsync`), so the bot answers other commands and the Jukebox plays on while a
card full of emoji is drawn.

The upload skips discord.js: `@discordjs/rest` 2.6.1 hung on multipart file
uploads to Discord under Node 24, so `img/upload.ts` sends the same edit that
`interaction.editReply({ files })` would, as a plain multipart `PATCH` to the
interaction webhook, authorized by the interaction token. If the render or
both upload attempts fail, the reply is edited to an apology instead of
staying on "thinking…".

The hang wasn't seen again on 2026-12-25, against a local stand-in server: one
100 kB upload through the library was answered in under 100 ms, both by 2.6.1
on Node 24.22.1 and by 2.6.3 on Node 26.15.0. Since the old pair didn't hang
there either, this doesn't show that the fault is gone. Our own upload stays
until someone tries the library's in Discord.

## Source layout

| Concern | Location |
| --- | --- |
| PNG renderer | [`bots/discord/src/img/render.ts`](../../../bots/discord/src/img/render.ts) |
| Font loading | [`bots/discord/src/img/fonts.ts`](../../../bots/discord/src/img/fonts.ts) |
| Bundled fonts | [`bots/discord/src/img/fonts/`](../../../bots/discord/src/img/fonts/) |
| Emoji pictures | [`bots/discord/src/img/emoji.ts`](../../../bots/discord/src/img/emoji.ts) |
| Upload to the deferred reply | [`bots/discord/src/img/upload.ts`](../../../bots/discord/src/img/upload.ts) |
| Meme template | [`bots/discord/src/img/templates/meme.ts`](../../../bots/discord/src/img/templates/meme.ts) |
| Card template | [`bots/discord/src/img/templates/card.ts`](../../../bots/discord/src/img/templates/card.ts) |
| Shared style constants | [`bots/discord/src/img/templates/_styles.ts`](../../../bots/discord/src/img/templates/_styles.ts) |
| Slash command | [`bots/discord/src/commands/img.ts`](../../../bots/discord/src/commands/img.ts) |

## `renderToPng` API

Other features call this to produce PNG attachments:

```ts
import { renderToPng } from '../img/render.ts';
import { editReplyWithImage } from '../img/upload.ts';

await interaction.deferReply();
const buf = await renderToPng(myTemplate(props), { width: 600, height: 340 });
await editReplyWithImage(interaction, buf, 'output.png');
```

Without a `height` the picture is as tall as the tree it draws. `/img card` leaves it out.

`renderToPng` accepts any plain `{ type, props }` object tree that Satori
understands and returns a `Buffer` containing a PNG.

## Bundled fonts

Fonts are loaded once at module init from `src/img/fonts/` and reused for
every render call.

| File | Family | Weight | License |
| --- | --- | --- | --- |
| `Inter-Regular.ttf` | Inter | 400 | SIL Open Font License 1.1 |
| `Inter-Bold.ttf` | Inter | 700 | SIL Open Font License 1.1 |
| `Anton-Regular.ttf` | Anton | 400 | SIL Open Font License 1.1 |

**Inter** is used for body text and card headings.
**Anton** is an Impact-style condensed display font used for meme captions.

The two Inter files are cut from the static `extras/ttf` files of the
[Inter 4.1 release](https://github.com/rsms/inter/releases/tag/v4.1) (font version 4.001) with fontTools'
subsetter, to these ranges:

```sh
python3 -m fontTools.subset Inter-Regular.ttf --output-file=out.ttf \
  --unicodes="U+0020-024F,U+02B0-036F,U+2000-206F,U+20A0-20CF,U+2100-214F,U+2190-2199,U+2212,U+FEFF"
```

That covers the Latin alphabets of Europe, Romanian among them. No font here has emoji: those are
[pictures](#emoji). `Anton-Regular.ttf` comes from [Google Fonts](https://github.com/google/fonts/tree/main/ofl/anton).

License texts, beside the files: [Inter](../../../bots/discord/src/img/fonts/LICENSE-Inter.txt),
[Anton](../../../bots/discord/src/img/fonts/OFL-Anton.txt).

## Emoji

Satori asks for each emoji that no font has, and `emoji.ts` answers with its drawing from
[Twemoji](https://github.com/discord/twemoji), the set Discord shows in the chat. The drawings are the SVG files of the
package `@discordapp/twemoji`, pinned to 17.0.3 and read from the disk. No request leaves the bot for one.

Flags and single flag letters (🇱 🇴 🇱) are handed to satori before it asks. It joins all missing emoji of a picture into
one text first, so letters that stand apart would become a flag.

| Pictures | License |
| --- | --- |
| Twemoji graphics, by Twitter, Inc. and other contributors | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

- A flag, a family and an emoji with a skin tone are one picture each. An emoji looks the same with and without its
  variation selector (U+FE0F).
- An emoji that the set doesn't have stays an empty box. So do two flag letters side by side that name no country.
- ©, ® and ™ come from the fonts even when a phone sends them as emoji. Twemoji draws them in a dark grey that a card's
  background hides.
- 38 nearly black emoji, such as ✔️, ✖️ and 🖤, have a thin light edge in the title's colour, on a card and on every
  meme. The list is in `emoji.ts`, with the rule that made it. Every other emoji is drawn as it is, dark flags and dark
  skin tones too.
- A text full of emoji takes longer: 40 of them about 100 ms, 420 (every character that `/img card` accepts) about 2 s.
  The bot itself is held up for about 30 ms of that.

## Cross-feature hooks

`/top` and `/quote` both shipped as text-only commands. Neither has an image or
card option, and no leaderboard or quote template exists. Adding one would be a
new `renderToPng` call with its own template.

## Design notes

- **Defer + editReply, not reply.** Satori + resvg takes ~100 ms. Deferring
  before rendering guarantees Discord's 3-second ACK window is met even
  under load.
- **Solid-color meme backgrounds.** v1 bundles no background images to
  avoid SSRF risk from arbitrary URL fetching and licensing questions around
  specific meme images. Background color encodes the template identity.
- **Templates are code, not data.** No user-uploadable templates. Adding a
  new template means adding a new `.ts` file and a choice entry in the
  slash command options.
