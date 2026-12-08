export type ChatMessage = {
  id: string;
  role: "user" | "model";
  text: string;
  stopped?: boolean;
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
  }
}
