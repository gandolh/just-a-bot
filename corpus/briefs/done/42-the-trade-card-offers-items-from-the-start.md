# Task 42: The trade card offers items from the start

**Depends on:** none.

**Builder:** Sonnet: one function called instead of its copy, one branch, and tests on the real handler with stand-in
interactions.

**Before you start:** run `brief-board guide`.

Filed 2026-12-23 by the third improvements sweep over the estate's repos. The code was read again before filing. Line
numbers are from that day.

## Context

A trade in the RPG opens with a card that has no item menus, so two players who want to swap items see only coin
buttons. The menus come once somebody changes the coins or presses Confirm.

Paths are under `bots/discord/src/`. `postTradeProposal` (`commands/rpg-buttons.ts:408-438`) builds its own rows, a
shorter copy of `buildTradeComponents` (lines 591 to 673). Every later redraw calls `buildTradeComponents`, so only
the first card is wrong. With two players who have no coins, the +10 buttons answer "Not enough coins." and the card
stays as it was. The manual (`docs/discord/rpg/README.md:265`) promises the item menu from the start.

Two smaller faults sit on the same card:

- **A failed trade leaves an old check mark.** Ana confirms, then spends the coins she offered. Dan confirms and reads
  "Trade failed: Ana no longer has enough coins." Both confirmations are cleared in the world, but the card still
  shows ✅ for Ana. Ana is not told, and waits (lines 768 and 769).
- **Items show their code.** The card and the menus say `wolf-pelt`, the shop and the bag say "Wolf Pelt".

## Decisions

All settled. None is open.

- **The first card calls `buildTradeComponents`** with the trade that `startTrade` returns and both bags. The copy
  goes. This was tried: the menus are there on the first card.
- **After a failed trade the card is redrawn** with both sides waiting, and the reason goes to the player who pressed,
  in private, as today. The redraw is the answer to the button, the reason is a follow-up.
- **Items show their `label`** from `rpg/items.ts` on the card and in the menus. An unknown code shows as it is. The
  value a menu sends stays the code.
- **The file is not split here.** That stays on the watch list in `corpus/log.md`.

## Files you OWN

- `bots/discord/src/commands/rpg-buttons.ts`, `bots/discord/src/commands/rpg-buttons.test.ts`
- `docs/discord/rpg/README.md`, the part about trading
- `corpus/`

## Files you must NOT touch

- `bots/discord/src/rpg/trade.ts` and `world.ts`: the swap itself is right and tested
- Any `.env`

## What to do

1. Write the tests first, with `handleRpgButton`, a stand-in interaction and `setWorldWriterForTests`: the first card,
   a failed trade, an item's name.
2. Make the three changes.
3. Say in the manual that a failed trade clears the check marks on the card.

## Acceptance

- The first card of two players with items has two item menus, the coin buttons and the confirm row. A player with an
  empty bag has no menu.
- After a failed trade the card shows ⏳ on both sides, and the player who pressed reads the reason.
- The card and the menus say "Wolf Pelt", and choosing it still offers `wolf-pelt`.
- `npm run check` exits 0. Deploy step: `server`, the owner's.

## Outcome (2026-12-24)

Built as written; the commit's subject ends in `(brief 42)`. The first card comes from `buildTradeComponents`, a failed
trade redraws the card and then tells the presser in private, and the card and menus show item labels. `trade.ts` and
`world.ts` are unchanged, so two messages still name an item by its code: "no longer has wolf-pelt" after a failed trade,
and "You don't have wolf-pelt to offer." Not deployed, and not tried in Discord.

Owner step: `node cli.ts just-a-bot server` from vps-deploy.
