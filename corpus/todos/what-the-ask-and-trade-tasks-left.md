---
title: What the ask and trade tasks left
created: 2026-12-24
status: promoted
---

Promoted on 2026-12-24 to [task 48](../briefs/done/48-a-refused-trade-names-the-item-as-the-card-does.md) and [task
52](../briefs/todo/52-the-decisions-page-has-room-again.md).

Seen by the builder of tasks 40 to 42. None of it was changed.

1. **Two trade messages still say an item's code.** Since task 42 the card shows "Wolf Pelt", but a refused trade says
   "no longer has wolf-pelt" (`missingItem` in `bots/discord/src/rpg/trade.ts`) and a refused pick says "You don't have
   wolf-pelt to offer." (`handleTradeSelect` in `bots/discord/src/commands/rpg-buttons.ts`).
2. **One test's name is out of date.** "Wicket going away mid-wait" in `bots/discord/src/ask/answer.test.ts` throws a
   plain `WicketError`, which since task 40 means a refusal and not a lost answer.
3. **`corpus/wiki/decisions.md` is at its 200-line limit.** The next decision needs the page split first.

**Not tried by tasks 40 to 42:** nothing ran live in Discord or against a real Wicket, and no image was built. After
the next image build, see that the bot starts: `ask/answer.ts` now takes the logger from the shared package.
