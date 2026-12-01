import { pendingDuelBetween } from "./duel.ts";
import { openTradeBetween } from "./trade.ts";
import type { World } from "./world.ts";

export const PROPOSAL_COOLDOWN_MS = 15_000;

const lastProposalAt = new Map<string, number>();

export type ProposalSlot = { ok: true; release: () => void } | { ok: false; waitSeconds: number };

export function claimProposalSlot(key: string, now = Date.now()): ProposalSlot {
  const last = lastProposalAt.get(key);
  if (last !== undefined && now - last < PROPOSAL_COOLDOWN_MS) {
    return { ok: false, waitSeconds: Math.ceil((last + PROPOSAL_COOLDOWN_MS - now) / 1000) };
  }
  lastProposalAt.set(key, now);
  return {
    ok: true,
    release: () => {
      if (lastProposalAt.get(key) === now) lastProposalAt.delete(key);
    },
  };
}

export function proposalConflict(world: World, kind: "duel" | "trade", fromId: string, toId: string): string | null {
  if (kind === "duel" && pendingDuelBetween(world, fromId, toId)) {
    return "⚔️ A duel between you two is already waiting for an answer.";
  }
  if (kind === "trade" && openTradeBetween(world, fromId, toId)) {
    return "🤝 You two already have a trade open. Finish or cancel it first.";
  }
  return null;
}
