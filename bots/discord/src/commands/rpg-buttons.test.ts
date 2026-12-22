import { test } from "node:test";
import assert from "node:assert/strict";
import { buildTradeEmbed } from "./rpg-buttons.ts";

const fieldsOf = (...card: Parameters<typeof buildTradeEmbed>) => buildTradeEmbed(...card).toJSON().fields;

test("a trade with empty offers heads each column with its side and character, and mentions under it", () => {
  const nothing = { coins: 0, items: [] };
  const trade = { aId: "111", bId: "222", aOffer: nothing, bOffer: nothing, aConfirmed: false, bConfirmed: false };
  assert.deepEqual(fieldsOf(trade, "Mira", "Tudor"), [
    { name: "⏳ A · Mira", value: "<@111>\nCoins: 0\nItems: none", inline: true },
    { name: "⏳ B · Tudor", value: "<@222>\nCoins: 0\nItems: none", inline: true },
  ]);
});

test("a full trade card shows each side's offer and who has confirmed", () => {
  const trade = {
    aId: "111",
    bId: "222",
    aOffer: { coins: 10, items: ["sword", "potion"] },
    bOffer: { coins: 20, items: ["shield"] },
    aConfirmed: true,
    bConfirmed: false,
  };
  assert.deepEqual(fieldsOf(trade, "Mira", undefined), [
    { name: "✅ A · Mira", value: "<@111>\nCoins: 10\nItems: sword, potion", inline: true },
    { name: "⏳ B", value: "<@222>\nCoins: 20\nItems: shield", inline: true },
  ]);
});
