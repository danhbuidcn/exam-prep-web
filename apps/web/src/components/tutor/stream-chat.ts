export type StreamFailure = "noai" | "quota" | "error";

export class TutorStreamError extends Error {
  constructor(readonly kind: StreamFailure) {
    super(kind);
  }
}

async function accessToken(): Promise<string> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new TutorStreamError("error");
  // Loaded on first use: the Supabase browser client is ~70 KB gzip the page does not need to paint.
  const { createBrowserClient } = await import("@supabase/ssr");
  const { data } = await createBrowserClient(url, key).auth.getSession();
  if (!data.session) throw new TutorStreamError("error");
  return data.session.access_token;
}

/**
 * POSTs the conversation to the tutor route and calls `onText` with the whole answer so far after every chunk.
 * Throws TutorStreamError for noai / quota / error before the first word; an abort rethrows as AbortError.
 */
export async function streamTutorAnswer(
  messages: { role: "user" | "model"; text: string }[],
  onText: (answerSoFar: string) => void,
  signal: AbortSignal,
): Promise<string> {
  const token = await accessToken();
  let res: Response;
  try {
    res = await fetch("/api/v1/ielts/tutor/chat", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
      signal,
    });
  } catch (e) {
    if (signal.aborted) throw e;
    throw new TutorStreamError("error");
  }
  if (res.status === 503) throw new TutorStreamError("noai");
  if (res.status === 429) throw new TutorStreamError("quota");
  if (res.status === 401) throw new TutorStreamError("error");
  if (!res.ok || !res.body) throw new TutorStreamError("error");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    onText(text);
  }
  text += decoder.decode();
  onText(text);
  return text;
}
