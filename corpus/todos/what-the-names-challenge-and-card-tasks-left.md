---
title: What the names, challenge and card tasks left
created: 2026-12-24
status: promoted
---

Promoted on 2026-12-24 to [task 49](../briefs/todo/49-the-upload-says-why-it-goes-around-the-library.md), [task
50](../briefs/blocked/50-a-card-draws-its-emoji.md) (waits for its drawing) and [task
51](../briefs/todo/51-the-raw-html-parser-moves-to-9-2-2.md).

Seen by the builder of tasks 43, 46 and 44, and by the check after them. None of it was changed.

1. **The challenge line of `/c42` was never seen in Discord.** Its words match the drawing and the tests hold who is
   notified, but no test server was at hand, so there is no picture of it.
2. **An emoji on a card is still an empty box.** Task 44 left emoji out: no font here has them.
3. **`corpus/wiki/status.md` says the gate runs 119 tests.** It ran 182 after task 44.
4. **`bots/discord/src/img/upload.ts` explains its upload workaround by Node 24.** The repo runs Node 26 now; nobody
   checked whether the workaround is still needed.
5. **The docs build can lose text without saying so.** The root `package.json` forces `parse5` 8 onto every package,
   and `hast-util-raw` is locked at 9.1.0, which was written for `parse5` 7. With that pair a raw HTML block that ends
   in text loses the text: `<div>y` comes out as an empty `div`. No page has such a block today (every Markdown file
   was scanned on 2026-12-24). `hast-util-raw` 9.2.2 asks for `parse5` 8 itself and reads the same input right:
   `npm update hast-util-raw` moves the lockfile there.

**Not tried by tasks 43, 46 and 44:** anything in Discord, the image build, the docs-site build.
