export const ASK_COOLDOWN_MS = 30_000;

export type AskSlot =
  | { ok: true; done: () => void }
  | { ok: false; reason: "busy" }
  | { ok: false; reason: "cooldown"; waitSeconds: number };

export class AskLimiter {
  private readonly inFlight = new Set<string>();
  private readonly lastAskedAt = new Map<string, number>();
  private readonly cooldownMs: number;
  private readonly now: () => number;

  constructor(cooldownMs = ASK_COOLDOWN_MS, now: () => number = Date.now) {
    this.cooldownMs = cooldownMs;
    this.now = now;
  }

  claim(memberKey: string): AskSlot {
    if (this.inFlight.has(memberKey)) return { ok: false, reason: "busy" };
    const last = this.lastAskedAt.get(memberKey);
    const at = this.now();
    if (last !== undefined && at - last < this.cooldownMs) {
      return { ok: false, reason: "cooldown", waitSeconds: Math.ceil((last + this.cooldownMs - at) / 1000) };
    }
    this.inFlight.add(memberKey);
    this.lastAskedAt.set(memberKey, at);
    return { ok: true, done: () => void this.inFlight.delete(memberKey) };
  }
}
