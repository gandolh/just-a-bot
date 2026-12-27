import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToPng } from "./render.ts";
import { cardTemplate } from "./templates/card.ts";

test("the bot goes on while a card full of emoji is drawn", async () => {
  const card = cardTemplate({ title: "🍿".repeat(120), body: "At eight." });
  let turns = 0;
  const timer = setInterval(() => turns++, 1);
  try {
    await renderToPng(card, { width: 600 });
  } finally {
    clearInterval(timer);
  }
  assert.ok(turns >= 10, `the timer went off ${turns} times`);
});

test("a picture that can't be drawn is an error", async () => {
  const card = cardTemplate({ title: "Game night", body: "At eight." });
  await assert.rejects(renderToPng(card, { width: 0 }), /size is zero/);
});
