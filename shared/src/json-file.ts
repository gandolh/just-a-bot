import { mkdir, open, rename } from "node:fs/promises";
import { dirname } from "node:path";

const chains = new Map<string, Promise<void>>();

export function writeJsonFile(file: string, json: string): Promise<void> {
  const previous = chains.get(file) ?? Promise.resolve();
  const next = previous.catch(() => {}).then(() => writeAtomically(file, json));
  chains.set(file, next);
  const settle = () => {
    if (chains.get(file) === next) chains.delete(file);
  };
  next.then(settle, settle);
  return next;
}

async function writeAtomically(file: string, json: string): Promise<void> {
  await mkdir(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  const handle = await open(tmp, "w");
  try {
    await handle.writeFile(json, "utf8");
    await handle.sync();
  } finally {
    await handle.close();
  }
  await rename(tmp, file);
}

/** Resolves once every write queued so far, and any queued while waiting, has
 * settled. Never rejects: a failed write already rejected for its caller. */
export async function flushPendingWrites(): Promise<void> {
  while (chains.size > 0) {
    await Promise.allSettled([...chains.values()]);
  }
}
