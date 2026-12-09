const NODE = /^(diag|d\d{1,3}i[1-9]|u\d{1,2}s\d{1,2}i\d{1,2}|m[1-4]r\d{1,2}s\d{1,2}i\d{1,2})$/;

export const isRoadNode = (value: unknown): value is string => typeof value === "string" && NODE.test(value);

export function roadNodeOf(query: { from?: string | string[]; node?: string | string[] }): string | null {
  const from = Array.isArray(query.from) ? query.from[0] : query.from;
  const node = Array.isArray(query.node) ? query.node[0] : query.node;
  return from === "road" && isRoadNode(node) ? node : null;
}

export function withRoadNode(path: string, node: string | null): string {
  return node ? `${path}${path.includes("?") ? "&" : "?"}from=road&node=${node}` : path;
}

export const ROAD_HREF = "/ielts/plan";
export const ROAD_JUST_KEY = "road:just";
export const ROAD_MILESTONE_KEY = "road:milestone";

export const isDayNode = (value: string): boolean => /^d\d{1,3}i[1-9]$/.test(value);

export const ROAD_DAY_JUST_KEY = "road:day-just";
export type DayJust = { day: number; key: string; allDone: boolean };
