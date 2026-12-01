import { Client, Events, GatewayIntentBits, type Interaction, type Message, Partials } from "discord.js";
import { flushPendingWrites, logger } from "@bots/shared";
import { env } from "./env.ts";
import { commands, contextMenuCommands } from "./commands/index.ts";
import { handleBlackjackButton } from "./commands/blackjack.ts";
import { handleBlackjack2Button } from "./commands/blackjack2.ts";
import { handleDice2Button } from "./commands/dice2.ts";
import { handleSlotsButton } from "./commands/slots.ts";
import { handleWordleMessage, hasWordleGame } from "./commands/wordle.ts";
import { handleHangmanMessage, hasHangmanGame } from "./commands/hangman.ts";
import { handleTicTacToeButton } from "./commands/tictactoe.ts";
import { handleQuoteListButton } from "./commands/quote.ts";
import { tickReminders, tickBirthdays } from "./reminders/tick.ts";
import { tickCrier } from "./rpg/crier.ts";
import { flushAllWorlds } from "./rpg/world.ts";
import { handleTriviaButton } from "./commands/trivia.ts";
import { handleRpgButton } from "./commands/rpg-buttons.ts";
import { handleMafiaButton } from "./commands/mafia.ts";
import { handleConnectFourButton } from "./commands/connect-four.ts";
import { rearmMafiaTimers } from "./mafia/phases.ts";
import { startJukeboxLink, type JukeboxLink } from "./jukebox/link.ts";
import { drainStores } from "./drain.ts";
import { clientCacheOptions } from "./client-cache.ts";
import { discordHost } from "./jukebox/speaker.ts";

const log = logger.scoped("discord");

process.on("unhandledRejection", (reason) => log.error("Unhandled promise rejection", reason));

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.GuildVoiceStates,
  ],
  partials: [Partials.Channel],
  ...clientCacheOptions,
  allowedMentions: { parse: ["users"], repliedUser: true },
});

let jukebox: JukeboxLink | null = null;

client.once(Events.ClientReady, (c) => {
  log.info(`Logged in as ${c.user.tag}`);
  jukebox = startJukeboxLink(discordHost(c));
  rearmMafiaTimers(c).catch((err) => log.error("rearmMafiaTimers failed", err));
});

client.on(Events.Error, (err) => log.error("Client error", err));

client.on(Events.InteractionCreate, (interaction) => {
  handleInteraction(interaction).catch((err: unknown) => log.error("Client error", err));
});

async function handleInteraction(interaction: Interaction): Promise<void> {
  if (interaction.isButton() || interaction.isStringSelectMenu() || interaction.isModalSubmit()) {
    if (interaction.customId.startsWith("rpg:")) {
      try {
        await handleRpgButton(interaction);
      } catch (err) {
        log.error("RPG interaction failed", err);
      }
      return;
    }
  }

  if (interaction.isButton()) {
    if (interaction.customId.startsWith("bj2:")) {
      try {
        await handleBlackjack2Button(interaction);
      } catch (err) {
        log.error("Blackjack 2P button failed", err);
      }
    } else if (interaction.customId.startsWith("bj:")) {
      try {
        await handleBlackjackButton(interaction);
      } catch (err) {
        log.error("Blackjack button failed", err);
      }
    } else if (interaction.customId.startsWith("dice2:")) {
      try {
        await handleDice2Button(interaction);
      } catch (err) {
        log.error("Dice 2P button failed", err);
      }
    } else if (interaction.customId.startsWith("slots:")) {
      try {
        await handleSlotsButton(interaction);
      } catch (err) {
        log.error("Slots button failed", err);
      }
    } else if (interaction.customId.startsWith("ttt:")) {
      try {
        await handleTicTacToeButton(interaction);
      } catch (err) {
        log.error("Tic-tac-toe button failed", err);
      }
    } else if (interaction.customId.startsWith("quote:list:")) {
      try {
        await handleQuoteListButton(interaction);
      } catch (err) {
        log.error("Quote list button failed", err);
      }
    } else if (interaction.customId.startsWith("trv:")) {
      try {
        await handleTriviaButton(interaction);
      } catch (err) {
        log.error("Trivia button failed", err);
      }
    } else if (interaction.customId.startsWith("maf:")) {
      try {
        await handleMafiaButton(interaction);
      } catch (err) {
        log.error("Mafia button failed", err);
      }
    } else if (interaction.customId.startsWith("c4:")) {
      try {
        await handleConnectFourButton(interaction);
      } catch (err) {
        log.error("Connect Four button failed", err);
      }
    }
    return;
  }

  if (interaction.isMessageContextMenuCommand()) {
    const cmd = contextMenuCommands.get(interaction.commandName);
    if (!cmd) return;
    try {
      await cmd.execute(interaction);
    } catch (err) {
      log.error(`Context menu command ${interaction.commandName} failed`, err);
      const message = "Something went wrong running that command.";
      if (interaction.deferred || interaction.replied) {
        await interaction.followUp({ content: message, ephemeral: true }).catch(() => {});
      } else {
        await interaction.reply({ content: message, ephemeral: true }).catch(() => {});
      }
    }
    return;
  }

  if (interaction.isAutocomplete()) {
    const command = commands.get(interaction.commandName);
    if (command?.autocomplete) {
      try {
        await command.autocomplete(interaction);
      } catch (err) {
        log.error(`Autocomplete ${interaction.commandName} failed`, err);
      }
    }
    return;
  }

  if (!interaction.isChatInputCommand()) return;

  const command = commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (err) {
    log.error(`Command ${interaction.commandName} failed`, err);
    const message = "Something went wrong running that command.";
    if (interaction.deferred || interaction.replied) {
      await interaction.followUp({ content: message, ephemeral: true }).catch(() => {});
    } else {
      await interaction.reply({ content: message, ephemeral: true }).catch(() => {});
    }
  }
}

client.on(Events.MessageCreate, (message) => {
  handleMessage(message).catch((err: unknown) => log.error("Client error", err));
});

async function handleMessage(message: Message): Promise<void> {
  if (message.author.bot) return;

  if (message.channel.isThread()) {
    if (hasWordleGame(message.channelId)) {
      try {
        await handleWordleMessage(message);
      } catch (err) {
        log.error("Wordle message handler failed", err);
      }
      return;
    }
    if (hasHangmanGame(message.channelId)) {
      try {
        await handleHangmanMessage(message);
      } catch (err) {
        log.error("Hangman message handler failed", err);
      }
      return;
    }
  }
}
await client.login(env.DISCORD_TOKEN);

const reminderTimer = setInterval(() => {
  tickReminders(client).catch((err) => log.error("tickReminders failed", err));
  tickBirthdays(client).catch((err) => log.error("tickBirthdays failed", err));
}, 60_000);

const crierTimer = setInterval(() => {
  tickCrier(client).catch((err) => log.error("tickCrier failed", err));
}, 20_000);

let shuttingDown = false;
const SHUTDOWN_FLUSH_MS = 3_000;
const shutdown = async (signal: string) => {
  if (shuttingDown) return;
  shuttingDown = true;
  log.info(`Received ${signal}, shutting down…`);
  clearInterval(reminderTimer);
  clearInterval(crierTimer);
  const flushed = Promise.all([
    drainStores({ "RPG worlds": flushAllWorlds, "pending writes": flushPendingWrites }),
    jukebox?.stop().catch((err) => log.error("Stopping the Jukebox failed", err)),
  ]);
  const timedOut = new Promise<"timeout">((resolve) => setTimeout(() => resolve("timeout"), SHUTDOWN_FLUSH_MS));
  if ((await Promise.race([flushed, timedOut])) === "timeout") {
    log.error(`State flush still running after ${SHUTDOWN_FLUSH_MS} ms; exiting anyway`);
  }
  await client.destroy().catch(() => {});
  process.exit(0);
};
process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));
