// Adds Vietnamese meaning (`meaning_vi`) and topic to content/vocab/a1-b1.jsonl with Gemini.
// Batches of 50 words; each batch result is cached in content/vocab/vi-cache/ so a rerun
// (e.g. next day, after the free quota resets) only asks for missing batches.
// Output: content/vocab/a1-b1.vi.jsonl (the source file is never overwritten).
// Usage: node content/scripts/gen-vocab-vi.mjs [--limit N] [--sample 100]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const vocabDir = join(root, "content", "vocab");
const cacheDir = join(vocabDir, "vi-cache");
const BATCH = 50;
export const TOPICS = ["family", "education", "work", "health", "environment", "technology",
  "travel", "food", "shopping", "sports", "home", "society"];

function env(name) {
  if (process.env[name]) return process.env[name];
  const line = readFileSync(join(root, "apps", "web", ".env.local"), "utf8").split("\n").find((l) => l.startsWith(`${name}=`));
  return line?.slice(name.length + 1).trim();
}

const args = process.argv.slice(2);
const limit = args.includes("--limit") ? Number(args[args.indexOf("--limit") + 1]) : Infinity;
const sample = args.includes("--sample") ? Number(args[args.indexOf("--sample") + 1]) : 0;

const words = readFileSync(join(vocabDir, "a1-b1.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
mkdirSync(cacheDir, { recursive: true });

const system = `You write short Vietnamese glosses for an English vocabulary list used by Vietnamese IELTS learners.
For each item return {"i": <same i>, "vi": <Vietnamese meaning, 1-6 words, matching the part of speech and the sense in the example>, "topic": <one of ${TOPICS.join(", ")} or null if no topic fits well>}.
Use null for "vi" only when the item is not a real word (e.g. a contraction fragment). Return a JSON array, same order, nothing else.`;

const ai = new GoogleGenAI({ apiKey: env("GEMINI_API_KEY") });
const model = env("GEMINI_MODEL_LIGHT");

async function askBatch(items) {
  const prompt = JSON.stringify(items.map((w, i) => ({ i, word: w.word, pos: w.pos, def: w.definition_en, ex: w.example_en })));
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await ai.models.generateContent({ model, contents: prompt, config: { systemInstruction: system, responseMimeType: "application/json" } });
      const out = JSON.parse(res.text);
      if (!Array.isArray(out) || out.length !== items.length) throw new Error(`expected ${items.length} rows, got ${out?.length}`);
      return out.map((r, i) => ({ word: items[i].word, pos: items[i].pos, vi: typeof r.vi === "string" && r.vi.trim().length >= 2 ? r.vi.trim() : null, topic: TOPICS.includes(r.topic) ? r.topic : null }));
    } catch (error) {
      const quota = /429|quota|RESOURCE_EXHAUSTED/i.test(String(error));
      if (quota && attempt >= 3) throw Object.assign(new Error("Gemini quota reached; rerun later"), { quota: true });
      const busy = /503|UNAVAILABLE|overloaded|high demand/i.test(String(error));
      if (attempt >= (busy ? 8 : 4)) throw error;
      await new Promise((r) => setTimeout(r, attempt * (quota || busy ? 20000 : 3000)));
    }
  }
}

const batches = Math.ceil(words.length / BATCH);
let asked = 0;
try {
  for (let b = 0; b < batches && asked < limit; b++) {
    const file = join(cacheDir, `batch-${String(b).padStart(3, "0")}.json`);
    if (existsSync(file)) continue;
    const items = words.slice(b * BATCH, (b + 1) * BATCH);
    try {
      writeFileSync(file, JSON.stringify(await askBatch(items), null, 0));
      process.stdout.write(`batch ${b + 1}/${batches}\n`);
    } catch (error) {
      if (error.quota) throw error;
      console.error(`batch ${b + 1} skipped: ${String(error.message).slice(0, 120)}`);
    }
    asked++;
  }
} catch (error) {
  console.error(error.message);
}

// Merge every cached batch into the output file.
let withVi = 0;
let cachedBatches = 0;
const merged = words.map((w, index) => {
  const file = join(cacheDir, `batch-${String(Math.floor(index / BATCH)).padStart(3, "0")}.json`);
  if (!existsSync(file)) return w;
  const row = JSON.parse(readFileSync(file, "utf8"))[index % BATCH];
  if (row?.word !== w.word) return w;
  if (row.vi) withVi++;
  const sources = row.vi && !w.sources.includes("ai-generated") ? [...w.sources, "ai-generated"] : w.sources;
  return { ...w, meaning_vi: row.vi, topic: row.topic, sources };
});
for (let b = 0; b < batches; b++) if (existsSync(join(cacheDir, `batch-${String(b).padStart(3, "0")}.json`))) cachedBatches++;
writeFileSync(join(vocabDir, "a1-b1.vi.jsonl"), merged.map((w) => JSON.stringify(w)).join("\n") + "\n");
console.log(`batches ${cachedBatches}/${batches} · words with meaning_vi ${withVi}/${words.length} (${((100 * withVi) / words.length).toFixed(1)}%)`);

// Random sample for the owner to review, as a markdown table.
if (sample > 0) {
  const done = merged.filter((w) => w.meaning_vi);
  const picked = [];
  for (let k = 0; k < Math.min(sample, done.length); k++) picked.push(done[(k * 7919) % done.length]);
  const rows = picked.map((w) => `| ${w.word} | ${w.pos} | ${w.cefr} | ${w.meaning_vi} | ${w.topic ?? ""} | ${(w.example_en ?? "").replace(/\|/g, "/")} |`);
  writeFileSync(join(vocabDir, "vi-sample.md"),
    `# Mẫu ${picked.length} nghĩa VI để duyệt\n\nSinh tự động bởi \`gen-vocab-vi.mjs --sample\`. Sai ở dòng nào → ghi chú cạnh dòng đó.\n\n| Từ | Loại | Cấp | Nghĩa VI | Chủ đề | Ví dụ |\n| --- | --- | --- | --- | --- | --- |\n${rows.join("\n")}\n`);
  console.log(`sample → content/vocab/vi-sample.md`);
}
