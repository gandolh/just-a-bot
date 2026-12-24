import { test } from "node:test";
import assert from "node:assert/strict";
import { setImmediate as settle } from "node:timers/promises";
import type { ButtonInteraction, ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { connectFour2, handleConnectFourButton } from "./connect-four.ts";

interface Sent {
  embeds: EmbedBuilder[];
}

const ANA = { id: "100000000000000001", displayName: "Ana", bot: false };
const DAN = { id: "100000000000000002", displayName: "Dan", bot: false };

async function challenge(messageId: string) {
  const sent: Sent[] = [];
  const message = { id: messageId, edit: async (payload: Sent) => void sent.push(payload) };
  await connectFour2.execute({
    user: ANA,
    options: { getUser: () => DAN },
    reply: async (payload: Sent) => {
      sent.push(payload);
      return { resource: { message } };
    },
  } as unknown as ChatInputCommandInteraction);

  return {
    footer: () => sent.at(-1)?.embeds[0]?.data.footer?.text,
    description: () => sent.at(-1)?.embeds[0]?.data.description ?? "",
    async drop(player: { id: string }, column: number) {
      await handleConnectFourButton({
        message,
        user: player,
        customId: `c4:${column}`,
        update: async (payload: Sent) => void sent.push(payload),
      } as unknown as ButtonInteraction);
    },
  };
}

test("the footer names whose turn it is and who won; the players stay mentioned above the board", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const match = await challenge("in-play");
  assert.equal(match.footer(), "🔴 Ana's turn");
  assert.match(match.description(), /^<@100000000000000001> 🔴 {2}vs {2}🟡 <@100000000000000002>\n/);

  await match.drop(ANA, 0);
  assert.equal(match.footer(), "🟡 Dan's turn");
  for (const [player, column] of [
    [DAN, 1],
    [ANA, 0],
    [DAN, 1],
    [ANA, 0],
    [DAN, 1],
    [ANA, 0],
  ] as const) {
    await match.drop(player, column);
  }
  assert.equal(match.footer(), "🏆 Ana 🔴 wins!");
});

test("the footer of a match that ran out of time names both players", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const match = await challenge("timed-out");
  t.mock.timers.tick(90_000);
  await settle();
  assert.equal(match.footer(), "⏱️ Ana ran out of time. Dan wins!");
});
