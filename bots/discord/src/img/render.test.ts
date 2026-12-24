import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { ChatInputCommandInteraction } from "discord.js";
import { img } from "../commands/img.ts";

/** The code points a TrueType file maps to a glyph, read from its cmap subtables of format 4 and 12. */
function charactersOf(file: string): Set<number> {
  const font = readFileSync(new URL(`fonts/${file}`, import.meta.url));
  let cmap = 0;
  for (let table = 0; table < font.readUInt16BE(4); table++) {
    const record = 12 + table * 16;
    if (font.toString("latin1", record, record + 4) === "cmap") cmap = font.readUInt32BE(record + 8);
  }
  const found = new Set<number>();
  for (let subtable = 0; subtable < font.readUInt16BE(cmap + 2); subtable++) {
    const at = cmap + font.readUInt32BE(cmap + 4 + subtable * 8 + 4);
    const format = font.readUInt16BE(at);
    if (format === 12) {
      for (let group = 0; group < font.readUInt32BE(at + 12); group++) {
        const start = font.readUInt32BE(at + 16 + group * 12);
        const end = font.readUInt32BE(at + 20 + group * 12);
        for (let code = start; code <= end; code++) found.add(code);
      }
    }
    if (format === 4) {
      const segments = font.readUInt16BE(at + 6) / 2;
      for (let segment = 0; segment < segments; segment++) {
        const end = font.readUInt16BE(at + 14 + segment * 2);
        const start = font.readUInt16BE(at + 16 + (segments + segment) * 2);
        for (let code = start; code <= end && code !== 0xffff; code++) found.add(code);
      }
    }
  }
  return found;
}

for (const file of ["Inter-Regular.ttf", "Inter-Bold.ttf"]) {
  test(`${file} has the Romanian letters`, () => {
    const characters = charactersOf(file);
    const missing = [..."ăâîșțĂÂÎȘȚ"].filter((letter) => !characters.has(letter.codePointAt(0) ?? 0));
    assert.deepEqual(missing, []);
  });
}

async function sizeOfCard(t: TestContext, title: string, body: string): Promise<[number, number]> {
  let form: FormData | undefined;
  t.mock.method(globalThis, "fetch", async (_url: string, init: { body: FormData }) => {
    form = init.body;
    return new Response(null, { status: 200 });
  });
  const options: Record<string, string> = { title, body };
  await img.execute({
    applicationId: "app",
    token: "token",
    user: { tag: "ana" },
    options: { getSubcommand: () => "card", getString: (name: string) => options[name] },
    deferReply: async () => {},
    editReply: async () => {},
  } as unknown as ChatInputCommandInteraction);

  const png = Buffer.from(await (form?.get("files[0]") as Blob).arrayBuffer());
  return [png.readUInt32BE(16), png.readUInt32BE(20)];
}

test("a short card is 600 by 340", async (t) => {
  assert.deepEqual(await sizeOfCard(t, "Game night", "At eight."), [600, 340]);
});

test("a card with the longest title and body grows to hold them", async (t) => {
  const [width, height] = await sizeOfCard(t, "word ".repeat(24), "word ".repeat(60));
  assert.equal(width, 600);
  assert.ok(height > 340, `the card is ${height} high`);
});

test("a word too long for a line breaks onto more lines", async (t) => {
  const [, height] = await sizeOfCard(t, "a".repeat(120), "At eight.");
  assert.ok(height > 340, `the card is ${height} high`);
});
