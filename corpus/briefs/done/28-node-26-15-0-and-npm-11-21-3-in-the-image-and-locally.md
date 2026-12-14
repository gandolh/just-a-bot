# Task 28: Node 26.15.0 and npm 11.21.3, in the image and locally

**Depends on:** Task 27 (the security updates of 2026-12-12). Both change the same files, so build that one first.

**Builder:** Sonnet: version numbers, and the checks that prove them.

**Before you start:** run `brief-board guide`.

## Outcome (2026-12-14)

Built in two commits: the versions and the upload line, then the docs lines that say what the repo needs (README,
`docs/common/setup.md`, the docs site's index, `decisions.md`, `overview.md`; dated lines left).

- `.nvmrc` 26.15.0; the image's two stages `node:26.15.0-alpine`; `engines` `node >=26`, `npm >=11.21.3`;
  `@types/node` 26.6.12. `bash -c 'source ~/.nvm/nvm.sh && nvm exec npm --version'` at the root prints
  "Running node v26.15.0 (npm v11.21.3)".
- `bots/discord/src/img/upload.ts` line 30 is `new Blob([new Uint8Array(buf)], ...)`, as the brief says. No other
  source needed a change.
- **Checks on Node 26.15.0.** `npm ci` exits 0 with install scripts blocked and leaves the lockfile as `npm install`
  wrote it. `npm run check` exits 0 with 5 tests in `shared` (1 file) and 131 in `bots/discord` (28 files), the same
  as Brief 27's run; the mafia timer tests (node:test `mock.timers`) pass unchanged. The docs build exits 0 with no
  broken link. A script drawing every card template on Node 26 gives the same PNGs as on Node 24.
- **Not run here.** The image build, its health check, and `node --version` in it (v26.15.0): the controller's step.
  Nothing started the bot or touched a `.env`.
- **Owner step.** `node cli.ts just-a-bot server` from vps-deploy, plus `node cli.ts just-a-bot-docs deploy` for the
  docs site, once for Briefs 26, 27 and 28 together.

## Context

just-a-bot runs on Node 24, which now gets security fixes only. This moves the image, the local setup and the types to Node 26.15.0, with the npm 11.21.3 that comes with it.

Node 26 has been the version with long-term support since 2026-10-28, and it gets fixes until April 2029. Node 24 gets security fixes only, until April 2028. 26.15.0 is the newest 26, a security release from 2026-12-07. It brings npm 11.21.3, so npm needs no step of its own.

## What changes

| What | Where | Now | To |
|---|---|---|---|
| The repo's Node | `.nvmrc` | no file | 26.15.0 |
| The image's Node | `infrastructure/Dockerfile` | `node:24.22.1-alpine` | `node:26.15.0-alpine` |
| `engines.node` | `package.json` | `>=22.12.0` | `>=26` |
| `engines.npm` | the root `package.json` | not set | `>=11.21.3` |
| `@types/node` | `package.json` | 22.10.5 | 26.6.12 |

"Now" is what runs on 2026-12-12. Task 27 moves the image to 24.24.0 first.

## What was tried

On 2026-12-12 a copy of this repo, with the lockfile Task 27 will leave, ran on Node 26.15.0 in a Debian container. `npm ci`, the typecheck and the tests passed, and npm left the lockfile as it was.

The typecheck with `@types/node` 26.6.12 found one error: in `bots/discord/src/img/upload.ts` line 30, a `Buffer` no longer fits `new Blob([buf])`. `new Blob([new Uint8Array(buf)], …)` is the cure; with it the typecheck and the 126 tests passed.

Not tried: the lint, the image, Alpine, and anything that needs a browser.

## Decisions

All settled. None is open.

- **npm 11.21.3, not 12.** It comes with Node 26. npm 12 comes with Node 27; before that, every image and machine would need an extra install step for it.
- **The exact version in `.nvmrc` and the image.** The two say the same number, so a check on the laptop and a run in the image use the same Node.
- **`engines` says `>=26`.** The repo is tested on 26 only, and npm then warns on an older Node.
- **The upload workaround in `bots/discord/src/img/upload.ts` stays.** It was written for a fault in Node 24. Only a live upload can show whether Node 26 still has it, and the workaround does no harm.
- **Nobody starts the bot or opens `.env` for this brief.** The tests and the image's `node --version` are the proof.
- **If something here can't run on 26 and a small change doesn't fix it, stay on 24.24.0.** It has the same security fixes. Undo the version lines, say what failed in the outcome, and write a todo.

## What to do

1. `nvm install 26.15.0`. It installs beside the Node you have and doesn't change the default. Run every command below through `nvm exec 26.15.0`.
2. Set the versions in the table. Then `npm install --ignore-scripts`, and `npm ci`.
3. Line 30 of `bots/discord/src/img/upload.ts`: `new Blob([new Uint8Array(buf)], { type: "image/png" })`.
4. `git grep -nE "Node(\.js)? ?(>= ?)?2[0-5]|node:2[0-5]|24\.2[24]\.[01]" -- '*.md'`: change the lines that say what the repo needs or runs today (README, docs, wiki), and leave the dated ones.
5. Run `npm run check`, and the docs build in `docs-site`.
6. Don't build the image: the controller does that after the hand-back.

## Files you OWN

- `.nvmrc`
- The `package.json` files in the table, and their `package-lock.json`
- `infrastructure/Dockerfile`
- `bots/discord/src/img/upload.ts`, line 30 only
- The lines in README, `docs/` and `corpus/wiki/` that name the Node version, and `corpus/log.md`

## Files you must NOT touch

- The app's source, except where Node 26 or its types force a change. Name each one in the outcome.
- Every other dependency, the lint rules, the compiler's flags and any `.env`.

## Acceptance

- `nvm exec` with no number, at the root, uses 26.15.0.
- `npm ci` and the checks of the last step exit 0 on it, and the number of tests is the same as before.
- The controller's image build passes, the container answers its health check, and `node --version` in it says v26.15.0.
- The outcome names the owner step: deploy `just-a-bot`, once for this and Task 27 together.
- `bash corpus/lint.sh` is clean.
