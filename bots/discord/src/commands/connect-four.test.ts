import { test } from "node:test";
import assert from "node:assert/strict";
import { setImmediate as settle } from "node:timers/promises";
import type { ButtonInteraction, ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { connectFour, connectFour2, handleConnectFourButton } from "./connect-four.ts";

interface Sent {
  content?: string;
  allowedMentions?: unknown;
  embeds: EmbedBuilder[];
}

const ANA = { id: "100000000000000001", displayName: "Ana", bot: false };
const DAN = { id: "100000000000000002", displayName: "Dan", bot: false };

// Discord keeps every field of a message that an edit leaves out, so the fake message does too.
async function challenge(messageId: string, command = connectFour2) {
  let reply: Sent | undefined;
  let shown: Sent | undefined;
  const show = async (payload: Sent) => {
    shown = { ...shown, ...payload };
  };
  const message = { id: messageId, edit: show };
  await command.execute({
    user: ANA,
    options: { getUser: () => DAN },
    reply: async (payload: Sent) => {
      reply = payload;
      await show(payload);
      return { resource: { message } };
    },
  } as unknown as ChatInputCommandInteraction);

  return {
    reply: () => reply,
    content: () => shown?.content,
    footer: () => shown?.embeds[0]?.data.footer?.text,
    description: () => shown?.embeds[0]?.data.description ?? "",
    async drop(player: { id: string }, column: number) {
      await handleConnectFourButton({
        message,
        user: player,
        customId: `c4:${column}`,
        update: show,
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

const LINE =
  "<@100000000000000002>, <@100000000000000001> challenges you to Connect Four. You have 90 seconds for each move.";

test("a challenge notifies the challenged player alone, and the line outlives a move and the time-out", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const match = await challenge("challenge");
  assert.equal(match.reply()?.content, LINE);
  assert.deepEqual(match.reply()?.allowedMentions, { users: [DAN.id] });

  await match.drop(ANA, 0);
  assert.equal(match.content(), LINE);

  t.mock.timers.tick(90_000);
  await settle();
  assert.equal(match.footer(), "⏱️ Dan ran out of time. Ana wins!");
  assert.equal(match.content(), LINE);
});

test("a match against the bot sends no text above the board", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const match = await challenge("vs-bot", connectFour);
  assert.equal("content" in (match.reply() ?? {}), false);
});
