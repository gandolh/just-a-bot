# Task 27: Security updates: the image drawing, zod, Node 24.24.0 and the docs build

**Depends on:** Task 26 (the mafia game's import loop), which changes the same bot's files. Step 1 waits for my-personal-skills 70 (house-style 1.9.0); the other steps don't.

**Builder:** Sonnet: pinned versions and the checks that prove them.

**Before you start:** run `brief-board guide`.

## Outcome (2026-12-14)

Built in three commits: `e045bd1` house-style 1.9.0 with `eslint` 10.17.0 and `typescript-eslint` 8.75.0 (the newer lint
found nothing new), `cabf4e5` `satori` 0.64.3, `zod` 4.6.7 and the overrides, `8ae4f91` the image on Node 24.24.0.

- **`npm audit`: 53 findings to 2 moderate, not 0.** The brief's `typedoc > minimatch ^11` override takes it to 0 but
  breaks the docs build (`mini.matchOne is not a function`: typedoc 0.28.20 calls a function minimatch 11 made
  private). That one override is dropped; typedoc keeps minimatch 10.2.6, whose two moderate findings are accepted
  because typedoc reads only our own entry points at docs-build time. The `node_modules/typedoc` lockfile entry was
  deleted and reinstalled so minimatch 10 nests under it. The way out is in
  [the todo](../../todos/typedoc-keeps-minimatch-10.md). The `sockjs` (`uuid`, `websocket-driver`) and `css-what`
  overrides are in. `npm ci` passes with install scripts blocked; `npm ls` shows nothing invalid.
- **A source change the new `satori` forced.** `bots/discord/src/img/templates/_styles.ts`: `cardContainer` gets
  `boxSizing: "border-box"`. Without it the new layout counts the 40 px padding outside `width: 100%` and the card's
  text runs 80 px past the right edge.
- **Every template drawn with 0.26.0 and 0.64.3** from the same made-up data (three meme templates, the card, and a
  meme and a card with `Tom <b>&</b> Jerry & ` plus an emoji, `café` and `<script>`), through `renderToPng` in a
  script that does not load the `.env`. After the box-sizing fix the pairs match in layout, size and colour; the only
  differences are sub-pixel: meme caption pixels move by a pixel or two and the bottom caption sits about 2 px lower, and
  PNG sizes shrink 5 to 15 percent. The name draws as written (`<`, `&`, tags and `<script>` as text, no markup
  applied). The emoji draws as an empty box in both versions: no bundled font has it. That is old behaviour.
- **Checks.** `npm run check` exits 0: 5 tests in `shared` (1 file) and 131 in `bots/discord` (28 files). The docs
  build exits 0 with no broken link (one typedoc warning about `LoadEnvOptions` not being documented, as before).
- **Not run here.** The image build, its container, and `node --version` in it (v24.24.0) are the controller's step.
- **Owner step.** `node cli.ts just-a-bot server` from vps-deploy, plus `node cli.ts just-a-bot-docs deploy` for the
  docs site, once for Briefs 26, 27 and 28 together.

## Context

The bot draws cards with people's names on them, and the version of `satori` it uses doesn't escape that text. This brief fixes it, moves the image's Node past two security releases, and takes `npm audit` from 53 findings to zero.

It comes from an audit of every dependency in the estate on 2026-12-12. A package moves for one of three reasons: a known fault, the end of its support, or a fix this repo needs. A newer version alone is not a reason.

## What reaches the running app

In the running bot: `satori` (the drawn cards), `zod` (its settings and messages), `undici` and `ws` (its connection to Discord). The card is turned into a PNG before anyone sees it, so unescaped text could break a drawing but not run in anyone's browser. The rest is in the docs site's build.

## What changes

| Folder | `npm audit` today | After |
|---|---|---|
| root | 53 (2 critical, 24 high, 27 moderate) | 0 |

The After column was tested on a copy of each lockfile. On 2026-12-12 that lockfile also went through an install, the typecheck, the tests and a build in a container on Node 26.15.0; Task 28 has the result. No lint, no image build and no run on Node 24 yet; that is this brief's job.

| Package | Now | To | Where | Why |
|---|---|---|---|---|
| `satori` | 0.26.0 | 0.64.3 | `bots/discord/package.json` | text in the generated SVG wasn't escaped |
| `zod` | 4.4.3 | 4.6.7 | `bots/discord/package.json`, `shared/package.json` | memory exhaustion while validating a large constrained list |

Add to `overrides` in the root `package.json`, keeping the entries already there:

```json
{
  "sockjs": {
    "uuid": "^11.1.1",
    "websocket-driver": "^0.8.3"
  },
  "css-what": "^8.1.0",
  "typedoc": {
    "minimatch": "^11.0.12"
  }
}
```

- `sockjs`: the docs' dev server (`websocket-driver`, **critical**, `uuid`)
- `css-what`: a crafted CSS selector overflows the parser, under the docs' build tools
- `typedoc`: a crafted pattern exhausts `minimatch`, under the API reference generator

These follow inside the ranges the lockfile already allows: `body-parser` 1.20.9, `cross-spawn` 7.1.2, `fast-uri` 3.1.9, `follow-redirects` 1.16.3, `http-proxy-middleware` 2.0.12, `image-size` 2.3.0, `joi` 17.13.9, `minimatch` 11.0.12, `serialize-javascript` 7.1.5, `terser` 5.51.4, `websocket-driver` 0.8.3, `ws` 7.5.15 and 8.23.2.

| Image | Now | To | Why |
|---|---|---|---|
| Node, in `infrastructure/Dockerfile` | 24.22.1 | 24.24.0 | two security releases (2026-11-10 and 2026-12-07): faults in the HTTP parser, HTTP/2 and TLS that a request can reach |

## Decisions

All settled. None is open.

- **`satori` jumps 38 minor versions, 0.26 to 0.64.** Read its changelog for layout changes. Every card template gets a before and after picture.
- **Nothing here starts the bot or registers commands.** The local `.env` holds the live bot's settings: don't edit it and don't load it. Tests and a script that calls the render function are enough.
- **Node 26 comes next, in Task 28.** 24.24.0 is the safe stop on the way, and the fallback. Built in one run, the two need one image build, after Task 28.
- **If one new version breaks something a small change can't fix, leave that one at its old version**, finish the rest, and say so in the outcome and in a todo. Nothing here is worth a rewrite.
- **Never `npm audit fix --force`.** What it offers here are downgrades.

## What to do

1. House-style first, as its own commit: `npm run house-style:sync -- house-style-v1.9.0`, then `eslint` 10.17.0 and `typescript-eslint` 8.75.0 in the `package.json` beside it. Fix what the newer lint finds without lowering a rule.
2. Set the versions and the overrides above. Then `npm install --ignore-scripts`, and `npm update --ignore-scripts serialize-javascript postcss-selector-parser websocket-driver minimatch image-size uuid css-what`, because a plain install keeps the old copies the lockfile already holds. Then `npm audit fix --ignore-scripts`.
3. The image, as its own commit: the new Node in the files named above. Then `grep -rn '24\.22\.1\|bookworm' --include='*.md' docs corpus/wiki README.md`: change the lines that say what runs today, and leave the dated ones.
4. Run `npm run check` at the root, and the docs build in `docs-site`.
5. Don't build the image: the controller does that after the hand-back.

## Files you OWN

- Every `package.json` named above, and `package-lock.json`
- `vendor/house-style/`, through the sync only
- `infrastructure/Dockerfile`
- `corpus/wiki/status.md`, the pages that name a version, `corpus/log.md`

## Files you must NOT touch

- The app's source, except where a new version's types or lint force a change. Name each one in the outcome.
- The lint rules and the compiler's flags, and any `.env`

## Acceptance

- `npm audit` reports 0, and `npm ci` passes with install scripts still blocked.
- The checks of the last step all exit 0, and the docs build reports no broken link.
- Every template in `bots/discord/src/img/templates/` drawn with the old and the new version from the same made-up data, pairs compared side by side, the differences listed in the outcome.
- A name with `<`, `&` and an emoji draws as written.
- The controller's image build passes, its container answers its health check, and `node --version` in it says v24.24.0.
- The outcome names the owner step: deploy `just-a-bot` and its docs.
- `bash corpus/lint.sh` is clean.
