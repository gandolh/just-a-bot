# Task 31: a checked model of the coins in a bet, and charts of the main flows

**Depends on:** my-personal-skills task 79 (house-style 1.11.0 and plugin 0.98.0).

**Builder:** Opus: it reads code where the order of steps matters, writes a model of it and judges what a broken rule
costs.

**Before you start:** run `brief-board guide`.

Filed 2026-12-22 by my-personal-skills after reading this repo's code (its wiki page `state-machines-2026-12-22.md`).
Nothing was run here.

## Context

A blackjack hand takes the bet from the player's wallet, keeps the game in memory and pays out at the end. Each click
on a button is its own event, and the wallet writes a file between the check and the change. The coins are play money,
but a player who loses them to a fast second click notices.

The tests run this code in one order. A model runs it in every order: `create-formal-verification-skill` describes the
steps in TLA+, a small language for this, and its checker, TLC, tries each order and prints the shortest path that
breaks a rule. `statechart` draws a user flow as a checked Mermaid chart. Both come with the personal-skills plugin.
The rules for using them are one page, the house-style skill's `references/state-machines.md`. Read it first.

## Decisions

All settled. None is open.

- **A restart is in scope.** Whether an unfinished bet comes back is the owner's call: file it as a finding with both
  answers.
- **One skill per subsystem:** `verify-wagers`, in `.claude/skills/`.
- **"Suspected" means read, not run.** It is a bug once TLC finds the path and a test replays it on the real code. One
  that doesn't happen is written down too, with the reason.
- **A rule that holds is a result.** The model stays, with a second config that breaks the rule, so that a later
  change to the code is checked against it.
- **No product code changes.** Each bug gets its own brief with the path, the harm and a fix the model has already
  passed. Its replay is a test that is expected to fail, so `npm run check` stays green until the fix is in.
- **TLC stays out of `npm run check`,** because it needs Java. `check-models.mjs` goes in: it fails when code changes
  under a model.

## `verify-wagers`: bets

**What can happen at the same time.** Two clicks on one button, or on two different ones, while the wallet is writing.
Two players on one table. A restart in the middle of a hand.

**The rules it must keep**

1. Every bet that was taken ends once: lost, given back or paid.
2. Double takes exactly one more bet and pays for two.
3. The coins of all players change only by what the results say, in whatever order the clicks come.
4. A bet of a hand that never ended is given back.

**Read first**

- `bots/discord/src/gambling/wallet.ts`: `load`, `tryDebit`, `credit`, `persist`
- `bots/discord/src/gambling/blackjack.ts`: `doubleDown`, `settle`, `settleHand`, `finishWithDealer`
- `bots/discord/src/commands/blackjack.ts`: `execute`, `handleBlackjackButton`
- `bots/discord/src/commands/blackjack2.ts`: join and decline, the double, `advanceOrFinish`

**Suspected**

1. Two quick clicks on Double both pass the check, because `game.doubled` is only set after the wallet has written.
   Both take a bet, and the hand pays for one double.
2. Hit or Stand can run while Double waits for the wallet, so one hand can end twice.
3. In a challenge, two clicks on Accept take the opponent's bet twice, because `table.started` is set after the wallet
   has written. Accept and Decline together give the challenger's bet back while the game starts.
4. The hands live in memory. After a restart the buttons answer "This game has expired." and the bets are gone.
5. Two commands right after a start can both read the wallet file, and the second copy replaces the first with its
   change.

The phases of the Mafia game were read too (`bots/discord/src/mafia/phases.ts`). Each one is claimed before its first
`await`, so it gets no model.

**Where a replay gets in.** The tests run on `node:test`; `bots/discord/src/gambling/blackjack.test.ts` shows how.
Give the button handlers a stand-in interaction. The wallet's file path is fixed, so the replay must never reach the
real `bots/discord/data/wallets.json`: replace the wallet module (`mock.module`), or run on a copy of the folder.

## The user flows

`docs/user-flows.md`, one chart for each, 20 arrows or fewer, in the words on the screen. Under each chart: what it
leaves out, and the commit it was read from.

| Flow | Chart these too |
|---|---|
| A hand of blackjack | Too few coins, a double, an expired game |
| Challenge another player | Declined, nobody answers, too few coins |
| A Mafia game from the lobby to the end | Too few players, someone who doesn't vote |
| The role-playing game's day | What a player does again tomorrow |
| Play a song on the jukebox | Nobody in the voice channel, a song that fails |

## Files you OWN

- `.claude/skills/verify-wagers/`
- The replay: `bots/discord/src/gambling/wagers.replay.test.ts`, with `{ expectFailure: true }`
- `docs/user-flows.md`, and its row in `docs/README.md`
- `vendor/house-style/` (the sync writes it) and `check:conventions` in `package.json`
- `corpus/`

## Files you must NOT touch

- Product code, and the tests that are there already
- The running bot: one bot runs per token, so never start it for this
- `bots/discord/data/`

## What to do

1. `npm run house-style:sync -- house-style-v1.11.0`, then `npm run check:conventions`. A new finding sits on a line
   with an apostrophe in its text and was always there: fix it in a commit of its own, the one change to product code
   this brief allows. If the tag doesn't exist, stop and tell the owner.
2. Read the files above, then write the skill by `create-formal-verification-skill`. Each step of the model has the
   name of its function. `<Model>.today.cfg` is the code as it is.
3. Write `model.json`: the files the model covers, and for each config `holds` or the rule it breaks. For a rule that
   holds today, add a config that breaks it. `node vendor/house-style/bin/check-models.mjs run` tells whether TLC
   agrees.
4. Replay each path on the real code, in the file named above.
5. For each bug: put the fix in the model, run it again, and file a brief in `corpus/briefs/todo/`.
6. `node vendor/house-style/bin/check-models.mjs sync <skill>`, then add
   `&& node vendor/house-style/bin/check-models.mjs` to the end of `check:conventions`.
7. Draw the flows by the `statechart` skill's `SKILL.md`.
8. In the wiki: a line in `status.md`, and in the page that describes this code what the model says about it.

- `npm run test:clean` is the test command here, not `npm test`.

## Acceptance

- `npm run check` passes.
- `node vendor/house-style/bin/check-models.mjs run` gives the recorded result for every config, and at least one
  config breaks a rule.
- Every suspicion above has an answer: a replay and a brief, or the reason it can't happen.
- With one line changed in a covered file, `check-models.mjs` fails. Undo the line.
- `git diff` shows no change to product code outside step 1.
- Every chart in `docs/user-flows.md` shows on GitHub.

## Owner steps

- Before: merge my-personal-skills' branch, push the tag `house-style-v1.11.0`, update the plugin to 0.98.0.
- Before: Java 11 or later on the machine that builds this (`java -version`). TLC downloads itself.
- After: read what broke, if anything did, and say which fix goes first.

## Outcome (2026-12-22)

Built in the commit ending in "(brief 31)", after `Tooling: house-style 1.11.0`, which found nothing new.

`verify-wagers` has three models: one `/blackjack` hand, one `/blackjack2` table, and the first commands after a start.
Eleven configs, each with the recorded result; larger numbers of coins and clicks were tried once and changed nothing.
The replay runs the real handlers on a copy of their files in a temporary folder, with the real wallet file in it.

| Suspicion | Answer |
|---|---|
| 1. Two clicks on Double | Happens, alone and at a table. A third bet is taken. [Task 34](../done/34-a-blackjack-hand-takes-one-click-at-a-time.md), [Task 35](../done/35-a-blackjack2-table-takes-one-click-at-a-time.md) |
| 2. Hit or Stand while Double waits | Checked with a model and a replay outside this repo. The owner has the answer |
| 3. Accept twice, Accept and Decline | Both happen. The opponent pays two antes, or loses the one. [Task 35](../done/35-a-blackjack2-table-takes-one-click-at-a-time.md) |
| 4. A restart | Happens: the bets are gone. [The todo](../../todos/open-bets-after-a-restart.md) has both answers for the owner |
| 5. Two commands right after a start | Happens, also when the second one only looks. [Task 36](../todo/36-the-wallet-keeps-the-copy-that-is-already-in-memory.md) |

The model showed one more: the bet is gone when Discord refuses the message with the cards
([Task 37](../todo/37-a-bet-comes-back-when-discord-refuses-the-reply.md)). The fixes of 34 to 37 hold in the model, and
in a copy of the code they turned six of the seven replays green (the seventh is the restart).

**Checks.** `npm run check` exits 0 with 5 + 138 tests (131 before). With one line of `wallet.ts` changed,
`check-models.mjs` failed; the line was put back. `git diff` shows no product code. The docs site builds. The five
charts were rendered with Mermaid 11.17.2 and looked at; GitHub itself shows them after the push.

**Different from the brief.** The replays use `expectFailure` with the wrong number of today in place of `true`, so that a
broken test setup doesn't count as the expected failure. The docs site has no Mermaid, so it shows the charts as text.
