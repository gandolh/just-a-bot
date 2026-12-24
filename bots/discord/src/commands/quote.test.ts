import { test, type TestContext } from "node:test";
import { rm } from "node:fs/promises";
import assert from "node:assert/strict";
import {
  ChannelType,
  PermissionsBitField,
  type Channel,
  type ChatInputCommandInteraction,
  type EmbedBuilder,
  type MessageContextMenuCommandInteraction,
} from "discord.js";
import { appendQuote } from "../quotes/store.ts";
import { canQuoteFrom, quote, saveQuoteMenu } from "./quote.ts";

const READ = [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.ReadMessageHistory];
const MEMBER = "100000000000000009";

function channel(type: ChannelType, perms: bigint[] | null, threadMembers: string[] = []) {
  let memberFetches = 0;
  const fake = {
    type,
    isDMBased: () => false,
    isTextBased: () => true,
    permissionsFor: () => (perms ? new PermissionsBitField(perms) : null),
    members: {
      fetch: async ({ member }: { member: string }) => {
        memberFetches += 1;
        if (!threadMembers.includes(member)) throw new Error("Unknown Member");
        return { id: member };
      },
    },
  };
  return { channel: fake as unknown as Channel, fetches: () => memberFetches };
}

test("a channel the member can read is quotable; one they cannot is not", async () => {
  assert.equal(await canQuoteFrom(channel(ChannelType.GuildText, READ).channel, MEMBER), true);
  assert.equal(
    await canQuoteFrom(channel(ChannelType.GuildText, [PermissionsBitField.Flags.ViewChannel]).channel, MEMBER),
    false,
  );
  assert.equal(await canQuoteFrom(channel(ChannelType.GuildText, null).channel, MEMBER), false, "member not in cache");
});

test("a public thread works as before, on the parent permissions alone", async () => {
  const thread = channel(ChannelType.PublicThread, READ);
  assert.equal(await canQuoteFrom(thread.channel, MEMBER), true);
  assert.equal(thread.fetches(), 0);
});

test("a private thread the member is not in is refused, even with the parent readable", async () => {
  assert.equal(await canQuoteFrom(channel(ChannelType.PrivateThread, READ, ["someone-else"]).channel, MEMBER), false);
});

test("a private thread is quotable by its members and by those who manage threads", async () => {
  assert.equal(await canQuoteFrom(channel(ChannelType.PrivateThread, READ, [MEMBER]).channel, MEMBER), true);
  const moderator = channel(ChannelType.PrivateThread, [...READ, PermissionsBitField.Flags.ManageThreads]);
  assert.equal(await canQuoteFrom(moderator.channel, MEMBER), true);
  assert.equal(moderator.fetches(), 0);
});

const GUILD = "quote-footer-test";

async function footerOfRandomQuote(guildId: string): Promise<string | undefined> {
  let footer: string | undefined;
  await quote.execute({
    guildId,
    inGuild: () => true,
    options: { getSubcommand: () => "random" },
    reply: async ({ embeds }: { embeds: EmbedBuilder[] }) => {
      footer = embeds[0]?.data.footer?.text;
    },
  } as unknown as ChatInputCommandInteraction);
  return footer;
}

function removeBookAfter(t: TestContext, guildId: string): void {
  t.after(() => rm(new URL(`../../data/quotes/${guildId}.json`, import.meta.url), { force: true }));
}

test("the footer of a quote names who saved it", async (t) => {
  removeBookAfter(t, GUILD);

  let id = "";
  await saveQuoteMenu.execute({
    guildId: GUILD,
    inGuild: () => true,
    user: { id: MEMBER, tag: "mara" },
    targetMessage: {
      id: "1",
      channelId: "2",
      content: "hello",
      attachments: new Map(),
      author: { id: "3", tag: "dan" },
    },
    reply: async ({ content }: { content: string }) => {
      id = /`(.+)`/.exec(content)?.[1] ?? "";
    },
  } as unknown as MessageContextMenuCommandInteraction);

  assert.equal(await footerOfRandomQuote(GUILD), `— dan · saved by mara · ID: ${id}`);
});

test("a quote saved without the saver's name leaves the saver out of the footer", async (t) => {
  const guildId = `${GUILD}-older`;
  removeBookAfter(t, guildId);
  const older = await appendQuote(guildId, {
    authorId: "3",
    authorTag: "dan",
    content: "hello",
    channelId: "2",
    messageId: "1",
    attachments: [],
    savedBy: MEMBER,
  });

  assert.equal(await footerOfRandomQuote(guildId), `— dan · ID: ${older.id}`);
});
