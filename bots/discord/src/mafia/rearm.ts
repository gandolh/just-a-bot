import type { Client } from "discord.js";
import { listPersistedGames } from "./store.ts";
import { DAY_MS, NIGHT_MS, armDayTimer, armNightTimer, resolveDay, resolveNight } from "./phases.ts";

export async function rearmMafiaTimers(client: Client): Promise<void> {
  const remaining = (iso: string | null, fallback: number) =>
    iso === null ? fallback : Math.max(0, new Date(iso).getTime() - Date.now());

  for (const game of await listPersistedGames()) {
    const { guildId } = game;
    if (game.phase === "lobby") {
      const { armLobbyExpiry } = await import("./lobby.ts");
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
