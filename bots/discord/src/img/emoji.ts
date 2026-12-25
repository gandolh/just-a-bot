import { readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";

const dir = new URL("svg/", import.meta.resolve("@discordapp/twemoji"));

/** An emoji's code points as Twemoji's file names join them, without the variation selectors. */
const keyOf = (codePoints: string[]) => codePoints.filter((code) => code !== "fe0f" && code !== "fe0e").join("-");

// Twemoji keeps the selector in the names of some joined emoji and drops it from others, and people type both forms.
const files = new Map(readdirSync(dir).map((file) => [keyOf(file.replace(".svg", "").split("-")), file]));

// The signs ©, ® and ™ stay with the fonts: Twemoji draws them in a dark grey that a card's background hides.
for (const sign of ["a9", "ae", "2122"]) files.delete(sign);

/** The drawing of an emoji as a data URI, or undefined when Twemoji has none. */
export async function emojiPicture(emoji: string): Promise<string | undefined> {
  const file = files.get(keyOf(Array.from(emoji, (character) => character.codePointAt(0)?.toString(16) ?? "")));
  if (!file) return undefined;
  return `data:image/svg+xml;base64,${await readFile(new URL(file, dir), "base64")}`;
}
