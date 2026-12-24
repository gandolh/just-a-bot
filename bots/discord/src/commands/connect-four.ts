import {
  type ButtonInteraction,
  type ChatInputCommandInteraction,
  type Message,
  SlashCommandBuilder,
  type User,
} from "discord.js";
import { dropDisc, newC4Game } from "../connect-four/game.ts";
import { chooseMove } from "../connect-four/ai.ts";
import {
  type Match,
  TIMEOUT_MS,
  buildColumnButtons,
  buildEmbed,
  challengeLine,
  currentPlayerId,
  sideName,
} from "../connect-four/view.ts";
import type { Command } from "./types.ts";

const matches = new Map<string, Match>();

const BOT = { id: "bot", displayName: "Bot" };

type Player = Pick<User, "id" | "displayName">;

function finalize(messageId: string, match: Match): void {
  clearTimeout(match.timeoutHandle);
  matches.delete(messageId);
}

function armTurnTimer(messageId: string, match: Match, message: Message): void {
  clearTimeout(match.timeoutHandle);
  match.timeoutHandle = setTimeout(() => void forfeitOnTimeout(messageId, message), TIMEOUT_MS);
}

async function forfeitOnTimeout(messageId: string, message: Message): Promise<void> {
  const active = matches.get(messageId);
  if (!active || active.game.finished) return;
  matches.delete(messageId);
  active.game.finished = true;

  const timedOutDisc = active.game.turn;
  const timedOut = sideName(active, timedOutDisc);
  const winner = sideName(active, timedOutDisc === "R" ? "Y" : "R");
  const statusMsg = `⏱️ ${timedOut} ran out of time. ${winner} wins!`;

  try {
    await message.edit({ embeds: [buildEmbed(active, statusMsg)], components: [] });
  } catch {
    // message may have been deleted
  }
}

export async function handleConnectFourButton(interaction: ButtonInteraction): Promise<void> {
  const match = matches.get(interaction.message.id);
  if (!match) {
    await interaction.reply({ content: "This game has expired.", ephemeral: true });
    return;
  }
  if (match.game.finished) {
    await interaction.reply({ content: "Game already finished.", ephemeral: true });
    return;
  }
  if (interaction.user.id !== currentPlayerId(match)) {
    await interaction.reply({ content: "Not your turn.", ephemeral: true });
    return;
  }

  const col = parseInt(interaction.customId.split(":")[1] ?? "", 10);
  const ok = dropDisc(match.game, col);
  if (!ok) {
    await interaction.reply({ content: "That column is full.", ephemeral: true });
    return;
  }

  if (match.vsBot && !match.game.finished && match.game.turn === "Y") {
    const botCol = chooseMove(match.game);
    if (botCol >= 0) dropDisc(match.game, botCol);
  }

  if (match.game.finished) finalize(interaction.message.id, match);
  else armTurnTimer(interaction.message.id, match, interaction.message);

  const embed = buildEmbed(match);
  const components = match.game.finished ? [] : buildColumnButtons(match.game);
  await interaction.update({ embeds: [embed], components });
}

async function startMatch(
  interaction: ChatInputCommandInteraction,
  red: Player,
  yellow: Player,
  vsBot: boolean,
): Promise<void> {
  const game = newC4Game();
  const match: Match = {
    game,
    redUserId: red.id,
    yellowUserId: yellow.id,
    redName: red.displayName,
    yellowName: yellow.displayName,
    vsBot,
  };

  const embed = buildEmbed(match);
  const line = challengeLine(match);
  const reply = await interaction.reply({
    ...(line ? { content: line, allowedMentions: { users: [yellow.id] } } : {}),
    embeds: [embed],
    components: buildColumnButtons(game),
    withResponse: true,
  });

  const message = reply.resource?.message;
  if (!message) return;

  matches.set(message.id, match);
  armTurnTimer(message.id, match, message);
}

export const connectFour: Command = {
  data: new SlashCommandBuilder().setName("c4").setDescription("Play Connect Four against the bot"),

  async execute(interaction: ChatInputCommandInteraction) {
    await startMatch(interaction, interaction.user, BOT, true);
  },
};

export const connectFour2: Command = {
  data: new SlashCommandBuilder()
    .setName("c42")
    .setDescription("Challenge someone to a game of Connect Four")
    .addUserOption((opt) => opt.setName("opponent").setDescription("The user you want to challenge").setRequired(true)),

  async execute(interaction: ChatInputCommandInteraction) {
    const opponent = interaction.options.getUser("opponent", true);

    if (opponent.id === interaction.user.id) {
      await interaction.reply({ content: "You can't challenge yourself.", ephemeral: true });
      return;
    }
    if (opponent.bot) {
      await interaction.reply({ content: "You can't challenge a bot. Use /c4 to play the bot.", ephemeral: true });
      return;
    }

    await startMatch(interaction, interaction.user, opponent, false);
  },
};
