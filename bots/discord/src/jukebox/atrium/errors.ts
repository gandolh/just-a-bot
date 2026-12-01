export class JukeboxNotConfigured extends Error {
  constructor() {
    super("the Jukebox is not configured: set the three JUKEBOX_* variables");
    this.name = "JukeboxNotConfigured";
  }
}

export class JukeboxSignInFailed extends Error {
  constructor(message: string) {
    super(message);
    this.name = "JukeboxSignInFailed";
  }
}

export class JukeboxUnavailable extends Error {
  constructor(message: string) {
    super(message);
    this.name = "JukeboxUnavailable";
  }
}

export class JukeboxForbidden extends Error {
  readonly code: string | undefined;

  constructor(code: string | undefined) {
    super(`atrium refused the Bot account (${code ?? "no code"})`);
    this.code = code;
    this.name = "JukeboxForbidden";
  }
}

export class JukeboxRequestError extends Error {
  readonly status: number;
  readonly code: string | undefined;

  constructor(status: number, code: string | undefined) {
    super(`atrium answered ${status}${code ? ` ${code}` : ""}`);
    this.status = status;
    this.code = code;
    this.name = "JukeboxRequestError";
  }
}
