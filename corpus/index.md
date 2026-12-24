# just-a-bot — corpus index

The front door. Start here, then read **at most 2–3 wiki pages** — triage on the
`summary:` lines below rather than opening pages to find out what's in them.
Needing more than three pages is a signal that a page must split, not a licence
to read on. Conventions: [CLAUDE.md](CLAUDE.md).

- [CLAUDE.md](CLAUDE.md) — corpus schema, conventions, retrieval budget
- [routing.md](routing.md) — which question goes to which layer; intent routing
  for the `orchestrate` skill
- [log.md](log.md) — chronological record of every meaningful change
- [lint.sh](lint.sh) — `bash corpus/lint.sh` health check; `--index` regenerates
  the catalog below
- [../docs/](../docs/README.md) — the *other* layer: per-feature operating
  manuals and setup. `corpus/` is the **why**, `docs/` is the **how**, and
  `docs/` ranks last in the source-of-truth order — see [CLAUDE.md](CLAUDE.md)

## Wiki (synthesis)

<!-- BEGIN GENERATED CATALOG — bash corpus/lint.sh --index -->

- [wiki/ai-tells.md](wiki/ai-tells.md) — What an unslop pass would change in just-a-bot's UI text, researched 2026-12-01 (brief 22 found them; brief 23 applied the rows on 2026-12-11). 136 Change rows on 133 lines, 3 Owner calls, 18 Keep rows. Nearly all of it is the em dash (93 lines); no AI vocabulary. The Change rows wait in the todo for the owner's go.
- [wiki/architecture.md](wiki/architecture.md) — How the repo and the Discord bot are put together: the three workspaces (two runtime, one docs build), the no-build tsx runtime, one-feature-dir-per-capability layout, and the commands→features→shared dependency direction.
- [wiki/audit-fixes.md](wiki/audit-fixes.md) — What the two 2026-09-26 improvement audits found and how each finding was fixed on 2026-10-02 to 2026-10-07 — crash guard, mention default, timers, trades, atomic JSON writes, the test suite, /help from the registry, quote permissions, date checks, the container's state mounts — with the non-obvious calls and the Discord checks still owed.
- [wiki/code-graph.md](wiki/code-graph.md) — The code-graph layer — what the benchmark measured on this Discord-only repo (impact is exact, transitive and 13.5x cheaper; explore saves only 1.6x; 9 duplicate names conflate) and therefore what it may and may not be trusted for.
- [wiki/decisions-music.md](wiki/decisions-music.md) — The bot's music calls — music was removed and would start from zero, then the Jukebox came back playing from atrium, signed in as the bot's own atrium user. Split out of decisions.md on 2026-11-04.
- [wiki/decisions-removals.md](wiki/decisions-removals.md) — Bots and features deleted outright rather than shelved — Slack, WhatsApp and dice-activity (2026-08-27, the repo became Discord-only), /dicetable (2026-08-27), /dnd and /post (2026-10-06) — with the reasons and the owner's follow-ons, and the one package replaced by a layer of our own, domutils (2026-12-24), with the day the layer goes.
- [wiki/decisions.md](wiki/decisions.md) — Locked tech/design calls with their rejected alternatives and reasons — read before proposing pnpm, a build step, or an ORM-style rewrite.
- [wiki/glossary.md](wiki/glossary.md) — The project's vocabulary — what command, feature dir, sibling command and shelved mean here, plus the Jukebox terms (jukebox, player, track, playlist, queue, bot account) borrowed from atrium, and which synonyms to stop using.
- [wiki/jukebox.md](wiki/jukebox.md) — How the bot's Jukebox works (built 2026-10-09, signing in to atrium's own accounts since 2026-10-13) — the local atrium sign-in, the long-poll link to atrium, the per-guild player and disk buffer, the Speaker seam, atrium's status rules the bot must follow, triage log lines, and the live Discord checks still owed. Atrium's side is atrium's corpus/wiki/jukebox.md.
- [wiki/law-qa-app-proposal.md](wiki/law-qa-app-proposal.md) — Dropped by the owner on 2026-12-12. The proposal (2026-11-23) for a public Romanian law Q&A web app built on lexifina/romania-law and Wicket - what it is, the architecture, two size tiers, risks, the first step - with what the owner settled (its own app, search and answers behind Ward) and what was still open (brief 20, superseded, never run).
- [wiki/open-questions.md](wiki/open-questions.md) — The genuinely unresolved threads only. None open since 2026-12-23.
- [wiki/overview.md](wiki/overview.md) — What just-a-bot is: a personal, feature-rich Discord bot in an npm-workspaces repo (bot, shared library, docs site); the orientation page and the map of what lives where.
- [wiki/research-romania-law.md](wiki/research-romania-law.md) — The 2026-11-23 look at lexifina/romania-law, Romania's law as a git history with one Markdown file per article. What it holds (the Constitution, the codes, 23,211 primary acts of which 3,592 are consolidated and in force, plus Government decisions, orders, local acts, EU acts and case law), how current it is (last data publish 2026-11-08, every act checked here marked stale), the licence (official texts free of copyright, Lexifina's arrangement CC0, EU texts CC BY 4.0), the fit table for the estate's repos, the sizes a law chatbot would index, what Wicket can do for one today (chat only, no embeddings), and why the first step is a measure-first index and recall check in this bot (brief 20).
- [wiki/status.md](wiki/status.md) — Dated snapshot (2026-11-11) of just-a-bot, per area — the Discord-only bot, deployed as a container with its state outside the mirror (2026-10-07); the 2026-09-26 audit fixes (2026-10-02); the Jukebox built (2026-10-09, atrium's own login 2026-10-13) but not heard in Discord or deployed; the docs site on Docusaurus (2026-10-19, not deployed); the eleven briefs of the 2026-10-20 sweep built on 2026-11-02, not deployed; briefs 12-17 built on 2026-11-04 and 2026-11-05 (13-17 not deployed); brief 18, the house style and npm run check, built 2026-11-11 (its flaky RPG test fixed the same day); the image's dev tools as a todo; the local .env's WICKET_URL is not a URL; what is left for the owner.

<!-- END GENERATED CATALOG -->

## Work

- [wiki/status.md](wiki/status.md) — dated state per area, open briefs and the
  owner's next steps
- [todos/](todos/) — captured ideas, pre-spec
- [briefs/todo/](briefs/todo/) — numbered specs ready to build, run in number
  order (numbering restarted at 01 on 2026-11-02)
- [briefs/done/](briefs/done/) — completed, immutable
- [briefs/superseded/](briefs/superseded/) — undone or replaced, kept for history
