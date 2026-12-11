import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { loadEnv } from "@bots/shared";
import { missingJukeboxVars } from "./jukebox/atrium/env-rule.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const envPath = resolve(here, "../.env");

const optional = <T extends z.ZodType>(inner: T) =>
  z.preprocess((value) => (value === "" ? undefined : value), inner.optional());

const schema = z
  .object({
    DISCORD_TOKEN: z.string().min(1),
    CLIENT_ID: z.string().regex(/^\d+$/, "must be a numeric Discord snowflake"),
    GUILD_ID: z.string().regex(/^\d+$/, "must be a numeric Discord snowflake"),
    WICKET_URL: optional(z.string().url()),
    WICKET_TOKEN: optional(z.string().min(1)),
    JUKEBOX_ATRIUM_URL: optional(z.string().url()),
    JUKEBOX_ATRIUM_USERNAME: optional(z.string().min(1)),
    JUKEBOX_ATRIUM_PASSWORD: optional(z.string().min(1)),
    JUKEBOX_WARD_URL: optional(z.string()),
    JUKEBOX_WARD_USERNAME: optional(z.string()),
    JUKEBOX_WARD_PASSWORD: optional(z.string()),
  })
  .superRefine((vars, ctx) => {
    const missing = missingJukeboxVars(vars);
    if (missing.length > 0) {
      ctx.addIssue({
        code: "custom",
        path: missing.slice(0, 1),
        message: `the Jukebox needs all three JUKEBOX_* variables or none; missing: ${missing.join(", ")}`,
      });
    }
  });

export const env = loadEnv(schema, { path: envPath });
