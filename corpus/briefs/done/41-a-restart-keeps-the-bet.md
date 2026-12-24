# Task 41: A restart in the middle of a hand keeps the bet

**Depends on:** none.

**Builder:** Sonnet: words, one test and one run of a model. No bot code changes.

**Before you start:** run `brief-board guide`.

Filed 2026-12-23. The owner's answer, 2026-12-23, to "should a player get their bet back when the bot restarts in the middle
of a hand?": no, leave it. It is play money and restarts are rare. This is answer A of
a todo, since deleted; the answer is in [open questions](../../wiki/open-questions.md).

## Decisions

All settled. None is open.

- **`NoBetIsLeftBehind` is no rule for a restart.** The replay test "the bet of an open hand comes back after a restart"
  (`bots/discord/src/gambling/wagers.replay.test.ts:144`) goes, and so does `Hand.today-restart.cfg` in the skill
  `verify-wagers`. Look for the same in `/blackjack2` and `/dice2`.
- **`Hand.fixed.cfg` and `Challenge.fixed.cfg` both lose the restart that pays back** (corrected 2026-12-23 by the third
  improvements sweep: the second file has the same two lines). Each gets `RestartPaysBack = FALSE` and `Restarts = FALSE`.
  With restarts on and nothing paid back, `NoBetIsLeftBehind` fails at the first restart (`Hand.tla:111-117` and `:144`,
  `Challenge.tla:148-153` and `:183-184`), so a restart is left out of what the fixed runs promise. The rule stays for a
  reply that Discord refuses (`Hand.refused-keeps.cfg`). The skill's `SKILL.md` says in one line that restarts are outside
  the fixed runs since this task.
- **The manual says it,** in `docs/user-flows.md` and in the gambling manual: a restart ends the hand and the bet is gone. The
  ante of an invite that nobody answers stays taken until Decline, and a restart loses it too.
- **The question is closed:** the todo goes to the place this corpus uses for answered ones, with the answer and its date, and
  `wiki/open-questions.md` and `wiki/status.md` no longer ask it.

## Files you OWN

- `bots/discord/src/gambling/wagers.replay.test.ts`, `.claude/skills/verify-wagers/`, `docs/`, `corpus/`

## Files you must NOT touch

- Any other file under `bots/`, any `.env`

## Acceptance

- No test expects a bet back after a restart, and no page calls it an open question.
- The skill's runs give the results that `model.json` names, and it is synced as the skill says.
- `npm run check` exits 0. Deploy step: none.

## Outcome (2026-12-24)

Built; the commit's subject ends in `(brief 41)`. The replay test of a restart and `Hand.today-restart.cfg` are gone, and
`Hand.fixed.cfg` and `Challenge.fixed.cfg` have `Restarts = FALSE`. `/blackjack2` and `/dice2` had no restart test or
config of their own. All 16 runs gave the results in `model.json`, and the skill is synced. The corpus has no folder for
answered todos, so the todo is deleted and the answer is in [open questions](../../wiki/open-questions.md) and the log.
No decision entry: `decisions.md` is at its page limit. No bot code changed. Deploy step: none.
