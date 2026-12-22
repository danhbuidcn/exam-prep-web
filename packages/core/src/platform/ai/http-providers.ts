import type { z } from "zod";
import { AiError, type AiProvider } from "./ai-provider";
import { assertPublicHttps } from "./public-url";

type Msg = { role: "user" | "model"; text: string };
const JSON_RULE = "\nReply with one valid JSON object only. No markdown.";

export function extractJson(text: string): unknown {
  const t = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/, "");
  const a = t.indexOf("{");
  const b = t.lastIndexOf("}");
  return JSON.parse(a >= 0 && b > a ? t.slice(a, b + 1) : t);
}

function parseAs<T>(text: string, schema: z.ZodType<T>): T {
  try {
    return schema.parse(extractJson(text));
  } catch (e) {
    throw new AiError("invalid_json", e instanceof Error ? e.message : undefined);
  }
}

// Never put the response body or the key in the error: only the status.
async function post(url: string, headers: Record<string, string>, body: unknown, checkHost: boolean): Promise<Response> {
  if (checkHost) await assertPublicHttps(url).catch(() => Promise.reject(new AiError("config", "bad_base_url")));
  let res: Response;
  try {
    res = await fetch(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body), redirect: "error" });
  } catch (e) {
    throw new AiError("network", e instanceof Error ? e.name : "network");
  }
  if (res.ok) return res;
  if (res.status === 429) throw new AiError("quota", "HTTP 429");
  if (res.status === 400 || res.status === 401 || res.status === 403 || res.status === 404) throw new AiError("config", `HTTP ${res.status}`);
  throw new AiError("network", `HTTP ${res.status}`);
}

async function* sse(res: Response): AsyncIterable<string> {
  const reader = res.body?.getReader();
  if (!reader) return;
  const dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i: number;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (line.startsWith("data:")) yield line.slice(5).trim();
    }
  }
}

export class OpenAiProvider implements AiProvider {
  name = "openai";
  // `base` is the API root (e.g. https://api.openai.com/v1). It is checked on every call when the user typed it.
  constructor(
    private key: string,
    private model: string,
    private base = "https://api.openai.com/v1",
    private custom = false,
  ) {}

  private call(body: Record<string, unknown>) {
    return post(`${this.base}/chat/completions`, { authorization: `Bearer ${this.key}` }, { model: this.model, ...body }, this.custom);
  }

  async generateJson<T>(req: { system: string; prompt: string; schema: z.ZodType<T> }): Promise<T> {
    const res = await this.call({
      messages: [{ role: "system", content: req.system + JSON_RULE }, { role: "user", content: req.prompt }],
      ...(this.custom ? {} : { response_format: { type: "json_object" } }),
    });
    const data = (await res.json().catch(() => null)) as { choices?: { message?: { content?: string } }[] } | null;
    return parseAs(data?.choices?.[0]?.message?.content ?? "", req.schema);
  }

  async *chat(req: { system: string; messages: Msg[] }): AsyncIterable<string> {
    const res = await this.call({
      stream: true,
      messages: [{ role: "system", content: req.system }, ...req.messages.map((m) => ({ role: m.role === "model" ? "assistant" : "user", content: m.text }))],
    });
    for await (const data of sse(res)) {
      if (data === "[DONE]") return;
      try {
        const t = (JSON.parse(data) as { choices?: { delta?: { content?: string } }[] }).choices?.[0]?.delta?.content;
        if (t) yield t;
      } catch {}
    }
  }
}

export class ClaudeProvider implements AiProvider {
  name = "claude";
  constructor(
    private key: string,
    private model: string,
  ) {}

  private call(body: Record<string, unknown>) {
    return post(
      "https://api.anthropic.com/v1/messages",
      { "x-api-key": this.key, "anthropic-version": "2023-06-01" },
      { model: this.model, max_tokens: 4096, ...body },
      false,
    );
  }

  async generateJson<T>(req: { system: string; prompt: string; schema: z.ZodType<T> }): Promise<T> {
    const res = await this.call({ system: req.system + JSON_RULE, messages: [{ role: "user", content: req.prompt }] });
    const data = (await res.json().catch(() => null)) as { content?: { type: string; text?: string }[] } | null;
    return parseAs(data?.content?.find((c) => c.type === "text")?.text ?? "", req.schema);
  }

  async *chat(req: { system: string; messages: Msg[] }): AsyncIterable<string> {
    const res = await this.call({
      stream: true,
      system: req.system,
      messages: req.messages.map((m) => ({ role: m.role === "model" ? "assistant" : "user", content: m.text })),
    });
    for await (const data of sse(res)) {
      try {
        const ev = JSON.parse(data) as { type?: string; delta?: { text?: string } };
        if (ev.type === "content_block_delta" && ev.delta?.text) yield ev.delta.text;
      } catch {}
    }
  }
}
