import { rm } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { logger } from "@bots/shared";
import { JukeboxSignInFailed, JukeboxUnavailable } from "./errors.ts";

const log = logger.scoped("jukebox");

const here = fileURLToPath(new URL(".", import.meta.url));
const SPENT_SESSION_FILE = resolve(here, "../../../data/jukebox-session.json");

export async function clearSpentSessionFile(file = SPENT_SESSION_FILE): Promise<void> {
  await rm(file, { force: true }).catch(() => undefined);
}

const BACKOFF_FIRST_MS = 2_000;
const BACKOFF_MAX_MS = 60_000;
const LOGIN_TIMEOUT_MS = 10_000;
export const SESSION_COOKIE = "atrium_session";

export function parseSessionCookie(setCookie: readonly string[]): string | undefined {
  let found: string | undefined;
  for (const header of setCookie) {
    const pair = header.split(";", 1)[0] ?? "";
    const eq = pair.indexOf("=");
    if (eq === -1) continue;
    if (pair.slice(0, eq).trim() !== SESSION_COOKIE) continue;
    const value = pair.slice(eq + 1).trim();
    if (value) found = value;
  }
  return found;
}

export interface AtriumSessionOptions {
  atriumUrl: string;
  username: string;
  password: string;
  fetch?: typeof fetch;
  now?: () => number;
}

export class AtriumSession {
  private cookieValue: string | null = null;
  private failed: string | null = null;
  private notBefore = 0;
  private backoffMs = 0;
  private inFlight: Promise<string> | null = null;
  private readonly fetchImpl: typeof fetch;
  private readonly now: () => number;

  logins = 0;
  private readonly options: AtriumSessionOptions;

  constructor(options: AtriumSessionOptions) {
    this.options = options;
    this.fetchImpl = options.fetch ?? fetch;
    this.now = options.now ?? Date.now;
  }

  get signInFailed(): boolean {
    return this.failed !== null;
  }

  async cookie(): Promise<string> {
    if (this.failed) throw new JukeboxSignInFailed(this.failed);
    if (this.cookieValue) return `${SESSION_COOKIE}=${this.cookieValue}`;
    const value = await (this.inFlight ??= this.login().finally(() => {
      this.inFlight = null;
    }));
    return `${SESSION_COOKIE}=${value}`;
  }

  invalidate(sentCookie?: string): void {
    if (sentCookie === undefined || sentCookie === `${SESSION_COOKIE}=${this.cookieValue}`) this.cookieValue = null;
  }

  noteResponse(res: Response): void {
    const renewed = parseSessionCookie(res.headers.getSetCookie());
    if (renewed && this.cookieValue) this.cookieValue = renewed;
  }

  async logout(): Promise<void> {
    const sent = this.cookieValue;
    this.cookieValue = null;
    if (!sent) return;
    try {
      await this.fetchImpl(`${this.options.atriumUrl}/auth/logout`, {
        method: "POST",
        headers: { accept: "application/json", cookie: `${SESSION_COOKIE}=${sent}` },
        signal: AbortSignal.timeout(LOGIN_TIMEOUT_MS),
      }).then((res) => res.body?.cancel());
    } catch {
      // The session simply expires on its own.
    }
  }

  private gate(): void {
    const wait = this.notBefore - this.now();
    if (wait > 0)
      throw new JukeboxUnavailable(`waiting ${Math.ceil(wait / 1000)} s before asking atrium to sign in again`);
  }

  private backOff(reason: string): never {
    this.backoffMs = this.backoffMs === 0 ? BACKOFF_FIRST_MS : Math.min(this.backoffMs * 2, BACKOFF_MAX_MS);
    this.notBefore = this.now() + this.backoffMs;
    throw new JukeboxUnavailable(`${reason}; trying again in ${this.backoffMs / 1000} s`);
  }

  private async login(): Promise<string> {
    this.gate();
    const { username, password, atriumUrl } = this.options;
    let res: Response;
    try {
      res = await this.fetchImpl(`${atriumUrl}/auth/login`, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ username, password }),
        signal: AbortSignal.timeout(LOGIN_TIMEOUT_MS),
      });
    } catch (err) {
      return this.backOff(`atrium did not answer /auth/login (${(err as Error).message})`);
    }

    if (res.ok) {
      const cookie = parseSessionCookie(res.headers.getSetCookie());
      await res.body?.cancel();
      if (!cookie) return this.backOff(`atrium's login answered ${res.status} without an ${SESSION_COOKIE} cookie`);
      this.cookieValue = cookie;
      this.backoffMs = 0;
      this.notBefore = 0;
      this.logins += 1;
      log.info(`signed in to atrium as ${username}`);
      return cookie;
    }

    const body = (await res.json().catch(() => ({}))) as { error?: string; retryAfterSeconds?: unknown };
    const code = body.error;
    if (res.status === 429) {
      const fromBody = Number(body.retryAfterSeconds);
      const seconds = fromBody > 0 ? Math.ceil(fromBody) : Number(res.headers.get("retry-after")) || 60;
      this.notBefore = this.now() + seconds * 1000;
      throw new JukeboxUnavailable(`atrium is rate-limiting sign-ins; waiting ${seconds} s`);
    }
    if (res.status >= 500) return this.backOff(`atrium's login failed with ${res.status}`);
    this.failed =
      res.status === 403 && code === "cross_site"
        ? `atrium refused the sign-in as cross-site (403): something is adding an Origin header, check JUKEBOX_ATRIUM_URL, then restart the bot`
        : `atrium refused the sign-in for JUKEBOX_ATRIUM_USERNAME=${username} (${res.status}${code ? ` ${code}` : ""}); check JUKEBOX_ATRIUM_USERNAME and JUKEBOX_ATRIUM_PASSWORD, then restart the bot`;
    log.error(`Jukebox sign-in failed: ${this.failed}`);
    throw new JukeboxSignInFailed(this.failed);
  }
}
