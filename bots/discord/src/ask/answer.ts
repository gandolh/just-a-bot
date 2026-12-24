import { setTimeout as delay } from "node:timers/promises";
import { logger } from "@bots/shared";
import { MAX_WAIT_SECONDS, WicketError, WicketNoAnswer, type WicketClient, type WicketJob } from "../wicket/client.ts";
import { answerMessages, failPrivately } from "./reply.ts";

export const ASK_DEADLINE_MS = 14 * 60_000;

const MAX_UNANSWERED_IN_A_ROW = 5;

const log = logger.scoped("ask");

export interface AskInteraction {
  editReply(content: string): Promise<unknown>;
  followUp(options: string | { content: string; ephemeral: true }): Promise<unknown>;
  deleteReply(): Promise<unknown>;
}

export type AskOutcome =
  { outcome: "answered"; model: string } | { outcome: "failed" | "cancelled" | "expired" | "lost"; reason: string };

export function queueLine(job: WicketJob): string {
  return job.status === "running" ? "Thinking…" : `You're number ${job.ticket} · now serving ${job.nowServing}`;
}

export async function answerThroughWicket({
  interaction,
  client,
  prompt,
  deadline,
  now = Date.now,
  sleep = delay,
  onDeleteError,
}: {
  interaction: AskInteraction;
  client: WicketClient;
  prompt: string;
  deadline: number;
  now?: () => number;
  sleep?: (ms: number) => Promise<unknown>;
  onDeleteError?: (err: unknown) => void;
}): Promise<AskOutcome> {
  const fail = async (outcome: Exclude<AskOutcome["outcome"], "answered">, reason: string): Promise<AskOutcome> => {
    await failPrivately(interaction, `⚠️ ${reason}`, onDeleteError);
    return { outcome, reason };
  };
  const failOn = (err: unknown) => {
    if (err instanceof WicketError) return fail("failed", err.message);
    log.error("/ask broke", err);
    return fail("failed", "Something went wrong on my side. Ask again.");
  };

  let job: WicketJob;
  try {
    job = await client.submit([{ role: "user", content: prompt }]);
  } catch (err) {
    return failOn(err);
  }

  let shown: string | undefined;
  let unanswered = 0;
  try {
    for (;;) {
      if (job.status === "done") {
        if (!job.result?.text) return fail("failed", "Wicket finished without an answer.");
        const [first = "", ...rest] = answerMessages(prompt, job.result.text);
        await interaction.editReply(first);
        try {
          for (const extra of rest) await interaction.followUp(extra);
        } catch (err) {
          // Part of the answer is in the channel, and failing now would delete it.
          log.error("Could not send the rest of an /ask answer", err);
        }
        return { outcome: "answered", model: job.result.model };
      }
      if (job.status === "failed") return fail("failed", `The model failed: ${job.error ?? "no reason given"}.`);
      if (job.status === "cancelled") {
        return fail("cancelled", `Your question was cancelled: ${job.error ?? "no reason given"}.`);
      }

      const line = queueLine(job);
      if (line !== shown) {
        await interaction.editReply(line);
        shown = line;
      }

      const left = deadline - now();
      if (left <= 0) {
        await client.cancel(job.id).catch(() => {});
        return fail("expired", "Your question waited too long in the queue, so it was withdrawn. Ask again later.");
      }

      let next: WicketJob | undefined;
      try {
        next = await client.get(job.id, Math.min(MAX_WAIT_SECONDS, Math.ceil(left / 1000)));
      } catch (err) {
        if (!(err instanceof WicketNoAnswer) || ++unanswered >= MAX_UNANSWERED_IN_A_ROW) throw err;
        await sleep(Math.max(0, Math.min(1000 * 2 ** (unanswered - 1), deadline - now())));
        continue;
      }
      unanswered = 0;
      if (!next) return fail("lost", "Wicket lost your question (it restarted). Ask again.");
      job = next;
    }
  } catch (err) {
    await client.cancel(job.id).catch(() => {});
    return failOn(err);
  }
}
