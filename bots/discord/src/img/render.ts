import satori from "satori";
import { renderAsync } from "@resvg/resvg-js";
import { emojiPicture, withFlags } from "./emoji.ts";
import { fonts } from "./fonts.ts";

export async function renderToPng(
  node: Record<string, unknown>,
  opts: { width: number; height?: number },
): Promise<Buffer> {
  const { tree, pictures } = await withFlags(node);
  // Without a height, satori makes the picture as tall as the tree it draws.
  const svg = await satori(tree as Parameters<typeof satori>[0], {
    ...opts,
    fonts,
    graphemeImages: pictures,
    // Asked only for what no font has. An empty list leaves the empty box.
    loadAdditionalAsset: async (_language, segment) => (await emojiPicture(segment)) ?? [],
  });
  // On a thread of the library's own: a card full of emoji takes seconds, and the Jukebox sends its sound from this one.
  const picture = await renderAsync(svg, { fitTo: { mode: "width", value: opts.width } });
  return picture.asPng();
}
