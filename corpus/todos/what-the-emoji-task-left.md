---
title: What the emoji task left
created: 2026-12-25
status: promoted
---

# What the emoji task left

Promoted on 2026-12-27 to [task 53](../briefs/todo/53-a-card-full-of-emoji-doesnt-hold-the-bot-up.md), [task
54](../briefs/todo/54-a-flag-letter-on-its-own-is-always-drawn.md) and [task
55](../briefs/blocked/55-dark-emoji-have-a-light-edge-on-img-pictures.md) (waits for its drawing).

Noticed by the builder of [task 50](../briefs/done/50-a-card-draws-its-emoji.md). The first was measured, the second drawn, the
third seen in pictures.

- **A text full of emoji holds the bot up.** A card takes up to 420 emoji, and drawing that many took about 2 seconds on a busy
  laptop, against 0.07 seconds for the same card before. The drawing is synchronous, so nothing else runs meanwhile, and the
  Jukebox's sound could stutter. Forty emoji take 0.12 seconds. To settle: a limit on how many are drawn as pictures, or the
  drawing in a worker.
- **Single flag letters stay boxes.** satori joins all emoji it has no font for before it asks for a picture, so letters that stand
  alone pair up into flags that don't exist.
- **A few of Twemoji's pictures are dark** (✔️, ✖️, 🖤) and hard to see on the card and on the black meme.
