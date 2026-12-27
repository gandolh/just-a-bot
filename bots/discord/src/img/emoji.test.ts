import { test } from "node:test";
import assert from "node:assert/strict";
import { Resvg } from "@resvg/resvg-js";
import { renderToPng } from "./render.ts";
import { cardTemplate } from "./templates/card.ts";
import { memeTemplate } from "./templates/meme.ts";

const TITLE = "#e2e8f0";

/** How many pixels of a picture have each colour, by its hex code. */
async function coloursOf(picture: Promise<Buffer>): Promise<Map<string, number>> {
  const png = await picture;
  const [width, height] = [png.readUInt32BE(16), png.readUInt32BE(20)];
  const { pixels } = new Resvg(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
      `<image width="${width}" height="${height}" href="data:image/png;base64,${png.toString("base64")}"/></svg>`,
  ).render();
  const found = new Map<string, number>();
  for (let at = 0; at < pixels.length; at += 4) {
    const colour = `#${pixels.toString("hex", at, at + 3)}`;
    found.set(colour, (found.get(colour) ?? 0) + 1);
  }
  return found;
}

const card = (title: string) => renderToPng(cardTemplate({ title, body: "At eight." }), { width: 600 });

// The colours are the ones Twemoji fills these drawings with. `never` is a colour that shows only when the emoji falls
// apart into the ones it is made of, or comes from the wrong place.
const kinds: { name: string; emoji: string; colours: string[]; never?: string }[] = [
  { name: "one code point", emoji: "🍿", colours: ["#da2f47", "#e1e8ed"] },
  { name: "a flag", emoji: "🇮🇹", colours: ["#009246", "#ce2b37"], never: "#3b88c3" },
  { name: "a family", emoji: "👨‍👩‍👧‍👦", colours: ["#3b88c3"], never: "#ffdc5d" },
  { name: "a skin tone", emoji: "👍🏽", colours: ["#d4ab88"], never: "#ffdb5e" },
  { name: "a heart with its variation selector", emoji: "\u2764\uFE0F", colours: ["#dd2e44"] },
  { name: "a heart without it", emoji: "\u2764", colours: ["#dd2e44"] },
  { name: "a sun with the selector for plain text", emoji: "\u2600\uFE0E", colours: ["#ffac33"] },
  { name: "a digit on a key", emoji: "1\uFE0F\u20E3", colours: ["#3b88c3"], never: TITLE },
  { name: "a joined emoji whose file has the selector", emoji: "🏴\u200D☠\uFE0F", colours: ["#e6e7e8"] },
  { name: "the same one typed without it", emoji: "🏴\u200D☠", colours: ["#e6e7e8"] },
  { name: "a joined emoji whose file has none", emoji: "👁\uFE0F\u200D🗨\uFE0F", colours: ["#31373d"] },
  { name: "a copyright sign in the title's colour", emoji: "\u00A9\uFE0F", colours: [TITLE], never: "#31373d" },
];

for (const { name, emoji, colours, never } of kinds) {
  test(`a card draws ${name}`, async () => {
    const found = await coloursOf(card(emoji));
    for (const colour of colours) assert.ok((found.get(colour) ?? 0) > 20, `${colour} is in the picture`);
    if (never) assert.equal(found.get(never) ?? 0, 0, `${never} is not`);
  });
}

test("a meme's caption draws its emoji", async () => {
  const meme = memeTemplate({ top: "It works 😂", bottom: "Ship it", template: "classic" });
  const found = await coloursOf(renderToPng(meme, { width: 600, height: 600 }));
  assert.ok((found.get("#ffcc4d") ?? 0) > 20);
});

test("a picture is read without a request", async (t) => {
  t.mock.method(globalThis, "fetch", () => Promise.reject(new Error("no request leaves the bot")));
  const found = await coloursOf(card("🍿"));
  assert.ok((found.get("#da2f47") ?? 0) > 20);
});

const missing = [
  { name: "a flag of no country", emoji: "🇽🇽" },
  { name: "a code point without a drawing", emoji: "\u{1FAFF}" },
  { name: "a private code point", emoji: "\u{10FFFD}" },
];

for (const { name, emoji } of missing) {
  test(`${name} stays an empty box, beside an emoji that is drawn`, async () => {
    const alone = await coloursOf(card(emoji));
    assert.ok((alone.get(TITLE) ?? 0) > 20, "the box has the title's colour");

    const beside = await coloursOf(card(`${emoji} 🍿`));
    assert.ok((beside.get(TITLE) ?? 0) > 20, "the box is still there");
    assert.ok((beside.get("#da2f47") ?? 0) > 20, "the popcorn is drawn");
  });
}

const LETTER = "#3b88c3";
const BODY = "#94a3b8";

/** How many pixels of a card with nothing but these two texts have each colour. */
const cardOf = (title: string, body: string) => coloursOf(renderToPng(cardTemplate({ title, body }), { width: 600 }));

test("flag letters that stand apart are all drawn", async () => {
  const [l, o, lol] = [await cardOf("🇱", ""), await cardOf("🇴", ""), await cardOf("🇱 🇴 🇱", "")];
  assert.equal(lol.get(TITLE) ?? 0, 0, "no box");
  const [drawn, wanted] = [lol.get(LETTER) ?? 0, 2 * (l.get(LETTER) ?? 0) + (o.get(LETTER) ?? 0)];
  assert.ok(Math.abs(drawn - wanted) < wanted * 0.05, `${drawn} pixels of letters, three alone have ${wanted}`);
});

test("a flag letter leaves the flag after it whole", async () => {
  const found = await cardOf("🇱 🇮🇹", "");
  for (const colour of [LETTER, "#009246", "#ce2b37"]) assert.ok((found.get(colour) ?? 0) > 20, `${colour} is there`);
  assert.equal(found.get(TITLE) ?? 0, 0, "no box");

  const twice = await cardOf("🇱 🇮🇹 🇴 🇫🇷", "");
  assert.equal(twice.get(TITLE) ?? 0, 0, "no box with two letters and two flags either");
});

test("a flag letter in the title and another in the body are both drawn", async () => {
  const [alone, both] = [await cardOf("🇨", ""), await cardOf("🇨", "🇩")];
  assert.equal(both.get(TITLE) ?? 0, 0, "no box in the title");
  assert.equal(both.get(BODY) ?? 0, 0, "no box in the body");
  assert.ok((both.get(LETTER) ?? 0) > (alone.get(LETTER) ?? 0) + 20, "the body's letter is there");
});

test("an arrow that a font has stays with the font, beside a flag letter too", async () => {
  const found = await cardOf("↔", "🇩 🇪");
  assert.ok((found.get(TITLE) ?? 0) > 20, "the arrow has the title's colour");
});

// An edge has the title's colour, so these pictures have no other text in it.
test("a dark emoji in a card's body has a light edge", async () => {
  const found = await cardOf("", "✔️");
  assert.ok((found.get(TITLE) ?? 0) > 0, "the edge is there");
  assert.ok((found.get("#31373d") ?? 0) > 20, "the check mark inside is still dark");
});

test("each of the 38 dark emoji has the edge", async () => {
  const dark =
    "🐃 🐈‍⬛ 🐜 🐦‍⬛ 🐾 👣 👾 💣 💲 📞 📿 🔙 🔚 🔛 🔜 🔝 🕶 🕷 🖤 🟰 🪮 🪾 ▪ ◼ ◾ ♟ ♠ ♣ ⚫ ✔ ✖ ✴ ➕ ➖ ➗ ➰ ⬛ 〰".split(
      " ",
    );
  assert.equal(dark.length, 38);
  for (const emoji of dark) assert.ok(((await cardOf(emoji, "")).get(TITLE) ?? 0) > 50, `${emoji} has an edge`);
});

test("no other emoji has one", async () => {
  // A black flag, the darkest skin tone, a brown heart, and the animals whose black forms have an edge.
  for (const emoji of ["🏴", "👍🏿", "💯", "🤎", "🐈", "🐦", "🎉"])
    assert.equal((await cardOf(emoji, "")).get(TITLE) ?? 0, 0, `${emoji} has none`);
});

test("the edge is 2 units wide and stays inside the emoji's place", async () => {
  // At the title's 40 pixels, a unit of the wider view box is one pixel. The large square is 36 units wide with corners
  // of 4, the small one 14 with corners of 1. The library blends the pixels of a corner, so a few are missing.
  const squares = [
    { emoji: "⬛", inside: 1282, edge: 287 },
    { emoji: "▪", inside: 195, edge: 121 },
  ];
  for (const { emoji, inside, edge } of squares) {
    const found = await cardOf(emoji, "");
    const [dark, light] = [found.get("#31373d") ?? 0, found.get(TITLE) ?? 0];
    assert.ok(dark <= inside && dark > inside * 0.85, `${emoji}: ${dark} dark pixels of ${inside}`);
    assert.ok(light <= edge && light > edge * 0.85, `${emoji}: ${light} pixels of edge of ${edge}`);
  }
});

test("a line in a drawing doesn't colour the edge", async () => {
  const style = { display: "flex", fontFamily: "Inter", fontSize: 160 };
  const comb = await coloursOf(renderToPng({ type: "div", props: { style, children: "🪮" } }, { width: 200 }));
  // The comb's grey line is about 16 square units, of 16 pixels each here.
  assert.ok((comb.get("#7a8891") ?? 0) < 256, "no more grey than the line itself has");
  assert.ok((comb.get(TITLE) ?? 0) > 1000, "the edge is light");
});
