------------------------------- MODULE Wallet -------------------------------
(***************************************************************************)
(* The first commands after a start. The wallet is a file with a copy in   *)
(* memory: load() reads the file once, a change goes into the copy, and    *)
(* persist() writes the whole copy. One action is the code between two     *)
(* awaits that wait for the disk.                                          *)
(***************************************************************************)
EXTENDS Naturals, Sequences, FiniteSets

CONSTANTS
  Changers,       \* commands that change a balance, such as /coins add
  Readers,        \* commands that only look, such as /coins balance or /top
  FirstCopyStays  \* TRUE: load() keeps the copy another command put there while it read
                  \* (the code today).
                  \* FALSE: it puts its own in that place.

Commands == Changers \cup Readers

VARIABLES
  file,    \* wallets.json: the commands whose change is in it
  loaded,  \* state is not null
  state,   \* the copy in memory: the commands whose change is in it
  step,    \* [Commands -> "to come", "reads", "writes" or "through"]
  writes   \* the queue of writeJsonFile: [by, copy], oldest first

vars == <<file, loaded, state, step, writes>>

Init ==
  /\ file = {}
  /\ loaded = FALSE
  /\ state = {}
  /\ step = [c \in Commands |-> "to come"]
  /\ writes = <<>>

(* addCoins() or tryDebit() after load(): the change, and persist() up to its write. *)
Change(c, copy) ==
  IF c \in Changers
  THEN /\ state' = copy \cup {c}
       /\ writes' = Append(writes, [by |-> c, copy |-> copy \cup {c}])
       /\ step' = [step EXCEPT ![c] = "writes"]
  ELSE /\ state' = copy
       /\ step' = [step EXCEPT ![c] = "through"]
       /\ UNCHANGED writes

(* load() with a copy in memory: it goes on at once. *)
LoadFromMemory(c) ==
  /\ step[c] = "to come"
  /\ loaded
  /\ Change(c, state)
  /\ UNCHANGED <<file, loaded>>

(* load() without one: it starts to read the file. *)
LoadStarts(c) ==
  /\ step[c] = "to come"
  /\ ~loaded
  /\ step' = [step EXCEPT ![c] = "reads"]
  /\ UNCHANGED <<file, loaded, state, writes>>

(* load() goes on: state = the file as it was read. *)
LoadEnds(c) ==
  /\ step[c] = "reads"
  /\ loaded' = TRUE
  /\ Change(c, IF FirstCopyStays /\ loaded THEN state ELSE file)
  /\ UNCHANGED file

(* writeJsonFile: one write at a time, and a rename puts the whole copy in place. *)
Persist ==
  /\ writes # <<>>
  /\ file' = Head(writes).copy
  /\ step' = [step EXCEPT ![Head(writes).by] = "through"]
  /\ writes' = Tail(writes)
  /\ UNCHANGED <<loaded, state>>

Done ==
  /\ \A c \in Commands : step[c] = "through"
  /\ UNCHANGED vars

Next ==
  \/ \E c \in Commands : LoadFromMemory(c)
  \/ \E c \in Commands : LoadStarts(c)
  \/ \E c \in Commands : LoadEnds(c)
  \/ Persist
  \/ Done

Spec == Init /\ [][Next]_vars

(* Once every command is through, each change is in the file and in memory. *)
EveryChangeIsKept ==
  (\A c \in Commands : step[c] = "through") => Changers \subseteq file /\ Changers \subseteq state
=============================================================================
