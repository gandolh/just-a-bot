------------------------------ MODULE Challenge ------------------------------
(***************************************************************************)
(* The bets of one /blackjack2 table: the challenger's bet is taken, the   *)
(* opponent presses Accept & ante or Decline, then both play in turn. One  *)
(* action is the code between two awaits that wait for the wallet file.    *)
(* What a finished table pays is not here, see SKILL.md.                   *)
(***************************************************************************)
EXTENDS Naturals, Sequences

CONSTANTS
  Coins,          \* what the opponent has, counted in bets; the challenger has one less, the bet is on the table
  Clicks,         \* what a click does while another one waits for the wallet:
                  \*   "both run"        nothing refuses it
                  \*   "started first"   Accept sets table.started before it takes the bet
                  \*   "one at a time"   the second click is refused, whichever button it is (the code today)
  MostWaiting,    \* how many clicks wait for the wallet at the same time, at most
  Restarts,       \* TRUE: the bot can restart at any moment
  RestartPaysBack \* TRUE: the bets of an open table come back at the next start. FALSE: the code today

Seats == <<"challenger", "opponent">>
Players == {"challenger", "opponent"}

VARIABLES
  wallet,   \* [Players -> coins, counted in bets]
  inMap,    \* the table is in the tables map, so its buttons work
  started,  \* table.started
  finished, \* table.finished
  turn,     \* table.turn: 1, 2, or 3 when both are done
  cards,    \* [Players -> cards in the seat's hand, 3 for more than two]
  doubled,  \* [Players -> seat.doubled]
  done,     \* [Players -> seat.done]
  waiting,  \* the calls that wait for the wallet file, oldest first: writeJsonFile keeps that order
  ante,     \* [Players -> antes taken]
  extra,    \* [Players -> bets taken by Double]
  back      \* [Players -> TRUE once the ante came back]

vars == <<wallet, inMap, started, finished, turn, cards, doubled, done, waiting, ante, extra, back>>
bets == <<wallet, ante, extra, back>>

All(value) == [p \in Players |-> value]

(* commands/blackjack2.ts, execute() is through: the challenger's ante is taken and the invite is shown. *)
Init ==
  /\ wallet = [p \in Players |-> IF p = "challenger" THEN Coins - 1 ELSE Coins]
  /\ inMap = TRUE
  /\ started = FALSE
  /\ finished = FALSE
  /\ turn = 1
  /\ cards = All(0)
  /\ doubled = All(FALSE)
  /\ done = All(FALSE)
  /\ waiting = <<>>
  /\ ante = [p \in Players |-> IF p = "challenger" THEN 1 ELSE 0]
  /\ extra = All(0)
  /\ back = All(FALSE)

Wait(call) == waiting' = Append(waiting, call)
Written(call) == waiting # <<>> /\ Head(waiting) = call /\ waiting' = Tail(waiting)
Click == inMap /\ Len(waiting) < MostWaiting /\ (Clicks = "one at a time" => waiting = <<>>)

(* advanceOrFinish(): the next seat that is not done, or the dealer plays and the table is over. *)
AdvanceOrFinish(seatDone) ==
  LET next == IF turn <= 1 /\ ~seatDone["challenger"] THEN 1
              ELSE IF turn <= 2 /\ ~seatDone["opponent"] THEN 2
              ELSE 3
  IN /\ turn' = next
     /\ finished' = (next = 3)
     /\ inMap' = (inMap /\ next # 3)

(* "join", up to tryDebit's write. *)
Accept ==
  /\ Click
  /\ ~started
  /\ wallet["opponent"] >= 1
  /\ wallet' = [wallet EXCEPT !["opponent"] = @ - 1]
  /\ ante' = [ante EXCEPT !["opponent"] = @ + 1]
  /\ started' = (Clicks = "started first")
  /\ Wait("accept")
  /\ UNCHANGED <<inMap, finished, turn, cards, doubled, done, extra, back>>

(* "join" goes on: it deals, sets table.started, and a dealt 21 has no turn. *)
Deal ==
  /\ Written("accept")
  /\ started' = TRUE
  /\ cards' = All(2)
  /\ \E dealt21 \in [Players -> BOOLEAN] :
       /\ done' = [p \in Players |-> done[p] \/ dealt21[p]]
       /\ LET next == IF ~done'["challenger"] THEN 1 ELSE IF ~done'["opponent"] THEN 2 ELSE 3
          IN /\ turn' = next
             /\ finished' = (next = 3)
             /\ inMap' = (inMap /\ next # 3)
  /\ UNCHANGED <<doubled, bets>>

(* "decline", up to credit's write. *)
Decline ==
  /\ Click
  /\ ~started
  /\ wallet' = [wallet EXCEPT !["challenger"] = @ + 1]
  /\ back' = [back EXCEPT !["challenger"] = TRUE]
  /\ Wait("decline")
  /\ UNCHANGED <<inMap, started, finished, turn, cards, doubled, done, ante, extra>>

(* "decline" goes on: tables.delete, and "declined the challenge. Ante refunded." *)
Declined ==
  /\ Written("decline")
  /\ inMap' = FALSE
  /\ UNCHANGED <<started, finished, turn, cards, doubled, done, bets>>

HasTheTurn(p) == Click /\ started /\ ~finished /\ turn <= 2 /\ Seats[turn] = p /\ cards[p] # 0

Hit(p) ==
  /\ HasTheTurn(p)
  /\ cards' = [cards EXCEPT ![p] = 3]
  /\ \E enough \in BOOLEAN :
       IF enough
       THEN /\ done' = [done EXCEPT ![p] = TRUE]
            /\ AdvanceOrFinish(done')
       ELSE UNCHANGED <<done, turn, finished, inMap>>
  /\ UNCHANGED <<started, doubled, waiting, bets>>

Stand(p) ==
  /\ HasTheTurn(p)
  /\ done' = [done EXCEPT ![p] = TRUE]
  /\ AdvanceOrFinish(done')
  /\ UNCHANGED <<started, cards, doubled, waiting, bets>>

(* "double": the button's own check, up to tryDebit's write. *)
Double(p) ==
  /\ HasTheTurn(p)
  /\ cards[p] = 2
  /\ ~doubled[p]
  /\ wallet[p] >= 1
  /\ wallet' = [wallet EXCEPT ![p] = @ - 1]
  /\ extra' = [extra EXCEPT ![p] = @ + 1]
  /\ Wait(p)
  /\ UNCHANGED <<inMap, started, finished, turn, cards, doubled, done, ante, back>>

(* "double" goes on: seat.doubled, one card, and the seat is done. *)
Doubled(p) ==
  /\ Written(p)
  /\ doubled' = [doubled EXCEPT ![p] = TRUE]
  /\ cards' = [cards EXCEPT ![p] = 3]
  /\ done' = [done EXCEPT ![p] = TRUE]
  /\ AdvanceOrFinish(done')
  /\ UNCHANGED <<started, bets>>

(* index.ts, shutdown(): the queued writes land, the tables map and every waiting call are gone. *)
Restart ==
  /\ Restarts
  /\ inMap
  /\ inMap' = FALSE
  /\ waiting' = <<>>
  /\ back' = [p \in Players |-> back[p] \/ RestartPaysBack]
  /\ UNCHANGED <<wallet, started, finished, turn, cards, doubled, done, ante, extra>>

(* The table is out of the map: nothing more happens. *)
Done ==
  /\ ~inMap
  /\ waiting = <<>>
  /\ UNCHANGED vars

Next ==
  \/ Accept
  \/ Deal
  \/ Decline
  \/ Declined
  \/ \E p \in Players : Hit(p)
  \/ \E p \in Players : Stand(p)
  \/ \E p \in Players : Double(p)
  \/ \E p \in Players : Doubled(p)
  \/ Restart
  \/ Done

Spec == Init /\ [][Next]_vars

(* Accept takes one ante, however often it is clicked. *)
AcceptTakesOneBet == ante["opponent"] <= 1

(* Double takes one more bet, however often it is clicked. *)
DoubleTakesOneBet == \A p \in Players : extra[p] <= 1

(* The bets of a table that went away before it was over come back. *)
NoBetIsLeftBehind ==
  ~inMap /\ ~finished /\ waiting = <<>> => \A p \in Players : ante[p] + extra[p] > 0 => back[p]
=============================================================================
