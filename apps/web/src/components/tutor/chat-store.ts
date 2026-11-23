// Tutor conversation kept on this device (localStorage). Every access is wrapped: storage can be blocked or full.

export type ChatMessage = {
  id: string;
  role: "user" | "model";
  /** For the tutor this is the raw answer, `<meta>` block included; use parseTutorReply to show it. */
  text: string;
  /** The learner pressed stop; the text is what had arrived. */
  stopped?: boolean;
  /** A learner message that got no answer. */
  failed?: "quota" | "error";
  feedback?: "up" | "down";
};

const MAX_SAVED = 100;

export const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

function isMessage(v: unknown): v is ChatMessage {
  if (typeof v !== "object" || v === null) return false;
  const m = v as Record<string, unknown>;
  return typeof m.id === "string" && (m.role === "user" || m.role === "model") && typeof m.text === "string";
}

export function loadChat(key: string): ChatMessage[] {
  try {
    const raw = localStorage.getItem(key);
    const list: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(list)) return [];
    // An answer cut off by closing the tab is shown as stopped.
    return list.filter(isMessage).map((m) => (m.role === "model" && m.text === "" && !m.stopped ? { ...m, stopped: true } : m));
  } catch {
    return [];
  }
}

export function saveChat(key: string, messages: ChatMessage[]): void {
  try {
    if (messages.length === 0) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(messages.slice(-MAX_SAVED)));
  } catch {
    // Storage full or blocked: the conversation just does not survive a reload.
  }
}
