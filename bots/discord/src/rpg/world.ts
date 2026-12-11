import { readFile } from "node:fs/promises";
import { logger, writeJsonFile } from "@bots/shared";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ITEMS } from "./items.ts";

const log = logger.scoped("rpg");
const here = fileURLToPath(new URL(".", import.meta.url));
const dataDir = resolve(here, "../../data/rpg");

export type Terrain = "." | "#" | "~" | "f" | "^" | "=";

export interface Equipment {
  weapon: string | null;
  armor: string | null;
}

export interface Bounty {
  target: string;
  goal: number;
  progress: number;
  xpReward: number;
  coinReward: number;
  rolledAt: string;
}

export interface Encounter {
  mobKind: string;
  mobHp: number;
  log: string[];
}

export interface Character {
  userId: string;
  name: string;
  glyph: string;
  locationId: string;
  encounter: Encounter | null;
  pos?: [number, number];
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  level: number;
  xp: number;
  coins: number;
  kills: number;
  deaths: number;
  inventory: string[];
  equipment: Equipment;
  bounty: Bounty | null;
  lastAttackAt: number;
  lastMoveAt: number;
  away: boolean;
  downUntil: number;
}

export interface MobKind {
  slug: string;
  name: string;
  glyph: string;
  hp: number;
  atk: number;
  def: number;
  xp: number;
  coins: [number, number];
  loot: { item: string; chance: number }[];
  speedTicks: number;
  aggroRange: number;
}

export interface Mob {
  id: string;
  kind: string;
  pos: [number, number];
  hp: number;
  lastStepAt: number;
}

export interface Loot {
  id: string;
  item: string;
  pos: [number, number];
}

export interface Duel {
  id: string;
  challengerId: string;
  defenderId: string;
  state: "pending" | "active" | "finished";
  createdAt: string;
  expiresAt: string;
  messageId: string;
  channelId: string;
  log: string[];
}

export interface TradeOffer {
  coins: number;
  items: string[];
}

export interface Trade {
  id: string;
  aId: string;
  bId: string;
  aOffer: TradeOffer;
  bOffer: TradeOffer;
  aConfirmed: boolean;
  bConfirmed: boolean;
  state: "open" | "completed" | "cancelled";
  messageId: string;
  channelId: string;
  createdAt?: string;
}

export interface World {
  guildId: string;
  width: number;
  height: number;
  grid: string[];
  spawn: [number, number];
  chars: Record<string, Character>;
  mobs: Record<string, Mob>;
  loot: Record<string, Loot>;
  duels: Record<string, Duel>;
  trades: Record<string, Trade>;
  nextId: number;
  lastSpawnAt: number;
  tick: number;
  updatedAt: string;
  crierChannelId: string | null;
  crierQueue: string[];
}

export const MS_PER_TICK = 1000;
export const TICKS_PER_SECOND = 1;

export const MOB_KINDS: Record<string, MobKind> = {
  slime: {
    slug: "slime",
    name: "Slime",
    glyph: "🟢",
    hp: 8,
    atk: 2,
    def: 0,
    xp: 5,
    coins: [0, 2],
    loot: [{ item: "slime-jelly", chance: 0.3 }],
    speedTicks: 5,
    aggroRange: 3,
  },
  goblin: {
    slug: "goblin",
    name: "Goblin",
    glyph: "👺",
    hp: 14,
    atk: 4,
    def: 1,
    xp: 12,
    coins: [1, 5],
    loot: [
      { item: "rusty-dagger", chance: 0.2 },
      { item: "healing-potion", chance: 0.15 },
    ],
    speedTicks: 4,
    aggroRange: 5,
  },
  wolf: {
    slug: "wolf",
    name: "Wolf",
    glyph: "🐺",
    hp: 18,
    atk: 5,
    def: 1,
    xp: 18,
    coins: [0, 3],
    loot: [{ item: "wolf-pelt", chance: 0.4 }],
    speedTicks: 3,
    aggroRange: 6,
  },
  bandit: {
    slug: "bandit",
    name: "Bandit",
    glyph: "🗡️",
    hp: 22,
    atk: 6,
    def: 2,
    xp: 25,
    coins: [3, 12],
    loot: [
      { item: "healing-potion", chance: 0.25 },
      { item: "leather-armor", chance: 0.1 },
    ],
    speedTicks: 4,
    aggroRange: 5,
  },
  orc: {
    slug: "orc",
    name: "Orc",
    glyph: "👹",
    hp: 32,
    atk: 8,
    def: 3,
    xp: 40,
    coins: [4, 15],
    loot: [
      { item: "iron-sword", chance: 0.15 },
      { item: "healing-potion", chance: 0.3 },
    ],
    speedTicks: 4,
    aggroRange: 5,
  },
  troll: {
    slug: "troll",
    name: "Troll",
    glyph: "🧌",
    hp: 60,
    atk: 12,
    def: 4,
    xp: 100,
    coins: [10, 40],
    loot: [
      { item: "troll-tooth", chance: 0.6 },
      { item: "greatsword", chance: 0.1 },
    ],
    speedTicks: 5,
    aggroRange: 4,
  },
};

export const MAX_CHARACTER_NAME = 24;
const FALLBACK_NAME = "Adventurer";

export function cleanCharacterName(raw: string): string {
  const cleaned = raw
    .replace(/<(?:@[!&]?|#)\d+>/g, "")
    .replace(/@(?:everyone|here)/gi, "")
    .replace(/`/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return [...cleaned].slice(0, MAX_CHARACTER_NAME).join("").trim();
}

const cache = new Map<string, World>();

const DEBOUNCE_MS = 2500;
const dirty = new Set<string>();
const flushTimers = new Map<string, NodeJS.Timeout>();

type WorldWriter = (file: string, json: string) => Promise<void>;
let writeWorld: WorldWriter = writeJsonFile;

export function setWorldWriterForTests(writer: WorldWriter): () => void {
  const previous = writeWorld;
  writeWorld = writer;
  return () => {
    writeWorld = previous;
  };
}

function pathFor(guildId: string): string {
  return resolve(dataDir, `${guildId}.json`);
}

function flush(guildId: string): Promise<void> {
  const world = cache.get(guildId);
  if (!world) return Promise.resolve();
  dirty.delete(guildId);
  const timer = flushTimers.get(guildId);
  if (timer) {
    clearTimeout(timer);
    flushTimers.delete(guildId);
  }

  return writeWorld(pathFor(guildId), JSON.stringify(world)).catch((err: unknown) => {
    dirty.add(guildId);
    throw err;
  });
}

export function markDirty(guildId: string): void {
  scheduleFlush(guildId);
}

function scheduleFlush(guildId: string): void {
  dirty.add(guildId);
  if (flushTimers.has(guildId)) return;
  const timer = setTimeout(() => {
    flushTimers.delete(guildId);
    if (dirty.has(guildId)) flush(guildId).catch((err) => log.error(`RPG world flush failed for ${guildId}`, err));
  }, DEBOUNCE_MS);
  if (typeof timer.unref === "function") timer.unref();
  flushTimers.set(guildId, timer);
}

export async function flushAllWorlds(): Promise<void> {
  const guilds = [...dirty];
  const results = await Promise.allSettled(guilds.map((g) => flush(g)));
  const failed = guilds.filter((_, i) => results[i]?.status === "rejected");
  if (failed.length > 0) {
    const reasons = results.flatMap((r) => (r.status === "rejected" ? [r.reason] : []));
    throw new AggregateError(reasons, `RPG world flush failed for ${failed.join(", ")}`);
  }
}

export async function flushWorld(guildId: string): Promise<void> {
  await flush(guildId);
}

export async function loadWorld(guildId: string): Promise<World | null> {
  const cached = cache.get(guildId);
  if (cached) return cached;
  try {
    const raw = await readFile(pathFor(guildId), "utf8");
    const world = JSON.parse(raw) as World;
    world.duels ??= {};
    world.trades ??= {};
    pruneDuelsAndTrades(world);
    world.crierChannelId ??= null;
    world.crierQueue ??= [];
    world.tick ??= 0;
    for (const c of Object.values(world.chars)) {
      c.equipment ??= { weapon: null, armor: null };
      if (c.bounty === undefined) c.bounty = null;
      c.away ??= false;
      c.downUntil ??= 0;
      c.locationId ??= "plaza";
      if (c.encounter === undefined) c.encounter = null;
      c.name = cleanCharacterName(c.name ?? "") || FALLBACK_NAME;
    }
    cache.set(guildId, world);
    return world;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

async function persist(guildId: string, world: World): Promise<void> {
  world.updatedAt = new Date().toISOString();
  cache.set(guildId, world);
  await flush(guildId);
}

export async function updateWorld(
  guildId: string,
  mutate: (world: World) => void | Promise<void>,
  opts?: { urgent?: boolean },
): Promise<World> {
  let world = await loadWorld(guildId);
  if (!world) world = await getOrCreateWorld(guildId);
  await mutate(world);
  world.updatedAt = new Date().toISOString();
  cache.set(guildId, world);
  if (opts?.urgent) await flush(guildId);
  else scheduleFlush(guildId);
  return world;
}

export async function drainCrierQueues(): Promise<{ guildId: string; channelId: string; lines: string[] }[]> {
  const out: { guildId: string; channelId: string; lines: string[] }[] = [];
  for (const [guildId, world] of cache) {
    if (!world.crierChannelId) continue;
    if (!world.crierQueue || world.crierQueue.length === 0) continue;
    out.push({ guildId, channelId: world.crierChannelId, lines: [...world.crierQueue] });
    world.crierQueue = [];
    await persist(guildId, world);
  }
  return out;
}

export async function getOrCreateWorld(guildId: string): Promise<World> {
  const existing = await loadWorld(guildId);
  if (existing) return existing;
  const world = generateWorld(guildId, 60, 40);
  await persist(guildId, world);
  return world;
}

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function generateWorld(guildId: string, width: number, height: number): World {
  const rand = rng(hashSeed(guildId));
  const grid: string[] = [];
  for (let r = 0; r < height; r++) {
    let row = "";
    for (let c = 0; c < width; c++) {
      const onEdge = r === 0 || c === 0 || r === height - 1 || c === width - 1;
      if (onEdge) {
        row += "#";
        continue;
      }
      const n = rand();
      if (n < 0.04) row += "^";
      else if (n < 0.1) row += "~";
      else if (n < 0.22) row += "f";
      else if (n < 0.24) row += "#";
      else row += ".";
    }
    grid.push(row);
  }
  const sr = Math.floor(height / 2);
  const sc = Math.floor(width / 2);
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const r = sr + dr;
      const c = sc + dc;
      const line = grid[r];
      if (line === undefined) throw new Error(`world grid has no row ${r}`);
      grid[r] = line.slice(0, c) + "=" + line.slice(c + 1);
    }
  }
  return {
    guildId,
    width,
    height,
    grid,
    spawn: [sr, sc],
    chars: {},
    mobs: {},
    loot: {},
    duels: {},
    trades: {},
    nextId: 1,
    lastSpawnAt: 0,
    tick: 0,
    updatedAt: new Date().toISOString(),
    crierChannelId: null,
    crierQueue: [],
  };
}

export function crier(world: World, line: string): void {
  world.crierQueue ??= [];
  world.crierQueue.push(line);
  if (world.crierQueue.length > 20) {
    world.crierQueue.splice(0, world.crierQueue.length - 20);
  }
}

export function terrainAt(world: World, row: number, col: number): string {
  if (row < 0 || row >= world.height || col < 0 || col >= world.width) return "#";
  return world.grid[row]?.[col] ?? "#";
}

export function isWalkable(token: string): boolean {
  return token !== "#" && token !== "^" && token !== "~";
}

export function entityAt(world: World, row: number, col: number): Character | Mob | null {
  for (const c of Object.values(world.chars)) {
    if (c.hp > 0 && !c.away && c.pos && c.pos[0] === row && c.pos[1] === col) return c;
  }
  for (const m of Object.values(world.mobs)) {
    if (m.pos[0] === row && m.pos[1] === col) return m;
  }
  return null;
}

export function lootAt(world: World, row: number, col: number): Loot | null {
  for (const l of Object.values(world.loot)) {
    if (l.pos[0] === row && l.pos[1] === col) return l;
  }
  return null;
}

export function cheby(a: [number, number], b: [number, number]): number {
  return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
}

export const SOCIAL_RECORD_TTL_MS = 24 * 60 * 60_000;

export function pruneDuelsAndTrades(world: World, now = Date.now()): void {
  const old = (iso: string | undefined) => iso !== undefined && now - Date.parse(iso) > SOCIAL_RECORD_TTL_MS;
  for (const [id, duel] of Object.entries(world.duels)) {
    if (duel.state === "finished" || old(duel.createdAt)) delete world.duels[id];
  }
  for (const [id, trade] of Object.entries(world.trades)) {
    trade.createdAt ??= new Date(now).toISOString();
    if (trade.state !== "open" || old(trade.createdAt)) delete world.trades[id];
  }
}

export function nextId(world: World, prefix: string): string {
  return `${prefix}-${world.nextId++}`;
}

export function findOpenCell(world: World, near: [number, number], maxRadius = 6): [number, number] | null {
  for (let radius = 0; radius <= maxRadius; radius++) {
    for (let dr = -radius; dr <= radius; dr++) {
      for (let dc = -radius; dc <= radius; dc++) {
        if (Math.max(Math.abs(dr), Math.abs(dc)) !== radius && radius !== 0) continue;
        const r = near[0] + dr;
        const c = near[1] + dc;
        if (!isWalkable(terrainAt(world, r, c))) continue;
        if (entityAt(world, r, c)) continue;
        return [r, c];
      }
    }
  }
  return null;
}

export function levelFor(xp: number): number {
  return 1 + Math.floor(xp / 50);
}

export function xpToNext(xp: number): number {
  const lvl = levelFor(xp);
  return lvl * 50 - xp;
}

export interface EffectiveStats {
  atk: number;
  def: number;
  maxHp: number;
  bonusAtk: number;
  bonusDef: number;
}

export function effectiveStats(char: Character): EffectiveStats {
  const weapon = char.equipment?.weapon ? ITEMS[char.equipment.weapon] : undefined;
  const armor = char.equipment?.armor ? ITEMS[char.equipment.armor] : undefined;
  const bonusAtk = weapon?.atk ?? 0;
  const bonusDef = armor?.def ?? 0;
  return {
    atk: char.atk + bonusAtk,
    def: char.def + bonusDef,
    maxHp: char.maxHp,
    bonusAtk,
    bonusDef,
  };
}

export function statsFor(char: Character): { atk: number; def: number; maxHp: number } {
  const e = effectiveStats(char);
  return { atk: e.atk, def: e.def, maxHp: e.maxHp };
}
