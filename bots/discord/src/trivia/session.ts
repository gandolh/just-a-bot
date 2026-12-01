import type { ChatInputCommandInteraction } from "discord.js";

export interface TriviaSession {
  id: string;
  channelId: string;
  messageId: string;
  question: string;
  options: string[];
  correctIdx: number;
  category: string;
  difficulty: "easy" | "medium" | "hard";
  startedAt: number;
  expiresAt: number;
  winner: string | null;
  interaction: ChatInputCommandInteraction;
}

export const sessions = new Map<string, TriviaSession>();
