---
name: verify-wagers
description: Model-checks the coins in a bet (/blackjack, /blackjack2 and the wallet file), so that no bet is taken twice or left behind. Use before and after a change to wallet.ts, gambling/blackjack.ts, commands/blackjack.ts or commands/blackjack2.ts, and when check-models.mjs says verify-wagers failed.
---

# Verify the coins in a bet

Three small TLA+ models of the code, checked by TLC in every order the steps can happen, and a replay of each broken
path on the real code.

| Model | Rule | The harm when it breaks |
|---|---|---|
| `Hand.tla`, one `/blackjack` hand | `DoubleTakesOneBet`: Double takes one more bet, however often it is clicked | You lose a bet you didn't place |
| `Hand.tla` | `NoBetIsLeftBehind`: the bets of a hand that never ended come back | You lose the bet and never see the cards |
| `Challenge.tla`, one `/blackjack2` table | `AcceptTakesOneBet`: Accept & ante takes one ante, however often it is clicked | The opponent pays twice for one seat |
| `Challenge.tla` | `DoubleTakesOneBet`, the same for a seat | As above |
| `Challenge.tla` | `NoBetIsLeftBehind`: the bets of a table that went away come back | The opponent's ante is gone |
| `Wallet.tla`, the first commands after a start | `EveryChangeIsKept`: each change is in the file and in memory | A `/coins add` or a win is gone after you saw it |

## What it found

The code of 2026-12-22 broke all of them. Each path was replayed on the real code.

- **Double, solo (fixed).** A second click passed the check, because `game.doubled` is set after the wallet has
  written. The hand now takes one click at a time.
  [Task 34](../../../corpus/briefs/done/34-a-blackjack-hand-takes-one-click-at-a-time.md).
- **Accept twice, Accept and Decline, Double twice, at a table (fixed).** `table.started` and `tables.delete` come
  after the write too. The table now takes one click at a time, and so does a `/dice2` duel.
  [Task 35](../../../corpus/briefs/done/35-a-blackjack2-table-takes-one-click-at-a-time.md). Setting `table.started`
  before the bet is taken would have closed the first and left the second open: Decline, then Accept
  (`Challenge.started-first.cfg`).
- **The wallet after a start (fixed).** Two commands read the file, and the second copy took the place of the first with
  its change. `load` now keeps the copy that is in memory first.
  [Task 36](../../../corpus/briefs/done/36-the-wallet-keeps-the-copy-that-is-already-in-memory.md).
- **A refused reply (fixed).** The bet was taken, Discord refused the message with the buttons, and there was no hand.
  `execute` of `/blackjack`, `/blackjack2` and `/dice2` now gives the bet back and throws on.
  [Task 37](../../../corpus/briefs/done/37-a-bet-comes-back-when-discord-refuses-the-reply.md).
- **A restart in the middle of a hand (left as it is).** The bets are gone. The owner said on 2026-12-23 that they stay
  gone, so `NoBetIsLeftBehind` is no rule for a restart.

`Hand.fixed.cfg`, `Challenge.fixed.cfg` and `Wallet.fixed.cfg` hold with every fix. Restarts are outside the fixed runs since
2026-12-24: the first two set `Restarts = FALSE`.

## Run it

```sh
node vendor/house-style/bin/check-models.mjs run verify-wagers
npm run test:clean
```

The first needs Java 11 or later and takes under a minute. The second runs every test in a copy without the `.env`, with
`bots/discord/src/gambling/wagers.replay.test.ts` among them. The test of an open finding is expected to fail, with the
wrong number of today written down in `failsToday(today, right)`. One that turns red means the bug is gone, or that the
code now gives another wrong number. The test of a fixed finding is a plain test.

## When you change the code

1. Change the model in the same way. The comment over each action names its function. One action is the code between two
   `await`s that wait for the disk or for Discord. An `await load()` with the wallet in memory doesn't let another
   click in, so the check and the change in `tryDebit` are one step.
2. Run both commands. Read a broken rule's path with `/statechart`, then find each of its steps in the code. If a step
   can't happen there, the model is wrong. If every step can, it is a bug, and a replay shows it.
3. `node vendor/house-style/bin/check-models.mjs sync verify-wagers` records the files' contents, once every run gives
   its recorded result. Run it only after steps 1 and 2.

## When a finding is fixed

1. Take `failsToday(…)` out of its replay, so that it is a plain test.
2. Set the fixed value in every `today` config of that model, because each of them describes the code as it is. In
   `model.json` the config of the fixed rule becomes `holds`.
3. Move "(the code today)" in the model's comment to the new value.
4. Keep one config with the old value that still breaks the rule: copy the `today` config first, under a name such as
   `Hand.both-run.cfg`.
5. Move the finding's line above to the past tense, repoint its link to `done/`, and `sync`.

## What it covers, and what it doesn't

- `Hand`: one hand, a player with three bets, any order of Hit, Stand and Double, a reply that Discord refuses. No run
  restarts the bot.
- `Challenge`: one table from the invite on, four bets a player, up to three clicks waiting at once, a dealt 21 for
  either seat. No run restarts the bot.
- `Wallet`: two commands that change a balance and one that looks, on a wallet nobody has read yet.
- A restart is `shutdown()` in `index.ts`: the queued writes land first. A killed process can also lose the last write.
  That is left out.
- **Payouts are not checked here,** only the bets that are taken. Rules 1 and 3 of brief 31 about payouts were checked
  outside this repo, and the owner has the answer.
- Left out: `/slots` and `/dice`, where every click is a bet of its own; `/dice2`, whose invite works like the one of `/blackjack2`
  and has no model; an invite nobody answers, which keeps the challenger's ante until Decline or a restart; two bots on one
  wallet file.
