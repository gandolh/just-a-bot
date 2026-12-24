import type { ChatInputCommandInteraction } from "discord.js";

/**
 * Upload a PNG to an interaction's deferred reply using Node's built-in fetch,
 * bypassing @discordjs/rest.
 *
 * @discordjs/rest 2.6.1 hung on multipart file uploads to Discord under Node 24,
 * while the same upload via global fetch took ~300ms. Measured on 2026-12-25
 * against a local stand-in server, the hang wasn't seen again: one 100 kB upload
 * was answered in under 100ms by 2.6.1 on Node 24.22.1 and by 2.6.3 on Node
 * 26.15.0. The old pair didn't hang there either, so this doesn't show that the
 * fault is gone, and nobody has tried the library's upload in Discord since.
 *
 * This targets the interaction webhook's @original message — the same edit that
 * `interaction.editReply({ files })` performs — authorized by the interaction
 * token (no bot token needed).
 *
 * Requires the interaction to already be deferred (so @original exists).
 */
export async function editReplyWithImage(
  interaction: ChatInputCommandInteraction,
  buf: Buffer,
  filename: string,
  opts: { content?: string; timeoutMs?: number } = {},
): Promise<void> {
  const url = `https://discord.com/api/v10/webhooks/${interaction.applicationId}/${interaction.token}/messages/@original`;

  const form = new FormData();
  const payload = {
    content: opts.content ?? "",
    attachments: [{ id: 0, filename }],
  };
  form.append("payload_json", JSON.stringify(payload));
  form.append("files[0]", new Blob([new Uint8Array(buf)], { type: "image/png" }), filename);

  const res = await fetch(url, {
    method: "PATCH",
    body: form,
    signal: AbortSignal.timeout(opts.timeoutMs ?? 12_000),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Discord upload failed: ${res.status} ${res.statusText} ${detail}`.trim());
  }
}
