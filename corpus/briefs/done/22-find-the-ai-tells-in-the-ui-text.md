# Task 22: Find the AI tells in just-a-bot's UI text

**Depends on:** nothing.

**Builder:** Sonnet. It sorts findings against fixed lists; the taste calls go to the owner.

**Before you start:** run `brief-board guide` (the repo's `CLAUDE.md` says so).

Filed 2026-12-01. Research only. It changes no code. It ends in a wiki page that shows the owner what an unslop pass
would change, and one todo that waits for the owner's go.

## Context

On 2026-12-01 the owner asked to "unslop the UIs", with one research brief per project that has an interface. Each brief
finds what an unslop pass would search and presents what it would change in that project. The first version covered the
words only, and the owner then asked for the look as well.

For the words, "unslop" is the owner's skill of that name in the personal-skills plugin. Its 31 numbered patterns are
the marks of machine-made writing: puffery, AI vocabulary, em dashes, colons used as connectors, title case, decorative
emoji, curly quotes, chatbot phrases, filler, hedging, passive voice, and lines that say how a thing feels instead of
what it does. The estate has applied it to docs and corpus pages so far. The text the apps show has never been through
it.

Discord draws the bot's messages, so this brief covers the words only.

just-a-bot is a Discord bot for one server: play-money casino games, party games, a shared text RPG, a quote book,
reminders and a jukebox. Its UI is Discord: slash command names and descriptions, option descriptions, replies, embeds,
button and menu labels, DMs and the RPG crier's announcements, all in `bots/discord/src/`, with reminder text in
`shared/src/reminders/`.

## Decisions

All settled. None of them is open.

- **What counts as UI text.** Every string a person reads in the interface: headings, labels, buttons, menu items, tabs,
  placeholders, helper text, empty states, toasts, dialogs and confirmations, error messages (server errors that reach
  the screen too), `aria-label`, `alt` and `title` text, the page title and meta description, and the web manifest's
  names. Here that means the Discord text listed above. Not UI text: code comments, log lines, test titles, docs, the
  corpus, seed and demo data, and anything a person types in.
- **Where to look for the words.** `bots/discord/src/` and `shared/src/`. Trivia questions from the Open Trivia Database
  and `/ask` answers from Wicket are data. Leave out `docs-site/`.
- **Which patterns apply where.** Every pattern applies to sentences: intros, help text, empty states, errors,
  confirmations, about pages. Labels and buttons are too short for most of them, so for those check only title case
  (17), decorative emoji (18), curly quotes (19), AI vocabulary and fancy verbs (7, 8, 31), chatbot phrases (20) and
  synonym cycling (11). The skill's "adding soul" section doesn't apply to labels. In longer text it means naming the
  specific fact, not adding personality.
- **The UI forms of those patterns.** Search for these too: exclamation marks in neutral messages; "Oops", "Whoops" and
  "Uh oh"; "Something went wrong" with no cause and no next step (25, 27); "Successfully" and "Please" as padding (23);
  "Welcome to ..." and taglines that describe a feeling, not what the app does (27); "Get started", "Let's ..." and
  other cheerful calls (20); "Click here"; an ellipsis on a button that opens nothing; capitals typed into a string for
  emphasis (an uppercase label the design sets in CSS is not a finding); and one message worded two ways in two places.
- **Language.** English. Apply the skill's lists as written.
- **What the rulings settle.** There is no estate-board copy for just-a-bot. Emoji that are game pieces (slot symbols,
  card suits, board cells, dice) are content, not pattern 18.
- **In-world text is the RPG's voice.** Character lines, item and place names and flavour text keep their voice. List a
  mechanical tell in them (an em dash, curly quotes, an emoji), and put anything more under Owner calls. Menus,
  settings, help, prompts and errors take the full list.
- **Source only.** Read the code. Don't start the app, a browser or a container. Never run the bot, register its
  commands or run a script that loads `.env`, because the local `.env` holds production's values. Read strings built at
  runtime (template literals, plurals, joined parts) from the code that builds them, and show the assembled text on the
  page.
- **Every finding gets one of three verdicts.** Change, with the proposed text. Keep, with the reason: the approved
  design, a ruling, a proper name, a quotation, a term of art, a string another program matches. Owner, for a voice or
  taste call, with both choices and a recommendation. Proposed text keeps every fact, number and name that today's text
  has, and is no longer than today's unless today's leaves out what the reader needs.
- **Strings other code depends on.** Tests, e2e selectors, parsers and other apps may match a string. Such a string is
  still listed, and the page names what would move with it. Slash command names and descriptions are registered with
  Discord, so changing one needs a command registration, an owner step. Mark each such line so the owner sees the cost.
- **The output.** A new wiki page, `corpus/wiki/ai-tells.md`, presents the result. A new todo,
  `corpus/todos/unslop-the-ui.md`, holds every Change finding for the owner's go. No brief is filed from it, and no file
  outside `corpus/` changes.

## What it searches

1. List every file that holds UI text, from the paths above.
2. Run a first pass with grep over those files:
   - punctuation: `—`, `–`, `…`, curly quotes `“ ” ‘ ’`, and `!` inside strings;
   - the AI vocabulary of patterns 7 and 31 (additionally, crucial, delve, enhance, seamless, robust, leverage, utilize,
     empower, elevate, unlock, journey, vibrant, effortless, powerful, and the rest of the skill's lists);
   - the UI phrases above:
     `Oops|Whoops|Uh oh|Successfully|Something went wrong|Please |Welcome to|Get started|Let's|Click here`;
   - emoji in strings;
   - title case: two or more capitalised words in a label that isn't a proper name.
3. Then read each file. Grep finds only the mechanical tells. Puffery, feelings in place of facts, hedging and passive
   errors need reading.
4. For each thing the interface names (an item, an action, a place), note every name it goes by. Two names for one thing
   is a finding (11).
5. Check each candidate against the rulings above before it becomes a finding.

## What it presents

`corpus/wiki/ai-tells.md`, under the corpus's frontmatter rules and its page-size limit of about 200 body lines:

1. **Summary.** A table of strings read, files read, findings by verdict and findings by pattern number. Then two or
   three sentences on how much slop the UI has and where it clusters.
2. **What was searched.** The paths, the greps, and what was left out and why.
3. **The words, before and after.** The ten to fifteen findings that show each pattern best: `file:line`, today's text,
   the proposed text and the pattern number.
4. **Owner calls.** Each with its two choices and a recommendation.
5. **What the pass would do.** The files it touches, the tests and selectors that move with the strings, the deploy it
   needs (from the repo's `CLAUDE.md` and `corpus/wiki/status.md`), and its size: Sonnet or Opus, and how many commits.

`corpus/todos/unslop-the-ui.md` follows the corpus's todo frontmatter (`title`, `created: <date>`, `status: open`). One
line links the wiki page and says the todo waits for the owner's go on it. Below it go the full table of Change
findings, grouped by screen or feature: `file:line`, today's text, the proposed text and the pattern number. The owner
calls stay on the wiki page.

## Files you OWN

- `corpus/wiki/ai-tells.md` (new), `corpus/todos/unslop-the-ui.md` (new)
- `corpus/wiki/status.md` (one line), `corpus/index.md` (only where `bash corpus/lint.sh --index` regenerates it),
  `corpus/log.md`

## Files you must NOT touch

- Everything outside `corpus/`.

## Steps

1. Search the words.
2. Sort the findings, then check each against the rulings above.
3. Write the page and the todo.
4. Run the lint, make the end move, commit.

## Acceptance

- [ ] The page's summary table counts the words' strings, files and findings, by verdict and by pattern.
- [ ] Every Change finding in the todo has `file:line`, today's text, the proposed text, and a pattern number. Every
      Keep on the page names its reason.
- [ ] No proposed text drops a fact, number or name that today's text has.
- [ ] `git status` shows changes under `corpus/` only.
- [ ] `bash corpus/lint.sh` passes.

## Owner decisions

- Asked 2026-12-01 (owner): "unslop the ui's. Create one brief for each to research what it will search and present for
  each project what it will do." The controller made these calls: what counts as UI text, the source-only search, and a
  todo for the owner's go.
- Widened 2026-12-01 (owner): the other briefs now cover the look too. just-a-bot's look is Discord's, so this one stays
  on the words.

## Outcome (2026-12-01)

Built as written, words only. [wiki/ai-tells.md](../../wiki/ai-tells.md) holds the summary, the greps, 16 before and after
pairs, 18 Keep rows and 3 Owner calls. [todos/unslop-the-ui.md](../../todos/unslop-the-ui.md) holds the 136 Change rows
(on 133 lines in 36 files), each checked against the source with the controller's checker. Nine rows change a registered
command text and need `npm run discord:register`, an owner step. No file outside `corpus/` changed. The bot was not run.
