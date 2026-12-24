import { randomUUID } from "node:crypto";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export type JobStatus = "queued" | "running" | "done" | "failed" | "cancelled";

export interface WicketJob {
  id: string;
  ticket: number;
  nowServing: number;
  position: number;
  status: JobStatus;
  result?: { text: string; model: string };
  error?: string;
}

export class WicketError extends Error {}

/** Nothing came back from Wicket itself, so asking again may work. */
export class WicketNoAnswer extends WicketError {}

export interface WicketClient {
  submit(messages: ChatMessage[]): Promise<WicketJob>;
  get(id: string, waitSeconds: number): Promise<WicketJob | undefined>;
  cancel(id: string): Promise<void>;
}

export const MAX_WAIT_SECONDS = 25;

const REQUEST_SLACK_MS = 15_000;

export function wicketClient({
  url,
  token,
  fetch = globalThis.fetch,
}: {
  url: string;
  token: string;
  fetch?: typeof globalThis.fetch;
}): WicketClient {
  const base = url.replace(/\/+$/, "");
  const headers = { authorization: `Bearer ${token}` };

  function noAnswer(err: unknown): never {
    const timedOut = err instanceof Error && err.name === "TimeoutError";
    throw new WicketNoAnswer(timedOut ? "Wicket did not answer in time." : "Could not reach Wicket.", { cause: err });
  }

  async function call(
    method: string,
    path: string,
    timeoutMs: number,
    body?: unknown,
    extraHeaders?: Record<string, string>,
  ): Promise<Response> {
    try {
      return await fetch(`${base}${path}`, {
        method,
        headers: {
          ...headers,
          ...(body !== undefined && { "content-type": "application/json" }),
          ...extraHeaders,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (err) {
      return noAnswer(err);
    }
  }

  async function refused(res: Response): Promise<WicketError> {
    const body = (await res.json().catch(() => undefined)) as { code?: string; message?: string } | undefined;
    if (res.status === 503 && body?.code === "queue_full") {
      return new WicketError("The queue is full right now. Try again in a few minutes.");
    }
    return new WicketError(`Wicket answered ${res.status}${body?.message ? `: ${body.message}` : ""}`);
  }

  return {
    async submit(messages) {
      // Wicket gives a repeated key its first ticket, so a POST whose answer was lost can safely be sent again.
      const key = { "idempotency-key": randomUUID() };
      const post = async () => {
        const res = await call("POST", "/v1/jobs", REQUEST_SLACK_MS, { messages }, key);
        // A 202 has no ticket until its body is here, so a body that breaks off is no answer either.
        return { res, ticket: res.status === 202 ? await res.text().catch(noAnswer) : undefined };
      };
      const { res, ticket } = await post().catch(post);
      if (ticket === undefined) throw await refused(res);
      return JSON.parse(ticket) as WicketJob;
    },

    async get(id, waitSeconds) {
      const wait = Math.max(0, Math.min(MAX_WAIT_SECONDS, Math.floor(waitSeconds)));
      const res = await call(
        "GET",
        `/v1/jobs/${encodeURIComponent(id)}${wait > 0 ? `?wait=${wait}` : ""}`,
        wait * 1000 + REQUEST_SLACK_MS,
      );
      if (res.status === 404) return undefined;
      // These come from the proxy, or from Wicket while it starts, so they are no answer to the question.
      if ([502, 503, 504].includes(res.status)) {
        const { message, cause } = await refused(res);
        throw new WicketNoAnswer(message, { cause });
      }
      if (!res.ok) throw await refused(res);
      return JSON.parse(await res.text().catch(noAnswer)) as WicketJob;
    },

    async cancel(id) {
      const res = await call("DELETE", `/v1/jobs/${encodeURIComponent(id)}`, REQUEST_SLACK_MS);
      if (!res.ok && res.status !== 404) throw await refused(res);
    },
  };
}
