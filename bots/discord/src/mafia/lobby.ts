import type { ThreadChannel } from "discord.js";
import { deleteGame, loadGame, updateGame } from "./store.ts";
import type { MafiaGame } from "./store.ts";
import { assignRoles, checkWin } from "./roles.ts";
import { gameStartedEmbed, joinButton, lobbyEmbed } from "./render.ts";
import { armLobbyTimer, clearLobbyTimer, startDay } from "./phases.ts";
import { sendRoleDms } from "./dm.ts";

export const MIN_PLAYERS = 5;

export function armLobbyExpiry(client: import("discord.js").Client, game: MafiaGame, ms: number): void {
  armLobbyTimer(game.guildId, ms, () => void lobbyExpire(client, game.guildId, game.createdAt));
}

async function lobbyExpire(client: import("discord.js").Client, guildId: string, createdAt: string): Promise<void> {
  const game = await loadGame(guildId);
  if (!game || game.phase !== "lobby" || game.createdAt !== createdAt) return;

  const count = Object.keys(game.players).length;
  if (count < MIN_PLAYERS) {
    await deleteGame(guildId);
    try {
      const thread = (await client.channels.fetch(game.threadId)) as ThreadChannel | null;
      if (thread && thread.isSendable()) {
        await thread.send({
          content: `❌ Lobby expired with only ${count}/${MIN_PLAYERS} players. Game cancelled.`,
        });
      }
    } catch {
      // thread gone
    }
    return;
  }

  await launchGame(client, guildId);
}

const launching = new Set<string>();

export function isLaunching(guildId: string): boolean {
  return launching.has(guildId);
}

export async function launchGame(client: import("discord.js").Client, guildId: string): Promise<void> {
  const game = await loadGame(guildId);
  if (!game || game.phase !== "lobby" || launching.has(guildId)) return;
  launching.add(guildId);
  try {
    clearLobbyTimer(guildId);
    await launchClaimedGame(client, guildId, game);
  } finally {
    launching.delete(guildId);
  }
}

async function launchClaimedGame(client: import("discord.js").Client, guildId: string, game: MafiaGame): Promise<void> {
  const players = Object.values(game.players);
  assignRoles(players);

  await updateGame(guildId, (g) => {
    for (const p of players) {
      const entry = g.players[p.userId];
      if (entry === undefined) throw new Error(`mafia game has no player ${p.userId}`);
      entry.role = p.role;
    }
  });

  const updated = await loadGame(guildId);
  if (!updated) return;

  const failed = await sendRoleDms(client, updated);
  if (failed.length > 0) {
    try {
      const thread = (await client.channels.fetch(updated.threadId)) as ThreadChannel | null;
      if (thread && thread.isSendable()) {
        const mentions = failed.map((id) => `<@${id}>`).join(", ");
        await thread.send({
          content: `⚠️ Could not DM the following players (DMs likely closed): ${mentions}. They have been removed from the game.`,
        });
      }
    } catch {
      // ignore
    }

    await updateGame(guildId, (g) => {
      for (const uid of failed) {
        delete g.players[uid];
      }
    });

    const afterRemoval = await loadGame(guildId);
    if (!afterRemoval) return;
    const remaining = Object.keys(afterRemoval.players).length;
    if (remaining < MIN_PLAYERS) {
      await deleteGame(guildId);
      try {
        const thread = (await client.channels.fetch(afterRemoval.threadId)) as ThreadChannel | null;
        if (thread && thread.isSendable()) {
          await thread.send({ content: `❌ Not enough players after removing DM-closed users. Game cancelled.` });
        }
      } catch {
        // ignore
      }
      return;
    }
  }

  const finalGame = await loadGame(guildId);
  if (!finalGame) return;

  try {
    const thread = (await client.channels.fetch(finalGame.threadId)) as ThreadChannel | null;
    if (thread && thread.isSendable()) {
      await thread.send({ embeds: [gameStartedEmbed(finalGame)] });
    }
  } catch {
    // ignore
  }

  const win = checkWin(finalGame);
  if (win) {
    const { endGame } = await import("../mafia/phases.ts");
    await endGame(client, guildId, win);
    return;
  }

  await startDay(client, guildId);
}

export async function refreshLobbyMessage(client: import("discord.js").Client, guildId: string): Promise<void> {
  const game = await loadGame(guildId);
  if (!game || game.phase !== "lobby") return;

  try {
    const thread = (await client.channels.fetch(game.threadId)) as ThreadChannel | null;
    if (!thread || !thread.isSendable()) return;

    const messages = await thread.messages.fetch({ limit: 10 });
    const lobbyMsg = messages.find((m) => m.author.id === client.user?.id && m.components.length > 0);
    if (lobbyMsg) {
      await lobbyMsg.edit({ embeds: [lobbyEmbed(game)], components: [joinButton(guildId)] });
    }
  } catch {
    // ignore
  }
}
