# Task 45: The slot machine pays back about 47%

**Depends on:** none.

**Builder:** Sonnet: seven numbers, one new test and two tables in the docs.

**Before you start:** run `brief-board guide`.

Filed 2026-12-23 by the third improvements sweep over the estate's repos. The code was read again before filing. Line
numbers are from that day.

## Context

The slot machine pays back 28.4% of what is bet. The owner's call of 2026-12-23: make it 47%.

How the 28.4% comes about. A spin fills a 5 by 5 grid from seven symbols, each as likely as the others (`spin`,
`bots/discord/src/gambling/slots.ts:50-62`). Twelve lines each get a twelfth of the bet
(`bots/discord/src/commands/slots.ts:25`). A line pays when its first three, four or five cells show the same symbol:
the symbol's number from `BASE_MULT` (`slots.ts:5-13`) times 1, 4 or 15 from `LENGTH_MULT` (`slots.ts:15-19`).

| A line's first cells | Chance | Pays the line's stake times |
|---|---|---|
| exactly three alike | 6 in 343 | the symbol's number |
| exactly four alike | 6 in 2,401 | 4 times the symbol's number |
| five alike | 1 in 2,401 | 15 times the symbol's number |

That is 81/2,401 of the stake for each point of the symbol's number. Today the seven numbers are 2, 3, 4, 5, 8, 12 and
25, on average 59/7. So a line pays back 4,779/16,807 of its stake, 28.4%. Every line is the same, so the whole bet
pays back 28.4% too. A reader's run of 300,000 spins on 2026-12-23 gave 28.4% as well.

`docs/discord/gambling/README.md:107-110` says that the numbers were picked by feel and guesses that three in a row is
generous. No test holds the table: a row worth 100 times more passes all 153 tests.

## Decisions

All settled. None is open.

All settled. None is open.

- **Only the seven numbers in `BASE_MULT` change:** 🍒 3, 🍋 5, 🍊 7, 🍇 9, 🔔 14, ⭐ 20, 💎 40. They add up to 98, on
  average 14, and 14 times 81/2,401 is 162/343: 47.2%.
- **Whole numbers,** so a winning line still reads "×20" on the message.
- **The order of the symbols, the lengths' 1, 4 and 15, the twelve lines and the reels stay.**
- **The largest win of one line is now 50 times the bet** (five 💎: 40 times 15, on a twelfth of the bet). It was 31
  times. The coins are play money.
- **A test goes through all 16,807 ways a line can fall** and adds up what `evaluate` pays. No random numbers. It
  expects 162/343 of the stake, so a later change to the table has to change the test as well.
- **Small bets keep today's rule:** the win is rounded down to a whole coin once
  (`bots/discord/src/commands/slots.ts:28`).
- **The message doesn't change.** It shows no table and no percentage today, and gets none.

## Files you OWN

- `bots/discord/src/gambling/slots.ts`, a new `bots/discord/src/gambling/slots.test.ts`
- `docs/discord/gambling/README.md` (the table under "Payouts" and the line about the house edge)
- `README.md` (the example spin: its "×25", its win and its balance)

## Files you must NOT touch

- `bots/discord/src/commands/slots.ts`, the wallet, blackjack and dice

## What to do

1. Write the test first: put each of the 16,807 lines into the first row of a grid, sum what `evaluate` reports for
   "Row 1" at a line stake of 1, and expect 4,779/16,807 of the 16,807 stakes with today's table. See it pass, then
   change the expected value to 162/343 and see it fail.
2. Change the seven numbers.
3. Update the docs' table. Replace the line "House edge isn't tuned" with what the machine pays back and the three
   chances above.
4. Correct the example in `README.md`: three 💎 on a bet of 50 pay 166, so the net is +116.

## Acceptance

- The new test passes with 162/343 and fails when any of the seven numbers is changed.
- `evaluate` on a grid with exactly three 💎 at the start of the first row, at a line stake of 1, reports 40 for "Row
  1".
- The docs' table shows the seven new numbers, and the README's example adds up.
- The repo's check exits 0. Deploy step: the bot's server, the owner's.

## Outcome

Built on 2026-12-24, in the commit ending "(brief 45)". Not deployed.

- The seven numbers in `BASE_MULT` are 3, 5, 7, 9, 14, 20 and 40. `slots.test.ts` counts all 16,807 lines: it passed
  on the old table at 4,779/16,807, failed there once it expected 162/343, and passes on the new one. Raising any one
  of the seven by 1 makes it fail.
- Three 💎 at the start of the first row report 40 at a line stake of 1. The README's spin, run through `evaluate`
  with a bet of 50, pays 166, so the net is +116 and the balance 1,116.
- Not tried in Discord.
