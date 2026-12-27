import { readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";

const dir = new URL("svg/", import.meta.resolve("@discordapp/twemoji"));

/** An emoji's code points as Twemoji's file names join them, without the variation selectors. */
const keyOf = (codePoints: string[]) => codePoints.filter((code) => code !== "fe0f" && code !== "fe0e").join("-");

// Twemoji keeps the selector in the names of some joined emoji and drops it from others, and people type both forms.
const files = new Map(readdirSync(dir).map((file) => [keyOf(file.replace(".svg", "").split("-")), file]));

// The signs ©, ® and ™ stay with the fonts: Twemoji draws them in a dark grey that a card's background hides.
for (const sign of ["a9", "ae", "2122"]) files.delete(sign);

const keyOfText = (emoji: string) =>
  keyOf(Array.from(emoji, (character) => character.codePointAt(0)?.toString(16) ?? ""));

// At least nine tenths of each of these drawings has a contrast below 2:1 with every colour of a card's background, from
// #1a1a2e to #0f3460. On the lighter end alone, people with the darkest skin tone would pass too. Flags stay out: they
// have shapes people know.
const dark = new Set(
  "🐃 🐈‍⬛ 🐜 🐦‍⬛ 🐾 👣 👾 💣 💲 📞 📿 🔙 🔚 🔛 🔜 🔝 🕶 🕷 🖤 🟰 🪮 🪾 ▪ ◼ ◾ ♟ ♠ ♣ ⚫ ✔ ✖ ✴ ➕ ➖ ➗ ➰ ⬛ 〰"
    .split(" ")
    .map(keyOfText),
);

/** The drawing with a light edge: its own shapes once more underneath, with a line that shows 2 units around them. */
function withEdge(svg: string): string {
  const shapes = svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>"));
  // The copy takes the edge's colour everywhere. A shape without a fill keeps that: it is a line and no surface.
  const under = shapes.replace(/ (fill|stroke)="(?!none)[^"]*"/g, "");
  const line = 'fill="#e2e8f0" stroke="#e2e8f0" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 40 40"><g ${line}>${under}</g>${shapes}</svg>`;
}

/** The drawing of an emoji as a data URI, or undefined when Twemoji has none. */
export async function emojiPicture(emoji: string): Promise<string | undefined> {
  const key = keyOfText(emoji);
  const file = files.get(key);
  if (!file) return undefined;
  const svg = await readFile(new URL(file, dir), "utf8");
  return `data:image/svg+xml;base64,${Buffer.from(dark.has(key) ? withEdge(svg) : svg).toString("base64")}`;
}

const characters = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const startsWithFlagLetter = /^\p{Regional_Indicator}/u;
const loneLetterBeforeFlag =
  /(?<!\p{Regional_Indicator})((?:\p{Regional_Indicator}{2})*\p{Regional_Indicator}\s+)(?=\p{Regional_Indicator}{2})/gu;

const isElement = (part: unknown): part is { props?: { children?: unknown } } =>
  typeof part === "object" && part !== null;

function mapTexts(part: unknown, change: (text: string) => string): unknown {
  if (typeof part === "string") return change(part);
  if (Array.isArray(part)) return part.map((child) => mapTexts(child, change));
  if (!isElement(part)) return part;
  return { ...part, props: { ...part.props, children: mapTexts(part.props?.children, change) } };
}

/**
 * The drawings of a tree's flags and single flag letters, by the piece of text each one stands for, and the tree to
 * draw them in. Satori pairs up letters that stand apart, so it can't be left to ask for them.
 */
export async function withFlags(tree: unknown): Promise<{ tree: unknown; pictures: Record<string, string> }> {
  const flags = new Set<string>();
  const ready = mapTexts(tree, (text) => {
    for (const { segment } of characters.segment(text)) if (startsWithFlagLetter.test(segment)) flags.add(segment);
    // Satori's line breaker counts the letters across a space too, and would cut the flag in two. A zero-width space
    // starts the count again.
    return text.replace(loneLetterBeforeFlag, "$1\u200B");
  });

  const pictures: Record<string, string> = {};
  for (const flag of flags) {
    const picture = await emojiPicture(flag);
    if (picture) pictures[flag] = picture;
  }
  return { tree: ready, pictures };
}
