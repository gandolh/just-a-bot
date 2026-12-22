# Task 32: The trade card says who is A and who is B

**Depends on:** none.

**Builder:** Sonnet: two headings.

**Before you start:** run `brief-board guide`.

Filed 2026-12-22 by an improvements sweep over the estate's repos. The code was read again before filing. Line numbers
are from that day.

## Context

A trade between two players is one card with two columns and buttons for A and B. Each column's heading says whose it
is.

`bots/discord/src/commands/rpg-buttons.ts:399-400` and `:580-581` put a mention into the heading: `⏳ <@123…> offers`.
Discord doesn't turn mentions into names in the heading of a field, so players read a long number and can't tell which
side is theirs. This rests on Discord's documentation and wasn't looked at in a client.

## Decisions

All settled. None is open.

- **The heading is "A · <character name>"**, with the status sign in front, as today.
- **The mention moves to the first line of the column's text**, where Discord does show it.
- **One function builds the card** for both places.

## Files you OWN

- `bots/discord/src/commands/rpg-buttons.ts` and its test

## Files you must NOT touch

- `bots/discord/src/rpg/trade.ts`

## What to do

1. Write the function and test it for an empty offer and a full one.
2. Use it in both places.

## Acceptance

- No field name in the bot holds `<@`.
- `npm run check` exits 0. **Owner:** after the deploy, open one trade and look at the card.
