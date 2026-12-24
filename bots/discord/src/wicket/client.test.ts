import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { wicketClient, WicketError, WicketNoAnswer, type WicketJob } from "./client.ts";

const job: WicketJob = { id: "j1", ticket: 14, nowServing: 11, position: 3, status: "queued" };

function fakeFetch(respond: (url: string, init: RequestInit) => Response) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetch = (async (url: string | URL | Request, init: RequestInit = {}) => {
    calls.push({ url: String(url), init });
    return respond(String(url), init);
  }) as typeof globalThis.fetch;
  return { calls, fetch };
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

test("submit posts only the messages, with the bearer token, to /v1/jobs", async () => {
  const { calls, fetch } = fakeFetch(() => json(202, job));
  const client = wicketClient({ url: "https://example.com/wicket-api/", token: "t0k", fetch });
  assert.deepEqual(await client.submit([{ role: "user", content: "Hi" }]), job);
  const [call] = calls;
  assert.ok(call);
  assert.equal(call.url, "https://example.com/wicket-api/v1/jobs");
  assert.equal(call.init.method, "POST");
  assert.deepEqual(JSON.parse(String(call.init.body)), { messages: [{ role: "user", content: "Hi" }] });
  assert.equal((call.init.headers as Record<string, string>).authorization, "Bearer t0k");
});

test("get long-polls with ?wait, held to 25, and a 404 means the job is gone", async () => {
  const { calls, fetch } = fakeFetch((url) => (url.endsWith("/gone?wait=25") ? json(404, {}) : json(200, job)));
  const client = wicketClient({ url: "https://example.com/wicket-api", token: "t", fetch });
  assert.deepEqual(await client.get("j1", 10), job);
  const [call] = calls;
  assert.ok(call);
  assert.equal(call.url, "https://example.com/wicket-api/v1/jobs/j1?wait=10");
  assert.equal(await client.get("gone", 90), undefined);
});

test("a full queue and other refusals become WicketErrors a member can read", async () => {
  const full = wicketClient({
    url: "https://w",
    token: "t",
    fetch: fakeFetch(() => json(503, { code: "queue_full", message: "200 calls are waiting" })).fetch,
  });
  await assert.rejects(full.submit([{ role: "user", content: "x" }]), {
    name: "Error",
    message: "The queue is full right now. Try again in a few minutes.",
  });
  const refused = wicketClient({
    url: "https://w",
    token: "bad",
    fetch: fakeFetch(() => json(401, { code: "unauthorized", message: "unknown token" })).fetch,
  });
  await assert.rejects(
    refused.get("j1", 0),
    (err) => err instanceof WicketError && err.message === "Wicket answered 401: unknown token",
  );
});

test("an unreachable Wicket is a WicketError, and cancel sends DELETE", async () => {
  const down = wicketClient({
    url: "https://w",
    token: "t",
    fetch: async () => {
      throw new TypeError("fetch failed");
    },
  });
  await assert.rejects(
    down.submit([]),
    (err) => err instanceof WicketError && err.message === "Could not reach Wicket.",
  );

  const { calls, fetch } = fakeFetch(() => json(200, { ...job, status: "cancelled" }));
  await wicketClient({ url: "https://w", token: "t", fetch }).cancel("j1");
  const [call] = calls;
  assert.ok(call);
  assert.equal(call.init.method, "DELETE");
  assert.equal(call.url, "https://w/v1/jobs/j1");
});

const question = [{ role: "user" as const, content: "Hi" }];

const keyOf = (init: RequestInit) => new Headers(init.headers).get("idempotency-key");

test("a broken first POST is sent once more, and the ticket of the second is used", async () => {
  let tries = 0;
  const { calls, fetch } = fakeFetch(() => {
    if (++tries === 1) throw new TypeError("fetch failed");
    return json(202, job);
  });
  assert.deepEqual(await wicketClient({ url: "https://w", token: "t", fetch }).submit(question), job);
  assert.equal(calls.length, 2);
  const [first, second] = calls.map((call) => call.init);
  assert.ok(first && second);
  assert.match(keyOf(first) ?? "", /^[0-9a-f-]{36}$/);
  assert.equal(keyOf(second), keyOf(first));
  assert.equal(second.body, first.body);
});

test("two broken POSTs are the end of it", async () => {
  const { calls, fetch } = fakeFetch(() => {
    throw new TypeError("fetch failed");
  });
  await assert.rejects(wicketClient({ url: "https://w", token: "t", fetch }).submit(question), {
    message: "Could not reach Wicket.",
  });
  assert.equal(calls.length, 2);
});

test("a status is an answer and is never sent again", async () => {
  const { calls, fetch } = fakeFetch(() => json(503, { code: "queue_full" }));
  await assert.rejects(wicketClient({ url: "https://w", token: "t", fetch }).submit(question), {
    message: "The queue is full right now. Try again in a few minutes.",
  });
  assert.equal(calls.length, 1);
});

test("two questions have two keys", async () => {
  const { calls, fetch } = fakeFetch(() => json(202, job));
  const client = wicketClient({ url: "https://w", token: "t", fetch });
  await client.submit(question);
  await client.submit(question);
  const [first, second] = calls.map((call) => keyOf(call.init));
  assert.ok(first && second);
  assert.notEqual(first, second);
});

test("a 202 whose body breaks off is no answer, so the call is sent once more", async () => {
  let tries = 0;
  const { calls, fetch } = fakeFetch(() => {
    if (++tries > 1) return json(202, job);
    const body = new ReadableStream({
      start(controller) {
        controller.error(new TypeError("terminated"));
      },
    });
    return new Response(body, { status: 202 });
  });
  assert.deepEqual(await wicketClient({ url: "https://w", token: "t", fetch }).submit(question), job);
  assert.equal(calls.length, 2);
});

/** Puts `AbortSignal.timeout` on the mocked clock, which `mock.timers` leaves on the real one. */
function fakeClock(t: TestContext) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  t.mock.method(AbortSignal, "timeout", (ms: number) => {
    const controller = new AbortController();
    setTimeout(() => controller.abort(new DOMException("timed out", "TimeoutError")), ms);
    return controller.signal;
  });
  return async (ms: number) => {
    t.mock.timers.tick(ms);
    await new Promise(setImmediate);
  };
}

/** Answers after `answersAfter(n)` ms, or never, and gives up when its signal aborts, as `fetch` does. */
function slowFetch(answersAfter: (call: number) => number | undefined) {
  let count = 0;
  const calls: RequestInit[] = [];
  const fetch = ((_url: string, init: RequestInit) => {
    calls.push(init);
    const delay = answersAfter(++count);
    return new Promise<Response>((resolve, reject) => {
      const signal = init.signal;
      assert.ok(signal);
      if (signal.aborted) return reject(signal.reason as Error);
      signal.addEventListener("abort", () => reject(signal.reason as Error));
      if (delay !== undefined) setTimeout(() => resolve(json(202, job)), delay);
    });
  }) as typeof globalThis.fetch;
  return { calls, fetch };
}

test("15 seconds without an answer sends the call again, with 15 seconds of its own", async (t) => {
  const advance = fakeClock(t);
  const { calls, fetch } = slowFetch((call) => (call === 1 ? undefined : 14_999));
  const submitted = wicketClient({ url: "https://w", token: "t", fetch }).submit(question);
  await advance(14_999);
  assert.equal(calls.length, 1);
  await advance(1);
  assert.equal(calls.length, 2);
  await advance(14_999);
  assert.deepEqual(await submitted, job);
});

test("two POSTs that both run out of time fail after 30 seconds", async (t) => {
  const advance = fakeClock(t);
  const { calls, fetch } = slowFetch(() => undefined);
  const failures: unknown[] = [];
  const submitted = wicketClient({ url: "https://w", token: "t", fetch })
    .submit(question)
    .catch((err: unknown) => void failures.push(err));
  await advance(15_000);
  await advance(14_999);
  assert.equal(failures.length, 0);
  await advance(1);
  await submitted;
  const [failure] = failures;
  assert.ok(failure instanceof WicketError);
  assert.equal(failure.message, "Wicket did not answer in time.");
  assert.equal(calls.length, 2);
});

test("get: a body that breaks off is no answer", async () => {
  const body = new ReadableStream({
    start(controller) {
      controller.error(new TypeError("terminated"));
    },
  });
  const { fetch } = fakeFetch(() => new Response(body, { status: 200 }));
  await assert.rejects(wicketClient({ url: "https://w", token: "t", fetch }).get("j1", 0), WicketNoAnswer);
});

test("get: a 502, 503 or 504 is no answer, any other status is a refusal", async () => {
  const failureOf = async (status: number) => {
    const { fetch } = fakeFetch(() => json(status, { message: "no" }));
    const err: unknown = await wicketClient({ url: "https://w", token: "t", fetch })
      .get("j1", 0)
      .then(
        () => assert.fail("answered"),
        (e: unknown) => e,
      );
    assert.ok(err instanceof WicketError);
    return err instanceof WicketNoAnswer;
  };
  for (const status of [502, 503, 504]) assert.equal(await failureOf(status), true, `${status}`);
  for (const status of [400, 500]) assert.equal(await failureOf(status), false, `${status}`);
});
