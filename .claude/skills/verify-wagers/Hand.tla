-------------------------------- MODULE Hand --------------------------------
(***************************************************************************)
(* The bets of one /blackjack hand. The bet leaves the wallet, the hand    *)
(* lives in the games map, and each click is a call of its own. One action *)
(* is the code between two awaits that wait for the disk or for Discord.   *)
(* What a finished hand pays is not here, see SKILL.md.                    *)
(***************************************************************************)
EXTENDS Naturals, Sequences

CONSTANTS
  Coins,           \* what the player has before the hand, counted in bets
  OneClickAtATime, \* TRUE: a click is refused while another one waits (the code today). FALSE: both run
  Restarts,        \* TRUE: the bot can restart at any moment
  RestartPaysBack, \* TRUE: the bets of an open hand come back at the next start. FALSE: the code today
  RepliesFail,     \* TRUE: Discord can refuse the reply that shows the cards
  FailurePaysBack  \* TRUE: the bet comes back when that happens (the code today). FALSE: it stays taken

VARIABLES
  wallet,   \* the player's coins, counted in bets
  hand,     \* "none", "sent" (Discord has not answered yet), "open" (in the games map), "over", "gone"
  cards,    \* how many cards the player holds, 3 for more than two
  doubled,  \* game.doubled
  waiting,  \* the calls that wait for the wallet file, oldest first: writeJsonFile keeps that order
  bet,      \* bets taken by /blackjack
  extra,    \* bets taken by Double
  back      \* TRUE once the bets of a hand that never ended came back

vars == <<wallet, hand, cards, doubled, waiting, bet, extra, back>>

Init ==
  /\ wallet = Coins
  /\ hand = "none"
  /\ cards = 0
  /\ doubled = FALSE
  /\ waiting = <<>>
  /\ bet = 0
  /\ extra = 0
  /\ back = FALSE

Wait(call) == waiting' = Append(waiting, call)
Written(call) == waiting # <<>> /\ Head(waiting) = call /\ waiting' = Tail(waiting)

(* commands/blackjack.ts, execute() up to tryDebit's write. *)
Execute ==
  /\ hand = "none"
  /\ waiting = <<>>
  /\ wallet >= 1
  /\ wallet' = wallet - 1
  /\ bet' = 1
  /\ Wait("execute")
  /\ UNCHANGED <<hand, cards, doubled, extra, back>>

(* execute() goes on: newGame, then the reply. A dealt 21 settles here and never takes a click. *)
NewGame ==
  /\ Written("execute")
  /\ hand' = "sent"
  /\ cards' = 2
  /\ UNCHANGED <<wallet, doubled, bet, extra, back>>

(* Discord answers the reply, and games.set makes the buttons work. *)
ReplyArrives ==
  /\ hand = "sent"
  /\ hand' = "open"
  /\ UNCHANGED <<wallet, cards, doubled, waiting, bet, extra, back>>

(* The reply throws, so games.set never runs: execute() credits the bet back and throws on. index.ts logs
   it and says "That command failed." *)
ReplyFails ==
  /\ RepliesFail
  /\ hand = "sent"
  /\ hand' = "gone"
  /\ back' = FailurePaysBack
  /\ UNCHANGED <<wallet, cards, doubled, waiting, bet, extra>>

(* handleBlackjackButton() looks at games, at the hand's mark and at game.finished first. *)
Click == hand = "open" /\ (OneClickAtATime => waiting = <<>>)

(* gambling/blackjack.ts, hit(). At 21 or more the hand ends in the same step. *)
Hit ==
  /\ Click
  /\ cards' = 3
  /\ hand' \in {"open", "over"}
  /\ UNCHANGED <<wallet, doubled, waiting, bet, extra, back>>

(* finishWithDealer() sets game.finished before its first await. *)
Stand ==
  /\ Click
  /\ hand' = "over"
  /\ UNCHANGED <<wallet, cards, doubled, waiting, bet, extra, back>>

(* The Double button's own check, then doubleDown() up to tryDebit's write. *)
Double ==
  /\ Click
  /\ cards = 2
  /\ ~doubled
  /\ wallet >= 1
  /\ wallet' = wallet - 1
  /\ extra' = extra + 1
  /\ Wait("double")
  /\ UNCHANGED <<hand, cards, doubled, bet, back>>

(* doubleDown() goes on: game.doubled, one card, and the hand ends. *)
DoubleDown ==
  /\ Written("double")
  /\ doubled' = TRUE
  /\ cards' = 3
  /\ hand' = "over"
  /\ UNCHANGED <<wallet, bet, extra, back>>

(* index.ts, shutdown(): the queued writes land, the games map and every waiting call are gone. *)
Restart ==
  /\ Restarts
  /\ bet > 0
  /\ hand \in {"none", "sent", "open"}
  /\ hand' = "gone"
  /\ waiting' = <<>>
  /\ back' = RestartPaysBack
  /\ UNCHANGED <<wallet, cards, doubled, bet, extra>>

(* The hand is over, or gone: nothing more happens. *)
Done ==
  /\ hand \in {"over", "gone"}
  /\ waiting = <<>>
  /\ UNCHANGED vars

Next ==
  \/ Execute
  \/ NewGame
  \/ ReplyArrives
  \/ ReplyFails
  \/ Hit
  \/ Stand
  \/ Double
  \/ DoubleDown
  \/ Restart
  \/ Done

Spec == Init /\ [][Next]_vars

(* Double takes one more bet, however often it is clicked. *)
DoubleTakesOneBet == extra <= 1

(* The bets of a hand that never ended come back. *)
NoBetIsLeftBehind == hand = "gone" => back
=============================================================================
