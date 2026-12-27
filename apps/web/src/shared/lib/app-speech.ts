export type AppSpeechError = "denied" | "no-speech" | "unavailable" | "other" | "cancelled";
export type AppSpeechResult = { text: string } | { error: AppSpeechError };

type Shell = { postMessage: (message: string) => void };
type Detail = { id: number; type: "partial" | "final"; text: string } | { id: number; type: "error"; reason: AppSpeechError };

const shell = () => (window as unknown as { ReactNativeWebView?: Shell }).ReactNativeWebView;

export const appSpeechAvailable = () =>
  typeof window !== "undefined" &&
  !!shell() &&
  (window as unknown as { __EXAM_APP__?: { speech?: boolean } }).__EXAM_APP__?.speech === true;

let nextId = 0;

export function listen({ lang = "en-US", seconds, onPartial }: { lang?: string; seconds: number; onPartial?: (text: string) => void }) {
  const id = ++nextId;
  const send = (m: object) => shell()?.postMessage(JSON.stringify({ v: 1, id, ...m }));
  let finish: (r: AppSpeechResult) => void = () => {};
  const done = new Promise<AppSpeechResult>((resolve) => (finish = resolve));
  const end = (r: AppSpeechResult) => {
    window.removeEventListener("examapp:speech", onEvent);
    clearTimeout(timer);
    finish(r);
  };
  const onEvent = (e: Event) => {
    const d = (e as CustomEvent<Detail>).detail;
    if (!d || d.id !== id) return;
    if (d.type === "error") end({ error: d.reason });
    else if (d.type === "final") end({ text: d.text });
    else onPartial?.(d.text);
  };
  const timer = setTimeout(
    () => {
      send({ type: "stop" });
      end({ error: "no-speech" });
    },
    (seconds + 5) * 1000,
  );
  window.addEventListener("examapp:speech", onEvent);
  send({ type: "start", lang });
  return {
    done,
    stop: () => send({ type: "stop" }),
    cancel: () => {
      send({ type: "stop" });
      end({ error: "cancelled" });
    },
  };
}

/** Ask the app shell to read a text aloud (the Android WebView has no speechSynthesis). False outside an app that can. */
export function appSay(text: string, lang: string, rate: number): boolean {
  if (typeof window === "undefined" || (window as unknown as { __EXAM_APP__?: { tts?: boolean } }).__EXAM_APP__?.tts !== true) return false;
  const app = shell();
  app?.postMessage(JSON.stringify({ v: 1, type: "say", text, lang, rate }));
  return !!app;
}
