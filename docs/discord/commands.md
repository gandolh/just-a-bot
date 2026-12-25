# Every command

The slash commands the bot registers, with the description Discord shows, from the definitions in
[`bots/discord/src/commands/`](../../bots/discord/src/commands/). Options in brackets are optional. In Discord, `/help`
lists them too, built from the same registry.

| Command | Subcommands and options | What it does |
|---|---|---|
| [`/coins`](gambling/README.md) | `balance`, `add amount` | Manage your hypothetical gambling coins |
| [`/give`](gambling/README.md) | `user amount` | Give some of your coins to another player |
| [`/slots`](gambling/README.md) | `bet` | Spin the 5x5 slot machine (12 paylines) |
| [`/blackjack`](gambling/README.md) | `bet` | Play a hand of blackjack |
| [`/blackjack2`](gambling/README.md) | `opponent bet` | Play a hand of blackjack against another player (shared dealer) |
| [`/dice`](gambling/README.md) | `bet` | Roll 2d6 against the bot, biggest dice wins |
| [`/dice2`](gambling/README.md) | `opponent bet` | Challenge another player to a dice duel. The biggest 2d6 takes the pot. |
| [`/wordle`](wordle/README.md) | | Start a Wordle game in a new thread |
| [`/tictactoe`](tictactoe/README.md) | `[opponent]` | Play tic-tac-toe (vs bot or vs another user) |
| [`/c4`](connect-four/README.md) | | Play Connect Four against the bot |
| [`/c42`](connect-four/README.md) | `opponent` | Challenge someone to a game of Connect Four |
| [`/mafia`](mafia/README.md) | `start`, `join`, `start-now`, `vote target`, `status`, `cancel` | Play Mafia in a Discord thread |
| [`/hangman`](hangman/README.md) | `start [category]` | Play a game of Hangman in a thread |
| [`/trivia`](trivia/README.md) | `[category] [difficulty]` | Start a multiple-choice trivia question |
| [`/rpg`](rpg/README.md) | `start`, `exit`, `help` | Drop-in multiplayer RPG: explore, fight, loot, level up |
| [`/quote`](quotes/README.md) | `add link`, `random`, `search text`, `by user`, `list`, `remove id` | Save and recall memorable server messages |
| [Save quote](quotes/README.md) | right-click a message, then Apps | Saves that message as a quote. A menu entry, so it has no description |
| [`/confess`](confessions/README.md) | `set-channel channel`, `submit text` | Anonymous confession box |
| [`/birthday`](reminders/README.md) | `set date`, `list`, `remove` | Set or view birthdays in this server |
| [`/remindme`](reminders/README.md) | `set when text`, `list`, `cancel id` | Set or manage personal reminders |
| [`/clock`](clock/README.md) | `set timezone`, `unset`, `show` | World clock. See what time it is for everyone. |
| [`/jukebox`](jukebox/README.md) | `play track [next]`, `skip`, `previous`, `pause`, `resume`, `stop`, `join`, `leave`, `shuffle on`, `repeat mode`, `nowplaying`, `queue` | Play atrium's music in a voice channel |
| [`/ask`](ask/README.md) | `prompt` | Ask an Ollama-hosted model a question |
| [`/img`](img/README.md) | `meme top bottom [template]`, `card title body` | Generate a PNG image |
| [`/top`](leaderboards/README.md) | `category` | Show the top 10 players for a category |
| `/ping` | | Replies with Pong! |
| `/help` | | Show all available commands |
