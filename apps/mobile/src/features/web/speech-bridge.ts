import { hostOf } from "@/features/web/navigation";

// Pure side of the WebView <-> shell speech bridge (see docs/specs/shadowing-device-speech.md).

export const SPEECH_LANGS = ["en-US"];
export type SpeechReason = "denied" | "no-speech" | "unavailable" | "other";
export const SAY_LANGS = ["en-GB", "en-US"];
export type SayCommand = { type: "say"; text: string; lang: string; rate: number };
export type SpeechCommand = { type: "start"; id: number; lang: string } | { type: "stop"; id: number } | SayCommand;
export type SpeechEvent = { id: number; type: "partial" | "final"; text: string } | { id: number; type: "error"; reason: SpeechReason };

/** Flag the web reads to know it runs inside the app: device speech support and the installed app version. */
export const appFlagScript = (speech: boolean, version: string, build: number) =>
  `window.__EXAM_APP__=${JSON.stringify({ speech, tts: true, version, build })};true;`;

/** Parse a WebView message; only well-formed v1 start/stop/say from the app's own host pass. */
export function parseSpeechCommand(raw: string, pageUrl: string, appUrl: string): SpeechCommand | null {
  if (hostOf(pageUrl) === null || hostOf(pageUrl) !== hostOf(appUrl)) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null) return null;
  const m = data as Record<string, unknown>;
  if (m.v !== 1) return null;
  if (m.type === "say") {
    const valid = typeof m.text === "string" && typeof m.lang === "string" && SAY_LANGS.includes(m.lang) && typeof m.rate === "number";
    return valid ? { type: "say", text: m.text as string, lang: m.lang as string, rate: m.rate as number } : null;
  }
  if (typeof m.id !== "number") return null;
  if (m.type === "stop") return { type: "stop", id: m.id };
  if (m.type === "start" && typeof m.lang === "string" && SPEECH_LANGS.includes(m.lang)) return { type: "start", id: m.id, lang: m.lang };
  return null;
}

/** JS the shell injects to hand an event to the page. */
export const speechEventScript = (event: SpeechEvent) =>
  `window.dispatchEvent(new CustomEvent("examapp:speech",{detail:${JSON.stringify(event)}}));true;`;

export function reasonOf(code: string): SpeechReason {
  if (code === "not-allowed") return "denied";
  if (code === "no-speech" || code === "nomatch") return "no-speech";
  if (code === "service-not-allowed" || code === "language-not-supported") return "unavailable";
  return "other";
}
