export const TUTOR_ACTION_PAGES = [
  "mock-tests",
  "grammar",
  "vocab",
  "shadowing",
  "pronunciation",
  "lessons",
  "error-log",
  "plan",
  "tools",
  "samples",
] as const;
export type TutorActionPage = (typeof TUTOR_ACTION_PAGES)[number];

const MOCK_SKILLS = ["listening", "reading", "writing", "speaking"];
const MAX_ACTIONS = 2;
const MAX_SUGGEST = 2;
const MAX_SUGGEST_LEN = 80;
const OPEN = "<meta>";
const CLOSE = "</meta>";

export type TutorReply = {
  text: string;
  actions: string[];
  suggest: string[];
};

export function isAllowedAction(code: unknown): code is string {
  if (typeof code !== "string") return false;
  const [page, query, ...rest] = code.split("?");
  if (rest.length > 0 || !(TUTOR_ACTION_PAGES as readonly string[]).includes(page)) return false;
  if (query === undefined) return true;
  const skill = /^skill=([a-z]+)$/.exec(query)?.[1];
  return page === "mock-tests" && skill !== undefined && MOCK_SKILLS.includes(skill);
}

function partialOpenLength(s: string): number {
  for (let n = Math.min(OPEN.length - 1, s.length); n > 0; n--) if (OPEN.startsWith(s.slice(-n))) return n;
  return 0;
}

function readMeta(json: string): Pick<TutorReply, "actions" | "suggest"> {
  try {
    const raw: unknown = JSON.parse(json);
    if (typeof raw !== "object" || raw === null) return { actions: [], suggest: [] };
    const { actions, suggest } = raw as { actions?: unknown; suggest?: unknown };
    const list = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
    return {
      actions: [...new Set(list<unknown>(actions).filter(isAllowedAction))].slice(0, MAX_ACTIONS),
      suggest: list<unknown>(suggest)
        .filter((s): s is string => typeof s === "string")
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && s.length <= MAX_SUGGEST_LEN)
        .slice(0, MAX_SUGGEST),
    };
  } catch {
    return { actions: [], suggest: [] };
  }
}

export function parseTutorReply(raw: string): TutorReply {
  const open = raw.indexOf(OPEN);
  if (open < 0) return { text: raw.slice(0, raw.length - partialOpenLength(raw)).trimEnd(), actions: [], suggest: [] };
  const text = raw.slice(0, open).trimEnd();
  const close = raw.indexOf(CLOSE, open);
  if (close < 0) return { text, actions: [], suggest: [] };
  return { text, ...readMeta(raw.slice(open + OPEN.length, close)) };
}
