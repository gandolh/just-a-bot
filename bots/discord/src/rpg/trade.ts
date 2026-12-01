import { type Trade, type TradeOffer, type World, nextId, pruneDuelsAndTrades } from "./world.ts";

export function openTradeBetween(world: World, a: string, b: string): Trade | null {
  return (
    Object.values(world.trades).find(
      (trade) =>
        trade.state === "open" && ((trade.aId === a && trade.bId === b) || (trade.aId === b && trade.bId === a)),
    ) ?? null
  );
}

export function startTrade(world: World, aId: string, bId: string, messageId: string, channelId: string): Trade {
  pruneDuelsAndTrades(world);
  const id = nextId(world, "trade");
  const trade: Trade = {
    id,
    aId,
    bId,
    aOffer: { coins: 0, items: [] },
    bOffer: { coins: 0, items: [] },
    aConfirmed: false,
    bConfirmed: false,
    state: "open",
    messageId,
    channelId,
    createdAt: new Date().toISOString(),
  };
  world.trades[id] = trade;
  return trade;
}

export function sideOf(trade: Trade, userId: string): "a" | "b" | null {
  if (trade.aId === userId) return "a";
  if (trade.bId === userId) return "b";
  return null;
}

function offerOf(trade: Trade, side: "a" | "b"): TradeOffer {
  return side === "a" ? trade.aOffer : trade.bOffer;
}

export function adjustCoins(trade: Trade, side: "a" | "b", delta: number, world: World): boolean {
  const userId = side === "a" ? trade.aId : trade.bId;
  const char = world.chars[userId];
  if (!char) return false;
  const offer = offerOf(trade, side);
  const next = offer.coins + delta;
  if (next < 0 || next > char.coins) return false;
  offer.coins = next;
  trade.aConfirmed = false;
  trade.bConfirmed = false;
  return true;
}

export function toggleItem(trade: Trade, side: "a" | "b", item: string, world: World): boolean {
  const userId = side === "a" ? trade.aId : trade.bId;
  const char = world.chars[userId];
  if (!char) return false;
  const offer = offerOf(trade, side);
  const idx = offer.items.indexOf(item);
  if (idx >= 0) {
    offer.items.splice(idx, 1);
  } else {
    const alreadyOffered = offer.items.filter((i) => i === item).length;
    const ownedCount = char.inventory.filter((i) => i === item).length;
    if (alreadyOffered >= ownedCount) return false;
    offer.items.push(item);
  }
  trade.aConfirmed = false;
  trade.bConfirmed = false;
  return true;
}

export function confirmSide(trade: Trade, side: "a" | "b"): void {
  if (side === "a") trade.aConfirmed = true;
  else trade.bConfirmed = true;
}

export function cancelTrade(trade: Trade): void {
  trade.state = "cancelled";
  trade.aConfirmed = false;
  trade.bConfirmed = false;
}

export interface ExecuteTradeResult {
  ok: boolean;
  reason?: string;
}

export function executeTrade(world: World, trade: Trade): ExecuteTradeResult {
  if (trade.state !== "open") return { ok: false, reason: "Trade is no longer open." };
  if (!trade.aConfirmed || !trade.bConfirmed) return { ok: false, reason: "Both sides must confirm." };

  const a = world.chars[trade.aId];
  const b = world.chars[trade.bId];
  if (!a || !b) return { ok: false, reason: "One or both players have left the world." };

  if (a.coins < trade.aOffer.coins) return { ok: false, reason: `${a.name} no longer has enough coins.` };
  if (b.coins < trade.bOffer.coins) return { ok: false, reason: `${b.name} no longer has enough coins.` };

  const shortA = missingItem(a.inventory, trade.aOffer.items);
  if (shortA !== undefined) return { ok: false, reason: `${a.name} no longer has ${shortA}.` };
  const shortB = missingItem(b.inventory, trade.bOffer.items);
  if (shortB !== undefined) return { ok: false, reason: `${b.name} no longer has ${shortB}.` };

  a.coins -= trade.aOffer.coins;
  b.coins -= trade.bOffer.coins;
  a.coins += trade.bOffer.coins;
  b.coins += trade.aOffer.coins;

  moveItems(a.inventory, b.inventory, trade.aOffer.items);
  moveItems(b.inventory, a.inventory, trade.bOffer.items);

  trade.state = "completed";
  return { ok: true };
}

function missingItem(inventory: readonly string[], offered: readonly string[]): string | undefined {
  const wanted = new Map<string, number>();
  for (const item of offered) wanted.set(item, (wanted.get(item) ?? 0) + 1);
  for (const [item, count] of wanted) {
    if (inventory.filter((owned) => owned === item).length < count) return item;
  }
  return undefined;
}

function moveItems(from: string[], to: string[], items: readonly string[]): void {
  for (const item of items) {
    const idx = from.indexOf(item);
    if (idx < 0) continue;
    from.splice(idx, 1);
    to.push(item);
  }
}
