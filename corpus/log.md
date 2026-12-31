# Log

Chronological record of meaningful corpus + project changes. Newest last.

## [2026-06-26] maintenance | corpus bootstrapped

Created `corpus/` at repo root: CLAUDE.md, index.md, log.md, routing.md, and
the wiki spine (overview, architecture, decisions, status, open-questions) plus
a music concept page. Seeded from the repo structure and the
in-flight music work.

## [2026-08-27] maintenance | corpus updated to corpus-flow 0.29.0

Brought `corpus/` up to the current skill spec (was bootstrapped against an
earlier version). Changes:

- **Frontmatter** — `summary:` + `updated:` added to all six wiki pages, written
  as a retrieval signal for an agent deciding whether to open the page.
- **[lint.sh](lint.sh)** (new) — five mechanical checks (wiki/todo frontmatter,
  every relative link resolves, ≤200 body lines, backticked repo paths still
  exist, no orphan wiki pages), exits non-zero so it can gate a commit;
  `--index` regenerates the [index.md](index.md) catalog from the summaries.
  Verified against a deliberately broken copy — each check fires independently.
- **[index.md](index.md)** — catalog is now generated, states the retrieval
  budget, and no longer duplicates the brief catalog that
  [status.md](wiki/status.md) owns.
- **[CLAUDE.md](CLAUDE.md)** — added the retrieval budget (index + ≤2–3 pages),
  the wiki-spine descriptions, `log.md` entry kinds incl. `resume`, the
  why-vs-what split, and verify-before-quoting.
- **[routing.md](routing.md)** — added the knowledge-routing table (question
  shape → wiki / code / grep / tests).
- **[glossary.md](wiki/glossary.md)** (new) — six terms with `_Avoid_` lists,
  resolving real drift: *provider* (the service) vs *extractor* (the code that
  talks to it), and *shelved* vs removed vs disabled.
- **[decisions.md](wiki/decisions.md)** — reformatted to one entry per call with
  date, rejected alternatives, and reason; added the music-shelving decision;
  npm-workspaces flagged as undefended (reason predates the corpus).
- Lint fixes found on the way: [open-questions.md](wiki/open-questions.md)
  pointed at brief 01 in `todo/` (it's in `done/`), and
  music.md described the providers as active without saying the
  commands are commented out — now banner-flagged as shelved.

Deliberately **not** done: the code-graph layer (§0b) needs a pinned dependency
and a committed `.mcp.json`, which is a repo change rather than a doc update —
filed as todo with the case for and against.
No `test-plans/` layer either (no browser UI).

## [2026-08-27] maintenance | repo-level adoption: root CLAUDE.md, docs boundary, lint script

The four repo changes outside `corpus/` that the 0.29.0 update exposed.

- **Root [CLAUDE.md](../CLAUDE.md)** (new) — the corpus was invisible at session
  start: nested `CLAUDE.md` files only load once a file in that directory is
  read, so a fresh agent got nothing pointing it at `corpus/index.md` and would
  grep `bots/` instead. It carries the retrieval budget, the docs/corpus
  boundary, and the repo gotchas (no build step, `.ts` suffixes, typecheck, one
  instance per bot token).
- **`npm run corpus:lint`** — added to the root `package.json`. No git hook: it
  would be untracked and would block commits, so it stays a command.
- **`docs/` ↔ `corpus/` reconciled.** See the decision entry; short version is
  both layers stay, split why vs how, with `docs/` last in the source-of-truth
  order. `docs/README.md` and `docs/common/architecture.md` now say so and link
  the corpus; `corpus/CLAUDE.md`, `index.md`, `routing.md`, `overview.md` and
  `architecture.md` link back.
- Two genuinely wrong `docs/` pages fixed: `docs/discord/music/README.md`
  described the shelved music feature as "wired up and functional" on
  YouTube-primary (rewritten — shelved banner, SoundCloud-primary, the two
  cookie env vars distinguished, triage updated); `docs/common/architecture.md`
  omitted `bots/dice-activity` and named only one of the two data dirs.
- A link sweep over the 145 relative links outside `corpus/` found three more
  dead ones: `docs/discord/rpg/README.md`'s source-layout table named
  `rpg/tick.ts`, `rpg/render.ts` and `rpg/controller.ts`, none of which exist —
  there is no mob-tick or map-rendering module at all, and button routing was
  already listed on its own row. Table corrected against the real files and
  dated.
- **Ingested three decisions that existed only in `docs/`** into
  [decisions.md](wiki/decisions.md): JSON-not-SQLite (because the RPG world must
  be LLM-ingestible in one read), feature-logic-free-of-platform-imports (with
  the deliberate Wordle/TicTacToe duplication as its accepted cost), and the real
  recorded reason for the no-build-step call. A decision documented only in
  `docs/` is a decision that gets relitigated — that was the concrete cost of the
  two layers having no stated relationship.

## [2026-08-27] decision | Code graph installed, then narrowed by its own benchmark

Stood up the §0b *what* layer: `@colbymchenry/codegraph@1.6.0`, installed
**globally** rather than as a devDependency — the payload is ~279 MB of vendored
Node plus a prebuilt per-platform binary, which does not belong in this repo's
lockfile. `.mcp.json` committed (so the layer can't die from a skipped per-dev
step), `.codegraph/` gitignored, `codegraph:init`/`codegraph:sync` scripts added,
telemetry off, native `node:sqlite` backend confirmed.

**Benchmarked before trusting it, and the result narrowed the wiring:**

- `impact loadEnv` → 6 affected files, **identical to grep** (barrel edge through
  `shared/src/index.ts` resolved), at **12.9× less context**. This is the query
  that justifies the layer.
- `callers logger` → 20 of 21 genuine callers. The miss
  (`bots/whatsapp/src/reminders/tick.ts`) uses *identical* import syntax to files
  it found, so the undercount isn't predictable from the source.
- `explore` on a feature → **1.2×** saving (20,950 B vs 25,160 B). Ruled out:
  reading the feature dir is exact and barely larger. This repo is thin
  independent feature dirs, so there's little structure to compress.
- **32 exported names are duplicated** across `bots/discord` and `bots/slack`
  (the deliberate Wordle/TicTacToe/reminders duplication). The graph **unions**
  their callers rather than distinguishing them — a result that looks complete
  and isn't. Never rename off the graph.

Two things the benchmark changed: the MCP server lists only `codegraph_explore`
by default — the worst-measuring query — so `.mcp.json` sets
`CODEGRAPH_MCP_TOOLS=explore,impact,callers,node`; and `CODEGRAPH_NO_DOWNLOAD=1`
disables the shim's GitHub-Releases fallback so only the pinned, registry-fetched
artifact ever runs. Envelope filed at [code-graph.md](wiki/code-graph.md) and
`.claude/skills/codegraph/SKILL.md`; routing rows replaced; MCP handshake
smoke-tested. Todo closed.

## [2026-08-27] decision | Discord-only: Slack, WhatsApp and dice-activity removed

Deleted `bots/slack`, `bots/whatsapp` and `bots/dice-activity` (~2,700 lines, 60
tracked files) plus `docs/slack/` and `shared/src/bot-adapter.ts`. Workspaces
narrowed to `shared` + `bots/discord`; the `slack:*`, `whatsapp:*` and
`dice-activity:*` scripts and the commented-out pm2 app block are gone. Full
rationale and the non-obvious consequences: [decisions.md](wiki/decisions.md).

Three things the diff does not show:

- **`shared/src/dice-protocol.ts` had to stay.** `bots/discord/src/dicetable/` is
  a WebSocket *client* of the Activity app — `link.ts` connects to its `/engine`
  endpoint and imports `DiceGameWire`/`EngineInbound`/`EngineOutbound`. Deleting
  the Activity did not make the protocol dead code. `/dicetable` is now dormant
  (it answers "not configured" without `DICETABLE_ACTIVITY_URL`), which is a new
  [open question](wiki/open-questions.md), not a break.
- **`bots/dice-activity/.env` was left on disk deliberately.** It holds
  `DISCORD_CLIENT_SECRET`, `SESSION_HMAC_KEY` and `ENGINE_AUTH_TOKEN`, is
  gitignored, and exists nowhere else — deleting it is an irreversible call for
  the user. Its `dist/` (2 MB, regenerable) was removed.
- **A locked decision lost its reason and was formally downgraded.** "Feature
  logic stays free of platform imports" was justified by portability to another
  bot. With no other bot, that reason is void; the decision is kept on the weaker
  basis of readability and explicitly demoted to a convention, per the rule that
  a decision is revisited in the open rather than quietly kept.

Docs swept for the multi-bot framing: `README.md`, `docs/README.md`,
`docs/common/architecture.md` and `docs/common/setup.md` rewritten; the
"cross-bot" wording in `docs/discord/{architecture,setup}.md` corrected. All 121
relative links outside `corpus/` verified. `npm run typecheck` clean.

## [2026-08-27] lint | code-graph envelope re-measured after the trim

Both headline findings from the first benchmark involved files that the trim
deleted, so the recorded envelope was stale and would have misled the next agent.
Re-indexed (1,257 nodes / 3,422 edges, 709 ms) and re-ran the oracles:

- `impact loadEnv` → 3 files, still **exact** vs grep, barrel edge resolved.
- `impact MOB_KINDS` → **6 files where grep finds 3**, and the extra three
  (`rpg-buttons.ts`, `rpg.ts`, `encounter.ts`) never name the symbol but would
  break if it changed. This is the sharper result: `impact` is a correct
  *transitive superset*, which is the thing grep cannot do. 13.5× less context.
- `callers logger` → 11/11. The previously measured undercount is **no longer
  reproducible because the file was deleted, not because the resolver improved** —
  recorded as such, so nobody reads it as "fixed".
- Duplicate names → **12, all inside `bots/discord`** (`applyGuess` is defined in
  both `hangman/game.ts` and `wordle/game.ts`). Was 32 with Slack present, so the
  trim shrank the problem without removing it: the conflation was never purely
  cross-workspace. Still never rename off the graph.
- `explore` → 1.6× (was 1.2×). Still ruled out; read the feature dir.

Updated [code-graph.md](wiki/code-graph.md) and
`.claude/skills/codegraph/SKILL.md`.

Also taught `corpus/lint.sh` two things it needed once history started
accumulating: `log.md` is exempt from the stale-path check (a chronological
record is *supposed* to name deleted paths), and a line carrying
`<!-- stale-ok -->` is skipped, for a page that deliberately cites a deleted path
to explain why a finding is void. Without those, recording this correctly would
have meant either a failing lint or quietly dropping the evidence.

## [2026-08-27] decision | Open questions grilled: music held, /dicetable and yt-dlp out

Worked the three entries in `wiki/open-questions.md` to a settled state. Two of
them turned out not to be questions: **nothing in the repo runs yt-dlp** (it is
called only inside `if (YOUTUBE_ENABLED)`, which is `false`, inside a feature
whose commands are all commented out), and **Opus passthrough is structurally
incompatible** with the SoundCloud-primary decision, since SoundCloud requires
`skipFFmpeg: false` while passthrough requires the opposite. Both were blocked,
not unanswered.

Settled:

- **Music: active hold, not a closed door.** The user is researching a different
  provider or a cookie-free YouTube route; cookies are ruled out as the standing
  fix. No code moves until a source is proven from the VPS. Recorded in
  reenable-music.md — which also now flags that the
  cheapest test in that file (does a *fully streamable* SoundCloud track play on
  the VPS?) **has never been run**; every VPS failure so far was measured against
  a 0:30 preview.
- **Blocked ≠ open.** The two music-blocked questions moved out of
  [open-questions.md](wiki/open-questions.md) into the todo that would unblock
  them, and that page now states the rule.
- **`/dicetable` deleted, not shelved** — brief 02.
  The Activity was added and disabled in the same commit (`0de2132`, 2026-06-03)
  and never ran on the VPS; shelving would preserve code for a revival nobody
  plans. Activities return as a new build, if at all. Takes
  `shared/src/dice-protocol.ts` with it (its only consumers are the two dicetable
  files) and the 92-line Activity-plumbing docs page, deleted knowingly.
- **`shared/` stays a workspace** at 168 lines / 4 files. The package split is
  what makes "no `discord.js` dependency" mechanically enforced rather than a
  convention; collapsing it would touch 14 import sites to buy tidiness.
- **yt-dlp path removed, youtubei kept** — brief 03.
  Removing the *whole* disabled YouTube secondary was recommended and declined.
  The consequence is recorded loudly in
  [decisions.md](wiki/decisions.md) and is the load-bearing line of that brief:
  **flipping `YOUTUBE_ENABLED` back on will no longer produce audio**, because the
  youtubei extractor without the yt-dlp `createStream` override is exactly the
  original 2026-06-26 bug. It also deletes the yt-dlp-through-a-proxy revival
  route.
- **`bots/dice-activity/.env` to be deleted** (in brief 02) — but its
  `DISCORD_CLIENT_SECRET`, `SESSION_HMAC_KEY` and `ENGINE_AUTH_TOKEN` must be
  **rotated, or the Discord app deleted**, in the developer portal. A local file
  delete does not invalidate a live secret. That part is the user's to do.

revisit-youtube-provider.md marked
`superseded` — its premise (re-enabling YouTube is a flag flip) stops being true
once brief 03 lands. No glossary changes were needed: deleting `/dicetable`
collapses the "dormant" state I had been using, leaving *shelved* as the only
term.

Nothing implemented yet — both briefs are in `todo/`.

## [2026-08-27] done | Brief 02 — /dicetable removed (via plan-split-dispatch)

Ran brief 02 through the orchestrator at the user's request. Worth recording that
the tool was a poor fit and I said so up front: the backlog held **one** brief and
it decomposed into two mechanical deletion chunks, below the skill's own "≥3
independent chunks" threshold. Approved anyway; it worked, but the coordination
cost exceeded the work, as predicted.

**Dispatch:** two junior (sonnet) chunks — code deletion, and docs + leftover
directory — with the corpus closeout kept by the controller. Both returned DONE
first try; no escalations, no re-dispatches.

**Shipped:** the feature, its command, the three `DICE_ACTIVITY*`/`DICETABLE_*`
env vars, the shared dice wire protocol, `docs/discord/dicetable/`, the leftover
`bots/dice-activity/` (including its gitignored `.env`), and `ws` + `@types/ws` as
direct dependencies. 24 files, 100 insertions, 721 deletions. Full outcome note on
the brief.

**Review gate — two scoped finders (sonnet), and the second earned its keep:**

- Finder 1 (over/under-deletion, wiring): **no findings**. Confirmed all 20
  surviving commands still registered, and that the `customId` button router never
  referenced dicetable, so there was no dead branch to leave behind.
- Finder 2 (residual references, doc truth): **one Critical**, and it was a real
  miss — `bots/discord/.env.example` still documented all three deleted env vars
  as enabling `/dicetable`. Nothing in the brief mentioned that file and the
  controller did not know it existed, so no chunk owned it. An operator following
  `docs/discord/setup.md` would have configured a feature that no longer exists.
  Fixed inline.

**Two gaps in the controller's own plan**, both caught by subagents rather than by
me — the honest lesson from this run:

1. `docs/common/{setup,architecture}.md` described the dice wire protocol as
   living in `shared/`. Outside both chunks' file lists; surfaced by chunk 2's
   out-of-scope sweep.
2. `.env.example` above. A brief that enumerates "Files you OWN" is only as good
   as the controller's inventory, and grepping for the *feature name* would have
   found both. Next brief that deletes a feature: sweep for the feature name
   across the whole repo *before* drawing chunk boundaries, not after.

**Also fixed:** `decisions.md`'s no-build-step entry still named
`bots/dice-activity` as the deliberate exception that builds. Nothing builds now.

**Accepted, not fixed:**

- `package-lock.json` carries phantom workspace entries for `bots/dice-activity`,
  `bots/slack` and `bots/whatsapp`. Pre-existing (from the workspace removal, not
  this change) and npm marks them extraneous. Neither `npm install` nor
  `npm install --package-lock-only` prunes them; only deleting and regenerating
  the lockfile would, which risks version drift across 65 packages for a cosmetic
  gain. Left deliberately.
- `.env.example` does **not** document `IG_USER_ID` / `IG_ACCESS_TOKEN`, which
  `env.ts` declares for `/post`. Pre-existing and unrelated to this brief — the
  same class of bug as the Critical above, so worth a follow-up, but fixing it
  here would be scope creep.

**Rulings**

- [tool choice] orchestrator used on a 2-chunk backlog against the skill's own
  guardrail — user's explicit call, flagged before dispatch.
- [chunk 2] the irreversible `.env` deletion was dispatched rather than kept by the
  controller; the prompt forbade printing or copying its contents.
- [finding: lockfile phantoms] rejected as accepted-not-fixed — pre-existing,
  cosmetic, and the fix is riskier than the defect.
- [closeout] code graph re-synced; the duplicate-name list in
  [code-graph.md](wiki/code-graph.md) and the project skill went 12 → 9, since
  `createGame`/`loadGame`/`updateGame` lived in `dicetable/store.ts`.

The brief backlog is now **empty**: 01 and 02 done, 03 superseded.

## [2026-08-27] lint | Two hidden commands found undocumented; env parity fixed

Swept for genuinely incomplete work rather than trusting the running list. Three
findings, all pre-existing.

**1. `/dnd` and `/post` are hidden, and nothing said so.** Both are commented out
of `commands/index.ts` — `/dnd` in `0e41efc` ("save"), `/post` in `732889c`
("comment post for now") — while four places claimed they worked:
`wiki/overview.md`, `wiki/status.md`, and `docs/discord/README.md` in three spots
(intro + two feature-index entries), plus two full feature manuals with no
notice. Anyone reading either layer would have gone looking for a command that
isn't registered.

Corrected the false claims, which is safe without knowing the reason: banners on
`docs/discord/{dnd,post}/README.md`, **hidden** markers in the feature index, and
honest wording in `overview.md` / `status.md` / `architecture.md` (the `dnd/` and
`instagram/` dirs are live code backing unregistered commands).

**What I did not do is invent the reason.** Neither commit message explains the
hide, so the *intent* is genuinely unknown — temporary, shelved, or abandoned —
and those three lead to different actions (leave / record a decision / delete, as
`/dicetable` was). Filed as the one entry in
[open-questions.md](wiki/open-questions.md). This is the `decisions.md`
"undefended decision" problem in a different place: a choice was made in code with
no recorded why, so nobody can revisit it intelligently — only obey or break it.

**2. `.env.example` ↔ `env.ts` parity.** `IG_USER_ID` and `IG_ACCESS_TOKEN` were
declared in the schema but undocumented — the same class of bug as the `/dicetable`
Critical the review finder caught, just for a different feature. Added, with a note
that `/post` is currently hidden so setting them alone will not surface it.
Schema and example now match exactly, verified by diffing both key sets.

**3. `briefs/todo/` disappeared.** `git mv`-ing brief 02 into `done/` emptied the
directory, and git does not track empty directories — so the corpus skeleton lost
a required dir and `index.md`'s link to it broke. Caught by `lint.sh`, not by me.
Restored with a `.gitkeep` that explains why it exists, so the next closeout does
not silently repeat it.

Sweeps that came back clean: no `TODO`/`FIXME`/`HACK`/`XXX` anywhere in `bots/` or
`shared/`, no leftover `@deprecated`, no corpus `TODO` stubs.

## [2026-09-06] done | A documentation site at `/just-a-bot/docs`, rendering both doc trees

`docs-site/` — Astro + Starlight, built by `npm run docs -w @bots/docs-site`,
deployed at the estate's `/<project>/docs` convention.

**Two rendered source trees, which is the whole design of this one.** The repo
already had 21 hand-written pages under `docs/` — the user-facing manual, what
each command does — alongside 9 corpus wiki pages, the maintainer's synthesis of
why the repo is shaped this way. Neither restates the other, so the sync script
does two passes and the site keeps them in separate sections: `/manual/…` and
`/wiki/…`. A folder's `README.md` becomes the page for that folder rather than an
`/index/` nobody links to.

The site lives in **`docs-site/`, not `docs/`**, precisely because `docs/` was
already taken by real content. The deployed URL is unaffected — that comes from
the estate's `DocsSite` construct, not from the directory name.

**No design system to inherit, so one was derived rather than defaulted to.**
This is a Discord bot: no web UI, no palette, nothing to match. The direction is
a **command transcript** — dark ground, a terminal-green accent used as a prompt
rule at each section head, and JetBrains Mono carrying structure rather than only
code, because in this system a command name (`/trivia`, `/rpg`) is an identifier
and setting it in prose type would make it look like a word. Deliberately **not**
Discord's blurple and greys: a docs site dressed as the host application implies
an affiliation that does not exist, and this is emphatically a personal bot.

**One archify diagram** — one gateway, many features, one shared package. Its
cards carry the three things a new reader gets wrong: a feature owns its own
commands and state, `shared/` is defined by what it may *not* depend on, and the
D&D layer and `/post` are built-but-hidden rather than broken.

**A first for the estate's deploy:** this stack had no Caddy route at all — the
bot binds nothing and opens an outbound gateway connection — so adding docs made
it a routed stack, and it needed a `CaddyInstall` to actually ship its block.
`/just-a-bot/docs` is now the only thing under that prefix, with no app route
above it to be shadowed by.

Typecheck clean, corpus lint clean. `docs-site` added to the root `workspaces`
array.

## [2026-09-26] todo | Improvements audit: 16 briefs filed (04-19)

A read-only survey of the whole repo using the `improve` skill: recon from the
corpus, five parallel finders (correctness on opus; security, performance,
debt/coverage and docs drift on sonnet), and a dependencies pass done inline.
Every finding kept below was checked again against the cited lines before it
was believed.

**Scope.** Read `bots/discord/src`, `shared/src`, `infrastructure/`,
`.dockerignore`, `ecosystem.config.cjs`, `corpus/` and `docs/`. Skipped
`node_modules`, `docs-site/src/content` (generated), fonts and the lockfile.

**Numbers.** 51 raw findings became 17 kept items after merging duplicates (16
briefs, since the unused voice intent folds into 04). Another 10 are parked on
Watch below, and 2 were dropped: the Docker `npm ci` concern was disproved by
simulating the deps stage (59 packages, docs-site deps pruned), and the RPG
crier moving to the latest `/rpg start` channel is by design (comment at
`commands/rpg.ts:101`). Before reporting, the finders also dropped wallet
double-click races (a window of about 1 ms) and RPG duel logs over 2000
characters (about 0.5% in simulation).

**Reproduced during vetting, not just read.** The crash path depends on
discord.js's `captureRejections: true` (`BaseClient.js:16`). The `/clock` offset
bug was reproduced under `TZ=UTC` and `TZ=Europe/Bucharest`. The trade dupe is
reachable because `doSell` never consults open trades.

**Filed, in rank order.** See [status.md](wiki/status.md) "Queued work" for the
one-line catalog and the file-overlap sequencing.

- Now: 04 crash guard, 05 allowedMentions default, 06 Connect Four per-turn
  timer, 07 container state volumes (needs the user to say whether pm2 or Docker
  is live), 08 RPG trade dupe, 09 clock offset, 10 discord.js 14.27.0 + audit,
  11 docs/ drift, 12 corpus drift, 13 RPG combat gating, 14 trivia timeout,
  15 reminder length, 16 hangman word.
- Next: 17 mafia phase timers, 18 crash-safe JSON persistence, 19 `node:test`
  suite.

**Watch.** Named, not specced. Revisit when the trigger in each line happens.

- In-memory game maps (blackjack, blackjack2, dice2, tic-tac-toe, wordle,
  hangman) never evict abandoned games. Negligible at one guild, and every
  restart clears them.
- dice2 and blackjack2 hold a debited ante with no timeout or challenger cancel,
  and a restart loses it. These are free-mint wallet coins (`/coins add`), so
  the stakes are low.
- `World.duels` and `World.trades` are never pruned. The local world file is
  4 KB. Act if it grows enough to threaten the "one LLM read" reason in
  decisions.md.
- `updateWorld` mutates the cached world in place, so a throw mid-switch in
  `rpg-buttons.ts` leaves partial state that the next flush persists.
- `commands/rpg-buttons.ts` is 858 lines. Split it by domain (create, duel,
  trade, controller) the next time it's touched.
- The customId `if/else` router in `index.ts` silently ignores unknown prefixes.
  Add a `log.warn` fallback the next time it's touched.
- `/ask` and `/img` have no per-user cooldown, and `/ask`'s `model` option lets
  any member pick any model on the paid Ollama key.
- Absolute reminder times are UTC, the same documented v1 choice as birthdays.
  Honoring the user's `/clock` zone would be a v2 feature.
- `reminders/tick.ts:23-26` deletes a reminder on any send failure, including a
  transient Discord outage.
- Nothing about `/dnd` or `/post` code. Their fate is still the open question
  in open-questions.md.

## [2026-09-26] todo | Second improvements pass: 5 briefs filed (20-24), 07 and 17 amended

A second run of the `improve` skill, started in parallel with the first. The
first pass filed 04-19 while this one was auditing, so every finding here was
vetted against those briefs and the first pass's Watch list, not only against
the code. Five finders (correctness on opus; security, performance, debt and
deps/DX on sonnet) returned 49 findings, plus 4 leads from recon. Six items
survived as new work: five briefs and an addendum to 17. A second addendum, to
07, carries the estate evidence behind brief 20.

**What the first pass couldn't see.** It never read `vps-deploy`. That repo
deploys this bot as a container only since `8bec566` (2026-09-06). Its cutover
script calls the bot "stateless" and took no backup. Its rsync excludes
`bots/*/data` but not `bots/data`. A simulation with the exact flags deleted a
server-only file under `bots/data/` and replaced `reminders.json` with the local
copy. So brief 07's default mount path would be rewritten on every deploy, and
07's step 4 would overwrite the pm2-era state still on the host. Brief 20 fixes
the estate side, and 07 now has an addendum telling the executor to read 20
first.

**Reproduced, not just read.**
- A Docker build against the real `.dockerignore` ships `/app/bots/data/birthdays.json`
  (222 bytes of dev data) and no `/app/bots/discord/data`.
- A finder claimed `docker stop` never reaches the bot through
  `npm -> sh -> npm -> sh -> tsx -> node`. That holds with dash, but in the real
  `node:24-alpine` image busybox `sh` execs the command, the chain is
  `npm -> npm -> tsx -> node`, and the bot's SIGTERM handler ran (exit 0).
  Dropped, so brief 18's shutdown flush will work in the container.
- Node 24 turns `2026-02-30` into March 2 (brief 24).
- A diff of registered builders against `/help` found 7 dead and 11 missing
  commands (brief 21).

**Filed:** 20 estate state protection, 23 `/quote add` channel permission,
21 `/help` from the registry, 22 docs for `/c4`, `/c42`, Wordle and
tic-tac-toe, 24 impossible dates. Also 17 part (d): `launchGame` has the same
unclaimed-transition race, giving double role assignment and role-less joins.

**Dropped.**
- About 30 findings duplicated briefs 04-19.
- Five were already on the first pass's Watch list: map leaks, dice2 and
  blackjack2 antes, duel and trade pruning, the router, and `rpg-buttons.ts` size.
- Two were disproved by test: the Docker SIGTERM chain and `npm ci` without
  `docs-site`.
- Four are by design or documented: the `/coins add` faucet, the trivia
  fallback, tsx as a devDependency in the image, and `@types/node` tracking the
  engines floor.
- The rest were too small or had no live bug: `statsFor`, the `reminders/parse.ts`
  re-export, mafia's dynamic imports, RPG action strings, `register.ts` error
  text, and the wallet double-click races (a window of milliseconds on free
  coins).

**Watch** (named, not specced):
- SIGTERM reaches the bot only because busybox `sh` execs. Moving the image to a
  Debian base, where `sh` is dash, would break graceful shutdown silently.
  Switch the CMD to `node --import tsx` if the base ever changes.
- `npm run typecheck` skips `shared` and `docs-site`, which have no typecheck
  script. `shared` is covered today only because `bots/discord` imports all of it.
- `ephemeral: true` appears 137 times and is deprecated. Migrate it with any
  discord.js v15 upgrade.
- A mafia game with more than 25 alive players overflows 5 button rows, and the
  DM try/catch swallows the error.
- `tickReminders` has no overlap guard. A tick longer than 60 s during a Discord
  outage re-sends due reminders.
- Every store's cold load can race: two first callers after a restart each parse
  their own copy, and the last one wins.
- A stale Town screen lets a player buy and sell away from the Plaza. Brief 13's
  guard covers fights only.

## [2026-10-02] done | Brief 04: a failed reply inside a listener no longer kills the bot

The mention echo is deleted, `Events.Error` is logged on the client, a
module-level `unhandledRejection` handler logs instead of crashing, and the
`GuildVoiceStates` intent is gone. There is deliberately no `uncaughtException`
handler. The MessageCreate listener now only routes Wordle and Hangman thread
messages.

Full outcome on the brief.

## [2026-10-02] done | Brief 05: user text can no longer ping @everyone or roles

`allowedMentions: { parse: ['users'], repliedUser: true }` is now the client
default, as specified. It covers every sink the brief lists: reminders, `/ask`,
the RPG duel proposal and the town crier. `give.ts`'s per-message override is
untouched.

Full outcome on the brief.

## [2026-10-02] done | Brief 06: the Connect Four timer is per turn

The forfeit body moved into `armTurnTimer(messageId, match, message)`, which
clears the previous handle before arming a fresh 90 s timer. `startMatch` calls
it once the board is posted, and the placeholder `setTimeout(() => {}, 0)` is
gone. `handleConnectFourButton` re-arms it after every move (after the bot's
reply move in solo mode) unless the game finished. `finalize` is unchanged.
`Match.timeoutHandle` became optional, since there is no timer before the first
board.

Full outcome on the brief.

## [2026-10-02] done | Brief 08: executeTrade counts copies (hardening; the UI could not reach the dupe)

`executeTrade` now counts. `missingItem` builds a `Map<item, offeredCount>` per
side and fails with the existing `${name} no longer has ${item}.` when an
inventory holds fewer copies than offered. `moveItems` gives the receiver a copy
only when the giver's splice removed one. Coins are untouched.

Full outcome on the brief.

## [2026-10-02] done | Brief 09: /clock prints each zone's own UTC offset

`formatLocalTime`'s offset block is replaced by `getUtcOffsetMinutes(tz)`, with
the formatting unchanged.

Full outcome on the brief.

## [2026-10-02] done | Brief 10: discord.js 14.27.0, a pinned renderer, a clean audit

discord.js is pinned at 14.27.0, and the `/img` renderer is pinned exactly:
satori 0.26.0 and @resvg/resvg-js 2.6.2, the versions already installed. After
`npm install` and `npm audit fix` (no `--force`), both `npm audit` and
`npm audit --omit=dev` report **0 vulnerabilities**. The 14.27.0 release notes
list no breaking changes or deprecations touching reply options
(`ephemeral`/`flags`), `withResponse`, `deferReply`, `followUp`, `editReply` or
`allowedMentions`. The one relevant fix makes `update()`'s options optional.

Full outcome on the brief.

## [2026-10-02] done | Brief 11: the docs pages that contradicted the code are fixed

All five fixed against the code. `docs/discord/setup.md` names `CLIENT_ID` and
`GUILD_ID` and points at `.env.example`. The gambling table and the feature index
gain `/blackjack2` (two players, shared dealer, each hand settled against the
dealer), `/dice2` (both ante, the higher 2d6 takes the pot, a tie refunds) and
`/give`, which was listed nowhere. `/post` reads 256×256 in all three places, and
its page states plainly that 256 is below Instagram's 320 px minimum; no code
was changed. The img page's "Cross-feature hooks" now says `/top` and `/quote`
shipped text-only and drops the two dead `docs/todo/` links.
`docs/common/setup.md` lists three workspaces, the docs build command and a
`docs-site/` layout row.

Full outcome on the brief.

## [2026-10-02] done | Brief 12: corpus and CLAUDE.md drift removed

All five items fixed:
- `architecture.md` drops the player (bootstrap line, dependency direction) and
  the dice-table wire protocol. It justifies `shared/` by the
  no-`discord.js` boundary and lists `docs-site/` and `infrastructure/` in the
  layout.
- "Two workspaces" is gone from the root `CLAUDE.md`, `architecture.md` and
  `overview.md`.
- The yt-dlp maintenance note is deleted from `status.md`.
- "Nothing builds" is scoped to the bot in `CLAUDE.md`, `architecture.md` and
  the `decisions.md` "No build step" entry, each naming `docs-site`'s
  `astro build` as the one build. The decision is not reopened.
- `status.md` is dated 2026-10-02, and its Tooling section gains the docs site
  and the container image, pointing at briefs 07 and 20 for the deploy path.

Full outcome on the brief.

## [2026-10-02] done | Brief 13: an older RPG controller can't act mid-fight

`handleControllerButton` now guards before the action switch. With
`char.encounter` set, any action other than `fight`, `flee` or `combatpotion`
(`screen` included) sets the combat screen and the banner "You're in a fight!
Attack, flee, or drink a potion." and returns from the mutate callback. `rpg/*.ts`
and the duel and trade handlers are untouched.

Full outcome on the brief.

## [2026-10-02] done | Brief 14: the trivia fetch times out into the fallback bank

The OpenTDB fetch now passes `signal: AbortSignal.timeout(5_000)`. The abort
rejects into the existing catch, which returns `fromFallback(...)`. Nothing else
changed.

Full outcome on the brief.

## [2026-10-02] done | Brief 16: "jalapeño" is now a winnable hangman word

`'jalapeño'` is now `'jalapeno'`. The acceptance grep prints nothing: every
hangman word matches `^[a-z]+$`. Brief 19 hasn't landed, so the guard test is

Full outcome on the brief.

## [2026-10-02] done | Brief 15: long reminders are delivered truncated; the list stays usable (register needed in prod)

The `text` option has `.setMaxLength(1000)`. `tick.ts` builds the message with
an exported `reminderMessage`, which truncates with an ellipsis so the delivered
message is at most 2000 characters, covering reminders stored before the cap.
`handleList` clips each text to 80 characters, stops adding lines before 1900,
and appends "…and N more" when it cut the list.

Full outcome on the brief.

## [2026-10-02] done | Brief 17: Mafia phases resolve once, timers belong to their game, restarts re-arm

All four parts done, with a scratch harness around a stubbed client (exactly
`users.fetch().send` and `channels.fetch()` → `isSendable`/`send`) on throwaway
`harness-*` guild files, deleted afterwards.

Full outcome on the brief.

## [2026-10-02] done | Brief 18: atomic JSON writes, a recovering write chain, a flushed shutdown

`shared/src/json-file.ts` (exported from `@bots/shared`, no `discord.js`)
provides `writeJsonFile(file, json)` and `flushPendingWrites()`.
- Writes are atomic: `<file>.<pid>.tmp`, fsync, `rename`.
- Each path has one chain that runs every write after the previous one
  settles, so a failed write rejects only for its own caller.
- A registry of in-flight chains backs the flush.

Full outcome on the brief.

## [2026-10-02] done | Brief 19: a node:test suite for the pure game logic

`npm test` runs `node --import tsx --test "src/**/*.test.ts"` in `bots/discord`
and `shared`, via `npm run test --workspaces --if-present` at the root. There
are no new dependencies. 24 tests, about 0.7 s for the whole run.
- **Blackjack:** ace demotion ({A,A,9}, {A,A,A,8}), soft hands, and
  `isBlackjack` (a two-card 21 only).
- **Wordle:** duplicate Es against targets with 0, 1 and 2 Es, with exact
  expected marks.
- **Connect Four, through `dropDisc`:** a win in each of the four directions
  (the two diagonals were checked to win on a diagonal), a gapped near-win, a
  42-move full-board draw, and the full-column and finished-game refusals.
- **Reminder parsing:** `parseDuration` for every unit, "tomorrow 12am/12pm"
  as 00:00/12:00 UTC, the ISO branch and `parseWhen`.
- **Trades:** item and coin conservation, plus the brief 08 multi-copy case,
  which has landed, so it is a real test and not a todo.
- **Hangman:** every word matches `^[a-z]+$`.
- **Beyond the targets:** `reminderMessage` truncation (brief 15).

Full outcome on the brief.

## [2026-10-02] done | Brief 21: /help is built from the registered commands

`/help` is built from the registry. `commands/index.ts` calls
`setHelpCatalog(all, allContextMenus)`, and `help.ts` maps command names to
groups:
- Gambling (with `give`) and Games (with `mafia`, `hangman`, `trivia`)
- RPG, which keeps its hand-written text
- Social: `quote`, `confess`, `birthday`, `remindme`, `clock` and the Save
  Quote menu
- AI and images (`ask`, `img`), Leaderboards (`top`) and Misc
- Other, a catch-all for anything unmapped

Full outcome on the brief.

## [2026-10-02] done | Brief 22: /c4 vs /c42 documented correctly; Wordle and tic-tac-toe pages

The Connect Four page now splits `/c4` (solo, you are Red, the bot answers in
the same press) from `/c42 opponent` (challenge; not yourself, not a bot). It
describes the bot from `ai.ts`: six-ply minimax with alpha-beta, centre-out
move order, open-line scoring that blocks threes hard. It also states the
per-turn timer that brief 06 made true. New pages: Wordle (thread start,
anyone guesses, letters-only and in-list validation, repeated-letter marking,
the `delete` rule and its Manage Threads need, about 480 words serving as both
targets and accepted guesses, in-memory state) and tic-tac-toe (optional
`opponent`, ❌ moves first, the perfect-minimax bot with random tie-breaks, a
highlighted winning line, no timeout so an abandoned game lives until a
restart). Both are in the feature index.

Full outcome on the brief.

## [2026-10-02] done | Brief 23: /quote add only saves messages the invoker can read

`handleAdd` now checks the invoker's access after fetching the channel and
before fetching the message: `channel.permissionsFor(interaction.user.id)` must
include both `ViewChannel` and `ReadMessageHistory`. A missing channel, a DM
channel, a non-text channel, a null permission result (member not cached, so
it fails closed) and missing permissions all get the same ephemeral reply,
"You can't quote from a channel you can't read.", so the check doesn't confirm
a hidden channel exists. The store and display commands are untouched, and
quotes saved earlier stay.

Full outcome on the brief.

## [2026-10-02] done | Brief 24: /birthday and /remindme refuse impossible dates

`parseDate` (birthday) rejects a day past the month's length, with February
allowing 29. The ISO branch of `parseAbsolute` builds the `Date` and returns
`null` unless its UTC year, month and day equal the parsed ones, so the user
gets the existing "Could not parse that time" reply.

Full outcome on the brief.

## [2026-10-02] status | 19 of the 21 audit briefs done; 07 and 20 wait on the owner

Briefs 04-06, 08-19 and 21-24 shipped in one run, one commit each. 04-06 landed
on `main` before the repo's "branch first" rule was noticed; the rest are on
`audit-briefs-2026-09-26`. Moving `main` back was blocked as a destructive git
operation, so that is the owner's call. No dev application token was available,
so every check that needs the live bot is named as owed in its brief's outcome.
Production needs `npm run discord:register` after the next deploy (brief 15
changed `/remindme`'s schema). Captured along the way:
hangman-give-up-docs.

## [2026-10-04] decide | Briefs 07 and 20: the owner runs the server steps

Asked how to get the live server's state, the owner chose to run the checks themselves: the agent writes the exact commands (brief 20 steps 1 and 4), the owner runs them on the VPS, pastes the output, and picks which copy of each state file survives. Recorded in decisions.md. No deploy until then.

## [2026-10-04] decision | Production is the container; the bot's state moves out of the mirror (briefs 07 and 20, repo side)

The pm2 entry in decisions.md is revisited: production runs the container through the estate's deploy, `docker compose logs` replaces `pm2 logs` there, and pm2 stays for local runs. Repo side of brief 07: compose bind-mounts `bots/data` and `bots/discord/data` (env-overridable), and `.dockerignore` keeps `bots/data` out of the image (checked: a fresh image has no `/app/bots/data`). Brief 20's side is in `vps-deploy` (`4acca94`): state under `/srv/just-a-bot/state`, `bots/data` excluded from the rsync, and the cutover script backs both old directories up. An rsync simulation with the exact flags keeps every server-only file. **Not deployed.** The owner runs brief 20's steps 1 and 4 on the VPS and picks which copy of each state file survives.

## [2026-10-06] done | Hangman docs drop `/hangman give-up`

The todo asked whether `give-up` was dropped or never built. It was dropped:
`f67bb0d` (2026-06-02) removed the subcommand along with its starter-or-admin
check. `docs/discord/hangman/README.md` now documents only `/hangman start`, and
says a game ends on a win or the sixth wrong guess. Todo `hangman-give-up-docs`
is done.


## [2026-10-06] decision | `/dnd` and `/post` deleted

The owner answered the last open question: both hidden commands go, the way
`/dicetable` went. Deleted the commands, `dnd/` (including an orphaned
`dice.ts`), `instagram/`, the `meme-square`/`card-square` templates, the `ig:`
button route in `index.ts` (still wired to the hidden command), the `IG_*` env
vars, both docs pages and the diagram's Instagram node. Also dropped a stale
`player.ts` line from the architecture page; music took that file on 2026-08-27.
Recorded in decisions-removals.md (split out of decisions.md, which hit the page cap).

## [2026-10-07] decision | The old music approach is purged; music will be rebuilt in-house from zero

The owner asked to purge everything about the old music approach: playback
through third-party sources (YouTube, yt-dlp, SoundCloud) and their extractors.
The code and all eight audio dependencies were already gone (2026-08-27; no
audio package is installed). Deleted now: the post-mortem (`wiki/music.md`), the
research todo (`reenable-music`), the superseded provider decisions
(`wiki/decisions-superseded.md`, music-only), briefs 01 and 03, the music-only
log entries from 2026-06-26 and 2026-08-27, the docs-site pages and sidebar
links for them, and the `/play` guard in `help.test.ts`. decisions.md now holds
one entry: no music, and a future feature starts from zero. The owner's new idea
(in-house, on-demand loading or downloaded files) is captured as
`music-in-house` (retired the same day). Tests 27/27, typecheck clean, lint clean.

## [2026-10-07] maintenance | Briefs 07 and 20: state is purged, not reconciled; the deploy is the owner's

The owner chose to purge the bot's state and start fresh. A read-only check of
the VPS that day: `infrastructure-just-a-bot-1` up 4 weeks, no pm2 process, no
pm2-era `bots/discord/data` on the host, no `/app/bots/discord/data` in the
container. The only state is `bots/data/{reminders,birthdays}.json` (12 KB) on the
host and in the container. `node cli.ts just-a-bot server --dry-run` shows empty
`state/shared` and `state/discord`, the new excludes, a rebuild and `up -d`. The
real deploy was blocked for the agent as a production action, so the owner runs
it, then deletes `/srv/just-a-bot/bots/data`. Both briefs carry the steps.

## [2026-10-07] done | Briefs 07 and 20 deployed; the bot starts with fresh state

The owner ran `node cli.ts just-a-bot server` and deleted
`/srv/just-a-bot/bots/data`. Read-only check afterwards: the container runs the
new image and logs in as the bot; `/app/bots/data` and `/app/bots/discord/data`
are bind-mounted from `/srv/just-a-bot/state/shared` and `/state/discord`, both
empty; the old host `bots/data` is gone. Both briefs moved to `done/`. The
Discord `/coins` survival check is left to the owner. Also from the owner today:
committing straight to `main` is allowed (root CLAUDE.md), and the music-purge
branch is merged into main and deleted.

## [2026-10-07] maintenance | Music todo retired

The owner will write the music brief when it is time, so the placeholder todo
`music-in-house` is deleted (git has it). decisions.md still records that the old
third-party approach is gone and an in-house design is planned; status.md,
open-questions.md and routing.md now say so without linking a todo.

## [2026-10-08] decision | Music comes from atrium: the Jukebox

Grilled with the owner across two rounds, together with atrium. The bot plays
only Tracks from atrium's music library, signed in as its own Ward account,
whose `jukebox` grant atrium enforces as an allowlist (atrium D55). Atrium owns
every Player, the Playlist is atrium's whole music library, and each Player has
a Queue (atrium D56 and D57). The bot keeps no Player state, long-polls atrium
for commands and still binds no port. Anyone in the guild may control it, all
commands sit under `/jukebox`, and the bot posts nothing on its own. Audio
streams from atrium, converted to Ogg Opus by ffmpeg, with the next two Tracks
buffered in a temp directory, following the discord.js voice guide. DAVE has
been mandatory since 2026-03-01. Recorded in decisions.md, and the Jukebox terms
are in glossary.md.

## [2026-10-08] todo | Briefs 25-27: the Jukebox

Filed from that session: 25 signs in to atrium (Ward login without a browser,
saved refresh token, lockout-safe retries), 26 plays audio and runs the
long-poll link, 27 adds `/jukebox` and its docs. They depend on atrium briefs 80
and 81. open-questions.md, routing.md and status.md no longer say the owner will
file the music brief later.


## [2026-10-09] done | Brief 25 — the Jukebox signs in to atrium

`jukebox/atrium/` signs in to Ward as the Bot account without a browser, saves
the refresh token before using what it bought, refreshes two minutes early and
single-flight, and tries a refused password once only. `npm run
discord:jukebox-check` passed against the local Ward and atrium: login, refresh,
`/health` 200, `/library` 403 `JUKEBOX_ROLE_FORBIDDEN`, and a second run resumed
without a login. The production check is the owner's.

## [2026-10-09] done | Brief 26 — the Jukebox plays and listens to atrium

`jukebox/` holds the long-poll link, a player per guild, the disk buffer (MP3
to Ogg Opus with ffmpeg; the current Track and two more) and the empty-channel
timer. Voice sits behind a `Speaker` interface, so the real link was run against
the local atrium with a stand-in. Restart, cold and buffered starts, transport,
auto-advance, atrium going down and coming back, and SIGTERM all behaved. The
dependency report from the built image shows voice, DAVE, FFmpeg 8.1.2 and
aes-256-gcm. Nothing was played in Discord; that is listed for the owner. One
atrium race was fixed along the way: an `advance` on a stopped Player no longer
starts the next Track.

Verified 2026-10-09, link against the local atrium as `discord-bot-dev`, with a
stand-in speaker that ends each Track after 12 s:
- restart: the cursor poll left the Player idle, Queue intact;
- cold start: first Ogg bytes 72-80 ms after the `play`; buffered: 1-2 ms after
  the previous Track ended; a buffered file probes as Ogg Opus, 48 kHz, stereo;
- pause, resume, next, previous, stop; Tracks advanced on their own;
- the buffer held at most three files, was wiped at boot and cleared at stop;
- atrium killed mid-Track: the buffered Track finished, the poll backed off to
  30 s, the `advance` retry started the next Track as soon as atrium was back;
- SIGTERM: left voice and reported in 19 ms; atrium showed idle, no voice.
The bot side is now described in [jukebox.md](wiki/jukebox.md).

## [2026-10-09] resume | Brief 27 paused mid-way (owner asked to stop for the day)

Done and committed: atrium briefs 80-82, just-a-bot briefs 25 and 26. Brief 27
is written but **uncommitted** in the working tree: `commands/jukebox.ts`,
`jukebox/format.ts` + tests (11 pass), the Music group in `help.ts`, the
registry line. Typecheck and tests were clean. Still to do: finish driving
`execute` with fake interactions against the local atrium (a scratch harness,
not in the repo), the revoked-grant and unset-variable checks, the docs page
`docs/discord/jukebox/README.md` + its index row + `npm run sync-corpus` in
docs-site, the `architecture.md` line, and the outcome. Fix
`docs/discord/setup.md` too: the deploy pushes the local `bots/discord/.env` to
production, so local `JUKEBOX_*` values go on the command line, never in that
file. Registration and every live Discord check are the owner's: the local
token is production's.

## [2026-10-09] done | Brief 27 — `/jukebox`

Twelve subcommands over atrium's routes, autocomplete from a 60-second Track
cache, a Music group in `/help`, and `docs/discord/jukebox/README.md`. Driven
with fake interactions against the local atrium: every subcommand, a Discord
name on a queued song, a page skip seen by `nowplaying`, a revoked grant, and
unset variables all answered as the brief says. Found on the way: this
machine's `bots/discord/.env` is production's (the deploy pushes it), so the
local Jukebox lines brief 25 had added to it were removed and `setup.md` now
says to give local values on the command line. Registering and the Discord
checks are the owner's.

## [2026-10-13] done | wzd_auth brief 29 — the Jukebox signs in to atrium's own accounts

Atrium no longer reads Ward's cookie (its brief 22), so the Jukebox's Ward
sign-in would have broken at atrium's next deploy. `jukebox/atrium/` now logs in
with `POST /auth/login` as a local atrium user (role `jukebox`) and keeps the
`atrium_session` cookie in memory (`session.ts`; the client moved to
`request.ts`). A 401 logs in again once, single-flight; a renewed `Set-Cookie`
is picked up; a refused password is tried once until a restart; atrium down or
rate-limiting is `JukeboxUnavailable`. Variables: `JUKEBOX_ATRIUM_URL` stays;
`JUKEBOX_WARD_URL`, `JUKEBOX_WARD_USERNAME`, `JUKEBOX_WARD_PASSWORD` become
`JUKEBOX_ATRIUM_USERNAME` and `JUKEBOX_ATRIUM_PASSWORD` (all three or none).
The spent `data/jukebox-session.json` is deleted at start, and boot logs a
warning while any old `JUKEBOX_WARD_*` name is still set. Decision recorded in
[decisions.md](wiki/decisions.md). Tests and typecheck pass; nothing ran the
bot or read `.env`. Until step 2 below, any local test that loads the real
`bots/discord/.env` (`help.test.ts`) fails on the partial-set rule, since that
file still holds `JUKEBOX_ATRIUM_URL` without the new two.

Owner steps, in order:
1. Seed a `jukebox` user in atrium (username and a long generated password).
2. Rename the variables in the bot's `bots/discord/.env`: drop `JUKEBOX_WARD_URL`,
   rename `JUKEBOX_WARD_USERNAME` and `JUKEBOX_WARD_PASSWORD` to
   `JUKEBOX_ATRIUM_USERNAME` and `JUKEBOX_ATRIUM_PASSWORD`, and put the new
   user's values in them.
3. Deploy atrium, then the bot. Deploying the bot before step 2 stops it at
   boot (the partial-set rule names what is missing).
4. Remove the bot's old `atrium` grant at Ward.

## [2026-10-18] todo | Brief 28 filed: the docs site moves from Starlight to Docusaurus

The owner's call (2026-10-18), one brief in every repo with a docs site. 28 keeps the URLs (except `/manual/readme/` → `/manual/`) and drops the do-nothing theme toggle. Building the manual through Docusaurus found 42 links that are dead on the live site (renamed READMEs, links into `corpus/`); the brief gives the manual pass the corpus pass's link resolution. The generated manual stops being committed. The deploy waits on vps-deploy brief 11.

## [2026-10-19] done | Brief 28: the docs site moves from Starlight to Docusaurus

28. `docs-site/` builds with Docusaurus 3.10 at the same base and the same URLs, plus `/search/` and the two wiki pages the old hand-kept list left out (`decisions-removals`, `jukebox`); `/manual/readme/` is now `/manual/`. Dark only, with no toggle. The manual pass now resolves each link against its source file in `docs/` and rewrites it from the rendered page's position, so the 42 links that are dead on the live Starlight site resolve: renamed READMEs follow the rename, links into the rendered wiki stay on the site, and the rest go to GitHub. The generated manual and wiki are gitignored. Checked in a browser under the base path. Not deployed: the owner deploys after vps-deploy brief 11 switches the stack's asset check to `assets/`.

## [2026-10-21] todo | Briefs 29-39 filed from the 2026-10-20 improvement sweep

The owner asked for every Now and Next item of the 2026-10-20 sweep as a brief. The September
audits' briefs (04-24) were all built, so the sweep covered what came after: the Jukebox (briefs
25-27 and the atrium sign-in rework), the 2026-10-02 fixes as new code, and abuse by members.
Checks: typecheck clean, 62/62 tests; the npm advisories are all in the docs site's toolchain and
none reaches the bot's image. 16 raw findings, none dropped, filed as 11 briefs, one finding each.
Listed in [status.md](wiki/status.md).

## [2026-10-28] resume | Brief run paused before brief 29

The 2026-10-28 run was stopped while still reading, so briefs 29-39 are all still in `briefs/todo/`
and no code changed. The baseline is typecheck clean, 62/62 bot tests. Plan for 29 and 30, worked out from the code:
- 29: export `DiscordSpeaker` with an injectable `joinVoiceChannel` and ready timeout, so a test can pass
  an EventEmitter fake connection to the real `entersState`. On a failed ready, clear `this.connection`,
  `stop()`, `destroy()` and rethrow. In `GuildPlayer.run('join')`'s catch, do what `disconnected` does
  (`alone.reset()`, state idle) before the report. In `commands/jukebox.ts`, refuse with "I can't join
  that channel." unless the member's channel is `GuildVoice` and `joinable && speakable` (discord.js
  getters, so a full channel is covered too).
- 30: capture `playId` when the speaker event fires and pass it to `finished()`. Also keep an
  `endedPlayId`, because a `{play: null}` or `stale` answer leaves `playId` unchanged and the guard
  alone would advance twice. Retries (attempt > 0) bypass it.

## [2026-10-31] maintenance | README checked against the code; lint accepts gitignored runtime paths

A README refresh pass with the readme-docs standard. The README already met it and still matches the code: all 26 commands in the table are the files in `bots/discord/src/commands/`, the one bot change since the images were made (2026-10-13, the Jukebox signs in to atrium's own accounts) is described, and every relative link resolves. `npm ci`, `npm test` (62/62) and `npm run typecheck` pass. The bot was not started, since that needs a Discord test application. The images are a diagram and a card rendered outside Discord, and neither screen changed, so none was made again.

`corpus/lint.sh` failed on a fresh clone because `bots/data` and `bots/discord/.env` are gitignored runtime paths that only exist on a machine that ran the bot. The stale-path check now skips a path git ignores. [status.md](wiki/status.md) had a summary from 2026-10-21 that still called briefs 04-24 queued; it now says they are done and 29-39 wait.

## [2026-11-02] maintenance | Briefs reset

Part of an estate-wide reset. The twenty-six briefs in `briefs/done/` (02, 04-28) are folded into
the wiki and deleted; brief numbering restarts at 01. The last commit that held them is `aad247f`:
read one with `git show aad247f:corpus/briefs/done/18-crash-safe-json-persistence.md`. Brief
numbers in the entries above refer to that set. The eleven unbuilt briefs 29-39 from the
2026-10-20 sweep stay as specs, renumbered 01-11 in the same order, so the 2026-10-28 resume
entry's 29 and 30 are now 01 and 02.

The audit fixes (old 04-24) were listed only in status.md's queued-work catalog; they now have
[audit-fixes.md](wiki/audit-fixes.md), with the calls that are easy to undo (no
`uncaughtException` handler, per-phase Mafia claims, the pid in the temp-file name) and the
Discord checks still owed. jukebox.md gains the Ward sign-in that preceded atrium's own accounts.
status.md is a dated per-area snapshot with the owner's next steps; the decision about picking
production state per file is marked as overtaken by the 2026-10-07 purge. Other pages name the
work or its date instead of a number, cross-repo references too (atrium's and Ward's briefs).
Code comments and four test titles no longer cite brief numbers; the printed warning about the
old `JUKEBOX_WARD_*` names is unchanged.

## [2026-11-02] done | Brief 01: a voice join that never gets ready is dropped

`DiscordSpeaker.join()` destroys a connection that is not Ready within 20 s, after letting go of
it so the Destroyed listener stays quiet, and the player treats the failed join like a disconnect:
idle, and a report with no voice channel. `/jukebox play` and `join` refuse a channel where the bot
cannot connect or speak, or that is full. Reading atrium's source showed just-a-bot's restatement
of atrium's rules was a fortnight behind: since 2026-10-27 lost voice takes two reports, an idle
report waits 5 s for the `advance`, controls that start a song answer 409 `NOT_IN_VOICE` without a
voice channel, and five failed songs in a row stop a Player with a `failure`. jukebox.md now says
so, and `NOT_IN_VOICE` gets its own reply. Typecheck clean, 64/64 bot tests. Owner check on the
first live run: the refusal from a channel without Speak.

## [2026-11-02] done | Brief 02: one playback error advances once

The player records the play whose stream the speaker has, the `ended` and `error` events capture it
when they fire, and `finished()` asks atrium once per play. Before, a broken file's `error` and Idle
both advanced, so it skipped the song after it, and the second advance said `ended`, which reset
atrium's five-song failure budget. The once-per-play memory is needed besides the playId check,
because `{play: null}` and `stale` leave the playId unchanged; keying on the sounding play rather
than `this.playId` covers the old song ending while the next one opens. `PlayerView` gains atrium's
`failure`, shown by `/jukebox nowplaying` and `queue`. Typecheck clean, 68/68 bot tests.

## [2026-11-02] done | Brief 03: `/jukebox queue` stays under 2000 characters

Each song field in a `/jukebox` reply is clipped (title 60, artist and album 40, name 32, by code
point), and the queue list stops before 1900 characters with "…and N more". Ten entries of
300-character tags now give 1775 characters instead of a DiscordAPIError 50035. Typecheck clean,
70/70 bot tests.

## [2026-11-02] done | Brief 04: a song that failed to buffer is remembered

`TrackBuffer` remembers ids whose prefetch failed and `planBuffer` leaves them out until they leave
the next two or 5 minutes pass, so a corrupt upload or a missing ffmpeg is fetched, converted and
logged once instead of every 10 s. Typecheck clean, 72/72 bot tests.

## [2026-11-02] done | Brief 05: a slow public answer stays visible

Discord's interaction docs settle the brief's premise: the first follow-up after a deferred reply
fills that reply in and keeps its ephemeral flag, so the slow path's public answer landed in the
ephemeral placeholder and was deleted with it. `answer()` now fills the placeholder with `editReply`
before the public `followUp`, and deletes it only once the follow-up is posted. That keeps who
sees what as before, which neither of the brief's two options did. Typecheck clean, 75/75 bot
tests. The live check from a second account is the owner's.

## [2026-11-02] done | Brief 06: shutdown drains every store

Shutdown runs the RPG worlds' flush and `flushPendingWrites()` through `drainStores()`, which settles
both and logs each failure, so one world failing on the bind mount no longer abandons the other
stores' queued writes. A world whose write fails is marked dirty again; the flag is still cleared at
snapshot time, so a change made during the write is not lost. Typecheck clean, 77/77 bot tests.

## [2026-11-02] done | Brief 07: `/quote add` checks private-thread membership

discord.js gives a thread its parent's permissions, so a link into a mod-only private thread under a
public channel passed the check and the quote went public. `canQuoteFrom()` now also requires,
for a private thread, that the member is in it (asked of Discord, not the cache) or has Manage
Threads. Same single refusal. Typecheck clean, 81/81 bot tests.

## [2026-11-02] done | Brief 08: RPG names cannot ping

Character names lose mention syntax, @everyone, @here and backticks at creation and when a world
loads; crier posts parse no mentions, and a duel proposal pings only the defender, now in its first
post, since Discord does not notify for a mention added by an edit. Typecheck clean, 84/84 bot
tests. The RPG manual still describes the old slash subcommands: filed as a todo.

## [2026-11-02] done | Brief 09: the `/confess` cooldown is taken before the first await

Concurrent submissions from one member all passed the cooldown check, since it was set only after
the store, the fetch and the post. `submitConfession()` now sets it before any await and gives it
back when nothing was posted. Typecheck clean, 86/86 bot tests.

## [2026-11-02] done | Brief 10: one RPG proposal per pair, and pruning

Duel and trade proposals from the Nearby screen wait 15 s per member and are refused while one
between the same pair is pending (duels) or open (trades). Finished duels and closed trades are
pruned when a world loads and when a new one starts; unfinished ones after a day. Duel swing logs
are no longer stored. Typecheck clean, 93/93 bot tests.

## [2026-11-02] maintenance | The local `.env` is production's again

The owner put production's `bots/discord/.env` back on 2026-11-02, after a day without one.
status.md and jukebox.md said there was none; they now say the local copy is production's and must
not be edited, replaced, or loaded by a local run of the bot or a script.

## [2026-11-02] done | Brief 11: `/ask` limits the model, the rate and the length

The model option offers `OLLAMA_MODEL` plus the new optional `OLLAMA_MODELS` as choices and refuses
anything else; each member gets one question in flight and 30 s between questions; an answer takes
at most three messages and says when it was cut. Ollama errors are still public (outside the
brief's steps). Typecheck clean, 99/99 bot tests. That empties `briefs/todo/`: all eleven briefs
of the 2026-10-20 sweep are built, none deployed or run in Discord; the owner's checks are in
status.md.

## [2026-11-03] todo | Brief 12: the RPG manual matches the commands

Promoted from the todo `rpg-docs-describe-old-commands` in an estate-wide grill with the owner,
with the todo as the spec: rewrite `docs/discord/rpg/README.md` against `/rpg start`, `exit`,
`help`, the buttons and the modal, plus brief 10's limits. The todo is deleted; brief 08's
outcome's link to it is now plain text, the only change to that brief.

## [2026-11-04] todo | Briefs 13-14: `/ask`'s model, its failures, and Wicket

In a grill with the owner: `/ask` offers no model choice and always uses `OLLAMA_MODEL`, and an
Ollama failure answers only the member (brief 13). The owner also decided the estate gets Wicket, a
new service that queues every LLM call, one at a time, with ticket numbers, Ollama Cloud first and a
small model on the VPS as backup; brief 14 moves `/ask` onto it once Wicket is deployed, showing the
ticket line while the question waits and a note when the backup model answered. The owner step
"Decide `/ask`'s models" is answered and removed from status.md.

## [2026-11-04] todo | Brief 15: the bot starts without npm

From the owner's memory review of the VPS (vps-deploy's `memory-on-the-box` research): the bot's
container starts through two `npm` processes before tsx. The owner decided apps start with `node`
directly; the bot keeps tsx under its "No build step" decision, and only the `npm` wrappers go.

## [2026-11-04] done | Brief 12: the RPG manual matches the commands

`docs/discord/rpg/README.md` is rewritten against the code: `/rpg start`, `exit` and `help`, the
creation modal, each controller screen and button, the six places, combat, the shop, bounties,
duels, trades, brief 10's limits and pruning, and the world file. The old page described a tile
grid with roaming mobs and twenty slash subcommands. Docs only; links checked by hand, the
Docusaurus build not run. Two todos filed: the shop won't sell a spare copy of a worn item, and two
other manual pages still describe the grid's tick.

## [2026-11-04] done | Brief 13: `/ask` uses one model and fails privately

`/ask` has one option, `prompt`, and always asks `OLLAMA_MODEL`; `OLLAMA_MODELS`, `allowedModels()`
and `pickModel()` are gone. A failed call deletes the public deferred reply and tells only the
member, through `failPrivately()` in `ollama/reply.ts`, and is logged as a warning since the
channel no longer shows it. Typecheck clean, 99/99 bot tests. The command definition changed:
the deploy re-registers the commands (vps-deploy does that on every deploy). Not run in Discord.

## [2026-11-04] done | Brief 15: the bot starts without npm

The image's `CMD` is `node --import tsx bots/discord/src/index.ts`, run from `/app`: one `node`
as the container's PID 1 instead of `npm → npm → tsx CLI → node`. The working directory stays
`/app` because vps-deploy's `npm run discord:register` runs in the same image and needs the root
scripts. Checked in Docker on an image built from a `git archive` export with a dummy token: the
process tree is one `node`, the bot loads and fails its login as expected, and a stand-in using the
bot's own drain stopped in 0.22 s with exit 0. The 2026-09-26 Watch item about busybox `sh`
exec'ing is retired. Typecheck clean, 99/99 bot tests.

## [2026-11-04] decision | Wicket is cloud-only; brief 14 drops the backup note

The owner dropped Wicket's backup model on the VPS (its Ollama image was
6.55 GB against 7.1 GB free on the box): Wicket calls Ollama Cloud only, and
a cloud failure fails the job. Brief 14 no longer adds a "the backup answered"
line, and its contract text loses `result.backup`.

## [2026-11-05] done | Brief 14: `/ask` goes through Wicket

`/ask` posts to Wicket (`POST /v1/jobs`, only `messages` in the body) and long-polls the job with
`?wait=` up to 25 s. The deferred reply shows "You're number N · now serving M" while it waits,
edited only when the line changes, then "Thinking…", then the answer as before. Failed, cancelled,
a refused submit (queue full, unreachable), a job Wicket forgot (404 after a restart) and a
question still waiting 14 minutes after the interaction was created all go down brief 13's private
path; at 14 minutes the job is withdrawn with `DELETE` first, since Discord stops accepting edits
at 15. Wicket or Discord failing mid-wait also withdraws the job. Brief 11's limits are unchanged.
`WICKET_URL` and `WICKET_TOKEN` replace the three `OLLAMA_*` variables; the bot holds no Ollama
key any more, and the old 60 s timeout is Wicket's 120 s now. `ollama/` became `ask/` (limits,
reply, and `answer.ts`, the flow, with no env or discord.js so it runs against stubs), with the
client in `wicket/`. Checked against Wicket's `corpus/wiki/api.md`, which matches the brief's
contract. Typecheck clean, 112/112 bot tests (19 for `/ask`, 13 new). Not run in Discord: the
local `.env` is production's. The command's definition is unchanged.

## [2026-11-05] todo | Briefs 16-17 from the two RPG todos

At the owner's request for more work, the todos `rpg-sell-spare-of-worn-item`
and `rpg-grid-model-in-other-docs` (both found while rewriting the RPG
manual, brief 12) are promoted to brief 16 (the shop sells a spare copy of
a worn item) and brief 17 (two manual pages drop the old grid and tick).
The briefs carry their text, so the todos are deleted.

## [2026-11-05] done | Brief 16: the shop sells a spare copy of a worn item

The Town sell menu dropped every bag slug equal to the worn weapon or armor, and `sellItem()`
refused the same slugs, so a spare copy of a worn item couldn't be sold. Both checks are gone.
Every equip path takes the item out of the bag first (`doEquip`; nothing else writes
`equipment`), so a worn item alone still can't be sold: it isn't in the bag. The checks were not
leftovers, as the brief guessed: they came in with equip's splice in `63cba90` and were redundant
from the start. `rpg/shop.test.ts` covers the spare and the worn-only case. Typecheck clean;
114/114 bot tests with a dummy `WICKET_URL` in the shell. Without it, `help.test.ts` and
`jukebox.test.ts` fail at import: `WICKET_URL` in the local `.env` (production's, changed today
after brief 14 was committed) is not a valid URL, so a deploy with it would stop the bot at boot.
The owner fixes it; the `.env` was not touched.

## [2026-11-05] done | Brief 17: two manual pages drop the RPG's old grid and tick

Docs only. `docs/discord/architecture.md` lists what `rpg/` holds now (places, controller screens,
combat, duels, trades, shop, bounties, crier) instead of a mob spawn/tick and a map renderer. The
reminders manual contrasts its heartbeat with the RPG being player-driven, not with a "lazy tick",
and no longer calls the reminder loop the bot's only timer: the crier's 20-second interval runs
beside it. A grep of `docs/` found no other description of the old grid; the RPG manual's note on
the save file's grid-era keys stays. `world.ts` still carries grid leftovers (`world.tick`,
`entityAt(row, col)`), not touched by a docs brief.

## [2026-11-11] done | Brief 18: the house style and the quality harness

The bot follows the estate's house style, vendored from the skills library as `vendor/house-style/`
1.1.0, and `npm run check` is its gate, with the tests run through `npm run test:clean` in a temp
copy without `.env*`. This entry is the brief's outcome note: the brief is exactly 200 lines, the
corpus lint's cap, so the note could not be appended to it.

Built on 2026-11-11 on `main`, committed and not pushed, against
house-style 1.1.0 (library commit `e9de59a`). Commits, in order: `759af98`
one TypeScript, `b2aa53a` `test:clean`, `1ea8d6d` the vendored copy and the
pins, `cd8f876` type-only imports, `74de1f6` the compiler flags, `0a72224`
Prettier, `b0c9491` `style: format with Prettier`, `f66f898` the blame
ignore file, `0234b4b` the lint findings, `d77beec` the ESLint config,
`422edee` the gate, `01b346f` `CLAUDE.md` and `.claude/rules/bot.md`,
`9f075df` the decision and a todo, then this closeout.

**Re-measured** on a scratch clone at `1ea8d6d` (no `.env*` in it, checked
with `find`), TypeScript 6.0.3:

- tsc, each flag alone: `isolatedModules`, `noImplicitOverride`,
  `noFallthroughCasesInSwitch` 0; `erasableSyntaxOnly` 19 (the same parameter
  properties); `verbatimModuleSyntax` 26; `noUnusedLocals` 10 (9 `TS6133`,
  1 `TS6196`: one fewer than the brief's 11). Not added: `noUnusedParameters`
  3, `exactOptionalPropertyTypes` 8, `noUncheckedIndexedAccess` 158.
- Prettier at 120 with the house config: 132 files (131 `.ts` and
  `.mcp.json`), +4,263/−3,698. One pass was enough.
- ESLint, the house config with this repo's options, source / tests:
  `no-non-null-assertion` 63 / 19, `consistent-type-imports` 39 / 0,
  `no-unnecessary-type-assertion` 19 / 8, `no-unused-vars` 12 / 0 (the 10
  unused locals and 2 unused arguments), `no-useless-assignment` 8 / 0 (ESLint
  10's recommended set; the brief didn't measure it), `no-misused-promises`
  3 / 0, `await-thenable` 1 / 0, `n/no-process-env` 1 / 0 (`link.ts`), every
  other rule 0. One run each, load average about 4.8: `projectService` 7.2 s,
  0.78 GB; `project` (the two tsconfigs) 8.0 s, 0.83 GB.
- knip 6.44.2 (its config files checked first: none imports `env.ts` or reads
  a `.env`; docs-site is left out with `ignoreWorkspaces`, so
  `docusaurus.config.ts` isn't loaded): 1 unused file
  (`bots/discord/src/img/attach.ts`), `ecosystem.config.cjs` (pm2's, now an
  entry), `prettier` and `dependency-cruiser` unused until the scripts used
  them, `ffmpeg` and `codegraph` as unlisted binaries (now ignored), and 53
  unused exports and 17 types as warnings. At the end: the one unused file,
  54 exports and 18 types (`hasPotion` and `Encounter` lost their last
  importers with the unused locals).
- dependency-cruiser: 3 `no-circular` (the mafia command, `mafia/phases.ts`
  and `mafia/dm.ts`, joined by dynamic imports), 151 modules.
- The checkers on `scripts/conventions.json` (`web` and `server` none,
  `shared` `shared/src`): `check-base-ui` 0; `check-structure` rule 3 ×1
  (`shared/src/env.ts`). With `bots/discord/src` as a server root, for the
  record: rule 2 ×1 (no `app.ts`), rule 3 ×2, rule 11 ×3 (`rpg-buttons.ts`
  882 lines, `world.ts` 603, `commands/mafia.ts` 513).

**What changed in behaviour, and what didn't.** The reformat's esbuild
compare (whitespace and syntax minified, identifiers kept; `.mcp.json`
compared parsed) found 132 of 132 files identical; the same script on
`0234b4b` found 18 of 23 different, so it does see a change. The lint fixes
are guards that keep the old outcome:

- Guild-only handlers take `GuildCommandInteraction` (new in
  `commands/types.ts`), which their command's `inGuild()` check already
  proves; the quote list button checks `inGuild()` itself and throws
  outside a server, which `index.ts` logs (unreachable: the list is only
  posted in servers). `confess.test.ts` types its fake as that interaction.
- `draw()` in `gambling/blackjack.ts` throws on an empty deck instead of
  dealing `undefined`; `/help` throws a named error if a category names no
  group; the lobby embed says "soon" when a game has no closing time (none is
  ever saved without one; it used to print `<t:0:R>`); a mafia player with no
  role throws inside the existing `try`, so the DM fails the way it did.
- The two gateway listeners are named async functions with a `.catch` that
  logs "Client error", which is what the client's `captureRejections` did
  with a rejection. The connect-four timer calls a named function through
  `void`. `/jukebox`'s deferral is an object property, so the type checker
  sees the timer's write.
- `bots/discord/src/env.ts` parses the three `JUKEBOX_WARD_*` names as
  optional strings, and `link.ts` reads them from `env` (zod drops unknown
  keys, so they had to be in the schema). Same values, same warning.

**Tests.** Only through `test:clean`. Its guard was proved on a scratch
clone: with the copy filter cut out and a dummy `.env` force-added, it
refused and exited 1 before any test ran; with the filter in, the dummy
`.env` never reached the copy and the tests ran. 119 tests (5 shared, 114
bot). `rpg/proposals.test.ts` is flaky under load and was before this brief:
`test:clean` failed it in 3 of 5 runs on `8c97077` and 2 of 5 at `b0c9491`,
load average 5-20 (todo `proposals-test-clock`).

**Timings**, warm, load average about 5-6: `check:fast` 9.0-9.9 s with one
file changed (17.3 s on the first run), 6.4 s with nothing changed (the
typecheck alone is 6.2 s, docs-site's 2.1 s of it); `npm run check` 22.3 s
and 23.7 s green, 28.9 s on a run the flaky test failed.

**The image.** No docker build. As a stand-in, `npm ci --ignore-scripts` on
the four files the image's `deps` stage copies: at `8c97077` 62 packages,
87 MB of `node_modules`, exit 0; at `422edee` 277 packages, 197 MB, exit 0.
The image keeps devDependencies for `tsx`, so the tools ride along.

**Checks run:** `npm run check` five times (exit 0 three times, the last
after this closeout in 19.1 s at load average 2.2; exit 1 twice, both on the
flaky test), `npm run typecheck` (0 in all three workspaces), `npm run lint` (0
errors, 19 warnings: the `!` kept in tests), a deliberate `enum`, `// TODO:
x`, `console.log` in `bots/discord/src/index.ts`, an unawaited promise and a
`process.env.X` in `bots/discord/src/ask/limits.ts`, a `!` in source and an
`export default` in a new source file (each exit 1, each reverted),
`npx prettier --check .` (0), `npm run house-style:sync -- --check` (0),
`npm ls typescript` (one, 6.0.3), `git check-ignore .claude/rules/bot.md`
(nothing), `git ls-files .github` (nothing), `bash corpus/lint.sh` (clean).
The plugin's hooks by hand with Claude Code's event JSON: the formatter
formatted a messy `.ts` through `prettier.config.mjs` and left a Markdown
file alone; the Stop hook, after `note-saved-file.mjs`, exited 2 on a
`TS2322` in `ask/limits.ts` and on a `console.log` in `index.ts`, and 0 once
each was reverted (6-12 s).

**Checks skipped:** the docker build and the image size (no docker builds
here; the `npm ci` stand-in above); the live-session hook check waits for
the plugin update; knip in `check` (an owner question).

**Deviations:**

- Order: `test:clean` landed second, before any test ran. The type-import
  pass (`cd8f876`) landed before the flags, not in step 5: with
  `verbatimModuleSyntax` in the tsconfig, tsx keeps an import used only as a
  type and runs its module (shown on a probe), and tsx finds the tsconfig in
  dev, in tests and under pm2 but not in the container (`/app` has none).
  That pass covered the 26 `TS1484` sites and 13 more: inline `type` in mixed
  imports, `import type` where every name is a type.
- `no-unnecessary-type-assertion` is off in `eslint.config.mjs` until
  `noUncheckedIndexedAccess`, and its autofix wasn't run.
- `no-unused-vars` stays on, as the house has it (2 unused arguments took the
  `_` prefix), and `no-useless-assignment`'s 8 were fixed.
- `format` is `prettier --write .`, not the brief's glob, so `.mcp.json` was
  reformatted too; `ecosystem.config.cjs`, `docker-compose.yml`, the
  `package.json` files and tsconfigs needed nothing. `.prettierignore` also
  lists `vendor/house-style/`, `coverage/` and the owner's
  `.claude/settings.local.json`, and anchors the root folders.
- `prettier.config.mjs` and `eslint.config.mjs`, because the root
  `package.json` isn't a module; `knip.config.js`.
- `tsconfig.base.json` keeps its own flags rather than extending the vendored
  base (that turns on `noUncheckedIndexedAccess`), says so, and keeps
  `target` ES2022. `shared/tsconfig.json` names `types: ["node"]` (it saw
  them only through dotenv). `bots/discord` already had a `typecheck`
  script; it is `tsc --noEmit` now.
- dependency-cruiser and the two checkers are in `check:conventions`
  (the controller's ruling, over default 6), with `no-circular` a warning;
  `scripts/conventions.json` exists. knip is configured but not in `check`.
- `env.ts` changed (the three stale names) for `link.ts`.

**Handoff:** `npm run check` is the gate and `npm run check:fast` the Stop
hook's; never `npm test` in a checkout. `vendor/house-style/` is 1.1.0;
`npm run house-style:sync -- <tag>` moves it. A later brief that turns on
`noUncheckedIndexedAccess` turns `no-unnecessary-type-assertion` back on
(delete the `just-a-bot/until-unchecked-index-access` block).

**Owner steps:** `git config blame.ignoreRevsFile .git-blame-ignore-revs`;
then `node cli.ts just-a-bot deploy` from the vps-deploy checkout.

## [2026-11-11] todo | The RPG proposals test and its clock

`proposals-test-clock`: `rpg/proposals.test.ts` fixes `now` before `startTrade` and `startDuel`
stamp records from the real clock, so a millisecond's tick during the setup fails it. It failed 3
of 5 `test:clean` runs before brief 18 and 2 of 5 after, on a busy machine.

## [2026-11-11] fix | The RPG proposals test takes its second prune from the clock

`proposals-test-clock` is closed. The test's second prune now runs a day past `Date.now()` taken
after the records exist, not a day past the `now` it took before them, so a tick during the setup
no longer leaves a record exactly one TTL old. `npm run check` and three more `test:clean` runs
passed at a load average of 20.

## [2026-11-11] chore | knip in the gate, check-structure strict, test:clean in the docs

`check:conventions` runs knip, now that the unused `img/attach.ts` is gone, and `check-structure`
without `--warn-only`: its one finding, `shared/src/env.ts` as the environment reader, is an
exception in `scripts/conventions.json` until the checker reads the reader's name from the config.
`README.md` and `docs/common/setup.md` point at `npm run test:clean` instead of `npm test`.

## [2026-11-11] todo | The image without the dev tools

`image-without-dev-tools`: `tsx` to `dependencies` and `npm ci --omit=dev` in the image, which
brief 18's tool pins grew from 87 MB to 197 MB of `node_modules`.

## [2026-11-13] done | Brief 19: the image installs production dependencies only

`tsx` moved to the root `dependencies` at the same pin, and the Dockerfile's `deps` stage runs
`npm ci --omit=dev`. On the files that stage copies, with `--ignore-scripts`: 277 packages and
197 MB before, 61 packages and 65 MB after (58 and 53 MB if `tsx` were left out). ESLint, Prettier,
knip, dependency-cruiser and TypeScript are gone from it; every bare import in the runtime source
resolves in that tree. Type stripping was the other option and lost: it needs `erasableSyntaxOnly`
and skips files under `node_modules`. The todo `image-without-dev-tools` is gone. Not deployed;
the image build and one bot run are the owner's.

## [2026-11-23] research | Romanian law from lexifina/romania-law, and brief 20

The owner asked whether lexifina/romania-law helps any project and whether it could feed a chatbot with RAG
knowledge of Romanian law. Read at `2d4c02b` through a blob-less partial clone (the repo is about 6.5 GB). One
Markdown file per article, every version dated, official texts free of copyright and Lexifina's arrangement CC0;
but upstream stopped publishing on 2026-11-08 and marks the acts it holds `stale`. The Constitution and the 11
codes in force are 7,710 articles, 7.8 MB. [Brief 20](briefs/superseded/20-a-romanian-law-index-and-a-recall-check.md)
builds that subset into a JSON file and checks BM25 recall on 20 everyday questions, gated on the owner's yes;
"measured, not built" is a valid end. Two wrong law citations found on the way went to comercial-website
(brief 28) and scoala-ramna's theme (brief 165); a Wicket todo checks what Ollama Cloud does with `format`. See
[the research page](wiki/research-romania-law.md).

## [2026-11-23] parked | The law Q&A: its own public app, blocked by the owner's refinement

Grilled on the romania-law research: the owner wants the law Q&A as a public web app of its own, with searching and
AI answers both behind Ward sign-in, and parked it until a final refinement held when the work starts. Brief 20 moved
to [briefs/blocked/](briefs/superseded/20-a-romanian-law-index-and-a-recall-check.md); the proposal is now
[law-qa-app-proposal.md](wiki/law-qa-app-proposal.md).

## [2026-11-24] todo | Brief 21 from the infra review of 2026-11-24

Filed from the estate's infra review. The `Client` gets bounded caches: 25 messages per channel with a 30-minute
sweep, and hourly sweeps of members and users that keep the bot and anyone in a voice channel. discord.js's
defaults cap messages at 200 per channel and never sweep members or users, so the bot (112.3 MiB on the box on
2026-11-24) grows until the next deploy. The image's node base is pinned to `node:24.22.1-alpine` in the same
brief. Ships with `node cli.ts just-a-bot server`; the memory reading a day later is the owner's.

## [2026-11-24] brief | Brief 21 built: the Discord caches are bounded

`client-cache.ts` gives the `Client` 25 messages per channel and hourly sweeps of stale messages, members and users,
keeping the bot and anyone in a voice channel. Both `FROM` lines are `node:24.22.1-alpine`. Built in `9c02063`; ready for
deploy with `node cli.ts just-a-bot server`.

## [2026-12-01] brief | Task 22: Find the AI tells in just-a-bot's UI text

Filed from the owner's ask of 2026-12-01 to unslop the UIs, one research brief per project with an interface. It reads the UI text against the unslop skill's patterns, presents the findings in `wiki/ui-text.md`, and puts the proposed changes in a todo for the owner's go. No code changes. See [briefs/done/22-find-the-ai-tells-in-the-ui-text.md](briefs/done/22-find-the-ai-tells-in-the-ui-text.md).

## [2026-12-01] brief | Task 22 output renamed

The owner asked for the look in the other briefs. This one stays on the words, because Discord draws the bot's messages. Its output moves to `wiki/ai-tells.md` and `todos/unslop-the-ui.md`. See [briefs/done/22-find-the-ai-tells-in-the-ui-text.md](briefs/done/22-find-the-ai-tells-in-the-ui-text.md).

## [2026-12-01] done | Task 22: the AI tells in the UI text

Research only. `wiki/ai-tells.md` reports 136 Change rows (93 are em dashes), 3 Owner calls (exclamation marks on game
results, emoji, the RPG's hub name and vocabulary) and 18 Keep rows; `todos/unslop-the-ui.md` waits for the owner's go.
Nine rows need a command registration. See [briefs/done/22-find-the-ai-tells-in-the-ui-text.md](briefs/done/22-find-the-ai-tells-in-the-ui-text.md).

## [2026-12-11] done | Task 23: unslop the bot's UI text

The todo's 136 rows applied to `bots/discord/src` (dashes, title case, bare-dash blanks, neutral exclamation marks), the
owner's 2026-12-09 recommendations taken: game-result `!` and emoji kept, the RPG hub named per world with `hubPlace`.
Eight command texts changed and need `npm run discord:register`. See [briefs/done/23-unslop-the-bots-ui-text.md](briefs/done/23-unslop-the-bots-ui-text.md).

## [2026-12-11] done | Task 24: indexed reads are narrowed

`noUncheckedIndexedAccess` is on (house default) and `@typescript-eslint/no-unnecessary-type-assertion` is back on; 161
indexed reads were narrowed. The todo keeps only its dependency-cruiser item. See [briefs/done/24-index-reads-are-narrowed.md](briefs/done/24-index-reads-are-narrowed.md).

## [2026-12-11] done | Task 25: dependency install scripts run only when approved

1aea624. house-style 1.7.0: `npm ci` fails on an install script `package.json` has not reviewed. root: denied `@swc/core`, `core-js`, `esbuild`. See [the brief](briefs/done/25-house-style-1-7-0-install-scripts-run-only-when-approved.md).

## [2026-12-12] decision | The Romanian law app is dropped; task 26 filed

The owner dropped the law Q&A app, so [task 20](briefs/superseded/20-a-romanian-law-index-and-a-recall-check.md) goes to `superseded/` without being run; the research stays. [26](briefs/done/26-the-mafia-game-loses-its-import-loop.md) puts the mafia game's modules in one direction, with tests around its timers first, and makes `no-circular` an error again.

## [2026-12-12] todo | Task 27 filed: security updates: the image drawing, zod, Node 24.24.0 and the docs build

The owner asked for an audit of every dependency, not only npm's, with upgrades where there is a known fault, the end of support or a fix we need. The bot draws cards with people's names on them, and the version of `satori` it uses doesn't escape that text. [Task 27](briefs/done/27-security-updates-the-image-drawing-zod-node-24-24-0-and-the-docs-build.md) has the versions, the reasons and the checks. The new versions were only resolved in a copy of the lockfile; nothing was installed or changed here.

## [2026-12-12] todo | Task 28 filed: Node 26.15.0 and npm 11.21.3

The owner asked to move every repo to Node 26, and npm with it. [Task 28](briefs/done/28-node-26-15-0-and-npm-11-21-3-in-the-image-and-locally.md) has the files and the versions; it comes after Task 27. npm 11.21.3 comes with Node 26, and npm 12 waits for Node 27. A trial run in a container passed, but for one type error with a one-line cure. No code or version changed here.

## [2026-12-14] done | Task 26: the mafia game loses its import loop

The game's modules point one way: command, `mafia/lobby.ts`, phases, DMs, then render, roles and store, with
`rearmMafiaTimers` in `mafia/rearm.ts` and no run-time import left. Ten timer tests came first and passed before and
after the moves. `no-circular` is an error again, so the lowered-rules todo is done. Built in `c3d43bf`..`6c5e3a9`, plus
`2b32ebc` after the closeout (the tests remove only the games they saved);
ready for deploy with `node cli.ts just-a-bot server` when no game is running. See
[briefs/done/26-the-mafia-game-loses-its-import-loop.md](briefs/done/26-the-mafia-game-loses-its-import-loop.md).

## [2026-12-14] done | Task 27: security updates, the image drawing, zod, Node 24.24.0

`satori` 0.64.3, `zod` 4.6.7, house-style 1.9.0 and the image on Node 24.24.0; `npm audit` went from 53 findings to 2
moderate, both under typedoc ([todo](todos/typedoc-keeps-minimatch-10.md)). The card template needed
`box-sizing: border-box` for the new layout. Built in `e045bd1`, `cabf4e5`, `8ae4f91`; ready for deploy together with
26 and 28. See [briefs/done/27-security-updates-the-image-drawing-zod-node-24-24-0-and-the-docs-build.md](briefs/done/27-security-updates-the-image-drawing-zod-node-24-24-0-and-the-docs-build.md).

## [2026-12-14] done | Task 28: Node 26.15.0 and npm 11.21.3

`.nvmrc`, `engines`, `@types/node` 26.6.12 and the image moved to Node 26.15.0; `upload.ts` wraps the PNG in a
`Uint8Array`. The check still runs 5 + 131 tests. Ready for deploy with 26 and 27 in one run of
`node cli.ts just-a-bot server`. See [briefs/done/28-node-26-15-0-and-npm-11-21-3-in-the-image-and-locally.md](briefs/done/28-node-26-15-0-and-npm-11-21-3-in-the-image-and-locally.md).

## [2026-12-15] todo | Task 29 filed: the docs site drops TypeDoc

Promoted from the todo of 2026-12-14. typedoc 0.28.20 run on minimatch 11.0.13 against this repo's settings failed the same day (`mini.matchOne is not a function`: its own glob calls it on every subfolder), no minimatch 10.x has the fixes, and nothing more widely used replaces it. Asked, the owner chose to drop typedoc and the `@bots/shared` reference (rejected: waiting for a typedoc release). `npm audit` goes to 0. See [the brief](briefs/done/29-the-docs-site-drops-typedoc.md).

## [2026-12-15] done | Task 29: the docs site drops TypeDoc

typedoc, its script, settings, ignore line and sidebar link are removed; the lockfile loses typedoc's own entries and the nested minimatch 10. `npm audit` reports 0. The check still runs 5 + 131 tests. Ready for deploy: `node cli.ts just-a-bot-docs deploy`. See [briefs/done/29-the-docs-site-drops-typedoc.md](briefs/done/29-the-docs-site-drops-typedoc.md).

## [2026-12-21] done | Task 30: house-style 1.10.0, the vendored check and fast check

`vendor/house-style/` moves to 1.10.0; `npm run check` and `check:fast` call the vendored `check.mjs` and `check-fast.mjs`, and the repo's own `scripts/check.mjs` and `scripts/check-fast.mjs` are gone. The check still runs 5 + 131 tests. Nothing deploys. See [briefs/done/30-house-style-1-10-0-the-vendored-check-and-fast-check.md](briefs/done/30-house-style-1-10-0-the-vendored-check-and-fast-check.md).

## [2026-12-22] todo | Task 31 filed: a checked model of the coins in a bet, and charts of the main flows

My-personal-skills read this repo for code whose steps can happen in more than one order. What qualifies: bets. The reading left five suspicions, none run yet. The brief also asks for `docs/user-flows.md` and takes house-style 1.11.0. See [the brief](briefs/done/31-a-checked-model-of-the-coins-in-a-bet.md).

## [2026-12-22] todo | Tasks 32 to 33 filed: an improvements sweep

Agents read this repo on 2026-12-22 for faults, dead code and structure, and each finding was read again in the code
before it became a brief. Nothing was built.

- [Task 32](briefs/done/32-the-trade-card-says-who-is-a-and-who-is-b.md), The trade card says who is A and who is B:
  Discord shows mentions in a field's name as raw text.
- [Task 33](briefs/done/33-exports-nobody-uses-go.md), Exports nobody uses go: thirteen names that appear in no other
  place.

## [2026-12-22] done | Dependencies: faulty packages moved

From a dependency audit. `parse5` 7.3.0 to 8.1.1 (GHSA-wp8c-jm64-5g84, docs build), with a root override because `cheerio` and others still ask for 7; its `entities` goes from 6.0.1 to 9.0.0, and the override goes once they ask for 8. `semver` 6.3.1 to 6.3.2 (GHSA-rfgr-cjwv-66j6). `npm run check` passes (131 and 5 tests), and the docs build. Build tools only, so no deploy.

## [2026-12-22] done | Task 31: a checked model of the coins in a bet, and charts of the main flows

`.claude/skills/verify-wagers/` checks the bets of `/blackjack`, `/blackjack2` and the wallet file in every order of
clicks, and `check:conventions` fails when a covered file changes without it. The code can lose a player's coins in five
ways, each replayed in `wagers.replay.test.ts` as an expected failure. Filed: tasks
[34](briefs/done/34-a-blackjack-hand-takes-one-click-at-a-time.md),
[35](briefs/done/35-a-blackjack2-table-takes-one-click-at-a-time.md),
[36](briefs/done/36-the-wallet-keeps-the-copy-that-is-already-in-memory.md) and
[37](briefs/done/37-a-bet-comes-back-when-discord-refuses-the-reply.md), and
[a question for the owner](wiki/open-questions.md) about restarts. `docs/user-flows.md` draws the five main
flows. House-style is 1.11.0. The check runs 5 + 138 tests. Nothing deploys. See
[briefs/done/31-a-checked-model-of-the-coins-in-a-bet.md](briefs/done/31-a-checked-model-of-the-coins-in-a-bet.md).

## [2026-12-22] done | Task 34: a /blackjack hand takes one click at a time

A click that comes while the last one on the same hand is still being played gets a private "Your last click is still
being played." and changes nothing. `verify-wagers` records it, and its replay is a plain test. Not deployed. See
[briefs/done/34-a-blackjack-hand-takes-one-click-at-a-time.md](briefs/done/34-a-blackjack-hand-takes-one-click-at-a-time.md).

## [2026-12-22] done | Task 35: a /blackjack2 table and a /dice2 duel take one click at a time

A click that comes while the last one on the same table or duel is still being played gets a private "The last click is
still being played." and changes nothing. `verify-wagers` records it, the replays are plain tests, and `/dice2` has a new
one. `npm run check` passes (5 + 140 tests). Not deployed. See
[briefs/done/35-a-blackjack2-table-takes-one-click-at-a-time.md](briefs/done/35-a-blackjack2-table-takes-one-click-at-a-time.md).

## [2026-12-22] done | Task 36: the wallet keeps the copy that is already in memory

When two commands read `wallets.json` at once after a start, the second now goes on with the first one's copy.
`verify-wagers` records it, and its replay is a plain test. Not deployed. See
[briefs/done/36-the-wallet-keeps-the-copy-that-is-already-in-memory.md](briefs/done/36-the-wallet-keeps-the-copy-that-is-already-in-memory.md).

## [2026-12-22] done | Task 37: a bet comes back when Discord refuses the reply

`/blackjack`, `/blackjack2` and `/dice2` give the bet back when the message with the buttons can't be sent, and still log
the error. `verify-wagers` records it, and the replays are plain tests. `npm run check` passes (5 + 142 tests). Not
deployed. See
[briefs/done/37-a-bet-comes-back-when-discord-refuses-the-reply.md](briefs/done/37-a-bet-comes-back-when-discord-refuses-the-reply.md).

## [2026-12-22] brief | Task 38: the old buttons of a dealt table draw it again

Filed from task 37's hand-back. When Discord refuses the message that deals a `/blackjack2` table, the old Accept and Decline
stay and do nothing, and both antes are stuck. A click on them will draw the table again. See
[the brief](briefs/done/38-the-old-buttons-of-a-dealt-table-draw-it-again.md).

## [2026-12-22] done | Task 38: the old buttons of a dealt table draw it again

A click on Accept or Decline at a dealt `/blackjack2` table now draws the table with Hit, Stand and Double, so the hand
goes on when Discord refused the edit that dealt it. Not deployed. See
[briefs/done/38-the-old-buttons-of-a-dealt-table-draw-it-again.md](briefs/done/38-the-old-buttons-of-a-dealt-table-draw-it-again.md).

## [2026-12-22] done | Task 32: the trade card says who is A and who is B

A trade's column headings show "A · <name>" and "B · <name>" in place of a raw mention, which moved into the column's
text. Not deployed, and not looked at in Discord. See
[briefs/done/32-the-trade-card-says-who-is-a-and-who-is-b.md](briefs/done/32-the-trade-card-says-who-is-a-and-who-is-b.md).

## [2026-12-22] done | Task 33: exports nobody uses go

The thirteen unused exports are deleted, with `terrainAt`, `isWalkable` and `entityAt` in the RPG's world, which only one
of them used. `npm run check` passes (5 + 146 tests). See
[briefs/done/33-exports-nobody-uses-go.md](briefs/done/33-exports-nobody-uses-go.md).

## [2026-12-22] filed | Task 39: a lost answer from Wicket is asked for again

Wicket's task 35 lets a call be sent twice and still get one ticket. The bot doesn't send the header yet:
[Task 39](briefs/done/39-a-lost-answer-from-wicket-is-asked-for-again.md).

## [2026-12-22] done | Task 39: a lost answer from Wicket is asked for again

`/ask` sends each question under an `Idempotency-Key` and posts once more when no answer comes, so a ticket Wicket
already gave is picked up. Not deployed. See
[briefs/done/39-a-lost-answer-from-wicket-is-asked-for-again.md](briefs/done/39-a-lost-answer-from-wicket-is-asked-for-again.md).

## [2026-12-23] todo | Tasks 40 and 41, from the owner's answers

[Task 40](briefs/done/40-ask-keeps-waiting-when-one-answer-breaks-off.md): one lost answer from Wicket no longer ends a
question that waits. [Task 41](briefs/done/41-a-restart-keeps-the-bet.md): a restart in the middle of a hand keeps the bet, and
the tests, the model and the manual say so.

## [2026-12-23] todo | Tasks 42 to 44 filed: the third improvements sweep

This repo was read and run on made-up data, and each finding was checked again in the code before it became a brief.
Nothing was built.

- [Task 42](briefs/done/42-the-trade-card-offers-items-from-the-start.md), The trade card offers items from the start:
  the first trade card has the item menus, a failed trade redraws the card, and items show by name.
- [Task 43](briefs/done/43-names-and-letters-instead-of-codes.md), Names and letters instead of codes in trivia,
  Connect Four and quotes: no raw user ids or stars in embed footers, and trivia shows accented letters.
- [Task 44](briefs/done/44-the-card-draws-every-letter-and-every-line.md), The card draws every letter and every line:
  /img card draws Romanian letters in its own typeface and grows with its text.

## [2026-12-23] todo | Tasks 40 and 41 corrected by the same sweep

- [Task 40](briefs/done/40-ask-keeps-waiting-when-one-answer-breaks-off.md): its line range was past the end of the file,
  and its last rule would have deleted an answer whose second part failed to send. A shown answer now stays.
- [Task 41](briefs/done/41-a-restart-keeps-the-bet.md): `Challenge.fixed.cfg` has the same restart lines as
  `Hand.fixed.cfg`, and both need restarts off, or `NoBetIsLeftBehind` fails.

## [2026-12-23] todo | Tasks 45 to 46 filed: the third improvements sweep

Both are the owner's answers of 2026-12-23 to the sweep's questions: 47% for the slots, and yes to the line for Connect
Four. The code they name was read again before filing. Nothing was built.

- [Task 45](briefs/done/45-the-slot-machine-pays-back-about-47-percent.md), The slot machine pays back about 47%: the
  slots table was raised, so the machine pays back about 47% of what is bet, up from 28%.
- [Task 46](briefs/done/46-a-challenge-to-connect-four-tells-the-other-player.md), waits for its drawing, A
  challenge to Connect Four tells the other player: a challenge to Connect Four now notifies the other player with one
  line above the board.

## [2026-12-23] unblocked | Task 46: the drawing is approved

The owner saw the challenge message today and as proposed on the design board and approved it as drawn, with the line
"@Mara, @Tudor challenges you to Connect Four. You have 90 seconds for each move." The pictures and their README are in
`design/46-a-challenge-to-connect-four-tells-the-other-player/`.
[Task 46](briefs/done/46-a-challenge-to-connect-four-tells-the-other-player.md) moved from `blocked/` to `todo/` and
names the drawing.

## [2026-12-24] done | Task 40: /ask keeps waiting when one answer from Wicket breaks off

[Task 40](briefs/done/40-ask-keeps-waiting-when-one-answer-breaks-off.md): one lost answer no longer ends a question
that waits, and every way to fail takes the ticket line out of the reply. Not deployed.

## [2026-12-24] done | Task 41: A restart in the middle of a hand keeps the bet

The owner answered on 2026-12-23: a restart ends the hand and the bet stays gone, and so does the ante of an invite
nobody answered. It is play money and restarts are rare. The todo "open bets after a restart" is deleted.
[Task 41](briefs/done/41-a-restart-keeps-the-bet.md) removed the test and the model config that expected the bet back.
Nothing deploys.

## [2026-12-24] done | Task 42: The trade card offers items from the start

[Task 42](briefs/done/42-the-trade-card-offers-items-from-the-start.md): the first trade card has its item menus, a
failed trade clears the check marks on the card, and items show their names. Not deployed.

## [2026-12-24] todo | What the ask and trade tasks left

Three things the builder of tasks 40 to 42 saw and did not change, and what those tasks did not try.
[Todo](todos/what-the-ask-and-trade-tasks-left.md).

## [2026-12-24] done | Task 43: Names and letters instead of codes

[Task 43](briefs/done/43-names-and-letters-instead-of-codes.md): the footers of Connect Four, trivia and quotes show
names instead of user ids and stars, and trivia shows accented letters and signs as themselves. Not deployed.

## [2026-12-24] done | Task 46: A challenge to Connect Four tells the other player

[Task 46](briefs/done/46-a-challenge-to-connect-four-tells-the-other-player.md): `/c42` puts one line above the board
that names both players and notifies the challenged one. Not deployed.

## [2026-12-24] done | Task 44: The card draws every letter and every line

[Task 44](briefs/done/44-the-card-draws-every-letter-and-every-line.md): `/img card` draws Romanian letters in Inter,
grows with its text and breaks a word that is too long. Not deployed.

## [2026-12-24] todo | What the names, challenge and card tasks left

Five things seen by the builder of tasks 43, 46 and 44 and by the check after them, none changed: the challenge line
was never seen in Discord, and the docs build can lose the text at the end of a raw HTML block.
[Todo](todos/what-the-names-challenge-and-card-tasks-left.md).

## [2026-12-24] done | Task 45: The slot machine pays back 47%

[Task 45](briefs/done/45-the-slot-machine-pays-back-about-47-percent.md): `/slots` pays back 162/343 of the bet, up
from 28.4%, and a test counts every way a line can fall. Not deployed.

## [2026-12-24] todo | Task 47 filed: the docs build takes `domutils` 4.1 through a small layer of our own

Six advisories name `domutils` up to 4.0.2 and no package above it takes the fix. The owner chose to replace it. A
29-line layer over the fixed 4.1.2, tried in copies of two docs builds, leaves both audits clean and every built file
the same. [Task 47](briefs/done/47-the-docs-build-takes-domutils-through-a-layer-of-our-own.md).

## [2026-12-24] done | Task 47: The docs build takes `domutils` 4.1 through a small layer of our own

[Task 47](briefs/done/47-the-docs-build-takes-domutils-through-a-layer-of-our-own.md): `npm audit` goes from 33 high to
0 and the built docs are the same byte for byte. The reason, the two steps and the day the layer goes are in
[decisions-removals.md](wiki/decisions-removals.md). Not deployed: the next deploy carries the new lockfile.

## [2026-12-24] todo | Tasks 48 to 52 filed: the open todos become briefs

The owner had the Backlog's open todos read on 2026-12-24 and asked for every item to be built, with two rules: stored
data stays as it is, and a person sees no difference without an approved drawing. Each item was checked again in the
code before it became a brief. Nothing was built.

- [Task 48](briefs/done/48-a-refused-trade-names-the-item-as-the-card-does.md), A refused trade names the item as the
  card does: two trade messages say an item's name in place of its code.
- [Task 49](briefs/done/49-the-upload-says-why-it-goes-around-the-library.md), The upload says why it goes around the
  library: the reason for our own image upload is checked on Node 26 and written down.
- [Task 50](briefs/done/50-a-card-draws-its-emoji.md), waits for its drawing, A card draws its emoji: an emoji in
  the text of /img is drawn in place of an empty box.
- [Task 51](briefs/done/51-the-raw-html-parser-moves-to-9-2-2.md), The raw HTML parser moves to 9.2.2: hast-util-raw
  moves to 9.2.2, which reads raw HTML with the forced parse5 8.
- [Task 52](briefs/done/52-the-decisions-page-has-room-again.md), The decisions page has room again: the removal of
  Slack, WhatsApp and dice-activity moves to the removals page, and two stale lines are put right.

## [2026-12-25] done | Task 48: A refused trade names the item as the card does

[Task 48](briefs/done/48-a-refused-trade-names-the-item-as-the-card-does.md): a refused trade and a refused pick say
"Wolf Pelt" where they said `wolf-pelt`. Not deployed.

## [2026-12-25] done | Task 49: The upload says why it goes around the library

[Task 49](briefs/done/49-the-upload-says-why-it-goes-around-the-library.md): against a local stand-in, the library's
upload was answered on Node 24 and on Node 26, so the hang behind our own upload wasn't seen again. Our own upload
stays; its comment and the `/img` manual say what was measured. Not deployed.

## [2026-12-25] done | Task 51: The raw HTML parser moves to 9.2.2

[Task 51](briefs/done/51-the-raw-html-parser-moves-to-9-2-2.md): `hast-util-raw` 9.1.0 to 9.2.2, so a raw HTML block
that ends in text keeps the text in the docs build. The pages read the same. Not deployed.

## [2026-12-25] done | Task 52: The decisions page has room again

[Task 52](briefs/done/52-the-decisions-page-has-room-again.md): "Discord-only" moved word for word from
[decisions.md](wiki/decisions.md) to [decisions-removals.md](wiki/decisions-removals.md), which leaves 32 free lines.
The setup page no longer counts the tests, and one `/ask` test says what it tests. Nothing in the bot changed.

## [2026-12-25] unblocked | Task 50: the owner's yes to the drawing

[Task 50](briefs/done/50-a-card-draws-its-emoji.md) is free to build. The pictures and their README are in
`design/50-a-card-draws-its-emoji/`. Moved from `blocked/` to `todo/`.

## [2026-12-25] done | Task 50: A card draws its emoji

[Task 50](briefs/done/50-a-card-draws-its-emoji.md): `/img card` and `/img meme` draw an emoji as Discord's Twemoji
picture, read from the installed package. A picture without emoji is the same byte for byte. The image grows by 19 MB;
the reason is in [decisions.md](wiki/decisions.md). Not deployed.

## [2026-12-25] todo | What the emoji task left

Three small things noticed while task 50 was built. See [the todo](todos/what-the-emoji-task-left.md).

## [2026-12-27] todo | Tasks 53 to 55 filed: the open todos become briefs

The owner had the Backlog's open todos read on 2026-12-27 and asked for every item to be built, with two rules: stored
data stays as it is, and a person sees no difference without an approved drawing. Each item was checked again in the
code before it became a brief. Nothing was built.

- [Task 53](briefs/done/53-a-card-full-of-emoji-doesnt-hold-the-bot-up.md), A card full of emoji doesn't hold the bot
  up: /img draws its picture beside the bot's own thread, so nothing waits for it.
- [Task 54](briefs/done/54-a-flag-letter-on-its-own-is-always-drawn.md), A flag letter on its own is always drawn: a
  single flag letter on a card is drawn whatever stands beside it, and no longer spoils a flag after it.
- [Task 55](briefs/done/55-dark-emoji-have-a-light-edge-on-img-pictures.md), waits for its drawing, Dark emoji have
  a light edge on the pictures of /img: ✔️, ✖️, 🖤 and 35 other dark emoji have a light edge on a card and a meme.

## [2026-12-27] done | Task 53: A card full of emoji doesn't hold the bot up

[Task 53](briefs/done/53-a-card-full-of-emoji-doesnt-hold-the-bot-up.md): `/img` draws its picture on a thread of the
drawing library's own. The fullest card held the bot up for more than two seconds, and now for about 30 ms. The pictures
are the same byte for byte. Not deployed.

## [2026-12-27] done | Task 54: A flag letter on its own is always drawn

[Task 54](briefs/done/54-a-flag-letter-on-its-own-is-always-drawn.md): `/img` hands satori the flags and the single flag
letters itself, so 🇱 🇴 🇱 shows three letters and 🇱 🇮🇹 a letter and a flag. A zero-width space in front of such a flag
keeps satori's line breaker from cutting it in two. Other pictures are the same byte for byte. Not deployed.

## [2026-12-27] unblocked | Task 55: the owner's yes to the drawing

[Task 55](briefs/done/55-dark-emoji-have-a-light-edge-on-img-pictures.md) is free to build. The pictures, their README
and the sketch are in `design/55-dark-emoji-have-a-light-edge-on-img-pictures/`. Moved from `blocked/` to `todo/`.

## [2026-12-27] done | Task 55: Dark emoji have a light edge on the pictures of /img

[Task 55](briefs/done/55-dark-emoji-have-a-light-edge-on-img-pictures.md): 38 nearly black emoji, ✔️, ✖️ and 🖤 among
them, have a thin light edge on a card and on the three memes. It is made from the drawing itself when the picture is
drawn. The other drawings of the set are the same byte for byte. Not deployed.

## [2026-12-31] maintenance | mise.toml beside .nvmrc

`mise.toml` names Node 26.15.0 beside `.nvmrc`, because mise doesn't read that file by itself. `mise install` and
`nvm install` now give the same Node, and a change of the version changes both files.
