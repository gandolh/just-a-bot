# User flows

The five things people come to the bot for, in the words on the screen. They were read from the code at `a9a0067`
(2026-12-22) and drawn with `/statechart`, which walks every arrow with a checker. The commands are in the guides under
[discord/](discord/README.md).

## A hand of blackjack

```mermaid
stateDiagram-v2
  s0: No hand
  s1: Not enough coins
  s2: Two cards, with Hit, Stand and Double
  s3: More cards, with Hit and Stand
  s4: The dealer plays
  s5: You win, the bet and your winnings come back
  s6: Push, the bet comes back
  s7: You lose the bet
  s8: This game has expired, and the bet is gone
  [*] --> s0
  s0 --> s1: /blackjack with a bet [too few coins]
  s0 --> s2: /blackjack with a bet, and the bet is taken
  s0 --> s5: you are dealt 21 (Blackjack!)
  s0 --> s6: you and the dealer are dealt 21
  s0 --> s7: the dealer is dealt 21
  s1 --> s0: /coins add
  s2 --> s3: you press Hit [under 21]
  s2 --> s4: you press Stand or Double, or Hit makes 21
  s2 --> s7: the card from Hit or Double takes you over 21
  s2 --> s8: the bot restarts
  s3 --> s4: you press Stand, or Hit makes 21
  s3 --> s7: the card from Hit takes you over 21
  s3 --> s8: the bot restarts
  s4 --> s5: you are closer to 21, or the dealer goes over
  s4 --> s6: you have the same
  s4 --> s7: the dealer is closer to 21
  classDef breaks fill:#ffecee,stroke:#e72e3b,stroke-width:2.5px,color:#cd2834
  class s8 breaks
```

**Double** is there while you hold two cards. It takes a second bet, deals one card and ends your turn. With too few
coins only you see "Not enough coins to double.", and the hand goes on.

**In red, an expired game.** Hands live in the bot's memory, so a restart ends them, and the bet does not come back.
Whether it should is [an open question for the owner](../corpus/todos/open-bets-after-a-restart.md). What two quick
clicks do to a bet is in the [verify-wagers skill](../.claude/skills/verify-wagers/SKILL.md).

Left out: someone else pressing your buttons ("This is not your game."), and a message that Discord refuses.

## Challenge another player

```mermaid
stateDiagram-v2
  s0: No table
  s1: Not enough coins, only the challenger sees it
  s2: The invite, with Accept & ante and Decline
  s3: Still waiting, and the bet stays taken
  s4: Not enough coins, only the opponent sees it
  s5: Declined, ante refunded
  s6: The challenger's turn, with Hit, Stand and Double
  s7: The opponent's turn, with Hit, Stand and Double
  s8: The dealer plays, and each hand wins or loses on its own
  s9: This game has expired, and the bets are gone
  [*] --> s0
  s0 --> s1: /blackjack2 [too few coins]
  s0 --> s2: /blackjack2 with a player and a bet, and the bet is taken
  s1 --> s0: /coins add
  s2 --> s3: nobody answers
  s2 --> s4: Accept & ante [too few coins]
  s2 --> s5: Decline
  s2 --> s6: Accept & ante, and both get two cards
  s2 --> s7: Accept & ante, and the challenger is dealt 21
  s2 --> s8: Accept & ante, and both are dealt 21
  s2 --> s9: the bot restarts
  s3 --> s2: an answer comes after all
  s3 --> s9: the bot restarts
  s4 --> s2: /coins add
  s6 --> s7: the challenger stands, doubles, or reaches 21 or more
  s6 --> s8: the challenger is done, and the opponent was dealt 21
  s6 --> s9: the bot restarts
  s7 --> s8: the opponent stands, doubles, or reaches 21 or more
  s7 --> s9: the bot restarts
  classDef breaks fill:#ffecee,stroke:#e72e3b,stroke-width:2.5px,color:#cd2834
  class s9 breaks
```

**Nobody answers.** The invite has no time limit. The challenger's bet stays taken until the opponent presses Accept &
ante or Decline, and the challenger can't call it off.

**In red,** a restart takes both bets. Double works as in a hand on your own. The dealer pays each player, and neither
pays the other.

Left out: challenging a bot or yourself, which is refused before a bet is taken, and pressing a button when it isn't your
turn. `/dice2` starts with the same invite and then rolls once for each player.

## A Mafia game from the lobby to the end

```mermaid
stateDiagram-v2
  s0: No game
  s1: Mafia lobby open, with Join game
  s2: The bot sends each player a role by DM
  s3: Day, 5 minutes to talk and vote
  s4: A player is eliminated, and the role is shown
  s5: Night, 2 minutes for the mafia and the doctor to pick in their DMs
  s6: Morning, a body was found
  s7: Town wins!
  s8: Mafia wins!
  s9: Game cancelled
  [*] --> s0
  s0 --> s1: someone types /mafia start
  s1 --> s2: 60 seconds pass or /mafia start-now [5 players or more]
  s1 --> s9: the starter or an admin types /mafia cancel or 60 seconds pass with fewer than 5 players
  s2 --> s3: 5 players or more got their role
  s2 --> s9: fewer than 5 got it, because of closed DMs
  s3 --> s4: more than half vote for the same player or 5 minutes pass, and one player has the most votes
  s3 --> s5: 5 minutes pass with a tie or no votes
  s3 --> s9: the starter or an admin types /mafia cancel
  s4 --> s5: the game goes on
  s4 --> s7: the last mafia player is out
  s4 --> s8: the mafia are at least as many as the rest
  s5 --> s3: the doctor saves that player, or the mafia do not pick for 2 minutes
  s5 --> s6: the mafia pick a player the doctor did not save
  s5 --> s9: the starter or an admin types /mafia cancel
  s6 --> s3: the game goes on
  s6 --> s8: the mafia are at least as many as the rest
```

**Too few players.** The lobby needs 5. The bot removes players it can't send a DM, and cancels the game when fewer than 5
are left.

**Someone who doesn't vote** is not waited for past the 5 minutes. "More than half" counts everyone alive, so each
missing vote makes an early end harder. When the time is up, the player with the most votes is out, however few there
are. A night in which no mafia player picks is a peaceful one. A doctor who doesn't pick saves nobody.

The doctor is only there from 6 players on. After a restart of the bot the game goes on, with the time it had left.

Left out: changing your vote, and the discussion in the thread.

## The role-playing game's day

```mermaid
stateDiagram-v2
  s0: No character yet
  s1: At the hub, the safe place
  s2: Town, the shop
  s3: In a place with foes
  s4: In a fight, with Attack, Flee and Potion
  s5: Me, with your bounty and Reroll bounty
  s6: Away until tomorrow, and safe
  [*] --> s0
  s0 --> s1: /rpg start, and you create one
  s1 --> s2: you press Town
  s1 --> s3: you travel out
  s1 --> s4: you travel, and a foe ambushes you
  s1 --> s5: you press Me
  s1 --> s6: you press Exit
  s2 --> s1: you press Back
  s3 --> s1: you travel back
  s3 --> s4: you meet a foe
  s3 --> s5: you press Me
  s3 --> s6: you press Exit
  s4 --> s1: you fall, and half your coins are gone
  s4 --> s3: you win or flee
  s4 --> s6: /rpg exit
  s5 --> s1: you press Back
  s5 --> s3: you press Back
  s6 --> s1: /rpg start [you left here]
  s6 --> s3: /rpg start [you left here]
  s6 --> s4: /rpg start [you left here]
```

**What you do again tomorrow** is `/rpg start`. Nothing resets overnight and there is no daily reward. You are where you
left, with the same health, the same bounty and, if you left in a fight, the same foe. While you are away nobody can
challenge you.

A foe you beat gives XP, coins and sometimes an item, and counts for your bounty. A finished bounty leaves you without
one. You get the next with Reroll bounty on the Me screen, which costs nothing.

Left out: Explore without a foe, Rest and Bag, which leave you where you are; Nearby, with duels and trades between
players; traveling from one place with foes to another. The buttons stop after about 15 minutes. `/rpg start` brings
them back, and until then you are not away.

## Play a song on the jukebox

```mermaid
stateDiagram-v2
  s0: You type /jukebox play and pick a song
  s1: Join a voice channel first
  s2: I can't join that channel
  s3: A message says why, only to you
  s4: Added to the queue
  s5: Playing
  s6: The song is skipped
  s7: Playback stopped, /jukebox nowplaying says why
  s8: Nothing is playing
  s9: Paused, the channel is empty
  s10: The bot has left the voice channel
  [*] --> s0
  s0 --> s1: you are in none
  s0 --> s2: it is full, or closed to the bot
  s0 --> s3: no such song, or the player is offline
  s0 --> s4: a song is playing already
  s0 --> s5: nothing is playing, so it starts
  s1 --> s0: you join one
  s2 --> s0: you pick another
  s3 --> s0: you try again
  s4 --> s5: its turn comes
  s5 --> s6: the song fails
  s5 --> s8: the playlist ends, or someone types /jukebox stop
  s5 --> s9: everyone leaves the voice channel
  s6 --> s5: the next song starts
  s6 --> s7: it was the fifth in a row
  s7 --> s0: you ask for a song again
  s8 --> s0: you ask for a song again
  s9 --> s5: someone comes back and types /jukebox resume
  s9 --> s10: 10 minutes pass
  s10 --> s0: you ask for a song again
```

**A message says why** also when atrium, the app the songs come from, is unreachable.

**No voice channel.** If the bot is in one already, `/jukebox play` works from anywhere in the server. To bring it into
yours it needs Connect and Speak there, and room.

**Nobody in the voice channel.** The bot pauses at once and leaves after 10 minutes. When someone comes back in time it
stays paused until `/jukebox resume`.

**A song that fails** is skipped without a message in the channel. After five in a row atrium stops the player.

Left out: the other remote on atrium's own page, `/jukebox skip`, `previous`, `pause`, `shuffle` and `repeat`, and
a bot that says "Added to the queue" but doesn't get into the voice channel within 20 seconds, which then stays silent.
What happens when the queue is empty is atrium's rule: the playlist goes on.
