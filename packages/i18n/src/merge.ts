import type { MessageTree } from "./messages";

type UnionToIntersection<U> = (U extends unknown ? (value: U) => void : never) extends (value: infer I) => void ? I : never;

export function mergeMessages<T extends MessageTree[]>(...trees: T): UnionToIntersection<T[number]> {
  const merged: Record<string, string | MessageTree> = {};
  for (const tree of trees) {
    for (const [key, value] of Object.entries(tree)) {
      const existing = merged[key];
      merged[key] = typeof value === "object" && typeof existing === "object" ? mergeMessages(existing, value) : value;
    }
  }
  return merged as UnionToIntersection<T[number]>;
}

export function flattenMessages(tree: MessageTree, prefix = "", into: Record<string, string> = {}): Record<string, string> {
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") into[path] = value;
    else flattenMessages(value, path, into);
  }
  return into;
}
