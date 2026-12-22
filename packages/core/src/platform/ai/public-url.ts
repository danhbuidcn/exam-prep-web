import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

const BLOCKED_V4 = [
  /^0\./, /^10\./, /^127\./, /^169\.254\./, /^192\.168\./, /^172\.(1[6-9]|2\d|3[01])\./, /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./,
  /^192\.0\.0\./, /^192\.0\.2\./, /^198\.1[89]\./, /^198\.51\.100\./, /^203\.0\.113\./, /^2(2[4-9]|[3-5]\d)\./,
];

export function isPrivateIp(ip: string): boolean {
  const v4 = ip.match(/^(?:::ffff:)?(\d+\.\d+\.\d+\.\d+)$/i)?.[1];
  if (v4) return BLOCKED_V4.some((r) => r.test(v4));
  const v6 = ip.toLowerCase();
  // IPv6 forms that embed an IPv4 address (mapped ::ffff:x:y, NAT64 64:ff9b::/96) are never a public API host.
  return /^(::ffff:|64:ff9b:)/.test(v6) || v6 === "::" || v6 === "::1" || /^f[cd]/.test(v6) || /^fe[89ab]/.test(v6);
}

// Accepts only https URLs on a public host (no credentials, no private/loopback/link-local address).
// Returns the normalized URL without a trailing slash. Throws Error("bad_base_url") otherwise.
export async function assertPublicHttps(raw: string): Promise<string> {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    throw new Error("bad_base_url");
  }
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (u.protocol !== "https:" || u.username || u.password || !host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".internal") || host.endsWith(".local"))
    throw new Error("bad_base_url");
  const addrs = isIP(host) ? [host] : (await lookup(host, { all: true }).catch(() => [])).map((a) => a.address);
  if (addrs.length === 0 || addrs.some(isPrivateIp)) throw new Error("bad_base_url");
  u.hash = "";
  return u.toString().replace(/\/+$/, "");
}
