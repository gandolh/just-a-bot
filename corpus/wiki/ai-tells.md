---
summary: What an unslop pass would change in just-a-bot's UI text, researched 2026-12-01 (brief 22 found them; brief 23 applied the rows on 2026-12-11). 136 Change rows on 133 lines, 3 Owner calls, 18 Keep rows. Nearly all of it is the em dash (93 lines); no AI vocabulary. The Change rows wait in the todo for the owner's go.
updated: 2026-12-01
---

# AI tells in just-a-bot's UI text

Research for [brief 22](../briefs/done/22-find-the-ai-tells-in-the-ui-text.md). Nothing outside `corpus/` changed. The
Change rows are in [the todo](../todos/unslop-the-ui.md), which waits for the owner's go. Quoted strings are copied from
the source as of 2026-12-01.

Discord draws the bot's messages, so this page covers the words only. The look sections of the other projects'
pages (detector run, colours, type) don't apply: there is no page, stylesheet or design record to scan.

## Summary

| Measure | Count |
|---|---|
| UI strings read (AST count of string and template literals with words; each ternary branch and template literal once; ids, paths, log and throw sites left out) | about 600 |
| Files read | 102 non-test files in `bots/discord/src/` and `shared/src/`; 66 hold UI text |
| Findings | 157: 136 Change rows (on 133 lines in 36 files), 3 Owner, 18 Keep |
| Change by pattern (a row can carry two) | 11 (one message, several wordings): 9. 13 (dashes): 93. 14 (colon connector): 3. 17 (title case): 21. 19 (curly quote): 1. 20 (exclamation, greeting): 11. 22 (apology): 1. 23 (filler): 4. 25 (no cause): 3. 27 (no next step, or a greeting for a fact): 4. |
| Owner, by pattern | 20 (exclamation marks on results and events): 36 lines. 18 (emoji): 204 lines in 34 files. 11 (RPG vocabulary and the hub's name): 19 lines name "the Plaza". |
| Rows that change a registered command text (**R**) | 9 |

The bot has little machine prose. There is no AI vocabulary, no "Oops", "Whoops" or "Uh oh", no "Get started", no
"Click here" and no ellipsis on a button that opens nothing. The slop is one habit: the em dash, on 93 lines, in
titles, labels, help lines, game status and combat logs. Next come title case in embed titles and buttons (21 rows),
cheerful exclamation marks on plain confirmations (11), one message worded several ways (9), and three "Something went
wrong" errors with no cause. The RPG's flavour text (rooms, items, crier lines) keeps its voice.

## What was searched

- **Paths.** Every non-test `.ts` file under `bots/discord/src/` and `shared/src/` (102 files). Left out: `docs-site/`,
  tests, comments, log lines, throw messages that only reach the log, and data: `trivia/fallback.ts` (questions),
  `wordle/words.ts` and `hangman/words.ts` (word lists), `trivia/decode.ts` (an HTML entity table). Trivia questions
  from the Open Trivia Database and `/ask` answers from Wicket are data. The bot has no web page, manifest or
  meta description.
- **Greps.** `—`, `–`, `…`, `“ ” ‘ ’`, `!` inside strings, emoji ranges, the AI vocabulary (additionally, crucial,
  delve, enhance, seamless, robust, leverage, utilize, empower, elevate, unlock, journey, vibrant, effortless,
  powerful, enduring, pivotal, showcase, tapestry, testament, underscore, landscape, intricate, garner, facilitate,
  numerous) and the UI phrases (`Oops`, `Whoops`, `Uh oh`, `Successfully`, `Something went wrong`, `Please `,
  `Welcome to`, `Get started`, `Let's`, `Click here`). The vocabulary, "Oops", "Whoops", "Uh oh", "Welcome to", "Get
  started", "Let's" and "Click here" matched nothing. The rest matched and are in the rows below.
- **Reading.** Every string site in every file was read in context, then each thing the interface names was listed
  with its names (the shop, the hub place, the controller, "player", "adventurer", "character").
- **Never run.** The bot, `npm run discord:register` and any script that loads `.env`. The local `.env` holds
  production's values and was not opened.
- **Servers reaching the screen.** `/ask` shows Wicket's error text through `failPrivately`; the text it shows comes
  from `bots/discord/src/ask/answer.ts` and `bots/discord/src/wicket/client.ts`, both read.

## The words, before and after

| File and line | Today | Proposed | Pattern |
|---|---|---|---|
| `bots/discord/src/mafia/render.ts:22` | `🎭 Mafia — Lobby Open` | `🎭 Mafia lobby open` | 13, 17 |
| `bots/discord/src/commands/quote.ts:217` | `Quote Book — Page ${safePage + 1} / ${totalPages}` | `Quote book, page ${safePage + 1} / ${totalPages}` | 13, 17 |
| `bots/discord/src/commands/rpg.ts:163` | `**Combat** — turn-based: **⚔ Attack**, **🏃 Flee**, or **🧪 Potion**.` | `**Combat**: turn-based. **⚔ Attack**, **🏃 Flee** or **🧪 Potion**.` | 13, 14 |
| `bots/discord/src/commands/trivia.ts:16` | `Time's up — the answer was: **${correctAnswer}**` | `Time's up. The answer was **${correctAnswer}**` | 13, 14 |
| `bots/discord/src/rpg/locationui.ts:38` | `🗡️ — bare hands —` | `🗡️ bare hands` | 13 |
| `bots/discord/src/commands/rpg-buttons.ts:396` | `Items: —` | `Items: none` | 13 |
| `bots/discord/src/rpg/combat.ts:60` | `You swing at the ${glyph} ${name} — miss.` | `You swing at the ${glyph} ${name}. Miss.` | 13 |
| `bots/discord/src/commands/rpg-buttons.ts:394` | `🤝 Trade Proposal` | `🤝 Trade proposal` | 17 |
| `bots/discord/src/commands/quote.ts:98` | `Quote saved! ID:` | `Quote saved. ID:` | 20 |
| `bots/discord/src/commands/rpg-buttons.ts:121` | `👋 Welcome! 🔍 Explore your surroundings` | `🔍 Explore your surroundings` | 20 |
| `bots/discord/src/commands/confess.ts:100` | `Please wait ${remaining}s` | `Wait ${remaining}s` | 23 |
| `bots/discord/src/commands/img.ts:104` | `Sorry, I could not generate that image` | `I could not generate that image` | 22 |
| `bots/discord/src/commands/rpg-buttons.ts:754` | `successfully exchanged their offers.` | `exchanged their offers.` | 23 |
| `bots/discord/src/index.ts:135` | `Something went wrong running that command.` | `That command failed. Try again.` | 25, 27 |
| `bots/discord/src/commands/mafia.ts:135` | `You have joined the Mafia lobby!` | `You joined the Mafia lobby.` | 11, 20 |
| `bots/discord/src/commands/give.ts:28` | `You can not give coins to yourself.` | `You can't give coins to yourself.` | 11 |

Why each one:

- **Dashes.** The skill (pattern 13) allows periods and commas only. A label and its value take a colon, a blank takes a
  word ("none"), a title drops the dash. The same fix covers all 93 lines; the todo has one row per line.
- **Title case.** The skill's pattern 17 asks for sentence case. These are embed titles, a button, a field name and a
  thread name. Item names (`Iron Sword`), place names (`The Plaza`) and OTDB category names are proper names and stay.
- **Exclamation marks on neutral confirmations.** "Reminder set!", "Quote saved!", "Game started!" report a fact. The
  period says the same. Game results are a different case: see Owner call 1.
- **One failure, three wordings.** "You can not ..." (3 lines) and "You cannot ..." (2 lines) say what "You can't
  ..." says on three other lines (`connect-four.ts:127`, `tictactoe.ts:126`, `quote.ts:133`). `can't` is what the repo's other lines use ("I can't join", "You can't
  quote from a channel you can't read"). A finished game says "Game already finished." in three commands and "This
  game is already finished." in `blackjack2.ts:189`. A wait says `Wait 5s` in `ask.ts:37`, `Please wait 5s` in
  `confess.ts:100` and `Wait 5 s` in `rpg-buttons.ts:313`.
- **No cause, no next step.** "Something went wrong running that command." (`index.ts:135,166`) and "Something went
  wrong talking to atrium." (`jukebox/format.ts:131`) name nothing. The causes are only in the log, so the proposed text
  says what failed and what to do, without inventing a reason.
- **A greeting before instructions.** `rpg-buttons.ts:121` opens "👋 Welcome!" before the same help the next sentence
  gives. `rpg.ts:101` titles the create-character card "Welcome, adventurer" over a body that says "You have no
  character in this world yet." The proposed title says that.

## What was kept

| File and line | Text | Reason |
|---|---|---|
| `bots/discord/src/commands/ping.ts:5,7` | `Pong!` | The ping reply; the exclamation is the convention |
| `bots/discord/src/reminders/tick.ts:50` | `🎂 Happy birthday <@${b.userId}>!` | The message is the greeting |
| `bots/discord/src/commands/quote.ts:287` | `— ${q.authorTag} · saved by` | A quotation's attribution dash, not a clause break |
| `bots/discord/src/trivia/decode.ts:8-16` | `&ndash;`, `&mdash;`, `&rsquo;` and the rest of the table | Data: decodes the Open Trivia Database's own text |
| `bots/discord/src/trivia/api.ts:13-29` | `General Knowledge`, `Science & Nature`, `Anime & Manga` | The database's own category names |
| `bots/discord/src/ask/answer.ts:16` | `Thinking…`, `You're number ${job.ticket} · now serving ${job.nowServing}` | Name a real wait and a real number |
| `bots/discord/src/ask/answer.ts:59,71,75` | the cancelled, expired and lost messages | Each names the cause and the next step |
| `bots/discord/src/wicket/client.ts:59` | `The queue is full right now. Try again in a few minutes.` | Cause and next step |
| `bots/discord/src/jukebox/format.ts:124-130` | the Jukebox error replies | Each names what failed and who acts ("The owner has to check its account.") |
| `bots/discord/src/commands/jukebox.ts:194-224` | `Skipped.`, `Paused.`, `Added *${picked.title}* to the queue.` and the rest | Short, plain, one fact each |
| `bots/discord/src/commands/confess.ts:144-153` | the three channel-permission messages | Name the missing permission and the next step |
| `bots/discord/src/commands/blackjack.ts:26-30` | `Hit`, `Stand`, `Double` (also `blackjack2.ts:49-70`: `Accept & ante`, `Decline`; `slots.ts:18`: `Spin again`) | Terms of the games |
| `bots/discord/src/rpg/items.ts:20-131` | `Iron Sword`, `Healing Potion`, `Troll Tooth` and the rest | In-world proper names |
| `bots/discord/src/rpg/encounter.ts:12-15` | the four flavour lines | The RPG's voice, no tell in them |
| `bots/discord/src/rpg/locationui.ts:139` | `Session stays live ~15 min; if buttons stop responding, run /rpg start again.` | Cause and next step |
| `bots/discord/src/commands/remindme.ts:94` | `…and ${hidden} more` (and `format.ts:109`) | A truncation mark with a count |
| `bots/discord/src/commands/wordle.ts:95,100` | `closing this thread…` | Names a wait; `locationui.ts:303,321` (`Buy an item…`) are standard placeholders |
| `bots/discord/src/commands/blackjack.ts:130` | `Not enough coins. You have **N**, tried to bet **M**.` (six commands) | One wording, both numbers named |

The 11 identical `Use this in a server.` replies are one string and consistent. The slash command and option
descriptions not in the todo are plain; the nine **R** rows are the ones that carry a dash or title case.

## Owner calls

1. **Exclamation marks on game results and RPG events.** 36 lines: "You win!", "Bust! You lose.", "Draw!", "wins!"
   in five games, "got it!", "Level up!", "crit!", "found a ...!", "Defeated!", "Bounty complete!", "You run into a
   foe!". Examples: `bots/discord/src/gambling/blackjack.ts:101`, `bots/discord/src/rpg/combat.ts:133`,
   `bots/discord/src/connect-four/view.ts:53`. Three of those lines also carry a dash and have a Change row that
   fixes only the dash (`connect-four.ts:37`, `rpg-buttons.ts:370,500`).
   - Keep: a result is the one moment a game may cheer, each line also states the result, and the RPG's crier and combat
     log are in-world voice.
   - Period everywhere: follows the skill (pattern 20) and makes the bot level in tone; "You win." reads flat.
   - Recommendation: keep. A game result is the fact plus the reaction, and the owner's RPG voice is the part of the
     bot that has character.
2. **Emoji as icons and decoration.** 204 lines in 34 files hold an emoji. Most are game pieces (slot reels, suits,
   dice, board cells, which are content, not pattern 18), the HP bar and the button icons. The decoration is the title
   and status emoji ("🎭 Mafia", "🕐 World Clock", "🏆 Top by Coins", "🎉" after "wins the pot of ...!") and the category
   emoji in `/help` (`bots/discord/src/commands/help.ts:21-41`).
   - Keep: a Discord button carries only text or an emoji, so the RPG's "🔍 Explore" and "🏕️ Rest" are its icons, and the
     help categories are scanned by their emoji.
   - Strip the emoji from titles, status lines and `/help` categories, keep the buttons and game pieces.
   - Recommendation: keep. The bot's whole look is emoji, Discord has no other icon, and no line uses one in place
     of words.
3. **RPG vocabulary and the hub's name.** `bots/discord/src/rpg/locations.ts:29` gives the hub four names ("The
   Plaza", "Last Light", "The Hollow Market", "Travellers’ Rest") and each world gets one, but 19 lines hard-code "the
   Plaza" or "the plaza" (`bots/discord/src/commands/help.ts:32`, `bots/discord/src/commands/rpg-buttons.ts:121,240`,
   `bots/discord/src/rpg/combat.ts:151`). The shop is "Town" (button and title), "Plaza shop"
   (`bots/discord/src/rpg/locationui.ts:177`) and "the shop" (`bots/discord/src/rpg/shop.ts:14`). A person is a
   "player", an "adventurer" and a "character". The close button is "the controller"
   (`bots/discord/src/commands/rpg.ts:62`).
   - Align: pass the hub's real name into those lines, call the shop "the shop" and the button "Town", and say
     "adventurer" for a person in the world.
   - Leave as is: the words read fine in a game, and the proper fix touches code, not only text.
   - Recommendation: align the hub name (it is wrong in most worlds) and leave the rest.

## What the pass would do

- **Files.** 36 files in `bots/discord/src/`: the commands (`blackjack`, `blackjack2`, `birthday`, `clock`, `confess`,
  `connect-four`, `dice`, `dice2`, `give`, `help`, `img`, `mafia`, `quote`, `remindme`, `rpg`, `rpg-buttons`, `slots`,
  `tictactoe`, `top`, `trivia`, `wordle`), `index.ts`, `gambling/blackjack.ts`, `gambling/dice.ts`, `hangman/render.ts`,
  `jukebox/format.ts`, `mafia/dm.ts`, `mafia/phases.ts`, `mafia/render.ts` and the RPG files (`combat`, `duel`, `encounter`,
  `items`, `locations`, `locationui`, `shop`).
- **Tests that move.** `bots/discord/src/commands/help.test.ts:28` (its length budget names the title
  `just-a-bot — commands`) and `bots/discord/src/jukebox/format.test.ts:98,101,123,124,139` (they assert the dash in a
  track line). `answer.test.ts:100` asserts a string the pass leaves alone. `git grep` of the other Change strings over
  every `*.test.ts` found no other match.
- **Docs that move.** `docs/discord/` quotes some titles ("Quote Book", "Save Quote", "Dice Duel" among them). `docs/`
  ranks last and is a how-to layer, so a pass edits the lines that quote a changed string.
- **Registered text.** Nine rows (**R**) change a slash command or option description or a context-menu name. Discord
  shows them only after `npm run discord:register`, an owner step; an agent never runs it here.
- **Deploy.** The bot is a container: `node cli.ts just-a-bot server` from vps-deploy. Production still runs the
  2026-10-07 image (see [status](status.md)), so the pass ships with the briefs that already wait.
- **Size.** Sonnet, two commits: the dash and title-case rows (about 120 rows, mechanical), then the wording rows with
  their tests. `npm run check` once at the end. Opus only for Owner call 3, if taken.
