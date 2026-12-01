import { houseStyle } from "./vendor/house-style/eslint.config.js";

export default [
  ...houseStyle({
    root: import.meta.dirname,
    console: ["bots/discord/src/jukebox/atrium/check.ts", "shared/src/logger.ts"],
    env: ["shared/src/env.ts"],
    vitest: false,
    ignores: ["docs-site/**", "bots/data/**", "bots/discord/data/**"],
  }),
  {
    name: "just-a-bot/until-unchecked-index-access",
    files: ["**/*.ts"],
    rules: { "@typescript-eslint/no-unnecessary-type-assertion": "off" },
  },
];
