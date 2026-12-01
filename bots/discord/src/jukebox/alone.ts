export const LEAVE_AFTER_MS = 10 * 60_000;

export interface AloneActions {
  pause(): void;
  leave(): void;
}

export interface Timers {
  setTimeout(fn: () => void, ms: number): unknown;
  clearTimeout(handle: unknown): void;
}

const realTimers: Timers = {
  setTimeout: (fn, ms) => setTimeout(fn, ms),
  clearTimeout: (handle) => clearTimeout(handle as NodeJS.Timeout),
};

export class AloneWatch {
  private alone = false;
  private leaveTimer: unknown = null;
  private readonly actions: AloneActions;
  private readonly timers: Timers;
  private readonly leaveAfterMs: number;

  constructor(actions: AloneActions, timers: Timers = realTimers, leaveAfterMs = LEAVE_AFTER_MS) {
    this.actions = actions;
    this.timers = timers;
    this.leaveAfterMs = leaveAfterMs;
  }

  update(humans: number | null): void {
    if (humans === null) {
      this.reset();
      return;
    }
    if (humans === 0 && !this.alone) {
      this.alone = true;
      this.actions.pause();
      this.leaveTimer = this.timers.setTimeout(() => {
        this.leaveTimer = null;
        this.alone = false;
        this.actions.leave();
      }, this.leaveAfterMs);
    } else if (humans > 0 && this.alone) {
      this.reset();
    }
  }

  reset(): void {
    if (this.leaveTimer !== null) this.timers.clearTimeout(this.leaveTimer);
    this.leaveTimer = null;
    this.alone = false;
  }
}
