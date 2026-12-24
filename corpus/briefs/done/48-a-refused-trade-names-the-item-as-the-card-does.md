# Task 48: A refused trade names the item as the card does

**Depends on:** none.

**Builder:** Sonnet: one small function moved and used in two messages.

**Before you start:** run `brief-board guide`.

Filed 2026-12-24 from this repo's open todos, which the owner had read and asked to be built: stored data stays as it
is, and nothing a person sees changes without an approved drawing. The code was read again before filing. Line numbers
are from that day.

## Context

Two messages of a trade say an item's code. The card says "Wolf Pelt", and when the trade is refused the bot says "Ana
no longer
has wolf-pelt." A pick that isn't in the bag any more gets "You don't have wolf-pelt to offer."

The first is `executeTrade` with `missingItem` (`bots/discord/src/rpg/trade.ts:76-79` and `:93`), the second is
`handleTradeSelect`
(`bots/discord/src/commands/rpg-buttons.ts:813`). Seen by the builder of brief 42, which changed the card only.

## Decisions

All settled. None is open.

- **Both use the name the card shows today.** `itemLabel` (`bots/discord/src/commands/rpg-buttons.ts:539`) gives it
  for the card at
  line 545 and for the menus at lines 574 and 592. No new wording: the sentences stay, with the name in the code's
place.
- **`itemLabel` moves to `bots/discord/src/rpg/items.ts`,** beside `getItem`, so `bots/discord/src/rpg/trade.ts`
  doesn't import
  from a command.
- **An item that the list doesn't know keeps its code,** as on the card.
- **Stored data stays as it is:** bags and offers hold codes as before, and nothing in a world file is rewritten.

## Files you OWN

- `bots/discord/src/rpg/items.ts`, `bots/discord/src/rpg/trade.ts`, `bots/discord/src/rpg/trade.test.ts`
- `bots/discord/src/commands/rpg-buttons.ts`, `bots/discord/src/commands/rpg-buttons.test.ts`

## Files you must NOT touch

- `bots/discord/src/rpg/world.ts`, any env file. Never start the bot, never run `npm test`.

## What to do

1. Two failing tests with `wolf-pelt`: a trade that is refused because the item is gone, and a pick of an item that is
   gone.
2. Move the function, use it in both messages.

## Acceptance

- The two messages say "no longer has Wolf Pelt." and "You don't have Wolf Pelt to offer."
- The tests already in `bots/discord/src/rpg/trade.test.ts` and `bots/discord/src/commands/rpg-buttons.test.ts` pass
  unchanged,
  among them the one that expects "A no longer has
  sword." for an item the list doesn't know.
- In the test of the refused trade, the world's characters are the same before and after it.
- `npm run check` exits 0.

## Outcome

Built on 2026-12-25, in the commit ending "(brief 48)". Not deployed.

- `itemLabel` stands beside `getItem` in `bots/discord/src/rpg/items.ts`. The card, the menus and the two messages use
  it.
- Three new tests, each seen to fail on the code before: a refused trade for side A and for side B says "no longer has
  Wolf Pelt." and leaves the characters as they were, and a pick of an item that is gone says "You don't have Wolf Pelt
  to offer." An item that the list doesn't know keeps its code there too. Putting the code back in any one of the
  messages makes its test fail.
- The tests that were there pass unchanged.
- Not tried in Discord.
