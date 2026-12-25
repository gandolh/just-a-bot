import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { emojiPicture } from "./emoji.ts";
import { fonts } from "./fonts.ts";

export async function renderToPng(
  node: Record<string, unknown>,
  opts: { width: number; height?: number },
): Promise<Buffer> {
  // Without a height, satori makes the picture as tall as the tree it draws.
  const svg = await satori(node as unknown as Parameters<typeof satori>[0], {
    ...opts,
    fonts,
    // Asked only for what no font has. An empty list leaves the empty box.
    loadAdditionalAsset: async (_language, segment) => (await emojiPicture(segment)) ?? [],
  });
  const resvg = new Resvg(svg, { fitTo: { mode: "width", value: opts.width } });
  return resvg.render().asPng();
}
