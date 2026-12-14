import { after, afterEach, before, test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, rmdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ChannelType, type ButtonInteraction, type ChatInputCommandInteraction, type Client } from "discord.js";
import { flushPendingWrites } from "@bots/shared";
import { handleMafiaButton, mafia } from "../commands/mafia.ts";
import { cancelTimers } from "./phases.ts";
import { rearmMafiaTimers } from "./rearm.ts";
import type { MafiaGame, Phase, Player, Role } from "./store.ts";

const dataRoot = fileURLToPath(new URL("../../data/", import.meta.url));
const dataDir = join(dataRoot, "mafia");
let madeDataRoot = false;
const guilds: string[] = [];

const START = Date.parse("2026-12-14T12:00:00.000Z");
const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const at = (ms: number) => new Date(START + ms).toISOString();

before(() => {
  assert.ok(!existsSync(dataDir), `${dataDir} holds saved games; run these tests through npm run test:clean`);
  madeDataRoot = !existsSync(dataRoot);
});

afterEach(async () => {
  const used = guilds.splice(0);
  for (const guildId of used) cancelTimers(guildId);
  await flushPendingWrites();
  for (const guildId of used) await rm(join(dataDir, `${guildId}.json`), { force: true });
});

after(async () => {
  await rmdir(dataDir).catch(() => {});
  if (madeDataRoot) await rmdir(dataRoot).catch(() => {});
});

interface Sent {
  content?: string;
  embeds?: { data: { title?: string } }[];
}

function fakeDiscord() {
  const posts = new Map<string, Sent[]>();
  const dms = new Map<string, Sent[]>();
  const record = (box: Map<string, Sent[]>, id: string, message: Sent) => {
    box.set(id, [...(box.get(id) ?? []), message]);
  };
  const channel = (id: string) => ({
    id,
    isSendable: () => true,
    send: async (message: Sent) => record(posts, id, message),
    messages: { fetch: async () => [] },
  });
  const client = {
    user: { id: "bot" },
    channels: { fetch: async (id: string) => channel(id) },
    users: { fetch: async (id: string) => ({ send: async (message: Sent) => record(dms, id, message) }) },
  } as unknown as Client;
  const lines = (sent: Sent[] | undefined) => (sent ?? []).map((m) => m.content ?? m.embeds?.[0]?.data.title ?? "");
  return {
    client,
    channel,
    thread: (guildId: string) => lines(posts.get(`thread-${guildId}`)),
    dmsTo: (userId: string) => lines(dms.get(userId)),
  };
}

type Discord = ReturnType<typeof fakeDiscord>;

function newGuild(name: string): string {
  const guildId = `${name}-${process.pid}`;
  guilds.push(guildId);
  return guildId;
}

function useFakeClock(t: TestContext): void {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: START });
}

async function until(what: string, done: () => boolean): Promise<void> {
  const giveUp = performance.now() + 5_000;
  while (!done()) {
    if (performance.now() > giveUp) assert.fail(`timed out waiting for ${what}`);
    await new Promise((resolve) => setImmediate(resolve));
  }
  await flushPendingWrites();
  await new Promise((resolve) => setImmediate(resolve));
}

async function settle(): Promise<void> {
  for (let turn = 0; turn < 10; turn++) {
    await flushPendingWrites();
    await new Promise((resolve) => setImmediate(resolve));
  }
}

async function saved(guildId: string): Promise<MafiaGame | null> {
  await flushPendingWrites();
  return JSON.parse(await readFile(join(dataDir, `${guildId}.json`), "utf8")) as MafiaGame | null;
}

async function savedGame(guildId: string): Promise<MafiaGame> {
  const game = await saved(guildId);
  assert.ok(game, `${guildId} has a saved game`);
  return game;
}

async function openLobby(discord: Discord, guildId: string, players: string[]): Promise<void> {
  await mafia.execute({
    guildId,
    channelId: `channel-${guildId}`,
    user: { id: "host", username: "host" },
    client: discord.client,
    inGuild: () => true,
    options: { getSubcommand: () => "start" },
    channel: { type: ChannelType.GuildText, threads: { create: async () => discord.channel(`thread-${guildId}`) } },
    deferReply: async () => {},
    editReply: async () => {},
    reply: async () => {},
  } as unknown as ChatInputCommandInteraction);
  for (const userId of players) await press(discord, `maf:join:${guildId}`, userId);
}

async function press(discord: Discord, customId: string, userId: string): Promise<void> {
  await handleMafiaButton({
    customId,
    user: { id: userId, username: `${userId}-tag` },
    client: discord.client,
    reply: async () => {},
  } as unknown as ButtonInteraction);
}

function seat(userId: string, role: Role | null): Player {
  return { userId, tag: `${userId}-tag`, role, alive: true };
}

async function seed(guildId: string, phase: Phase, players: Player[], endsAt: string): Promise<void> {
  const game: MafiaGame = {
    guildId,
    threadId: `thread-${guildId}`,
    starterId: "host",
    starterChannelId: `channel-${guildId}`,
    phase,
    day: phase === "lobby" ? 0 : 1,
    players: Object.fromEntries(players.map((p) => [p.userId, p])),
    votes: [],
    nightActions: [],
    history: [],
    lobbyExpiresAt: phase === "lobby" ? endsAt : at(-10 * MINUTE),
    phaseDeadline: phase === "lobby" ? null : endsAt,
    createdAt: at(-20 * MINUTE),
  };
  await mkdir(dataDir, { recursive: true });
  await writeFile(join(dataDir, `${guildId}.json`), JSON.stringify(game));
}

const FIVE = ["p1", "p2", "p3", "p4", "p5"];
const EXPIRED_WITH_TWO = "❌ Lobby expired with only 2/5 players. Game cancelled.";
const NO_MAJORITY = "🗳️ No majority reached. The day ends without an elimination.";

test("a lobby that closes with too few players is called off", async (t) => {
  useFakeClock(t);
  const discord = fakeDiscord();
  const guildId = newGuild("lobby-short");
  await openLobby(discord, guildId, ["p1", "p2"]);

  t.mock.timers.tick(MINUTE - 1);
  await settle();
  assert.ok(!discord.thread(guildId).includes(EXPIRED_WITH_TWO), "still open a moment before the minute is up");
  assert.equal((await savedGame(guildId)).phase, "lobby");

  t.mock.timers.tick(1);
  await until("the lobby to expire", () => discord.thread(guildId).includes(EXPIRED_WITH_TWO));
  assert.equal(await saved(guildId), null);
});

test("a lobby that closes with five players deals the roles and starts day 1", async (t) => {
  useFakeClock(t);
  const discord = fakeDiscord();
  const guildId = newGuild("lobby-full");
  await openLobby(discord, guildId, FIVE);

  t.mock.timers.tick(MINUTE);
  await until("day 1", () => discord.thread(guildId).includes("☀️ Day 1"));

  const game = await savedGame(guildId);
  assert.equal(game.phase, "day");
  assert.equal(game.day, 1);
  assert.equal(game.phaseDeadline, at(6 * MINUTE));
  const roles = FIVE.map((id) => game.players[id]?.role);
  assert.equal(roles.filter((r) => r === "mafia").length, 1);
  assert.equal(roles.filter((r) => r === "town").length, 4);
  for (const id of FIVE) {
    const role = game.players[id]?.role ?? "none";
    assert.deepEqual(discord.dmsTo(id), [`Your role: ${role === "mafia" ? "Mafia" : "Town"}`], `${id}'s role DM`);
  }
});

test("a day ends on its deadline without a majority, and the night begins", async (t) => {
  useFakeClock(t);
  const discord = fakeDiscord();
  const guildId = newGuild("day-deadline");
  await openLobby(discord, guildId, FIVE);
  t.mock.timers.tick(MINUTE);
  await until("day 1", () => discord.thread(guildId).includes("☀️ Day 1"));

  t.mock.timers.tick(5 * MINUTE - 1);
  await settle();
  assert.ok(!discord.thread(guildId).includes(NO_MAJORITY), "the day still runs a moment before its deadline");

  t.mock.timers.tick(1);
  await until("night 1", () => discord.thread(guildId).includes("🌙 Night 1"));
  assert.ok(discord.thread(guildId).includes(NO_MAJORITY));
  const game = await savedGame(guildId);
  assert.equal(game.phase, "night");
  assert.equal(game.phaseDeadline, at(8 * MINUTE));
  assert.ok(Object.values(game.players).every((p) => p.alive));
});

test("a night ends as soon as the mafia and the doctor have both acted", async (t) => {
  useFakeClock(t);
  const discord = fakeDiscord();
  const guildId = newGuild("night-acted");
  const players = [
    seat("m1", "mafia"),
    seat("d1", "doctor"),
    ...["t1", "t2", "t3", "t4"].map((id) => seat(id, "town")),
  ];
  await seed(guildId, "night", players, at(2 * MINUTE));

  await press(discord, `maf:kill:${guildId}:t1`, "m1");
  await settle();
  assert.deepEqual(discord.thread(guildId), [], "the doctor has not acted yet");
  assert.equal((await savedGame(guildId)).phase, "night");

  await press(discord, `maf:save:${guildId}:t2`, "d1");
  await until("day 2", () => discord.thread(guildId).includes("☀️ Day 2"));
  assert.deepEqual(discord.thread(guildId), ["☀️ Morning. A body was found", "☀️ Day 2"]);
  const game = await savedGame(guildId);
  assert.equal(game.phase, "day");
  assert.equal(game.players.t1?.alive, false);
  assert.equal(game.players.t2?.alive, true);
  assert.deepEqual(game.history, ["Night 1: t1-tag (town) killed."]);
});

const townOfFive = () => [seat("m1", "mafia"), ...["t1", "t2", "t3", "t4"].map((id) => seat(id, "town"))];

const restarts: { phase: Phase; players: () => Player[]; endsWith: string; after: Phase | null }[] = [
  { phase: "lobby", players: () => [seat("p1", null), seat("p2", null)], endsWith: EXPIRED_WITH_TWO, after: null },
  { phase: "day", players: townOfFive, endsWith: "🌙 Night 1", after: "night" },
  { phase: "night", players: townOfFive, endsWith: "☀️ Day 2", after: "day" },
];

for (const restart of restarts) {
  test(`a saved ${restart.phase} with 30 seconds left ends 30 seconds after a restart`, async (t) => {
    useFakeClock(t);
    const discord = fakeDiscord();
    const guildId = newGuild(`rearm-${restart.phase}-left`);
    await seed(guildId, restart.phase, restart.players(), at(30 * SECOND));

    await rearmMafiaTimers(discord.client);
    t.mock.timers.tick(30 * SECOND - 1);
    await settle();
    assert.deepEqual(discord.thread(guildId), [], "nothing ends before the time left runs out");

    t.mock.timers.tick(1);
    await until(restart.endsWith, () => discord.thread(guildId).includes(restart.endsWith));
    assert.equal((await saved(guildId))?.phase ?? null, restart.after);
  });

  test(`a saved ${restart.phase} whose time ran out while the bot was down ends at once`, async (t) => {
    useFakeClock(t);
    const discord = fakeDiscord();
    const guildId = newGuild(`rearm-${restart.phase}-none`);
    await seed(guildId, restart.phase, restart.players(), at(-SECOND));

    await rearmMafiaTimers(discord.client);
    t.mock.timers.tick(0);
    await until(restart.endsWith, () => discord.thread(guildId).includes(restart.endsWith));
    assert.equal((await saved(guildId))?.phase ?? null, restart.after);
  });
}
