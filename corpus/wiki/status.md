---
summary: Dated snapshot (2026-11-11) of just-a-bot, per area — the Discord-only bot, deployed as a container with its state outside the mirror (2026-10-07); the 2026-09-26 audit fixes (2026-10-02); the Jukebox built (2026-10-09, atrium's own login 2026-10-13) but not heard in Discord or deployed; the docs site on Docusaurus (2026-10-19, not deployed); the eleven briefs of the 2026-10-20 sweep built on 2026-11-02, not deployed; briefs 12-17 built on 2026-11-04 and 2026-11-05 (13-17 not deployed); brief 18, the house style and npm run check, built 2026-11-11 (its flaky RPG test fixed the same day); the image's dev tools as a todo; the local .env's WICKET_URL is not a URL; what is left for the owner.
updated: 2026-12-27
---

# Status — 2026-11-11

Production runs the 2026-10-07 container. `npm run check` is the gate since
brief 18 (2026-11-11): typecheck, lint, format, conventions, and the tests
through `npm run test:clean` (203 of the bot and 5 of `shared` on 2026-12-25), in a copy without the `.env` (never `npm test`
in the checkout). Brief numbering restarted at 01 on 2026-11-02 (see
[`../log.md`](../log.md), "Briefs reset").

**2026-12-14:** the image runs Node 26.15.0 (brief 28), `satori` 0.64.3 and `zod` 4.6.7 (brief 27, built, not
deployed yet); `npm audit` reports 0 (again since 2026-12-24, brief 47); typedoc dropped on the owner's call, 2026-12-15 (brief 29).

## By area

- **Scope** (2026-08-27). Discord-only: the Slack, WhatsApp and dice-table
  Activity bots are gone, and so is `/dicetable`. Workspaces are
  `shared`, `bots/discord` and `docs-site` ([decisions.md](decisions.md),
  [decisions-removals.md](decisions-removals.md)).
- **Removed commands** (2026-10-06). `/dnd` and `/post` are deleted, not
  shelved.
- **The 2026-09-26 audits** (fixed 2026-10-02). Crash guard, users-only
  mentions, per-turn and per-phase timers, counted trades, atomic JSON writes,
  `/help` from the registry, `/quote add` permissions, real dates, a
  `node:test` suite ([audit-fixes.md](audit-fixes.md)).
- **Production** (2026-10-07). A container from `infrastructure/`, deployed by
  `vps-deploy`; state in two bind mounts at `/srv/just-a-bot/state/`, outside
  the rsync mirror. The owner purged the old state, so the bot started fresh.
  Since brief 15 (2026-11-04, not deployed) the image runs `node --import tsx`
  as PID 1 with no npm in front ([architecture.md](architecture.md)).
- **Music: the Jukebox** (built 2026-10-09). The bot plays atrium's library in
  voice, steered by atrium over a long-poll; `/jukebox` is the Discord remote.
  Since 2026-10-13 it signs in as a local atrium user with the `jukebox` role,
  not a Ward account. Run against a local atrium with a stand-in speaker; **not
  heard in Discord and not deployed** ([jukebox.md](jukebox.md)).
- **Docs site** (2026-10-19). `docs-site/` renders `docs/` and `corpus/` with
  Docusaurus at `/just-a-bot/docs`; the rendered pages are generated on every
  build and gitignored. `vps-deploy` flipped the stack to Docusaurus the same
  day; **not deployed**.
- **The house style** (2026-11-11, brief 18, not deployed). Prettier at 120
  with double quotes, the house TypeScript flags and ESLint config, vendored
  from the skills library as `vendor/house-style/` 1.1.0; `npm run check` and
  `check:fast`; `.claude/rules/bot.md` for agents
  ([decisions.md](decisions.md), "The house style, formatted and checked").
- **Bounded caches** (2026-11-24, brief 21, not deployed). 25 messages per channel, hourly sweeps of messages, members
  and users (the bot and voice members stay), and the image's node pinned to `24.22.1-alpine`
  ([architecture.md](architecture.md)).
- **AI tells in the UI text** (2026-12-01 research, applied 2026-12-11 by brief 23). [ai-tells.md](ai-tells.md): the findings, the
  owner calls and the Keep rows; the rows were applied from [the todo](../todos/unslop-the-ui.md).
- **The mafia game's modules** (2026-12-14, brief 26, not deployed). One direction: command, lobby, phases, DMs, then
  render, roles and store; `rearmMafiaTimers` in `mafia/rearm.ts`; timer tests in `mafia/timers.test.ts`. `no-circular`
  is an error again, so no house-style rule is left lowered.
- **The coins in a bet** (2026-12-22, brief 31, nothing deploys). A checked model, `verify-wagers`, and replays of what it
  found ([architecture.md](architecture.md)). Briefs 34 to 37 are built (not deployed): one click at a time on a hand, a
  table and a duel, the wallet's first copy stays, and a refused reply gives the bet back. Brief 38 (not deployed)
  draws a dealt table again from its old Accept and Decline buttons.
- **The trade card** (2026-12-22, brief 32, not deployed). Each column is headed "A · <name>" and mentions its player
  under the heading. A restart in the middle of a
  hand loses the bet, and stays that way (the owner, 2026-12-23; brief 41).
  House-style is 1.11.0. The five main flows are drawn in [`docs/user-flows.md`](../../docs/user-flows.md).
- **Knowledge layers.** Root `CLAUDE.md` points at the corpus; `docs/` is the
  how and ranks last; the code graph is installed for impact queries only
  ([code-graph.md](code-graph.md)).
- **Rest of the bot.** Games, gambling, AI chat, image cards, reminders, RPG,
  quotes and confessions work as before. They have no wiki pages; their
  manuals are under [`docs/discord/`](../../docs/discord/README.md). The RPG
  manual was rewritten against the code on 2026-11-04 (brief 12): places and
  buttons, not the tile grid it used to describe. Since brief 16 (2026-11-05,
  not deployed) the Town sells a spare copy of a worn item.

## Open briefs

12, the RPG manual, was done on 2026-11-04 (docs only). 13, done on
2026-11-04, not deployed: `/ask` always uses `OLLAMA_MODEL` (no model option)
and fails privately. 14, done on 2026-11-05, not deployed: `/ask` goes through
Wicket, the estate's LLM queue, with a ticket line while it waits; production
needs `WICKET_URL` and `WICKET_TOKEN` in the bot's `.env` first (the owner's
step). 15, done on 2026-11-04, not deployed: the container starts the bot
with `node` and tsx's loader directly, not through `npm` (the owner's memory
review of the VPS). The eleven briefs from the 2026-10-20 improvement sweep were built on
2026-11-02, one commit each plus a corpus commit (see [`../log.md`](../log.md)):
01-05 the Jukebox's failure paths, checked against atrium's source, 06-09 the
Now items (shutdown drain, private-thread quotes, RPG names, the `/confess`
race), 10-11 the Next items (RPG proposals and pruning, `/ask` limits). None of
it is deployed or run in Discord. 16, done on 2026-11-05, not deployed: the
Town sells a spare copy of a worn item (the sell checks were redundant from
the start, since equipping takes the item out of the bag). 17, done on 2026-11-05
(docs only, ships with the docs site): the architecture and reminders
manuals no longer describe the RPG's old grid, mob tick or map renderer. 18,
done on 2026-11-11, not deployed: the house style and the quality harness. 19,
done on 2026-11-13, not deployed: `tsx` is a dependency and the image runs
`npm ci --omit=dev` (`node_modules` 197 MB to 65 MB). Open since
2026-12-22: 32, the trade card's headings, 33, exports nobody uses. From brief 31, 34 and 35, one click at a time on a `/blackjack` hand, a `/blackjack2` table and a
`/dice2` duel, 36, the wallet right after a start, and 37, a bet whose reply Discord refuses, were built on 2026-12-22, not deployed.
39, built on 2026-12-22, not deployed: a `/ask` POST that gets no answer is sent once more under the same
`Idempotency-Key`, so it gets its first ticket back once Wicket's brief 35 is live.
40, built on 2026-12-24, not deployed: a waiting `/ask` asks again after a lost answer, five losses in a row end it, and
no failure leaves the ticket line in the reply.
42, built on 2026-12-24, not deployed: the first trade card has its item menus, a failed trade clears its check marks,
and items show their names.
43, built on 2026-12-24, not deployed: footers show names instead of user ids, and trivia's accented letters and
signs come out right.
46, built on 2026-12-24, not deployed: a `/c42` challenge notifies the other player with a line above the board.
44, built on 2026-12-24, not deployed: `/img card` draws Romanian letters in its own typeface and grows with its text.
45, built on 2026-12-24, not deployed: `/slots` pays back 47.2% of the bet, up from 28.4%.
47, built on 2026-12-24, not deployed: the docs build takes `domutils` 4.1.2 through `vendor/domutils-compat/`, with
every built file the same ([decisions-removals.md](decisions-removals.md)).
48, built on 2026-12-25, not deployed: a refused trade and a refused pick say the item's name, not its code.
49, built on 2026-12-25, not deployed: the `/img` upload's comment and manual say what was measured. The library's own
upload works against a local stand-in; trying it in Discord is open.
51, built on 2026-12-25, not deployed: `hast-util-raw` 9.2.2 in the docs build, which keeps the text at the end of a raw
HTML block.
52, built on 2026-12-25 (docs and one test's name): the decisions page has room for the next decision.
50, built on 2026-12-25, not deployed: `/img card` and `/img meme` draw emoji as Discord's Twemoji pictures, which adds
19 MB to the image ([decisions.md](decisions.md)).
53, built on 2026-12-27, not deployed: `/img` draws its picture beside the bot's own thread, so a card full of emoji
holds nothing up.
54, built on 2026-12-27, not deployed: single flag letters are always drawn on `/img` pictures, and no longer spoil the
flag after them.
55, built on 2026-12-27, not deployed: 38 nearly black emoji, such as ✔️ and 🖤, have a light edge on `/img` pictures.

## Next (owner)

- **The Jukebox in production**, in order: seed a `jukebox` user in atrium;
  put `JUKEBOX_ATRIUM_URL`, `JUKEBOX_ATRIUM_USERNAME` and
  `JUKEBOX_ATRIUM_PASSWORD` in the server's `.env` and drop the old
  `JUKEBOX_WARD_*` names (a partial set stops the bot at boot, naming what is
  missing); deploy atrium, then the bot;
  remove the bot's old `atrium` grant at Ward.
- **Hear it in Discord**: the checks in [jukebox.md](jukebox.md), on a dev
  application or after the deploy.
- **Deploy the docs site** from `vps-deploy`; it ships whenever the bot
  does, so the deploy below carries brief 17 too.
- **The 2026-10-02 fixes in Discord**: the list at the end of
  [audit-fixes.md](audit-fixes.md).
- **The 2026-11-02 briefs in Discord** (each brief's outcome has its check):
  `/jukebox play` from a channel without Speak is refused (01); a song atrium
  cannot serve is skipped once, not twice (02); a slow `/jukebox skip` stays
  visible to a second account (05); `/quote add` into a private thread you are
  not in is refused (07); a duel challenge notifies the defender once (08, 10);
  `/ask` refuses a second question in flight (11).
- **Fix `WICKET_URL` in the bot's `.env` before any deploy** (see Known
  issues), then **briefs 13-17**: deploy (`node cli.ts just-a-bot all` from
  vps-deploy: pre-deploy, deploy, then the server phase; it re-registers the
  commands, which brief 13 changed). Then
  `/ask` offers only `prompt`, a failing question leaves nothing in the
  channel and tells the asker privately, and `docker top` on the bot's
  container shows one `node` and no `npm`. Brief 16: wear a Rusty Dagger
  with a second in the bag, sell the spare in 🏪 Town at the Plaza, and the
  first stays worn.
- **Brief 18**: `git config blame.ignoreRevsFile .git-blame-ignore-revs`
  once in the checkout, and deploy with the rest. Brief 19 keeps its
  devDependencies out of the image (`npm ci --omit=dev`).
- **Rotate the Activity secrets**: `DISCORD_CLIENT_SECRET`,
  `SESSION_HMAC_KEY` and `ENGINE_AUTH_TOKEN` from the 2026-08 experiment, or
  delete that app in the developer portal. Deleting the local `.env` did not
  invalidate them.

## Known issues

- **`WICKET_URL` in the local `bots/discord/.env` is not a valid URL**
  (found 2026-11-05: the file changed after brief 14 was committed; the
  value has no `http(s)://` in front). `env.ts` throws at import, so a deploy
  with it stops the bot at boot. The tests no longer read it: `npm run
  test:clean` runs them in a copy without the `.env`.
- The local `bots/discord/.env` is production's: the owner restored it on
  2026-11-02 after a day without one, and the deploy pushes it as it is.
  Never edit it or replace it with dev values, and never run the bot,
  `discord:register` or any script that calls `loadEnv()` with it in place:
  they would use the production token, atrium and Wicket. Never run `npm test`
  in the checkout either: two tests import `env.ts`, which reads it.
- `docusaurus.config.ts` has the placeholder `url` `https://example.org` (it
  only feeds the sitemap and og tags), and the site has no favicon.
- `/help`'s Social group is near Discord's 1024-character field limit; the
  next social command spills into a "(cont.)" field by design.
- UI text unslopped 2026-12-11 (brief 23, `00453ba`): dashes, title case and blanks fixed, `hubPlace` names the RPG hub per
  world. Ships with the next server deploy; the owner re-registers the commands.
