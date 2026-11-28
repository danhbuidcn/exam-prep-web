// Preload for `next start` (NODE_OPTIONS="--require tools/nav-latency-preload.cjs"): counts every fetch to Supabase
// (appends one line per call to NAV_LOG) and optionally delays each by NAV_DB_LATENCY_MS to imitate a remote database.
const fs = require("node:fs");
const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
const log = process.env.NAV_LOG;
const delay = Number(process.env.NAV_DB_LATENCY_MS || 0);
const realFetch = globalThis.fetch;
if (base && log) {
  globalThis.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (url.startsWith(base)) {
      const method = init?.method ?? (typeof input === "object" && "method" in input ? input.method : "GET");
      fs.appendFileSync(log, `${method} ${url.slice(base.length).split("?")[0]}\n`);
      if (delay) await new Promise((r) => setTimeout(r, delay));
    }
    return realFetch(input, init);
  };
}
