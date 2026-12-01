import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluate } from "./game.ts";

const marks = (guess: string, target: string) =>
  evaluate(guess, target)
    .letters.map((l) => l.result[0])
    .join("");

test("two Es against a target with no E: both absent", () => {
  assert.equal(marks("geese", "chant"), "aaaaa");
});

test("two Es against a target with one E: exactly one is marked", () => {
  assert.equal(marks("eerie", "lemon"), "acaaa");
  assert.equal(marks("ember", "tiger"), "aaacc");
});

test("three Es against a target with two Es: two are marked, the third is absent", () => {
  assert.equal(marks("geese", "sheep"), "apcpa");
});

test("an exact match is all correct", () => {
  assert.equal(marks("crane", "crane"), "ccccc");
});
