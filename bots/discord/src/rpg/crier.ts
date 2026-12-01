import type { Client } from "discord.js";
import { logger } from "@bots/shared";
import { drainCrierQueues } from "./world.ts";

const log = logger.scoped("rpg-crier");

export interface CrierMessage {
  content: string;
  allowedMentions: { parse: [] };
}

export function crierMessage(lines: readonly string[]): CrierMessage {
  return { content: `📜 **Town crier**\n${lines.join("\n")}`, allowedMentions: { parse: [] } };
}

export async function tickCrier(client: Client): Promise<void> {
  const batches = await drainCrierQueues();
  for (const batch of batches) {
    try {
      const ch = await client.channels.fetch(batch.channelId);
      if (ch && ch.isTextBased() && "send" in ch) {
        const lines = batch.lines.slice(-8);
        await (ch as { send(msg: CrierMessage): Promise<unknown> }).send(crierMessage(lines));
      }
    } catch (err) {
      log.error(`Failed to post crier for guild ${batch.guildId}`, err);
    }
  }
}
