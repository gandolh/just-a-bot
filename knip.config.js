import preset from "./vendor/house-style/knip.json" with { type: "json" };

export default {
  ...preset,
  ignoreWorkspaces: ["docs-site"],
  ignoreBinaries: ["ffmpeg", "codegraph"],
  ignoreDependencies: ["domutils"],
  workspaces: { ".": { entry: ["scripts/*.{js,mjs,ts}", "ecosystem.config.cjs"] } },
};
