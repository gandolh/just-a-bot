import { logger } from "@bots/shared";
import { AloneWatch } from "./alone.ts";
import type { OpenTrack, TrackBuffer } from "./buffer.ts";
import type { Speaker } from "./speaker.ts";
import type { BotCommand, JukeboxPlay, StatusReport, Track } from "./types.ts";

const log = logger.scoped("jukebox");

export function shouldApplyPlay(current: number | null, incoming: number): boolean {
  return current === null || incoming > current;
}

export interface PlayerApi {
  advance(
    guildId: string,
    playId: number,
    reason: "ended" | "error",
  ): Promise<{ play: JukeboxPlay | null; stale?: true }>;
  control(guildId: string, action: "pause" | "leave"): Promise<void>;
  report(guildId: string): void;
}

export class GuildPlayer {
  private playId: number | null = null;
  private state: "idle" | "playing" | "paused" = "idle";
  private track: Track | null = null;
  private upcoming: Track[] = [];
  private current: OpenTrack | null = null;
  private sounding: number | null = null;
  private advancedPlayId: number | null = null;
  private chain: Promise<void> = Promise.resolve();
  private readonly alone: AloneWatch;
  readonly guildId: string;
  private readonly speaker: Speaker;
  private readonly buffer: Pick<TrackBuffer, "update" | "open" | "clear">;
  private readonly api: PlayerApi;

  constructor(
    guildId: string,
    speaker: Speaker,
    buffer: Pick<TrackBuffer, "update" | "open" | "clear">,
    api: PlayerApi,
  ) {
    this.guildId = guildId;
    this.speaker = speaker;
    this.buffer = buffer;
    this.api = api;
    this.alone = new AloneWatch({
      pause: () =>
        void this.api
          .control(this.guildId, "pause")
          .catch((err) => log.warn(`pausing an empty channel failed: ${err.message}`)),
      leave: () =>
        void this.api
          .control(this.guildId, "leave")
          .catch((err) => log.warn(`leaving an empty channel failed: ${err.message}`)),
    });
    speaker.setHandlers({
      ended: () => {
        const playId = this.sounding;
        const reason = this.current?.failed() ? "error" : "ended";
        this.enqueue(() => this.finished(reason, playId));
      },
      error: (err) => {
        log.warn(`playback failed in ${this.guildId}: ${err.message}`);
        const playId = this.sounding;
        this.enqueue(() => this.finished("error", playId));
      },
      listeners: (humans) => this.alone.update(humans),
      channels: () => this.api.report(this.guildId),
      disconnected: () => {
        this.lostVoice();
        this.api.report(this.guildId);
      },
    });
  }

  status(): StatusReport {
    return {
      guildId: this.guildId,
      guildName: this.speaker.guildName(),
      voiceChannel: this.speaker.connected(),
      voiceChannels: this.speaker.voiceChannels(),
      playId: this.playId ?? 0,
      state: this.state,
      positionMs: Math.floor(this.speaker.positionMs()),
    };
  }

  get playing(): boolean {
    return this.state === "playing";
  }

  apply(command: BotCommand): void {
    this.enqueue(() => this.run(command));
  }

  setUpcoming(upcoming: Track[]): void {
    this.upcoming = upcoming;
    this.buffer.update(
      this.track?.id ?? null,
      upcoming.map((t) => t.id),
    );
  }

  private enqueue(work: () => Promise<void>): void {
    this.chain = this.chain
      .then(work)
      .catch((err: Error) => log.error(`jukebox command failed in ${this.guildId}`, err));
  }

  private async run(command: BotCommand): Promise<void> {
    switch (command.kind) {
      case "join":
        try {
          await this.speaker.join(command.channelId);
        } catch (err) {
          log.warn(`joining voice in ${this.guildId} failed: ${(err as Error).message}`);
          this.lostVoice();
        }
        break;
      case "leave":
        this.speaker.leave();
        this.alone.reset();
        this.idle();
        break;
      case "play":
        await this.start(command);
        return;
      case "pause":
        if (this.state === "playing") {
          this.speaker.pause();
          this.state = "paused";
        }
        break;
      case "resume":
        if (this.state === "paused") {
          this.speaker.resume();
          this.state = "playing";
        }
        break;
      case "stop":
        this.speaker.stop();
        this.idle();
        break;
      case "upcoming":
        this.setUpcoming(command.upcoming);
        return;
    }
    this.api.report(this.guildId);
  }

  private lostVoice(): void {
    this.alone.reset();
    this.state = "idle";
  }

  private idle(): void {
    this.state = "idle";
    this.track = null;
    this.current = null;
    this.sounding = null;
    this.buffer.update(
      null,
      this.upcoming.map((t) => t.id),
    );
  }

  private async start(play: JukeboxPlay): Promise<void> {
    if (!shouldApplyPlay(this.playId, play.playId)) return;
    this.playId = play.playId;
    this.track = play.track;
    this.upcoming = play.upcoming;
    if (!this.speaker.connected()) {
      this.speaker.stop();
      this.idle();
      this.api.report(this.guildId);
      return;
    }
    this.buffer.update(
      play.track.id,
      play.upcoming.map((t) => t.id),
    );
    try {
      this.current = await this.buffer.open(play.track.id);
      this.speaker.play(this.current.stream);
      this.sounding = play.playId;
      this.state = "playing";
      log.info(`playing "${play.track.title}" in ${this.guildId} (${this.current.live ? "live" : "buffered"})`);
    } catch (err) {
      log.warn(`could not open "${play.track.title}": ${(err as Error).message}`);
      this.state = "idle";
      this.api.report(this.guildId);
      await this.finished("error", play.playId);
      return;
    }
    this.api.report(this.guildId);
  }

  private async finished(reason: "ended" | "error", playId: number | null, attempt = 0): Promise<void> {
    if (playId === null || playId !== this.playId) return;
    if (attempt === 0) {
      if (this.advancedPlayId === playId) return;
      this.advancedPlayId = playId;
    }
    this.state = "idle";
    let answer: Awaited<ReturnType<PlayerApi["advance"]>>;
    try {
      answer = await this.api.advance(this.guildId, playId, reason);
    } catch (err) {
      const delay = Math.min(1_000 * 2 ** attempt, 30_000);
      log.warn(`asking atrium for the next Track failed (${(err as Error).message}); retrying in ${delay / 1000} s`);
      setTimeout(() => {
        if (this.playId === playId && this.state === "idle" && this.track !== null) {
          this.enqueue(() => this.finished(reason, playId, attempt + 1));
        }
      }, delay).unref();
      return;
    }
    if (answer.play) return this.start(answer.play);
    if (answer.stale) return;
    this.idle();
    this.api.report(this.guildId);
  }

  async shutdown(): Promise<void> {
    this.alone.reset();
    this.speaker.leave();
    this.state = "idle";
    await this.buffer.clear();
  }
}
