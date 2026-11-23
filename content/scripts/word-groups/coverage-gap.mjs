// Coverage gap: which words of the words table are not yet in any written group or in plan-v2/plan-v3/plan-full,
// tagged with AWL sublist (headword families, heuristic), frequency in the real test seeds, and scope.
// Usage: node content/scripts/word-groups/coverage-gap.mjs [--out content/vocab/batches/coverage-gap.tsv]
import { readFileSync, readdirSync, existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { jsonlFiles, readJsonl, groupsDir, loadWordRows, wordForms, root } from "./lib.mjs";
import { parsePlan } from "./check-plan.mjs";

const CLOSED = new Set(["be-verb", "determiner", "preposition", "pronoun", "conjunction", "modal auxiliary", "do-verb", "have-verb", "number", "interjection", "infinitive-to"]);

/** Linking words that are in the words table as conjunction/adverb: they matter for IELTS Writing, so they are in scope. */
export const LINKERS = {
  contrast: ["however", "nevertheless", "nonetheless", "whereas", "although", "though", "despite", "conversely", "yet", "albeit", "notwithstanding"],
  addition: ["moreover", "furthermore", "besides", "additionally", "likewise", "similarly", "also", "equally"],
  result: ["therefore", "thus", "hence", "consequently", "accordingly", "thereby", "whereby", "so"],
  sequence: ["meanwhile", "subsequently", "eventually", "finally", "otherwise", "instead", "alternatively", "firstly", "secondly", "lastly", "afterwards", "unless", "whether", "provided"],
};
const LINKER_SET = new Set(Object.values(LINKERS).flat());

/** Scope of a table row: "in" (needs a full entry) or "out:<reason>". */
export function scopeOf(r) {
  if (LINKER_SET.has(r.word)) return "in";
  if (CLOSED.has(r.pos)) return "out:function-word";
  if (r.cefr === "A1") return "out:a1-basic";
  return "in";
}

export function loadAwl() {
  const f = path.join(root, "content/vocab/batches/awl-headwords.txt");
  const heads = new Map();
  for (const l of readFileSync(f, "utf8").trim().split("\n")) { const [s, ...w] = l.split(" "); for (const x of w) if (!heads.has(x)) heads.set(x, Number(s)); }
  return heads;
}
const lcp = (a, b) => { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return i; };
const AWL_UK = { analyse: "analyze", labour: "labor", maximise: "maximize", minimise: "minimize", utilise: "utilize", organise: "organize" };
/** AWL sublist (1-10) when the word is a headword or in the family of one, else "". Family = long common prefix. */
export function awlSublist(word, heads) {
  if (heads.has(word)) return String(heads.get(word));
  let best = "";
  for (const [h, s] of heads) {
    const hh = AWL_UK[h] ?? h;
    const n = lcp(word, hh);
    if (n >= Math.max(5, hh.length - 3) && word.length - n <= 5 && hh.length - n <= 3) { best = `${s}~`; break; }
  }
  return best;
}

function testFreq(rows) {
  const surf = new Map();
  for (const r of rows) { if (r.word.includes(" ")) continue; for (const f of wordForms(r.word, r.pos)) { if (!surf.has(f)) surf.set(f, new Set()); surf.get(f).add(`${r.word}:${r.pos}`); } }
  const strings = [];
  const walk = (v) => { if (typeof v === "string") strings.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object") Object.values(v).forEach(walk); };
  for (const d of ["ielts-tests", "writing", "speaking"]) {
    const dir = path.join(root, "content/seed", d);
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".json"))) walk(JSON.parse(readFileSync(path.join(dir, f), "utf8")));
  }
  const freq = new Map();
  for (const s of strings) {
    if (/[ăâđêôơưáàảãạéèẻẽẹíìỉĩịóòỏõọúùủũụýỳỷỹỵ]/i.test(s)) continue;
    for (const w of s.toLowerCase().match(/[a-z]+/g) ?? []) for (const k of surf.get(w) ?? []) freq.set(k, (freq.get(k) ?? 0) + 1);
  }
  return freq;
}

/** plan files whose words count as "planned": plan-v2 always, plan-v3 when it exists. */
function plannedWords(files = ["plan-v2.md", "plan-v3.md"]) {
  const map = new Map();
  for (const f of files) {
    const p = path.join(root, "content/vocab/batches", f);
    if (existsSync(p)) for (const r of parsePlan(readFileSync(p, "utf8"))) for (const w of r.words) if (!map.has(w)) map.set(w, `${f.replace(".md", "")}:${r.slug}`);
  }
  return map;
}

/** `plans` = plan files that count as "planned"; the plan-v3 builder passes only plan-v2 so a rerun does not see its own output. */
export function buildGap({ plans } = {}) {
  const rows = loadWordRows();
  const written = new Map();
  for (const f of jsonlFiles(groupsDir)) for (const { value } of readJsonl(f)) if (value) for (const w of value.words) written.set(w, value.slug);
  const planned = plannedWords(plans);
  const heads = loadAwl();
  const freq = testFreq(rows);
  return rows.map((r) => {
    const k = `${r.word}:${r.pos}`;
    const status = written.has(k) ? "written" : planned.has(k) ? "planned" : "gap";
    return { word: r.word, pos: r.pos, cefr: r.cefr, status, group: written.get(k) ?? planned.get(k) ?? "", awl: awlSublist(r.word, heads), tests: freq.get(k) ?? 0, scope: scopeOf(r) };
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const gap = buildGap();
  const out = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : null;
  if (out) {
    const head = "word\tpos\tcefr\tstatus\tgroup\tawl\ttests\tscope";
    writeFileSync(path.resolve(root, out), [head, ...gap.map((g) => [g.word, g.pos, g.cefr, g.status, g.group, g.awl, g.tests, g.scope].join("\t"))].join("\n") + "\n");
  }
  const inScope = gap.filter((g) => g.scope === "in");
  const by = (f) => inScope.reduce((m, g) => { const k = f(g); m[k] = (m[k] ?? 0) + 1; return m; }, {});
  console.log(`table ${gap.length} words; in scope ${inScope.length}`);
  console.log("status (in scope):", by((g) => g.status));
  console.log("gap by cefr:", by((g) => (g.status === "gap" ? g.cefr : null)));
  console.log("out of scope:", gap.filter((g) => g.scope !== "in").length, "gap AWL (exact/family):", inScope.filter((g) => g.status === "gap" && g.awl).length, "gap seen in tests:", inScope.filter((g) => g.status === "gap" && g.tests).length);
}
