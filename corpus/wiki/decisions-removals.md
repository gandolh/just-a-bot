---
summary: Bots and features deleted outright rather than shelved — Slack, WhatsApp and dice-activity (2026-08-27, the repo became Discord-only), /dicetable (2026-08-27), /dnd and /post (2026-10-06) — with the reasons and the owner's follow-ons, and the one package replaced by a layer of our own, domutils (2026-12-24), with the day the layer goes.
updated: 2026-12-25
---

# Decisions: removed features and replaced packages

Split out of [decisions.md](decisions.md) on 2026-10-06. Music has its own entry
in decisions.md. The "Discord-only" section moved here on 2026-12-25, word for word: the decision that its last point
calls "above" is [in decisions.md](decisions.md#feature-logic-stays-free-of-platform-imports).

## Discord-only — Slack, WhatsApp and dice-activity removed

_2026-08-27_ — `bots/slack`, `bots/whatsapp` and `bots/dice-activity` deleted <!-- stale-ok -->
(~2,700 lines, 60 tracked files), along with `docs/slack/` <!-- stale-ok --> and
`shared/src/bot-adapter.ts`. <!-- stale-ok --> Workspaces narrowed to `shared` + `bots/discord`.
Rejected: keeping Slack (1,209 lines and six docs pages of working features —
Wordle, Tic-Tac-Toe, reminders, polls, clock), and keeping `dice-activity` on the
grounds that a Discord voice Activity is arguably part of the Discord surface.
Reason: only the Discord bot is actually used or maintained, and every other
workspace was taxing every repo-wide change — the cross-bot abstraction, the
duplicated game modules, and three sets of docs all had to be kept coherent for
code nobody ran.

Consequences worth knowing, since none of them are visible in the diff:

- **`shared/src/dice-protocol.ts` stays.** `bots/discord/src/dicetable/` is a <!-- stale-ok -->
  WebSocket *client* of the Activity app (`link.ts` connects to its `/engine`
  endpoint), so the wire types are still imported by live code. Deleting the
  Activity did not make the protocol dead.
- **`/dicetable` is now a client with no server in this repo.** It degrades
  cleanly — the command already answers "not configured" when
  `DICETABLE_ACTIVITY_URL` is unset — so this is a dormant feature, not a broken
  one. Open thread: [open-questions.md](open-questions.md).
- **Two workspaces, not one.** `shared/` is kept because it holds code with no <!-- stale-ok -->
  `discord.js` dependency, including the protocol above. (As of 2026-09-07 there
  is a third, `docs-site`, and the protocol is gone with `/dicetable`.)
- **`bots/dice-activity/.env` was deliberately left on disk** — it holds <!-- stale-ok -->
  `DISCORD_CLIENT_SECRET`, `SESSION_HMAC_KEY` and `ENGINE_AUTH_TOKEN`, is
  gitignored, and exists nowhere else. Removing it is a manual, irreversible
  call for the user to make.
- The "feature logic free of platform imports" decision above lost its stated
  reason and was formally downgraded rather than quietly kept.

## `/dicetable` removed — the Activities experiment is concluded

_2026-08-27_ — The `/dicetable` feature is deleted outright: `dicetable/`
(451 lines), `commands/dicetable.ts`, `shared/src/dice-protocol.ts`, the <!-- stale-ok -->
`DICE_ACTIVITY_WS_URL` / `DICE_ACTIVITY_TOKEN` / `DICETABLE_ACTIVITY_URL` env
vars, and the docs page. Rejected: shelving it the way music was shelved (the
precedent existed and was considered), and hosting the Activity from its own repo
to make the client work again.
Reason: the Activity app was added and disabled in the *same* commit
(`0de2132`, 2026-06-03) and never ran on the VPS — this was an experiment that
ended at birth, not a working feature that broke. Shelving preserves code for a
revival that isn't planned; Discord Activities will be revisited as a *new* build
rather than by reviving this one.
Cost accepted: the Activity plumbing writeup (OAuth, session, the `/play` +
`/engine` WebSockets, per-channel instance lifecycle) is deleted with the docs
page and survives only in git history — chosen knowingly over keeping a 92-line
reference page.
Follow-on the user owns: `bots/dice-activity/.env` is deleted locally, but <!-- stale-ok -->
`DISCORD_CLIENT_SECRET`, `SESSION_HMAC_KEY` and `ENGINE_AUTH_TOKEN` must be
**rotated or the Discord app deleted** in the developer portal — deleting a local
file does not invalidate a live secret.

## `/dnd` and `/post` deleted, not shelved

_2026-10-06_ — Hidden since early June with no recorded reason, both are
deleted with their modules, env vars and docs; git history keeps them.
Rejected: shelving (the music precedent) and re-enabling. Owner follow-on: revoke
any Instagram token issued for `/post` in Meta's console.

## `domutils` comes through a layer of our own

_2026-12-24, owner_ — A troublesome package is replaced, or we write a small one of our own, before its fault is
accepted. `domutils` up to 4.0.2 has six advisories, two of them high, about deeply nested or wide documents. They are
fixed in 4.1.0, and no release of Docusaurus or of the search plugin asks for that version. `vendor/domutils-compat/`
is a folder package that exports everything `domutils` 4.1.2 exports and adds back the seven names its older callers
use. It walks no tree itself. The real package is installed as `domutils-upstream`, so `npm audit` still checks it by
its true name and version.

Rejected: a plain override to `^4.1.2` (the audit is clean and the docs build fails with `adapter.isTag is not a
function`), accepting the advisories, and a `domutils` written from scratch (about 1,400 lines to keep up).

If the lockfile ever has to be made again, the order counts, and npm writes the lockfile each time:

1. The override alone: `"domutils": "^4.1.2"`, then `npm install` and `npm update domutils`. That leaves one copy.
2. The folder: `"domutils": "file:./vendor/domutils-compat"` under `dependencies` and the override
   `"domutils": "$domutils"`, then `npm install` twice.

Both at once can write links to folders that don't exist, and `npm audit` is clean over them. So the proof is
`npm ls domutils`: exit 0, every user on `./vendor/domutils-compat`.

Only `docs-site` uses it. The root `package.json` has to name it, so knip ignores it there, and the bot's image copies
the folder in before `npm ci` because it reads the same lockfile. The four files are vendored: don't edit them here.

It goes when `cheerio`, `cheerio-select`, `css-select`, `htmlparser2` and `renderkid` ask for `domutils` 4.1 or newer
themselves. Then the dependency, the override, the folder, knip's entry and the `COPY` line are removed together.
