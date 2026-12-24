import { test } from "node:test";
import assert from "node:assert/strict";
import type { ButtonInteraction, StringSelectMenuInteraction } from "discord.js";
import { buildTradeEmbed, handleRpgButton } from "./rpg-buttons.ts";
import { makeCharacter } from "./rpg.ts";
import { getOrCreateWorld, setWorldWriterForTests, updateWorld, type World } from "../rpg/world.ts";

setWorldWriterForTests(async () => {});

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
    aOffer: { coins: 10, items: ["wolf-pelt", "old-thing"] },
    bOffer: { coins: 20, items: ["iron-sword"] },
    aConfirmed: true,
    bConfirmed: false,
  };
  assert.deepEqual(fieldsOf(trade, "Mira", undefined), [
    { name: "✅ A · Mira", value: "<@111>\nCoins: 10\nItems: Wolf Pelt, old-thing", inline: true },
    { name: "⏳ B", value: "<@222>\nCoins: 20\nItems: Iron Sword", inline: true },
  ]);
});

interface Sent {
  content?: string;
  ephemeral?: boolean;
  embeds?: { toJSON(): { fields?: { name: string; value: string }[] } }[];
  components?: { toJSON(): unknown }[];
}

interface Component {
  custom_id: string;
  options?: { label: string; value: string; default?: boolean }[];
}

const componentsOf = (sent: Sent | undefined) =>
  (sent?.components ?? []).map((row) => (row.toJSON() as { components: Component[] }).components);

const rowIds = (sent: Sent | undefined) => componentsOf(sent).map((row) => row.map((c) => c.custom_id.split(":")[2]));

/** A press of a button or a pick in a menu, and everything the bot sent back for it, in order. */
async function press(guildId: string, userId: string, customId: string, values?: string[]) {
  const sent: { how: "update" | "reply" | "followUp" | "edit"; message: Sent }[] = [];
  const take = (how: (typeof sent)[number]["how"]) => async (message: Sent) => {
    sent.push({ how, message });
    return { id: "card", channelId: "channel", edit: take("edit") };
  };
  const interaction = {
    customId,
    values,
    guildId,
    user: { id: userId },
    inGuild: () => true,
    isButton: () => values === undefined,
    isStringSelectMenu: () => values !== undefined,
    update: take("update"),
    reply: take("reply"),
    followUp: take("followUp"),
  };
  await handleRpgButton(interaction as unknown as ButtonInteraction | StringSelectMenuInteraction);
  return sent;
}

/** Two players standing together, and the card that Ana's press on Trade posts. */
async function propose(guildId: string, bags: { ana: string[]; dan: string[] }) {
  await getOrCreateWorld(guildId);
  await updateWorld(guildId, (w: World) => {
    for (const [name, inventory] of Object.entries(bags)) {
      const id = `${guildId}-${name}`;
      w.chars[id] = { ...makeCharacter(w, id, name === "ana" ? "Ana" : "Dan", null), inventory, coins: 10 };
    }
  });
  const sent = await press(guildId, `${guildId}-ana`, `rpg:ctl:trade:${guildId}-dan`);
  const world = await updateWorld(guildId, () => {});
  const tradeId = Object.keys(world.trades)[0] ?? "";
  const card = sent.find((s) => s.how === "edit")?.message;
  return { tradeId, card, ana: `${guildId}-ana`, dan: `${guildId}-dan` };
}

test("the first card has a menu for each bag, the coin buttons and the confirm row", async () => {
  const { card } = await propose("g-first", { ana: ["wolf-pelt"], dan: ["iron-sword"] });
  assert.deepEqual(rowIds(card), [
    ["item"],
    ["item"],
    ["coins", "coins", "coins", "coins"],
    ["confirm", "confirm", "cancel"],
  ]);
});

test("a player with an empty bag has no menu on the first card", async () => {
  const { card, tradeId } = await propose("g-empty", { ana: [], dan: ["iron-sword"] });
  assert.deepEqual(rowIds(card), [["item"], ["coins", "coins", "coins", "coins"], ["confirm", "confirm", "cancel"]]);
  assert.equal(componentsOf(card)[0]?.[0]?.custom_id, `rpg:trade:item:${tradeId}:b`);
});

test("an item is named on the menu and the card, and picking it offers its code", async () => {
  const { card, tradeId, ana } = await propose("g-names", { ana: ["wolf-pelt"], dan: ["iron-sword"] });
  assert.deepEqual(
    componentsOf(card)
      .slice(0, 2)
      .map((row) => row[0]?.options?.map((o) => [o.label, o.value])),
    [[["Wolf Pelt", "wolf-pelt"]], [["Iron Sword", "iron-sword"]]],
  );
  const [answer] = await press("g-names", ana, `rpg:trade:item:${tradeId}:a`, ["wolf-pelt"]);
  assert.match(answer?.message.embeds?.[0]?.toJSON().fields?.[0]?.value ?? "", /Items: Wolf Pelt$/);
  const world = await getOrCreateWorld("g-names");
  assert.deepEqual(world.trades[tradeId]?.aOffer.items, ["wolf-pelt"]);
});

test("a pick of an item that is gone is refused with the item's name, or its code where the list has no name", async () => {
  const { tradeId, ana } = await propose("g-gone", { ana: ["wolf-pelt", "iron-sword", "old-thing"], dan: [] });
  await press("g-gone", ana, `rpg:trade:item:${tradeId}:a`, ["iron-sword"]);
  await updateWorld("g-gone", (w) => {
    const char = w.chars[ana];
    if (char) char.inventory = ["iron-sword"];
  });
  for (const [picked, name] of [
    ["wolf-pelt", "Wolf Pelt"],
    ["old-thing", "old-thing"],
  ] as const) {
    assert.deepEqual(await press("g-gone", ana, `rpg:trade:item:${tradeId}:a`, [picked]), [
      { how: "reply", message: { content: `You don't have ${name} to offer.`, ephemeral: true } },
    ]);
  }
  const world = await getOrCreateWorld("g-gone");
  assert.deepEqual(world.trades[tradeId]?.aOffer.items, ["iron-sword"]);
});

test("a failed trade redraws the card with both sides waiting and tells the presser why", async () => {
  const { tradeId, ana, dan } = await propose("g-failed", { ana: [], dan: [] });
  await press("g-failed", ana, `rpg:trade:coins:${tradeId}:a:10`);
  await press("g-failed", ana, `rpg:trade:confirm:${tradeId}:a`);
  await updateWorld("g-failed", (w) => {
    const char = w.chars[ana];
    if (char) char.coins = 0;
  });
  const sent = await press("g-failed", dan, `rpg:trade:confirm:${tradeId}:b`);
  assert.deepEqual(
    sent.map((s) => s.how),
    ["update", "followUp"],
  );
  assert.deepEqual(
    sent[0]?.message.embeds?.[0]?.toJSON().fields?.map((f) => f.name),
    ["⏳ A · Ana", "⏳ B · Dan"],
  );
  assert.deepEqual(rowIds(sent[0]?.message).at(-1), ["confirm", "confirm", "cancel"]);
  assert.deepEqual(sent[1]?.message, { content: "Trade failed: Ana no longer has enough coins.", ephemeral: true });
});
