export const JUKEBOX_ENV_VARS = ["JUKEBOX_ATRIUM_URL", "JUKEBOX_ATRIUM_USERNAME", "JUKEBOX_ATRIUM_PASSWORD"] as const;

export type JukeboxEnvVar = (typeof JUKEBOX_ENV_VARS)[number];

export function missingJukeboxVars(vars: Partial<Record<JukeboxEnvVar, string | undefined>>): JukeboxEnvVar[] {
  const missing = JUKEBOX_ENV_VARS.filter((name) => !vars[name]);
  return missing.length === JUKEBOX_ENV_VARS.length ? [] : missing;
}

export const STALE_JUKEBOX_VARS = ["JUKEBOX_WARD_URL", "JUKEBOX_WARD_USERNAME", "JUKEBOX_WARD_PASSWORD"] as const;

export function staleJukeboxVars(vars: Record<string, string | undefined>): string[] {
  return STALE_JUKEBOX_VARS.filter((name) => Boolean(vars[name]));
}
