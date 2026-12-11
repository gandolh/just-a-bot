import { test } from "node:test";
import assert from "node:assert/strict";
import { hubPlace } from "./locations.ts";
import type { World } from "./world.ts";

test("hubPlace names the hub of the world, with a lower-case article", () => {
  const seen = new Set<string>();
  for (let id = 1; id <= 60; id++) seen.add(hubPlace({ guildId: String(id) } as World));
  assert.deepEqual([...seen].sort(), ["Last Light", "Travellers' Rest", "the Hollow Market", "the Plaza"]);
});

test("hubPlace gives the same name for the same guild", () => {
  assert.equal(hubPlace({ guildId: "123456789" } as World), hubPlace({ guildId: "123456789" } as World));
});
