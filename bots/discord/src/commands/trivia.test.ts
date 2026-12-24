import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { setImmediate as settle } from "node:timers/promises";
import type { ButtonInteraction, ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { fallbackQuestions } from "../trivia/fallback.ts";
import { handleTriviaButton, trivia } from "./trivia.ts";

interface Sent {
  embeds: EmbedBuilder[];
  components: { toJSON(): { components: { custom_id?: string }[] } }[];
}

const ANSWER = {
  difficulty: "easy",
  category: "Entertainment%3A%20Pok%C3%A9mon%20%26%20Co",
  question: "Which%20Pok%C3%A9mon%20is%20%C2%BD%20fire%3F",
  correct_answer: "Pok%C3%A9%20%C2%BD",
  incorrect_answers: ["Salt%20%26%20pepper", "%C3%9Cber", "50%25%20%2B%201"],
};

async function ask(t: TestContext, result: typeof ANSWER = ANSWER) {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
  const urls: string[] = [];
  t.mock.method(globalThis, "fetch", async (url: string) => {
    urls.push(url);
    return Response.json({ response_code: 0, results: [result] });
  });

  const sent: Sent[] = [];
  const send = async (payload: Sent) => {
    sent.push(payload);
    return { id: "reply" };
  };
  await trivia.execute({
    channelId: "channel",
    options: { getString: () => null },
    deferReply: async () => {},
    editReply: send,
  } as unknown as ChatInputCommandInteraction);

  const embed = () => sent.at(-1)?.embeds[0]?.data;
  const lines = (embed()?.description ?? "").split("\n");
  return {
    urls,
    lines,
    embed,
    async answer(text: string) {
      const index = lines.slice(2).findIndex((line) => line.endsWith(`: ${text}`));
      const customId = sent[0]?.components[0]?.toJSON().components[index]?.custom_id;
      await handleTriviaButton({
        customId,
        user: { id: "100000000000000001", displayName: "Ana" },
        update: send,
        reply: async () => {},
      } as unknown as ButtonInteraction);
    },
  };
}

test("letters and signs arrive as themselves in the question, the four answers and the category", async (t) => {
  const round = await ask(t);
  assert.equal(new URL(round.urls[0] ?? "").searchParams.get("encode"), "url3986");
  assert.equal(round.lines[0], "Which Pokémon is ½ fire?");
  assert.deepEqual(
    round.lines
      .slice(2)
      .map((line) => line.replace(/^\*\*[A-D]\*\*: /, ""))
      .sort(),
    ["50% + 1", "Poké ½", "Salt & pepper", "Über"],
  );
  assert.match(round.embed()?.footer?.text ?? "", /^Category: Entertainment: Pokémon & Co · /);
});

test("a text that cannot be decoded gives a bundled question", async (t) => {
  const round = await ask(t, { ...ANSWER, question: "Pok%E9mon" });
  assert.ok(fallbackQuestions.some((q) => q.question === round.lines[0]));
});

test("the footer names the winner of a round", async (t) => {
  const round = await ask(t);
  await round.answer("Poké ½");
  assert.equal(round.embed()?.footer?.text, "🏆 Ana got it!");
});

test("the footer of a round nobody won gives the answer without bold marks", async (t) => {
  const round = await ask(t);
  t.mock.timers.tick(20_000);
  await settle();
  assert.equal(round.embed()?.footer?.text, "⏱️ Time's up. The answer was Poké ½");
});
