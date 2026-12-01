import { env } from "../../env.ts";

export interface JukeboxConfig {
  atriumUrl: string;
  username: string;
  password: string;
}

const trimSlash = (url: string) => url.replace(/\/+$/, "");

export function jukeboxConfig(): JukeboxConfig | null {
  const { JUKEBOX_ATRIUM_URL, JUKEBOX_ATRIUM_USERNAME, JUKEBOX_ATRIUM_PASSWORD } = env;
  if (!JUKEBOX_ATRIUM_URL || !JUKEBOX_ATRIUM_USERNAME || !JUKEBOX_ATRIUM_PASSWORD) return null;
  return {
    atriumUrl: trimSlash(JUKEBOX_ATRIUM_URL),
    username: JUKEBOX_ATRIUM_USERNAME,
    password: JUKEBOX_ATRIUM_PASSWORD,
  };
}

export function isJukeboxConfigured(): boolean {
  return jukeboxConfig() !== null;
}
