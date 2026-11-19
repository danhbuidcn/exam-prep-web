// Step 1 of a word-group batch: pick candidate words, fetch their UK IPA from Wiktionary (kaikki.org), and write a brief
// for the writer (Claude) at content/vocab/batches/<batch>.md. Format of the files to write: content/seed/vocab/word-groups-format.md
//
// Usage:
//   node content/scripts/word-groups/plan-batch.mjs --batch a2-env-01 --cefr A2 --topics environment,travel [--pool 60] [--untagged 20] [--groups 6]
//   node content/scripts/word-groups/plan-batch.mjs --batch pilot --words rain:noun,cloudy:adjective,...
// Words already in a group or an entries file are skipped. UK IPA cache: content/vocab/raw/kaikki-ipa-uk.jsonl (gitignored).
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CEFR_ORDER, entriesDir, groupsDir, jsonlFiles, loadWordsTable, normalizeIpa, readJsonl, root } from "./lib.mjs";

const arg = (name, fallback = null) => (process.argv.includes(`--${name}`) ? process.argv[process.argv.indexOf(`--${name}`) + 1] : fallback);
const batch = arg("batch");
if (!batch || !/^[a-z0-9-]+$/.test(batch)) throw new Error("--batch <kebab-name> is required");
const table = loadWordsTable();

const taken = new Set([
  ...jsonlFiles(entriesDir).flatMap(readJsonl).map((x) => x.value && `${x.value.lemma}:${x.value.pos}`),
  ...jsonlFiles(groupsDir).flatMap(readJsonl).flatMap((x) => x.value?.words ?? []),
]);

// ---- Pick words ----
const CONTENT_POS = new Set(["noun", "verb", "adjective", "adverb"]);
const byRank = (a, b) => (a.ngsl_rank ?? 1e9) - (b.ngsl_rank ?? 1e9) || a.word.localeCompare(b.word);
let picked;
if (arg("words")) {
  picked = arg("words").split(",").map((k) => {
    const row = table.get(k.trim());
    if (!row) throw new Error(`${k} is not in the words table (lemma:pos)`);
    return row;
  });
} else {
  const cefr = arg("cefr");
  if (!CEFR_ORDER.includes(cefr)) throw new Error("--cefr A2|B1|... is required (or --words)");
  const topics = arg("topics")?.split(",") ?? null;
  const free = [...table.values()].filter((r) => r.cefr === cefr && CONTENT_POS.has(r.pos) && !taken.has(`${r.word}:${r.pos}`));
  const tagged = free.filter((r) => r.topic && (!topics || topics.includes(r.topic))).sort(byRank).slice(0, Number(arg("pool", 60)));
  const untagged = free.filter((r) => !r.topic).sort(byRank).slice(0, Number(arg("untagged", 0)));
  picked = [...tagged, ...untagged];
}

// ---- UK IPA from kaikki (cached) ----
const cacheFile = path.join(root, "content/vocab/raw/kaikki-ipa-uk.jsonl");
const cache = new Map(existsSync(cacheFile) ? readFileSync(cacheFile, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)).map((r) => [r.word, r]) : []);
const KAIKKI_POS = { noun: "noun", verb: "verb", adjective: "adj", adverb: "adv", preposition: "prep", conjunction: "conj", pronoun: "pron", determiner: "det" };
const UK_TAGS = ["Received-Pronunciation", "UK", "British"];
const US_TAGS = ["General-American", "US", "American"];

async function fetchWord(word) {
  const c = word[0].toLowerCase();
  const two = word.length > 1 ? word.slice(0, 2) : `${word}_`;
  const url = `https://kaikki.org/dictionary/English/meaning/${encodeURIComponent(c)}/${encodeURIComponent(two)}/${encodeURIComponent(word)}.jsonl`;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (res.status === 404) return { word, entries: [] };
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const lines = (await res.text()).split("\n").filter(Boolean).map((l) => JSON.parse(l));
      const pick = (sounds, tags) => sounds.find((s) => s.ipa && (s.tags ?? []).some((t) => tags.includes(t)))?.ipa ?? null;
      const untagged = (sounds) => sounds.find((s) => s.ipa && !(s.tags ?? []).length)?.ipa ?? null;
      return {
        word,
        entries: lines
          .map((d) => ({ pos: d.pos, uk: pick(d.sounds ?? [], UK_TAGS), us: pick(d.sounds ?? [], US_TAGS), any: untagged(d.sounds ?? []) }))
          .filter((e) => e.uk || e.us || e.any),
      };
    } catch {
      await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
    }
  }
  return null; // network trouble: not cached, retried next run
}
const todo = [...new Set(picked.map((r) => r.word))].filter((w) => !cache.has(w));
mkdirSync(path.dirname(cacheFile), { recursive: true });
for (let i = 0; i < todo.length; i += 6) {
  const results = await Promise.all(todo.slice(i, i + 6).map(fetchWord));
  for (const r of results.filter(Boolean)) {
    cache.set(r.word, r);
    appendFileSync(cacheFile, `${JSON.stringify(r)}\n`);
  }
}
const ipaUk = (row) => {
  const entries = cache.get(row.word)?.entries ?? [];
  const samePos = entries.filter((e) => e.pos === KAIKKI_POS[row.pos]);
  const found = [...samePos, ...entries].find((e) => e.uk) ?? [...samePos, ...entries].find((e) => e.any);
  return normalizeIpa(found?.uk ?? found?.any ?? null);
};

// ---- Brief ----
const rows = picked.map((r) => `| ${r.word} | ${r.pos} | ${r.cefr} | ${r.topic ?? ""} | ${ipaUk(r) ?? "(write)"} | ${normalizeIpa(r.ipa_us) ?? "(write)"} | ${r.meaning_vi ?? ""} |`);
const groups = arg("groups", Math.max(1, Math.floor(picked.length / 7)));
const brief = `# Word-group batch \`${batch}\`

Write \`content/seed/vocab/entries/${batch}.jsonl\` and \`content/seed/vocab/groups/${batch}.jsonl\` following
[word-groups-format.md](../../seed/vocab/word-groups-format.md). Original text only (never copy a published dictionary).

- Make about ${groups} groups of 6–8 words from the candidates below (≤ 50 words in total). Each group = one IELTS theme + a
  meaning cluster or word family. Leave out candidates that do not fit; you may add words from \`content/vocab/a1-b1.jsonl\`
  at the same level or below when a group needs them (not already used in another batch).
- IPA: values below are Wiktionary, already converted where mechanical; make each one follow the house style in the format doc
  (UK RP non-rhotic; US with ː on long vowels, ɚ/ɝː, oʊ) and fix it if wrong for this pos. "(write)" = write it yourself.
- \`meaning_vi\` below is an old short hint only; write the entry's Vietnamese yourself.
- Check, fix and repeat until clean: \`node content/scripts/word-groups/validate.mjs ${batch}\`

| lemma | pos | cefr | topic | ipa_uk (Wiktionary) | ipa_us | old meaning_vi |
| --- | --- | --- | --- | --- | --- | --- |
${rows.join("\n")}
`;
const out = path.join(root, "content/vocab/batches", `${batch}.md`);
mkdirSync(path.dirname(out), { recursive: true });
writeFileSync(out, brief);
const missing = picked.filter((r) => !ipaUk(r)).length;
console.log(`${path.relative(root, out)}: ${picked.length} candidates, UK IPA found for ${picked.length - missing} (${missing} to write)`);
