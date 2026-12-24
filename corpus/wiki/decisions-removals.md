---
summary: Features deleted outright rather than shelved — /dicetable (2026-08-27), /dnd and /post (2026-10-06) — with the reasons and the owner's follow-ons, and the one package replaced by a layer of our own, domutils (2026-12-24), with the day the layer goes.
updated: 2026-12-24
---

# Decisions: removed features and replaced packages

Split out of [decisions.md](decisions.md) on 2026-10-06. Music has its own entry
in decisions.md.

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
