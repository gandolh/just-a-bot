import { logger } from "@bots/shared";

const log = logger.scoped("shutdown");

export async function drainStores(flushes: Record<string, () => Promise<void>>): Promise<string[]> {
  const names = Object.keys(flushes);
  const results = await Promise.allSettled(names.map((name) => flushes[name]?.() ?? Promise.resolve()));
  const failed: string[] = [];
  results.forEach((result, i) => {
    if (result.status === "rejected") {
      const name = names[i] ?? "unknown";
      failed.push(name);
      log.error(`Flushing ${name} on shutdown failed`, result.reason);
    }
  });
  return failed;
}
