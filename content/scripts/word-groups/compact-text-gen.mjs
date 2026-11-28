// Compact text → entries/groups jsonl for plan-v2 Đợt 2 (p2-*). Usage: node content/scripts/word-groups/compact-text-gen.mjs <batch> <text-file>. DSL: see wip/2026-11-28-vocab-p2-groups.md (Handoff).
import { readFileSync, writeFileSync } from "node:fs";
const R = new URL("../../../", import.meta.url).pathname;
const { loadWordsTable, wordForms } = await import(R + "content/scripts/word-groups/lib.mjs");
const table = loadWordsTable();
const [batch, file] = process.argv.slice(2);
const plan = readFileSync(R + "content/vocab/batches/plan-v2.md", "utf8");
const planRow = (slug) => { const l = plan.split("\n").find((x) => x.includes("| " + slug + " |")); const c = l.split("|").map((s) => s.trim()); return { slug, type: c[3], cefr: c[4], topic: c[5], words: c[6].split(",").map((s) => s.trim()) }; };
const VN = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
const vn = (t, prefix) => (VN.test(t ?? "") ? t : `${prefix}${t}`);
const txt = readFileSync(file, "utf8").split("\n");
const entries = [], groups = []; let g = null;
const sp = (s, d) => (s ?? "").split(d).map((x) => x.trim()).filter((x) => x && x !== "—");
// [[surface]] without "|lemma" → find the group word it is a form of
const resolveMarks = (text, words) => text.replace(/\[\[([^\]|]+)\]\]/g, (m, surf) => { const low = surf.toLowerCase(); const hit = words.find((w) => { const [l, p] = w.split(":"); return wordForms(l, p).has(low); }); return hit ? `[[${surf}|${hit.split(":")[0]}]]` : m; });
const flush = () => { if (g) groups.push(g); g = null; };
for (const raw of txt) {
  const line = raw.trimEnd(); if (!line.trim() || line.startsWith("#") || line.startsWith("E:")) continue;
  if (line.startsWith("@")) { flush(); const [slug, hook, link] = line.slice(1).split("|"); const p = planRow(slug.trim());
    g = { slug: p.slug, type: p.type, minutes: p.words.length >= 7 ? 7 : 6, title_en: "", title_vi: "", cefr: p.cefr, topic: p.topic, words: p.words, hook_vi: hook.trim(), link_vi: link.trim(), diagram: null, ex: {} }; continue; }
  if (g) {
    const m = line.match(/^(t|b|d|dscale|dfam|r|p|v|c|fill|coll|form|listen|recall|write):\s?(.*)$/); if (!m) throw new Error("bad line: " + line.slice(0, 60));
    const [, k, v] = m; const f = v.split("|").map((x) => x.trim());
    if (k === "t") { g.title_en = f[0]; g.title_vi = f[1]; }
    else if (k === "b") g.diagram = { kind: "buckets", buckets: v.split(";").map((s) => { const [l, w] = s.split("="); return { label_vi: l.trim(), words: sp(w, ",") }; }) };
    else if (k === "d") g.diagram = JSON.parse(v);
    else if (k === "dscale") g.diagram = { kind: "scale", items: v.split(";").map((x) => { const [word, level, gloss_vi] = x.split("=").map((y) => y.trim()); return { word, level: +level, gloss_vi }; }) };
    else if (k === "dfam") { const [base, ...rest] = v.split(";"); g.diagram = { kind: "family", base: base.trim(), forms: rest.map((x) => { const [suffix, word, pos, gloss_vi] = x.split(">").map((y) => y.trim()); return { suffix, word, pos, gloss_vi }; }) }; }
    else if (k === "r") { g.root = f[0]; g.part = f[1]; }
    else if (k === "p") g.passage_en = resolveMarks(v, g.words); else if (k === "v") g.passage_vi = v;
    else if (k === "c") g.contrast = { title_vi: f[0], rows: f.slice(1).map((r) => { const [label, note_vi, example_en] = r.split(">"); return { label: label.trim(), note_vi: note_vi.trim(), example_en: example_en.trim() }; }) };
    else if (k === "fill") g.ex.fill = { q: f[0], options: f.slice(1, 4), answer: +f[4], why_vi: vn(f[5], "Lưu ý: ") };
    else if (k === "coll") g.ex.coll = { q: "Chọn câu đúng:", options: f.slice(0, 3), answer: +f[3], why_vi: vn(f[4], "Lưu ý: ") };
    else if (k === "form") g.ex.form = { kind_vi: f[0], q: f[1], options: f.slice(2, 5), answer: +f[5], why_vi: vn(f[6], "Lưu ý: ") };
    else if (k === "listen") g.ex.listen = { say: f[0], hint_vi: f[1], answer: f[2] };
    else if (k === "recall") g.ex.recall = { q: f[0], options: f.slice(1, 4), answer: +f[4], why_vi: f[5] };
    else if (k === "write") g.ex.write = { prompt_vi: v.trim() };
    continue; }
  // entry line (before first @ or lines starting with "E:")
}
// entries: lines beginning "E:" anywhere
let cur = null;
for (const raw of txt) { const line = raw.trimEnd(); if (!line.startsWith("E:")) continue;
  const f = line.slice(2).split("|").map((x) => x.trim());
  const [lemma, pos, uk, us, def, vi, pattern, x1, v1, x2, v2, colls, fam, syn, ant, mis, misnote, tip, reg, extra] = f;
  const row = table.get(`${lemma}:${pos}`); if (!row) throw new Error("not in table " + lemma + ":" + pos);
  const [mw, mr] = (mis || "").split(">"); if (mw && !mr) throw new Error("mis format " + lemma); const mn = misnote;
  const e = { lemma, pos, cefr: row.cefr, ipa_uk: uk, ipa_us: us, forms: [],
    senses: [{ definition_en: def, meaning_vi: vi, pattern: pattern || (pos === "adjective" ? `be ${lemma}` : null), register: reg || null, examples: [{ en: x1, vi: v1 }, { en: x2, vi: v2 }] }],
    collocations: sp(colls, ";"), family: sp(fam, ";").map((s) => { const [word, p] = s.split(":"); return { word, pos: p }; }),
    synonyms: sp(syn, ";").map((s) => { const [word, note_vi] = s.split("="); return { word, note_vi }; }), antonyms: sp(ant, ";"),
    mistakes_vi: mw ? [{ wrong: mw.trim(), right: mr.trim(), note_vi: vn(mn.trim(), "Lưu ý: ") }] : [], ielts_tip: vn(tip, "Mẹo IELTS: ") };
  if (extra && extra.startsWith("P:")) {
    const [spec, why, memo] = extra.slice(2).split(";;");
    e.parts = spec.split("+").map((t) => { const [tx, gl] = t.split("="); const root = tx.endsWith("*"); return { text: root ? tx.slice(0, -1) : tx, kind: root ? "root" : "affix", gloss_vi: (gl ?? "").trim() }; });
    e.why_vi = why.trim(); if (memo) e.memo_vi = memo.trim();
  } else if (extra) Object.assign(e, JSON.parse(extra));
  entries.push(e); }
flush();
for (const x of groups) { x.exercises = { fill: x.ex.fill, coll: x.ex.coll, form: x.ex.form, listen: x.ex.listen, recall: x.ex.recall, write: x.ex.write }; delete x.ex; if (!x.contrast) x.contrast = null; }
for (const x of groups) { if (x.type !== "root") { delete x.root; delete x.part; } }
const gw = new Set(groups.flatMap((x) => x.words)); const miss = [...gw].filter((w) => !entries.some((e) => `${e.lemma}:${e.pos}` === w));
if (miss.length) console.log("MISSING entries:", miss.join(", "));
writeFileSync(R + `content/seed/vocab/entries/${batch}.jsonl`, entries.map((x) => JSON.stringify(x)).join("\n") + "\n");
writeFileSync(R + `content/seed/vocab/groups/${batch}.jsonl`, groups.map((x) => JSON.stringify(x)).join("\n") + "\n");
console.log("entries", entries.length, "groups", groups.length);
