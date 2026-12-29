# just-a-bot

A Discord bot for one server: casino games with play money, party games in threads, a text RPG everyone
shares, a quote book, reminders and music.

<p align="center">
  <img src="docs/images/command-flow.svg" width="100%" alt="How a slash command travels: a member types /slots bet:50, Discord sends it to index.ts, which calls commands/slots.ts, which asks the game rules in gambling/, which keep balances in JSON files. The reply goes back as a message with buttons. Below it, the other ways in: button presses, guesses typed in Wordle and Hangman threads, timers, and the Jukebox">
</p>

**Status:** Hobby project, running on its owner's server since October 2026. There's no public invite. The
[status page](corpus/wiki/status.md) says what was built when, and what still waits for a deploy, the Jukebox among it.

## What it does

- **Casino.** Slots, blackjack and dice, against the bot or each other, with coins that buy nothing.
- **Party games.** Wordle, Hangman and Mafia in their own threads, trivia, tic-tac-toe and Connect Four.
- **An RPG.** One world per server. Everyone explores, fights, loots and trades in it, and a town crier tells the news.
- **The server's memory.** Quotes saved with a right-click, reminders, birthdays, everyone's time zone, and an anonymous
  confession box.
- **The rest.** `/ask` puts a question to a language model, `/img` draws memes and cards, and `/jukebox` plays music from
  [atrium](https://github.com/gandolh/atrium), its owner's media library.

[Every command](docs/discord/commands.md), with its options. It does no moderation.

## What it looks like

`/coins add amount:1000`, then a few turns of `/slots bet:50`. This one won:

```text
🎰 **Slots**, 5×5, 12 paylines (left/top anchored, 3+ in a row)
🍋 💎 ⭐ 🍇 🍇
🍒 ⭐ 🍒 🍇 🍇
🍇 🍋 ⭐ 🍇 ⭐
💎 💎 🔔 🍇 💎
🔔 🍒 🍇 🔔 🍇
Wager: **50** (12 lines)
**Winning lines (1):**
• Col 4: 🍇🍇🍇🍇 (4×) ×36 → **150**
Net: **+100** • Balance: **899**
```

Discord shows the `**` as bold and puts a "Spin again (50)" button under it. `/img card` draws this:

<p align="center">
  <img src="docs/images/img-card.webp" width="480" alt="A card on dark blue. Title: Game night on Friday, with a red die after it. Text: Mafia lobby opens at 8 pm. Bring a friend, the game needs five players.">
</p>

Both come from the bot's own code, run without Discord. [docs/images/shots.md](docs/images/shots.md) says how.

## How it works

One Node process runs the TypeScript directly, with no build step. `index.ts` takes every interaction: a slash command
goes to its file in `commands/`, a button press to the feature that owns its prefix, and a message in a game's thread
counts as a guess.

State is JSON files, written one at a time and renamed into place, so a crash never leaves half a file. A server's whole
RPG world is one file you can open and read. More in [docs/discord/architecture.md](docs/discord/architecture.md).

## Run it locally

You need Node 26 or later, and a Discord application of your own for testing.

```bash
npm ci
cp bots/discord/.env.example bots/discord/.env   # fill DISCORD_TOKEN, CLIENT_ID and GUILD_ID
npm run test:clean          # the tests, in a copy without .env
npm run discord:register    # gives the commands to your test server
npm run discord:dev         # runs the bot, reloading on save
```

Never use the live bot's token: Discord sends each command to every running copy, so both answer. And never run
`npm test` in the checkout, because it reads `.env`. `test:clean` runs the same tests without it.

[docs/discord/setup.md](docs/discord/setup.md) covers the token, the permissions the bot asks for, and the optional
settings for `/ask` and the Jukebox.

## Project layout

| Path | What lives there |
|---|---|
| `bots/discord/` | The bot: `index.ts`, `commands/`, and one folder per feature |
| `shared/` | Logging, settings, reminders. Nothing in it knows Discord |
| `docs/` | The manual, one guide per feature, and the images used here |
| `docs-site/` | The site that shows the manual and the wiki |
| `infrastructure/` | The Dockerfile and compose file |
| `corpus/` | The project's wiki and the briefs that built it |

## Docs

- [docs/](docs/README.md): setup, architecture, and a guide per feature
- [corpus/](corpus/index.md): decisions, where things stand, the work log

## License

[MIT](LICENSE)
