---
title: open bets after a restart
created: 2026-12-22
status: open
tags: [gambling, owner]
---

# Open bets after a restart

**The owner decides:** does the bet of a hand that a restart cut off come back? Found by the model of
[task 31](../briefs/done/31-a-checked-model-of-the-coins-in-a-bet.md) and replayed on the real code.

The hands live in memory. After a restart, and so after every deploy, the buttons answer "This game has expired." and
the bets are gone: one or two bets of a `/blackjack` hand, and what both players put on a `/blackjack2` table. `/dice2`
keeps its duels the same way.

An invite nobody answers belongs to the same question. The challenger's ante stays taken for as long as the bot runs,
nothing gives it back but Decline, and the next restart loses it.

**Answer A: leave it.** The gambling manual says so today: "A bot restart mid-hand forfeits the bet. Acceptable trade for
a hobby bot." Coins are free with `/coins add`. Then `NoBetIsLeftBehind` is no rule for a restart: the replay's test
goes, `Hand.today-restart.cfg` goes, and the manual also names the unanswered invite.

**Answer B: give it back.** The bets of open hands are kept in `wallets.json`, in the same write as the coins. A second
file would leave a moment between two writes where a bet is counted twice or not at all. The first `load()` after a
start gives each open bet back and clears the list. A lost hand then needs a write too, to take its bet off the list. An
invite nobody answers can end the same way after a day. `Hand.fixed.cfg` has the outcome (`RestartPaysBack`), not these
writes, so the brief for it models them first.

My pick is A: the loss is play money, a restart is rare, and B adds a write to every hand.
