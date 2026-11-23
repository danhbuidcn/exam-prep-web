/** `?from=road&node=<key>`: the road item a take screen was opened for (a unit item, a retry unit item, the placement check). */
const NODE = /^(diag|u\d{1,2}s\d{1,2}i\d{1,2}|m[1-4]r\d{1,2}s\d{1,2}i\d{1,2})$/;

export const isRoadNode = (value: unknown): value is string => typeof value === "string" && NODE.test(value);

/** The road node of a page's search params, or null when the page was not opened from the road. */
export function roadNodeOf(query: { from?: string | string[]; node?: string | string[] }): string | null {
  const from = Array.isArray(query.from) ? query.from[0] : query.from;
  const node = Array.isArray(query.node) ? query.node[0] : query.node;
  return from === "road" && isRoadNode(node) ? node : null;
}

/** Adds the road parameters to a path so the next screen keeps them. */
export function withRoadNode(path: string, node: string | null): string {
  return node ? `${path}${path.includes("?") ? "&" : "?"}from=road&node=${node}` : path;
}

export const ROAD_HREF = "/ielts/plan";
export const ROAD_JUST_KEY = "road:just";
/** Set by the milestone page after a graded check; the road shows the result card once. */
export const ROAD_MILESTONE_KEY = "road:milestone";
