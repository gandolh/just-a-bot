# Task 23: Unslop the bot's UI text

**Depends on:** [22](22-find-the-ai-tells-in-the-ui-text.md) (its findings and rows).
**Builder:** Sonnet.
**Before you start:** run `brief-board guide` (the repo's `CLAUDE.md` says so).

Filed 2026-12-11 from [todos/unslop-the-ui.md](../../todos/unslop-the-ui.md), which holds the 136 rows (133 source
lines in 36 files); the reasons are in [wiki/ai-tells.md](../../wiki/ai-tells.md). The words only: Discord draws the
look.

## Context

Rows follow the todo's rules: a dash in a string becomes a period, a comma or a colon; a bare-dash blank becomes a
word; Title Case becomes sentence case; a neutral `!` becomes a period. Rows marked **R** change a slash command or
context-menu text, which Discord shows only after `npm run discord:register`. Every new text keeps the facts, numbers
and names of the old one.

## Decisions

All settled, none open.

- Owner, 2026-12-09: "Go with recommended for all of them", so the page's recommendation on each of its three calls.
- **Call 1, exclamation marks on game results and RPG events: keep.** A row on such a line fixes the dash only.
- **Call 2, emoji: keep.** No emoji changes.
- **Call 3, the hub's name: align it, leave the rest.** A line that has the world in scope names the hub with
  `hubPlace(world)` (new, in `rpg/locations.ts`: the hub's name for this world, a leading "The " lowercased). A line
  with no world (the static help text, an item description) says "the hub" or "the shop". Words such as "Town",
  "controller", "player" stay.
- The controller's call: the rows are re-checked against today's source before each edit; a row already changed or
  gone is noted in the outcome and skipped.

## Steps

1. Apply the todo's rows, file by file, with the Decisions above. Move the tests that pin a changed string
   (`help.test.ts`, `jukebox/format.test.ts`, any other that fails). Update the lines in `docs/` that quote a changed
   title.
2. `hubPlace` and its callers for call 3 (`rpg/combat.ts` death line, `rpg-buttons.ts`, `rpg.ts` welcome text,
   `locationui.ts` shop title); a test for `hubPlace` with two worlds.
3. `prettier --write` on the touched files, the tests, then the full check once.

## Files you OWN

- The 36 files in `bots/discord/src/` the todo names, their tests, `rpg/locations.ts` and `docs/` lines that quote a
  changed string.
- The closeout: the outcome note, `corpus/log.md`, `corpus/wiki/status.md`, the todo's status.

## Files you must NOT touch

- `bots/discord/.env`, ever: it holds the production token. Never run the bot or anything that calls `loadEnv()`
  (`discord:dev`, `discord:start`, `discord:register`), and never contact Discord.

## Acceptance

- [ ] Each todo row is applied, or noted in the outcome as already changed or gone.
- [ ] `npm run check` exits 0; `npm run corpus:lint` passes.
- [ ] End move `ready_for_deploy`.

## Owner steps

- `node cli.ts just-a-bot server` from vps-deploy.
- `npm run discord:register`, for the changed command texts (listed in the outcome).

## Outcome (2026-12-11)

Built in `00453ba`. All rows of the todo applied; no row was already changed or gone. Row texts follow the todo, with these
choices where it left room: a reminder line reads `` `id`: <t:..:R>, text ``; "Welcome!" is dropped from the first-run tip.
Call 3: `hubPlace(world)` in `rpg/locations.ts` (test `rpg/locations.test.ts`) names the hub in the death line, the
first-run tip, the new-character text and the shop title. Static text (`/rpg help`, `/help`, item descriptions, the
bag's sell refusal) says "the hub" or "the shop". Tests moved: `jukebox/format.test.ts`, `commands/help.test.ts`. `docs/`
and `README.md` quote "Save quote", "Join game", "World clock" now.

Left alone: the quote card's footer `— author` (`commands/quote.ts:287`, an attribution dash, not in the todo's rows) and
the docs headings "Quote Book".

Commands whose registered text changed (owner runs `npm run discord:register`): `/dice`, `/dice2` (descriptions),
`/tictactoe` (the opponent option), `/clock`, `/top` (the two RPG choices), `/rpg start` and `/rpg exit`, and the
"Save quote" message menu. `npm run check` exits 0; the bot was not run.
