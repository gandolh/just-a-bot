import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluate, type Grid, REELS, SIZE, type Sym } from "./slots.ts";

function everyLine(): Sym[][] {
  let lines: Sym[][] = [[]];
  for (let cell = 0; cell < SIZE; cell++) {
    lines = lines.flatMap((line) => REELS.map((sym) => [...line, sym]));
  }
  return lines;
}

test("over every way a line can fall, it pays back 162/343 of its stake", () => {
  const lines = everyLine();
  assert.equal(lines.length, 16_807);

  let paid = 0;
  for (const line of lines) {
    const grid: Grid = [line, ...Array.from({ length: SIZE - 1 }, () => line)];
    paid += evaluate(grid, 1).wins.find((win) => win.name === "Row 1")?.winnings ?? 0;
  }

  assert.equal(paid * 343, 162 * lines.length);
});
