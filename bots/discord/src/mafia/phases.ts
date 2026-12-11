import type { Client } from "discord.js";
import { listPersistedGames, loadGame, updateGame } from "./store.ts";
import type { MafiaGame, Player } from "./store.ts";
import { alivePlayers, aliveByRole, checkWin } from "./roles.ts";
import { dayEmbed, eliminatedEmbed, nightEmbed, nightResultEmbed, winEmbed } from "./render.ts";
import { postToThread, sendNightActionDms } from "./dm.ts";

const DAY_MS = 5 * 60_000;
const NIGHT_MS = 2 * 60_000;

const dayTimers = new Map<string, ReturnType<typeof setTimeout>>();
const nightTimers = new Map<string, ReturnType<typeof setTimeout>>();
const lobbyTimers = new Map<string, ReturnType<typeof setTimeout>>();

const resolving = new Set<string>();

function armDayTimer(client: Client, guildId: string, ms: number): void {
  clearTimer(dayTimers, guildId);
  dayTimers.set(
    guildId,
    setTimeout(() => {
      dayTimers.delete(guildId);
      void resolveDay(client, guildId);
    }, ms),
  );
}

function armNightTimer(client: Client, guildId: string, ms: number): void {
  clearTimer(nightTimers, guildId);
  nightTimers.set(
    guildId,
    setTimeout(() => {
      nightTimers.delete(guildId);
      void resolveNight(client, guildId);
    }, ms),
  );
}

export function armLobbyTimer(guildId: string, ms: number, fire: () => void): void {
  clearTimer(lobbyTimers, guildId);
  lobbyTimers.set(
    guildId,
    setTimeout(() => {
      lobbyTimers.delete(guildId);
      fire();
    }, ms),
  );
}

export function clearLobbyTimer(guildId: string): void {
  clearTimer(lobbyTimers, guildId);
}

export async function startDay(client: Client, guildId: string): Promise<void> {
  const game = await updateGame(guildId, (g) => {
    g.phase = "day";
    g.day += 1;
    g.votes = [];
    g.phaseDeadline = new Date(Date.now() + DAY_MS).toISOString();
  });
  if (!game) return;

  await postToThread(client, game, { embeds: [dayEmbed(game)] });
  armDayTimer(client, guildId, DAY_MS);
}

export async function resolveDay(client: Client, guildId: string): Promise<void> {
  const game = await loadGame(guildId);
  if (!game || game.phase !== "day") return;
  const claim = `${guildId}:day`;
  if (resolving.has(claim)) return;
  resolving.add(claim);
  try {
    clearTimer(dayTimers, guildId);
    await resolveClaimedDay(client, guildId, game);
  } finally {
    resolving.delete(claim);
  }
}

async function resolveClaimedDay(client: Client, guildId: string, game: MafiaGame): Promise<void> {
  const alive = alivePlayers(game);
  const threshold = Math.floor(alive.length / 2) + 1;

  const tally = new Map<string, number>();
  for (const v of game.votes) {
    tally.set(v.targetId, (tally.get(v.targetId) ?? 0) + 1);
  }

  let eliminated: Player | null = null;
  for (const [targetId, count] of tally.entries()) {
    if (count >= threshold) {
      const p = game.players[targetId];
      if (p && p.alive) {
        eliminated = p;
        break;
      }
    }
  }

  if (!eliminated && tally.size > 0) {
    const sorted = Array.from(tally.entries()).sort((a, b) => b[1] - a[1]);
    const [top, runnerUp] = sorted;
    if (runnerUp !== undefined && top?.[1] === runnerUp[1]) {
      eliminated = null;
    } else {
      const p = game.players[top?.[0] ?? ""];
      if (p && p.alive) eliminated = p;
    }
  }

  if (eliminated) {
    const out = eliminated;
    await updateGame(guildId, (g) => {
      const entry = g.players[out.userId];
      if (entry === undefined) throw new Error(`mafia game has no player ${out.userId}`);
      entry.alive = false;
      g.history.push(`Day ${g.day}: ${out.tag} (${out.role}) eliminated.`);
    });
    await postToThread(client, game, { embeds: [eliminatedEmbed(eliminated, game)] });
  } else {
    await postToThread(client, game, {
      content: "🗳️ No majority reached. The day ends without an elimination.",
    });
  }

  const updated = await loadGame(guildId);
  if (!updated) return;

  const winner = checkWin(updated);
  if (winner) {
    await endGame(client, guildId, winner);
    return;
  }

  await startNight(client, guildId);
}

export async function startNight(client: Client, guildId: string): Promise<void> {
  const game = await updateGame(guildId, (g) => {
    g.phase = "night";
    g.nightActions = [];
    g.phaseDeadline = new Date(Date.now() + NIGHT_MS).toISOString();
  });
  if (!game) return;

  await postToThread(client, game, { embeds: [nightEmbed(game)] });
  await sendNightActionDms(client, game);
  armNightTimer(client, guildId, NIGHT_MS);
}

export async function resolveNight(client: Client, guildId: string): Promise<void> {
  const game = await loadGame(guildId);
  if (!game || game.phase !== "night") return;
  const claim = `${guildId}:night`;
  if (resolving.has(claim)) return;
  resolving.add(claim);
  try {
    clearTimer(nightTimers, guildId);
    await resolveClaimedNight(client, guildId, game);
  } finally {
    resolving.delete(claim);
  }
}

async function resolveClaimedNight(client: Client, guildId: string, game: MafiaGame): Promise<void> {
  const killAction = game.nightActions.find((a) => a.kind === "kill");
  const saveAction = game.nightActions.find((a) => a.kind === "save");

  let killed: Player | null = null;
  let savedMessage = false;

  if (killAction) {
    const target = game.players[killAction.targetId];
    if (target && target.alive) {
      if (saveAction && saveAction.targetId === killAction.targetId) {
        savedMessage = true;
      } else {
        killed = target;
      }
    }
  }

  if (killed) {
    const victim = killed;
    await updateGame(guildId, (g) => {
      const entry = g.players[victim.userId];
      if (entry === undefined) throw new Error(`mafia game has no player ${victim.userId}`);
      entry.alive = false;
      g.history.push(`Night ${g.day}: ${victim.tag} (${victim.role}) killed.`);
    });
  }

  await postToThread(client, game, { embeds: [nightResultEmbed(killed, savedMessage)] });

  const updated = await loadGame(guildId);
  if (!updated) return;

  const winner = checkWin(updated);
  if (winner) {
    await endGame(client, guildId, winner);
    return;
  }

  await startDay(client, guildId);
}

export async function endGame(client: Client, guildId: string, winner: "town" | "mafia"): Promise<void> {
  clearTimer(dayTimers, guildId);
  clearTimer(nightTimers, guildId);

  const game = await updateGame(guildId, (g) => {
    g.phase = "finished";
    g.history.push(`Game ended: ${winner} wins on day ${g.day}.`);
  });
  if (!game) return;

  await postToThread(client, game, { embeds: [winEmbed(winner, game)] });
}

export function cancelTimers(guildId: string): void {
  clearTimer(dayTimers, guildId);
  clearTimer(nightTimers, guildId);
  clearTimer(lobbyTimers, guildId);
}

export async function rearmMafiaTimers(client: Client): Promise<void> {
  const remaining = (iso: string | null, fallback: number) =>
    iso === null ? fallback : Math.max(0, new Date(iso).getTime() - Date.now());

  for (const game of await listPersistedGames()) {
    const { guildId } = game;
    if (game.phase === "lobby") {
      const { armLobbyExpiry } = await import("../commands/mafia.ts");
      armLobbyExpiry(client, game, remaining(game.lobbyExpiresAt, 0));
    } else if (game.phase === "day") {
      const ms = remaining(game.phaseDeadline, DAY_MS);
      if (ms === 0) void resolveDay(client, guildId);
      else armDayTimer(client, guildId, ms);
    } else if (game.phase === "night") {
      const ms = remaining(game.phaseDeadline, NIGHT_MS);
      if (ms === 0) void resolveNight(client, guildId);
      else armNightTimer(client, guildId, ms);
    }
  }
}

function clearTimer(map: Map<string, ReturnType<typeof setTimeout>>, key: string): void {
  const t = map.get(key);
  if (t !== undefined) {
    clearTimeout(t);
    map.delete(key);
  }
}

export async function checkNightComplete(client: Client, guildId: string): Promise<void> {
  const game = await loadGame(guildId);
  if (!game || game.phase !== "night") return;

  const aliveMafia = aliveByRole(game, "mafia");
  const aliveDoctor = aliveByRole(game, "doctor");

  const mafiaVoted = aliveMafia.every((p) =>
    game.nightActions.some((a) => a.actorId === p.userId && a.kind === "kill"),
  );
  const doctorSaved =
    aliveDoctor.length === 0 ||
    aliveDoctor.every((p) => game.nightActions.some((a) => a.actorId === p.userId && a.kind === "save"));

  if (mafiaVoted && doctorSaved) {
    await resolveNight(client, guildId);
  }
}
