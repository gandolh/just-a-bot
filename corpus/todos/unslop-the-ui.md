---
title: Unslop just-a-bot's UI text
created: 2026-12-01
status: promoted
---

The findings and the reasons are in [the wiki page](../wiki/ai-tells.md). Promoted 2026-12-11 to [brief 23](../briefs/todo/23-unslop-the-bots-ui-text.md); the owner took the page's
recommendation on its three calls on 2026-12-09. The words only: Discord draws the look.

Rules the rows follow. A dash in a string becomes a period or a comma, or a colon between a label and its value. A blank
shown as a bare dash becomes a word. Title case becomes sentence case. An exclamation mark on a neutral confirmation
becomes a period. Exclamation marks on game results and RPG events are an owner call, so a row on such a line fixes
the dash only and leaves the `!`. Rows marked **R** change a slash command name or description, and Discord only shows
the change after `npm run discord:register` (an owner step). Every proposed text keeps the facts, numbers and names of
today's. Paths are from the repo root.

## Gambling

| File and line | Today | Proposed | Pattern |
|---|---|---|---|
| `bots/discord/src/commands/blackjack.ts:46` | `— bet:` | `**Blackjack**, bet **N**` (the line keeps its `(doubled)` tail) | 13 |
| `bots/discord/src/commands/blackjack2.ts:78` | `— bet each:` | `**Blackjack (2P)**, bet each **N**` | 13 |
| `bots/discord/src/commands/blackjack2.ts:189` | `This game is already finished.` | `Game already finished.` (the form `blackjack.ts:71` uses) | 11 |
| `bots/discord/src/commands/blackjack2.ts:195` | `It's not your turn.` | `Not your turn.` (the form `connect-four.ts:57` and `tictactoe.ts:95` use) | 11 |
| `bots/discord/src/commands/blackjack2.ts:249` | `You can not challenge yourself.` | `You can't challenge yourself.` | 11 |
| `bots/discord/src/commands/dice.ts:9` | `Roll 2d6 against the bot — biggest dice wins` | `Roll 2d6 against the bot, biggest dice wins` | 13, **R** |
| `bots/discord/src/commands/dice.ts:37` | `**Dice Duel** — 2d6` | `**Dice duel**, 2d6` | 13, 17 |
| `bots/discord/src/commands/dice2.ts:83` | `Tie at **${a.total}** — antes refunded.` | `Tie at **N**. Antes refunded.` | 13 |
| `bots/discord/src/commands/dice2.ts:88` | `**Dice Duel** — 2d6 • bet each:` | `**Dice duel**, 2d6 • bet each:` | 13, 17 |
| `bots/discord/src/commands/dice2.ts:101` | `Challenge another player to a dice duel — biggest 2d6 takes the pot` | `Challenge another player to a dice duel. The biggest 2d6 takes the pot.` | 13, **R** |
| `bots/discord/src/commands/dice2.ts:116` | `You can not challenge yourself.` | `You can't challenge yourself.` | 11 |
| `bots/discord/src/commands/dice2.ts:140` | `**Dice Duel** — 2d6 • bet each:` | `**Dice duel**, 2d6 • bet each:` | 13, 17 |
| `bots/discord/src/commands/give.ts:28` | `You can not give coins to yourself.` | `You can't give coins to yourself.` | 11 |
| `bots/discord/src/commands/slots.ts:31` | `**Slots** — ${SIZE}×${SIZE}, ${LINES.length} paylines` | `**Slots**, N×N, M paylines` (the parenthesis stays) | 13 |
| `bots/discord/src/gambling/blackjack.ts:170` | `busts — loses` | `busts, loses` | 13 |
| `bots/discord/src/gambling/dice.ts:26` | `Push — stake returned.` | `Push. Stake returned.` | 13 |

## Games

| File and line | Today | Proposed | Pattern |
|---|---|---|---|
| `bots/discord/src/commands/connect-four.ts:37` | `ran out of time — ${winner} wins!` | `ran out of time. ${winner} wins!` | 13 |
| `bots/discord/src/commands/trivia.ts:16` | `Time's up — the answer was: **${correctAnswer}**` | `Time's up. The answer was **${correctAnswer}**` | 13, 14 |
| `bots/discord/src/commands/trivia.ts:35` | `Too late! This round is already over.` | `Too late. This round is already over.` | 20 |
| `bots/discord/src/commands/tictactoe.ts:33` | `**Tic-Tac-Toe** — ${userTag(match.xUserId)}` | `**Tic-tac-toe**, ${userTag(match.xUserId)}` | 13, 17 |
| `bots/discord/src/commands/tictactoe.ts:91` | `Waiting on the bot — try again.` | `Waiting on the bot. Try again.` | 13 |
| `bots/discord/src/commands/tictactoe.ts:119` | `Opponent — leave empty to play against the bot` | `Opponent. Leave empty to play against the bot.` | 13, **R** |
| `bots/discord/src/commands/wordle.ts:67` | `Couldn't delete this thread — I'm probably` | `Couldn't delete this thread. I'm probably` | 13 |
| `bots/discord/src/commands/wordle.ts:103` | `/${MAX_ATTEMPTS} — **${remaining}** left.` | `/${MAX_ATTEMPTS}, **${remaining}** left.` | 13 |
| `bots/discord/src/commands/wordle.ts:139` | `early — otherwise it closes automatically` | `early. Otherwise it closes automatically` | 13 |
| `bots/discord/src/hangman/render.ts:18` | `"—"` (no wrong letters yet) | `"none"` | 13 |
| `bots/discord/src/commands/mafia.ts:83` | `name: "Mafia Game",` | `name: "Mafia game",` (the thread's name) | 17 |
| `bots/discord/src/commands/mafia.ts:105` | `lobby opened in ${thread}!` | `lobby opened in ${thread}.` | 20 |
| `bots/discord/src/commands/mafia.ts:135` | `You have joined the Mafia lobby!` | `You joined the Mafia lobby.` (one message, two wordings: line 284 says it the short way) | 11, 20 |
| `bots/discord/src/commands/mafia.ts:158` | `Game started!` | `Game started.` | 20 |
| `bots/discord/src/commands/mafia.ts:180` | `You cannot vote for yourself.` | `You can't vote for yourself.` | 11 |
| `bots/discord/src/commands/mafia.ts:220` | `Mafia — Status` | `Mafia status` | 13, 17 |
| `bots/discord/src/commands/mafia.ts:284` | `You joined the Mafia lobby!` | `You joined the Mafia lobby.` | 20 |
| `bots/discord/src/mafia/render.ts:19` | `No players yet — click Join or use` | `No players yet. Click Join or use` | 13 |
| `bots/discord/src/mafia/render.ts:22` | `🎭 Mafia — Lobby Open` | `🎭 Mafia lobby open` | 13, 17 |
| `bots/discord/src/mafia/render.ts:37` | `Join Game` | `Join game` | 17 |
| `bots/discord/src/mafia/render.ts:45` | `Day ${game.day} — The game begins` | `Day ${game.day}. The game begins` | 13 |
| `bots/discord/src/mafia/render.ts:95` | `Role players — check your DMs` | `Role players, check your DMs` | 13 |
| `bots/discord/src/mafia/render.ts:105` | `☀️ Morning — A peaceful night` | `☀️ Morning. A peaceful night` | 13 |
| `bots/discord/src/mafia/render.ts:110` | `☀️ Morning — A body was found` | `☀️ Morning. A body was found` | 13 |
| `bots/discord/src/mafia/render.ts:120` | `<@${p.userId}> — **${p.role}**` | `<@${p.userId}>: **${p.role}**` | 13 |
| `bots/discord/src/mafia/dm.ts:41` | `🌙 Night — Choose a target to eliminate` | `🌙 Night. Choose a target to eliminate` | 13 |
| `bots/discord/src/mafia/dm.ts:58` | `🌙 Night — Choose a player to protect` | `🌙 Night. Choose a player to protect` | 13 |
| `bots/discord/src/mafia/phases.ts:120` | `No majority reached — the day ends` | `No majority reached. The day ends` | 13 |

## Social, clock and leaderboards

| File and line | Today | Proposed | Pattern |
|---|---|---|---|
| `bots/discord/src/commands/birthday.ts:76` | `each year!` | `each year.` | 20 |
| `bots/discord/src/commands/birthday.ts:87` | `— <@${b.userId}>` | `: <@${b.userId}>` | 13 |
| `bots/discord/src/commands/clock.ts:26` | `${timeStr} — UTC` | `${timeStr}, UTC` | 13 |
| `bots/discord/src/commands/clock.ts:48` | `World clock — see what time it is for everyone` | `World clock. See what time it is for everyone.` | 13, **R** |
| `bots/discord/src/commands/clock.ts:127` | `🕐 World Clock` | `🕐 World clock` | 17 |
| `bots/discord/src/commands/clock.ts:144` | `🕐 World Clock` | `🕐 World clock` | 17 |
| `bots/discord/src/commands/confess.ts:75` | `Please select a text channel.` | `Select a text channel.` | 23 |
| `bots/discord/src/commands/confess.ts:100` | `Please wait ${remaining}s` | `Wait ${remaining}s` (the form `ask.ts:37` uses) | 23 |
| `bots/discord/src/commands/confess.ts:162` | `Anonymous Confession #` | `Anonymous confession #` | 17 |
| `bots/discord/src/commands/confess.ts:171` | `confession channel — check that I have` | `confession channel. Check that I have` | 13 |
| `bots/discord/src/commands/quote.ts:78` | `Save Quote` | `Save quote` (the context-menu name) | 17, **R** |
| `bots/discord/src/commands/quote.ts:98` | `Quote saved! ID:` | `Quote saved. ID:` | 20 |
| `bots/discord/src/commands/quote.ts:155` | `Quote saved! ID:` | `Quote saved. ID:` | 20 |
| `bots/discord/src/commands/quote.ts:217` | `Quote Book — Page ${safePage + 1} / ${totalPages}` | `Quote book, page ${safePage + 1} / ${totalPages}` | 13, 17 |
| `bots/discord/src/commands/remindme.ts:73` | `Reminder set! ID:` | `Reminder set. ID:` | 20 |
| `bots/discord/src/commands/remindme.ts:73` | `— I'll ping you` | `. I'll ping you` | 13 |
| `bots/discord/src/commands/remindme.ts:88` | `— <t:${Math.floor(new Date(r.dueAt).getTime() / 1000)}:R> — ${text}` | `<t:...:R>, ${text}` after the id, with no dashes | 13 |
| `bots/discord/src/commands/top.ts:8` | `RPG Kills` | `RPG kills` | 17 |
| `bots/discord/src/commands/top.ts:9` | `RPG Coins` | `RPG coins` | 17 |
| `bots/discord/src/commands/top.ts:23` | `name: "RPG Kills"` | `name: "RPG kills"` | 17, **R** |
| `bots/discord/src/commands/top.ts:24` | `name: "RPG Coins"` | `name: "RPG coins"` | 17, **R** |
| `bots/discord/src/commands/top.ts:52` | `${displayName} — ${e.score.toLocaleString()}` | `${displayName}: ${e.score.toLocaleString()}` | 13 |

## Help and errors

| File and line | Today | Proposed | Pattern |
|---|---|---|---|
| `bots/discord/src/commands/help.ts:85` | `— ${description}` | `: ${description}` | 13 |
| `bots/discord/src/commands/help.ts:120` | `— right-click a message` | `: right-click a message` | 13 |
| `bots/discord/src/commands/help.ts:142` | `just-a-bot — commands` | `just-a-bot commands` (`help.test.ts:28` builds its length from this title) | 13 |
| `bots/discord/src/index.ts:135` | `Something went wrong running that command.` | `That command failed. Try again.` | 25, 27 |
| `bots/discord/src/index.ts:166` | `Something went wrong running that command.` | `That command failed. Try again.` | 25, 27 |
| `bots/discord/src/jukebox/format.ts:131` | `Something went wrong talking to atrium.` | `That request to atrium failed. Try again.` | 25, 27 |
| `bots/discord/src/jukebox/format.ts:77` | `**${title}** — ${by}` | `**${title}**, ${by}` (`jukebox/format.test.ts:98,101,123,124,139` assert the dash) | 13 |
| `bots/discord/src/commands/img.ts:104` | `Sorry, I could not generate that image` | `I could not generate that image` | 22 |
| `bots/discord/src/commands/img.ts:104` | `timed out). Please try again.` | `timed out). Try again.` | 23 |

## RPG menus and help (the full list applies)

| File and line | Today | Proposed | Pattern |
|---|---|---|---|
| `bots/discord/src/commands/rpg.ts:60` | `Enter the world — creates your character the first time` | `Enter the world. Creates your character the first time.` | 13, **R** |
| `bots/discord/src/commands/rpg.ts:62` | `Step away — close the controller; you stay safe in the world` | `Step away. Closes the controller; you stay safe in the world.` | 13, **R** |
| `bots/discord/src/commands/rpg.ts:101` | `🗺️ Welcome, adventurer` | `🗺️ No character yet` (line 104 already says "You have no character in this world yet.") | 27 |
| `bots/discord/src/commands/rpg.ts:143` | `You are safe — mobs cannot reach you.` | `You are safe. Mobs cannot reach you.` | 13 |
| `bots/discord/src/commands/rpg.ts:151` | `🗺️ /rpg — how to play` | `🗺️ How to play /rpg` | 13 |
| `bots/discord/src/commands/rpg.ts:154` | `— enter the world. The first time you create a character` | `: enter the world. The first time you create a character` | 13 |
| `bots/discord/src/commands/rpg.ts:155` | `**at a place** — the Plaza and the wilds beyond it.` | `**at a place**, the Plaza or the wilds beyond it.` | 13 |
| `bots/discord/src/commands/rpg.ts:156` | `Explore** — search the area: you might run into a foe` | `Explore**: search the area. You might run into a foe` | 13, 14 |
| `bots/discord/src/commands/rpg.ts:157` | `Rest** — recover some HP.` | `Rest**: recover some HP.` | 13 |
| `bots/discord/src/commands/rpg.ts:158` | `the more dangerous — and travel itself can be ambushed.` | `the more dangerous, and travel itself can be ambushed.` | 13 |
| `bots/discord/src/commands/rpg.ts:158` | `Travel buttons** — move to a connected place.` | `Travel buttons**: move to a connected place.` | 13 |
| `bots/discord/src/commands/rpg.ts:159` | `Bag** — equip/use items. **📋 Me** — sheet & bounty. **🏪 Town** (at the Plaza) — buy/sell.` | `Bag**: equip/use items. **📋 Me**: sheet & bounty. **🏪 Town** (at the Plaza): buy/sell.` | 13 |
| `bots/discord/src/commands/rpg.ts:160` | `Nearby** — appears when another adventurer` | `Nearby**: appears when another adventurer` | 13 |
| `bots/discord/src/commands/rpg.ts:161` | `Exit** — step away; your character stays safe` | `Exit**: step away; your character stays safe` | 13 |
| `bots/discord/src/commands/rpg.ts:163` | `**Combat** — turn-based: **⚔ Attack**, **🏃 Flee**, or **🧪 Potion**.` | `**Combat**: turn-based. **⚔ Attack**, **🏃 Flee** or **🧪 Potion**.` | 13, 14 |
| `bots/discord/src/commands/rpg.ts:164` | `**Death** — you wake at the Plaza` | `**Death**: you wake at the Plaza` | 13 |
| `bots/discord/src/commands/help.ts:29` | `— enter the world (creates your character the first time).` | `: enter the world (creates your character the first time).` | 13 |
| `bots/discord/src/commands/help.ts:30` | `— step away; your character stays safe until you return.` | `: step away; your character stays safe until you return.` | 13 |
| `bots/discord/src/commands/rpg-buttons.ts:86` | `e.g. 🧙 — leave blank to auto-pick` | `e.g. 🧙, leave blank to auto-pick` | 13 |
| `bots/discord/src/commands/rpg-buttons.ts:121` | `👋 Welcome! 🔍 Explore your surroundings` | `🔍 Explore your surroundings` | 20 |
| `bots/discord/src/commands/rpg-buttons.ts:151` | `You are safe — mobs cannot reach you.` | `You are safe. Mobs cannot reach you.` | 13 |
| `bots/discord/src/commands/rpg-buttons.ts:180` | `You're in a fight! Attack, flee, or drink a potion.` | `You're in a fight. Attack, flee or drink a potion.` | 20 |
| `bots/discord/src/commands/rpg-buttons.ts:210` | `You cannot go there from here.` | `You can't go there from here.` | 11 |
| `bots/discord/src/commands/rpg-buttons.ts:240` | `💀 You fell — carried back to the plaza, lighter of coin.` | `💀 You fell and were carried back to the plaza, lighter of coin.` | 13 |
| `bots/discord/src/commands/rpg-buttons.ts:313` | `Wait ${slot.waitSeconds} s before proposing again.` | `Wait ${slot.waitSeconds}s before proposing again.` (as `ask.ts:37` and `confess.ts:100` write the unit) | 11 |
| `bots/discord/src/commands/rpg-buttons.ts:351` | `${target.name} — see the channel.` | `${target.name}. See the channel.` | 13 |
| `bots/discord/src/commands/rpg-buttons.ts:352` | `${target.name} — see the channel.` | `${target.name}. See the channel.` | 13 |
| `bots/discord/src/commands/rpg-buttons.ts:370` | `<@${defenderId}> — do you accept?` | `<@${defenderId}>, do you accept?` | 13 |
| `bots/discord/src/commands/rpg-buttons.ts:394` | `🤝 Trade Proposal` | `🤝 Trade proposal` | 17 |
| `bots/discord/src/commands/rpg-buttons.ts:396` | `Items: —` | `Items: none` | 13 |
| `bots/discord/src/commands/rpg-buttons.ts:397` | `Items: —` | `Items: none` | 13 |
| `bots/discord/src/commands/rpg-buttons.ts:500` | `${defenderName}** — duel starting!` | `${defenderName}**. Duel starting!` | 13 |
| `bots/discord/src/commands/rpg-buttons.ts:568` | `: "—"}` | `: "none"}` (the offer's item list) | 13 |
| `bots/discord/src/commands/rpg-buttons.ts:569` | `: "—"}` | `: "none"}` | 13 |
| `bots/discord/src/commands/rpg-buttons.ts:575` | `🤝 Trade Proposal` | `🤝 Trade proposal` | 17 |
| `bots/discord/src/commands/rpg-buttons.ts:753` | `✅ Trade Complete` | `✅ Trade complete` | 17 |
| `bots/discord/src/commands/rpg-buttons.ts:754` | `successfully exchanged their offers.` | `exchanged their offers.` | 23 |
| `bots/discord/src/commands/rpg-buttons.ts:783` | `❌ Trade Cancelled` | `❌ Trade cancelled` | 17 |
| `bots/discord/src/rpg/locationui.ts:31` | `${label} — **${char.bounty.progress}` | `${label}, **${char.bounty.progress}` | 13 |
| `bots/discord/src/rpg/locationui.ts:38` | `🗡️ — bare hands —` | `🗡️ bare hands` | 13 |
| `bots/discord/src/rpg/locationui.ts:39` | `🛡️ — no armor —` | `🛡️ no armor` | 13 |
| `bots/discord/src/rpg/locationui.ts:44` | `"— empty —"` | `"empty"` | 13 |
| `bots/discord/src/rpg/locationui.ts:157` | `${loc.name} — combat` | `Combat at ${loc.name}` (the title becomes `${loc.glyph} Combat at ${loc.name}`) | 13 |
| `bots/discord/src/rpg/locationui.ts:175` | `**${i.label}** — ${i.buy}c (${stat})` | `**${i.label}**: ${i.buy}c (${stat})` | 13 |
| `bots/discord/src/rpg/locationui.ts:198` | `"— none —"` | `"none"` | 13 |
| `bots/discord/src/rpg/locationui.ts:213` | `**Adventurers here** — duel or trade:` | `**Adventurers here**, to duel or trade:` | 13 |
| `bots/discord/src/rpg/locationui.ts:214` | `**${p.name}** — lvl ${p.level}` | `**${p.name}**, lvl ${p.level}` | 13 |
| `bots/discord/src/rpg/locationui.ts:308` | `${i.label} — ${i.buy}c` | `${i.label}, ${i.buy}c` (a menu option's label) | 13 |
| `bots/discord/src/rpg/locationui.ts:326` | `${item?.label ?? slug} — ${item?.sell ?? 0}c` | `${item?.label ?? slug}, ${item?.sell ?? 0}c` | 13 |
| `bots/discord/src/rpg/shop.ts:17` | `${item.label} — you have ${char.coins}.` | `${item.label}. You have ${char.coins}.` | 13 |

## RPG in-world text (mechanical tells only; the voice stays)

| File and line | Today | Proposed | Pattern |
|---|---|---|---|
| `bots/discord/src/rpg/combat.ts:60` | `${name} — miss.` | `${name}. Miss.` | 13 |
| `bots/discord/src/rpg/combat.ts:75` | `lunges — miss.` | `lunges. Miss.` | 13 |
| `bots/discord/src/rpg/combat.ts:103` | `You flee — the ${kind?.name ?? "foe"} catches you` | `You flee. The ${kind?.name ?? "foe"} catches you` | 13 |
| `bots/discord/src/rpg/duel.ts:109` | `**${b.name}** — miss.` | `**${b.name}**. Miss.` | 13 |
| `bots/discord/src/rpg/duel.ts:120` | `**${a.name}** — miss.` | `**${a.name}**. Miss.` | 13 |
| `bots/discord/src/rpg/encounter.ts:49` | `a small purse — **${amount}** coins.` | `a small purse with **${amount}** coins.` | 13 |
| `bots/discord/src/rpg/items.ts:54` | `(drop only — trolls)` | `(drop only from trolls)` | 13 |
| `bots/discord/src/rpg/locations.ts:29` | `Travellers’ Rest` | `Travellers' Rest` (the one curly apostrophe in the source; the other strings are straight) | 19 |
| `bots/discord/src/rpg/locations.ts:31` | `rest here — the only truly safe ground for miles.` | `rest here. It is the only truly safe ground for miles.` | 13 |
| `bots/discord/src/rpg/locations.ts:42` | `tussocks — a place for green adventurers` | `tussocks, a place for green adventurers` | 13 |
| `bots/discord/src/rpg/locations.ts:52` | `undergrowth — goblins and wolves den in here.` | `undergrowth. Goblins and wolves den in here.` | 13 |
