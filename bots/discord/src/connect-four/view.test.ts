import { test } from "node:test";
import assert from "node:assert/strict";
import { newC4Game } from "./game.ts";
import { TIMEOUT_MS, challengeLine, type Match } from "./view.ts";

const match: Match = {
  game: newC4Game(),
  redUserId: "111",
  yellowUserId: "222",
  redName: "Tudor",
  yellowName: "Mara",
  vsBot: false,
};

test("the line mentions the challenged player, then the challenger, and gives the time of a move", () => {
  assert.equal(TIMEOUT_MS / 1000, 90);
  assert.equal(
    challengeLine(match),
    "<@222>, <@111> challenges you to Connect Four. You have 90 seconds for each move.",
  );
});

test("a match against the bot has no line", () => {
  assert.equal(challengeLine({ ...match, yellowUserId: "bot", vsBot: true }), undefined);
});
