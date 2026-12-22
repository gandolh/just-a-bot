import { after, beforeEach, test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { setImmediate as nextEvent } from "node:timers/promises";
import type { ActionRowBuilder, ButtonBuilder, ButtonInteraction, ChatInputCommandInteraction } from "discord.js";

const SRC = join(import.meta.dirname, "..");
const NODE_MODULES = join(SRC, "../../../node_modules");
const BOT_CODE = [
  "gambling/wallet.ts",
  "gambling/blackjack.ts",
  "gambling/dice.ts",
  "commands/blackjack.ts",
  "commands/blackjack2.ts",
  "commands/dice2.ts",
];
const BET = 10;
const CHALLENGER = "ana";
const OPPONENT = "bob";
const EVERYONE_HAS_100 = JSON.stringify({ [CHALLENGER]: 100, [OPPONENT]: 100 });

const folders: string[] = [];
after(() => {
  for (const folder of folders) rmSync(folder, { recursive: true, force: true });
});

beforeEach((context) => {
  const dealsKingsFirstThenDown = () => 0.999999;
  (context as TestContext).mock.method(Math, "random", dealsKingsFirstThenDown);
});

function copyBotWithoutItsData(walletsJson: string) {
  const folder = mkdtempSync(join(tmpdir(), "just-a-bot-wagers-"));
  folders.push(folder);
  for (const file of BOT_CODE) {
    mkdirSync(dirname(join(folder, "src", file)), { recursive: true });
    cpSync(join(SRC, file), join(folder, "src", file));
  }
  writeFileSync(join(folder, "package.json"), '{ "type": "module" }');
  symlinkSync(NODE_MODULES, join(folder, "node_modules"));
  mkdirSync(join(folder, "data"));
  writeFileSync(join(folder, "data/wallets.json"), walletsJson);
  return folder;
}

async function startBot(walletsJson = EVERYONE_HAS_100) {
  const folder = copyBotWithoutItsData(walletsJson);
  const load = (file: string): Promise<unknown> => import(join(folder, "src", file));
  const { getBalance, addCoins } = (await load("gambling/wallet.ts")) as typeof import("./wallet.ts");
  const { blackjack, handleBlackjackButton } = (await load(
    "commands/blackjack.ts",
  )) as typeof import("../commands/blackjack.ts");
  const { blackjack2, handleBlackjack2Button } = (await load(
    "commands/blackjack2.ts",
  )) as typeof import("../commands/blackjack2.ts");
  const { dice2, handleDice2Button } = (await load("commands/dice2.ts")) as typeof import("../commands/dice2.ts");
  return {
    getBalance,
    addCoins,
    blackjack: () => blackjack.execute(command(messageIsShown)),
    blackjackRefusedByDiscord: () => blackjack.execute(command(replyIsRefused)),
    blackjack2: () => blackjack2.execute(command(messageIsShown)),
    blackjack2RefusedByDiscord: () => blackjack2.execute(command(replyIsRefused)),
    dice2: () => dice2.execute(command(messageIsShown)),
    dice2RefusedByDiscord: () => dice2.execute(command(replyIsRefused)),
    click: (button: string) => handleBlackjackButton(click(`bj:${button}`, CHALLENGER)),
    click2: (button: string, userId: string) => handleBlackjack2Button(click(`bj2:${button}`, userId)),
    click2WithRefusedEdit: (button: string, userId: string) =>
      handleBlackjack2Button(click(`bj2:${button}`, userId, { update: replyIsRefused })),
    click2AndRead: async (button: string, userId: string) => {
      const drawn: Drawn[] = [];
      const update = (view: Drawn) => Promise.resolve(void drawn.push(view));
      await handleBlackjack2Button(click(`bj2:${button}`, userId, { update }));
      return drawn.map(({ content, components }) => ({
        content,
        buttons: components.flatMap((row) => row.toJSON().components.map((b) => ("custom_id" in b ? b.custom_id : ""))),
      }));
    },
    clickDice2: (button: string, userId: string) => handleDice2Button(click(`dice2:${button}`, userId)),
    walletsJson: () => readFileSync(join(folder, "data/wallets.json"), "utf8"),
  };
}

const messageIsShown = () => Promise.resolve({ resource: { message: { id: "the message" } } });
const replyIsRefused = () => Promise.reject(new Error("Unknown interaction"));

function command(reply: () => Promise<unknown>) {
  return {
    user: { id: CHALLENGER, username: CHALLENGER },
    options: { getInteger: () => BET, getUser: () => ({ id: OPPONENT, username: OPPONENT, bot: false }) },
    reply,
  } as unknown as ChatInputCommandInteraction;
}

interface Drawn {
  content: string;
  components: ActionRowBuilder<ButtonBuilder>[];
}

function click(customId: string, userId: string, answers: { update?: (view: Drawn) => Promise<unknown> } = {}) {
  return {
    customId,
    user: { id: userId },
    message: { id: "the message" },
    reply: () => Promise.resolve(),
    update: answers.update ?? (() => Promise.resolve()),
  } as unknown as ButtonInteraction;
}

async function secondWhileFirstWaitsForTheFile(first: () => Promise<unknown>, second: () => Promise<unknown>) {
  const running = first();
  await nextEvent();
  await Promise.all([running, second()]);
}

const failsToday = (actual: number, expected: number) => ({ expectFailure: { actual, expected } });

test("/blackjack: two quick clicks on Double take one more bet", async () => {
  const bot = await startBot();
  await bot.blackjack();
  await secondWhileFirstWaitsForTheFile(
    () => bot.click("double"),
    () => bot.click("double"),
  );
  assert.equal(await bot.getBalance(CHALLENGER), 80);
});

test("/blackjack: the hand takes the next click after a Double it can't pay for", async () => {
  const bot = await startBot(JSON.stringify({ [CHALLENGER]: BET }));
  await bot.blackjack();
  await bot.click("double");
  await bot.click("stand");
  assert.equal(await bot.getBalance(CHALLENGER), BET);
});

test("/blackjack: the bet comes back when Discord refuses the reply", async () => {
  const bot = await startBot();
  await assert.rejects(bot.blackjackRefusedByDiscord(), /Unknown interaction/);
  assert.equal(await bot.getBalance(CHALLENGER), 100);
});

test("/blackjack: the bet of an open hand comes back after a restart", failsToday(90, 100), async () => {
  const bot = await startBot();
  await bot.blackjack();
  const restarted = await startBot(bot.walletsJson());
  await restarted.click("stand");
  assert.equal(await restarted.getBalance(CHALLENGER), 100);
});

test("/blackjack2: two quick clicks on Accept take one ante", async () => {
  const bot = await startBot();
  await bot.blackjack2();
  await secondWhileFirstWaitsForTheFile(
    () => bot.click2("join", OPPONENT),
    () => bot.click2("join", OPPONENT),
  );
  assert.equal(await bot.getBalance(OPPONENT), 90);
});

test("/blackjack2: an accepted table plays on after a click on Decline", async () => {
  const bot = await startBot();
  await bot.blackjack2();
  await secondWhileFirstWaitsForTheFile(
    () => bot.click2("join", OPPONENT),
    () => bot.click2("decline", OPPONENT),
  );
  await bot.click2("stand", CHALLENGER);
  await bot.click2("stand", OPPONENT);
  assert.equal(await bot.getBalance(OPPONENT), 110);
});

test("/blackjack2: two quick clicks on Double take one more bet", async () => {
  const bot = await startBot();
  await bot.blackjack2();
  await bot.click2("join", OPPONENT);
  await secondWhileFirstWaitsForTheFile(
    () => bot.click2("double", CHALLENGER),
    () => bot.click2("double", CHALLENGER),
  );
  assert.equal(await bot.getBalance(CHALLENGER), 80);
});

test("/blackjack2: the ante comes back when Discord refuses the reply", async () => {
  const bot = await startBot();
  await assert.rejects(bot.blackjack2RefusedByDiscord(), /Unknown interaction/);
  assert.equal(await bot.getBalance(CHALLENGER), 100);
});

test("/blackjack2: an old button draws the dealt table again after Discord refused to", async () => {
  const bot = await startBot();
  await bot.blackjack2();
  await assert.rejects(bot.click2WithRefusedEdit("join", OPPONENT), /Unknown interaction/);

  for (const [button, userId] of [
    ["join", OPPONENT],
    ["decline", CHALLENGER],
  ] as const) {
    const [table, ...more] = await bot.click2AndRead(button, userId);
    assert.equal(more.length, 0);
    assert.match(table?.content ?? "", /\*\*ana\*\*: .*\(20\)\n.*\*\*bob\*\*: .*\(20\)\n\nIt's <@ana>'s turn\./);
    assert.deepEqual(table?.buttons, ["bj2:hit", "bj2:stand", "bj2:double"]);
  }
  assert.deepEqual(JSON.parse(bot.walletsJson()), { [CHALLENGER]: 90, [OPPONENT]: 90 });
});

test("/blackjack2: an old button does nothing for someone who isn't at the table", async () => {
  const bot = await startBot();
  await bot.blackjack2();
  await bot.click2("join", OPPONENT);
  assert.deepEqual(await bot.click2AndRead("join", "eve"), []);
  assert.deepEqual(JSON.parse(bot.walletsJson()), { [CHALLENGER]: 90, [OPPONENT]: 90 });
});

test("/dice2: the ante comes back when Discord refuses the reply", async () => {
  const bot = await startBot();
  await assert.rejects(bot.dice2RefusedByDiscord(), /Unknown interaction/);
  assert.equal(await bot.getBalance(CHALLENGER), 100);
});

test("/dice2: two quick clicks on Accept take one ante", async (context) => {
  const sixesThenOnes = [0.999999, 0.999999, 0, 0];
  let rolls = 0;
  context.mock.method(Math, "random", () => sixesThenOnes[rolls++ % sixesThenOnes.length]);
  const bot = await startBot();
  await bot.dice2();
  await secondWhileFirstWaitsForTheFile(
    () => bot.clickDice2("roll", OPPONENT),
    () => bot.clickDice2("roll", OPPONENT),
  );
  assert.equal(await bot.getBalance(OPPONENT), 90);
});

test("the wallet: two commands right after a start both keep their change", async () => {
  const bot = await startBot();
  await Promise.all([bot.addCoins(CHALLENGER, 50), bot.addCoins(OPPONENT, 50)]);
  const saved = JSON.parse(bot.walletsJson()) as Record<string, number>;
  assert.equal((saved[CHALLENGER] ?? 0) + (saved[OPPONENT] ?? 0), 300);
});
