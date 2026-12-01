import { JukeboxForbidden, JukeboxRequestError, JukeboxUnavailable } from "./errors.ts";
import type { AtriumSession } from "./session.ts";

const DEFAULT_TIMEOUT_MS = 10_000;

export interface AtriumInit extends Omit<RequestInit, "signal" | "body"> {
  json?: unknown;
  timeoutMs?: number;
  signal?: AbortSignal;
}

export class AtriumClient {
  private readonly fetchImpl: typeof fetch;
  private readonly config: { atriumUrl: string };
  readonly session: AtriumSession;

  constructor(config: { atriumUrl: string }, session: AtriumSession, fetchImpl?: typeof fetch) {
    this.config = config;
    this.session = session;
    this.fetchImpl = fetchImpl ?? fetch;
  }

  async json<T>(path: string, init: AtriumInit = {}): Promise<T> {
    const { response, done } = await this.request(path, init);
    try {
      return (await response.json()) as T;
    } catch (err) {
      throw new JukeboxUnavailable(`atrium's answer to ${path} did not arrive whole (${(err as Error).message})`);
    } finally {
      done();
    }
  }

  async stream(path: string, init: AtriumInit = {}): Promise<Response> {
    const { response, done } = await this.request(path, init);
    done();
    return response;
  }

  private async request(path: string, init: AtriumInit): Promise<{ response: Response; done: () => void }> {
    const { json, timeoutMs = DEFAULT_TIMEOUT_MS, signal, headers, ...rest } = init;
    for (let attempt = 0; ; attempt++) {
      const cookie = await this.session.cookie();
      const timeout = new AbortController();
      const timer = setTimeout(() => timeout.abort(new Error(`no answer in ${timeoutMs} ms`)), timeoutMs);
      const done = () => clearTimeout(timer);
      let response: Response;
      try {
        response = await this.fetchImpl(`${this.config.atriumUrl}${path}`, {
          ...rest,
          headers: {
            accept: "application/json",
            ...(json === undefined ? {} : { "content-type": "application/json" }),
            ...(headers as Record<string, string> | undefined),
            cookie,
          },
          body: json === undefined ? undefined : JSON.stringify(json),
          signal: signal ? AbortSignal.any([signal, timeout.signal]) : timeout.signal,
        });
      } catch (err) {
        done();
        if (signal?.aborted) throw err;
        throw new JukeboxUnavailable(`atrium did not answer ${path} (${(err as Error).message})`);
      }

      this.session.noteResponse(response);
      if (response.ok) return { response, done };
      const code = ((await response.json().catch(() => ({}))) as { error?: string }).error;
      done();
      if (response.status === 401) {
        this.session.invalidate(cookie);
        if (attempt === 0) continue;
        throw new JukeboxUnavailable(`atrium refused the Bot account's session twice for ${path}`);
      }
      if (response.status === 403) throw new JukeboxForbidden(code);
      if (response.status === 503 || response.status >= 500) {
        throw new JukeboxUnavailable(`atrium answered ${response.status}${code ? ` ${code}` : ""} for ${path}`);
      }
      throw new JukeboxRequestError(response.status, code);
    }
  }
}
