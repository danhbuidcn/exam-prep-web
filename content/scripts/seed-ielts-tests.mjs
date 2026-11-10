// Loads content/seed/ielts-tests/*.json into the Content project. Safe to re-run (upsert by id + version).
// Usage: node content/scripts/seed-ielts-tests.mjs [--cloud]
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const env = Object.fromEntries(
  readFileSync(path.join(root, "apps/web/.env.local"), "utf8")
    .split("\n")
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
const cloud = process.argv.includes("--cloud");
const prefix = cloud ? "CLOUD_CONTENT_SUPABASE" : "CONTENT_SUPABASE";
const url = env[`${prefix}_URL`];
const key = env[`${prefix}_SERVICE_ROLE_KEY`];
if (!url || !key) throw new Error(`Missing ${prefix}_URL / ${prefix}_SERVICE_ROLE_KEY in apps/web/.env.local`);

const db = createClient(url, key, { auth: { persistSession: false } });
const dir = path.join(root, "content/seed/ielts-tests");
for (const file of readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
  const test = JSON.parse(readFileSync(path.join(dir, file), "utf8"));
  const { error } = await db.from("tests").upsert(test, { onConflict: "id,version" });
  if (error) throw new Error(`${file}: ${error.message}`);
  console.log(`${cloud ? "cloud" : "local"} ${file}: ${test.title}`);
}
