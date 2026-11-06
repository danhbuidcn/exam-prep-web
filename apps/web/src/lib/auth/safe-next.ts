/** Only same-site paths: blocks open redirects like `//evil.com` or `/\evil.com` (browsers read `\` as `/`). */
export function safeNext(next: string | null | undefined): string {
  if (!next) return "/";
  let decoded: string;
  try {
    decoded = decodeURIComponent(next);
  } catch {
    return "/";
  }
  for (const value of [next, decoded]) {
    if (!/^\/(?![/\\])/.test(value) || value.includes("\\")) return "/";
  }
  try {
    if (new URL(next, "http://x").origin !== "http://x") return "/";
  } catch {
    return "/";
  }
  return next;
}
