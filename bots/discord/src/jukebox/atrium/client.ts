import { jukeboxConfig } from "./config.ts";
import { JukeboxForbidden, JukeboxNotConfigured, JukeboxSignInFailed } from "./errors.ts";
import { AtriumClient, type AtriumInit } from "./request.ts";
import { AtriumSession } from "./session.ts";

export {
  JukeboxForbidden,
  JukeboxNotConfigured,
  JukeboxRequestError,
  JukeboxSignInFailed,
  JukeboxUnavailable,
} from "./errors.ts";
export { AtriumClient, type AtriumInit } from "./request.ts";
export { clearSpentSessionFile } from "./session.ts";

let shared: AtriumClient | undefined;

export function atrium(): AtriumClient {
  if (shared) return shared;
  const config = jukeboxConfig();
  if (!config) throw new JukeboxNotConfigured();
  shared = new AtriumClient(config, new AtriumSession(config));
  return shared;
}

export function atriumFetch<T>(path: string, init?: AtriumInit): Promise<T> {
  return atrium().json<T>(path, init);
}

export function atriumStream(path: string, init?: AtriumInit): Promise<Response> {
  return atrium().stream(path, init);
}

export function isPermanentJukeboxError(err: unknown): boolean {
  return err instanceof JukeboxNotConfigured || err instanceof JukeboxSignInFailed || err instanceof JukeboxForbidden;
}
