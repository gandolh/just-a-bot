# Task 52: The decisions page has room again

**Depends on:** none.

**Builder:** Sonnet: one section moved, one number out, one test renamed.

**Before you start:** run `brief-board guide`.

Filed 2026-12-24 from this repo's open todos, which the owner had read and asked to be built: stored data stays as it
is, and nothing a person sees changes without an approved drawing. The code was read again before filing. Line numbers
are from that day.

## Context

The next decision can't be written down: `corpus/wiki/decisions.md` stands at the lint's limit of 200 lines. Two
smaller lines are
out of date beside it, the number of tests in the setup page and the name of one test.

- `corpus/wiki/decisions.md` has 204 lines with its header. Its section "Discord-only" (line 103) tells what was
  removed and why,
  which is the subject of `corpus/wiki/decisions-removals.md` (65 lines).
- `docs/common/setup.md:50` says that the suites held 119 tests on 2026-11-16. They hold more after each brief.
- `bots/discord/src/ask/answer.test.ts:131` is called "Wicket going away mid-wait", and throws a plain `WicketError`.
  Since brief 40
  that is a refusal; a lost answer is a `WicketNoAnswer` (`bots/discord/src/wicket/client.ts:20-23`).

## Decisions

All settled. None is open.

- **The section "Discord-only" moves whole to `corpus/wiki/decisions-removals.md`.** Every line is kept, with its
  `stale-ok` marks.
  `corpus/wiki/decisions.md` keeps one sentence and a link under "Removed features and replaced packages", as it has
for the others.
- **The number goes from the setup page,** and the list of what the suites cover stays. A number there is wrong after
  the next test.
- **The test says "a refusal from Wicket mid-wait withdraws the job and answers privately",** and its error text
  becomes a refusal's.
  What it asserts stays the same: the outcome, the withdrawn job, the private answer.

## Files you OWN

- `corpus/wiki/decisions.md`, `corpus/wiki/decisions-removals.md`, `corpus/index.md` (generated),
  `docs/common/setup.md`
- `bots/discord/src/ask/answer.test.ts`

## Files you must NOT touch

- `bots/discord/src/ask/answer.ts`, `corpus/briefs/done/`

## What to do

1. Move the section and repair the links that point at its heading, in both pages and in the rest of `corpus/` and
   `docs/`.
2. The number and the test's name.
3. `bash corpus/lint.sh --index`, because the removals page's summary names one more subject.

## Acceptance

- `npm run corpus:lint` exits 0, and `corpus/wiki/decisions.md` has at least 25 lines of room.
- The moved lines are the same lines: `git diff --color-moved` shows them as moved, and none is missing.
- `npm run check` exits 0.

## Outcome

Built on 2026-12-25, in the commit ending "(brief 52)". Not deployed.

- `corpus/wiki/decisions.md` has 168 body lines of 200, so 32 are free. The section's 33 lines are in
  `corpus/wiki/decisions-removals.md` as they were: `git diff --color-moved` shows 33 moved out and 33 moved in.
- The section's last point speaks of a decision "above", which stayed in `decisions.md`. The removals page's opening
  says so and links to it, since the lines themselves were to stay the same.
- No link pointed at the heading. Two that sent a reader to `decisions.md` for this removal now go to the removals page:
  one in `corpus/wiki/overview.md`, one in `docs/common/architecture.md`.
- The setup page lists what the suites cover, without a number.
- The test has its new name, and its error is a refusal's: "Wicket answered 401: unknown token". With the withdrawal
  taken out of `answer.ts` in a copy it fails, and so it does when a refusal is waited out like a lost answer.
