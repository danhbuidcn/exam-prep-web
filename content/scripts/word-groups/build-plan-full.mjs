// Builds the "full" vocabulary scope for IELTS 7.0 from the hand-written specs in content/vocab/batches/spec/:
//   1. extra-words.txt  -> appended to content/vocab/extra.jsonl (words the CEFR-J table lacks)
//   2. roots.txt + affixes.txt -> content/seed/vocab/roots/plan-full.jsonl (roots, prefixes, suffixes; 4 parts roots-1..roots-4)
//   3. every in-scope word still not in a group -> content/vocab/batches/plan-v3.md (root groups in parts roots-N, the rest in cov-1..cov-5)
// Safe to rerun: extras are only added when missing, plan-full/plan-v3 are rewritten from scratch.
// Usage: node content/scripts/word-groups/build-plan-full.mjs [--dry]
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CEFR_ORDER, loadWordRows, root } from "./lib.mjs";
import { LINKERS, buildGap } from "./coverage-gap.mjs";

const specDir = path.join(root, "content/vocab/batches/spec");
const rootsOut = path.join(root, "content/seed/vocab/roots/plan-full.jsonl");
const planOut = path.join(root, "content/vocab/batches/plan-v3.md");
const PARTS = 4;
const COV_PARTS = 5; // 4 is not enough: a cov part holds at most 120 groups
const TABLE_CAP = 24;
const lines = (file) => readFileSync(path.join(specDir, file), "utf8").split("\n").filter((l) => l.trim() && !l.startsWith("#"));
const cefrIdx = (c) => CEFR_ORDER.indexOf(c);
const maxCefr = (cs) => cs.reduce((a, b) => (cefrIdx(b) > cefrIdx(a) ? b : a));
const minCefr = (cs) => cs.reduce((a, b) => (cefrIdx(b) < cefrIdx(a) ? b : a));
const kebab = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Splits n words into group sizes of 6-8; words that do not fit (n % … ) stay unclaimed. */
export function groupSizes(n) {
  const sizes = [];
  let left = n;
  while (left > 16) { sizes.push(8); left -= 8; }
  if (left >= 12) { sizes.push(Math.ceil(left / 2), Math.floor(left / 2)); left = 0; }
  else if (left >= 6) { sizes.push(Math.min(8, left)); left -= Math.min(8, left); }
  return { sizes, left };
}

/** Fills groups of the given sizes in order; a lemma never appears twice in a group (other pos of it wait for the next group). Returns { groups, left }. */
export function chunkDistinct(keys, sizes) {
  const groups = [];
  let queue = [...keys];
  for (const size of sizes) {
    const cur = [];
    const lemmas = new Set();
    const held = [];
    while (cur.length < size && queue.length) {
      const k = queue.shift();
      const lemma = k.split(":")[0];
      if (lemmas.has(lemma)) held.push(k);
      else { cur.push(k); lemmas.add(lemma); }
    }
    queue = [...held, ...queue];
    groups.push(cur);
  }
  return { groups, left: queue };
}

/** Balanced sizes for n words in groups of at most `max` words. */
const balanced = (n, max) => {
  if (!n) return [];
  const k = Math.ceil(n / max);
  return Array.from({ length: k }, (_, i) => Math.floor(n / k) + (i < n % k ? 1 : 0));
};

/** Puts words that did not fit into the groups that are not full and do not have the lemma yet; returns the words still homeless. */
function squeeze(groups, left) {
  return left.filter((k) => {
    const lemma = k.split(":")[0];
    const home = groups.filter((g) => g.length < 8 && !g.some((x) => x.split(":")[0] === lemma)).sort((a, b) => a.length - b.length)[0];
    if (!home) return true;
    home.push(k);
    return false;
  });
}

function addExtras() {
  const have = new Set(loadWordRows().map((r) => `${r.word}:${r.pos}`));
  const rows = [];
  for (const l of lines("extra-words.txt")) {
    const [spec] = l.split(/ (?=[a-z]+$)/);
    const [word, pos, cefr] = spec.split(":");
    if (have.has(`${word}:${pos}`)) continue;
    have.add(`${word}:${pos}`);
    rows.push({ word, pos, cefr, variants: [], ngsl_rank: null, ipa_us: null, definition_en: null, example_en: null, tatoeba_id: null, meaning_vi: null, topic: null, sources: ["curated"] });
  }
  if (rows.length) appendFileSync(path.join(root, "content/vocab/extra.jsonl"), rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
  return rows.length;
}

const glossOf = new Map();
const affixDefs = lines("affixes.txt").map((l) => {
  const [kind, id, text, gloss_vi, origin, words] = l.split("|");
  const variants = text.split("/").map((t) => t.replace(/\(s\)/, "").replace(/-/g, "")).filter(Boolean);
  glossOf.set(text, gloss_vi);
  return { kind, id, text, gloss_vi, origin, variants, words: words.split(" ") };
});

function affixesFor(lemmas, rootForms) {
  const found = [];
  for (const a of affixDefs) {
    const hit = lemmas.some((w) => a.kind === "prefix"
      ? a.variants.some((v) => w.startsWith(v) && w.length - v.length >= 3 && rootForms.some((f) => w.slice(v.length).includes(f)))
      : a.variants.some((v) => w.endsWith(v) && w.length - v.length >= 3));
    if (hit) found.push({ text: a.text, gloss_vi: a.gloss_vi });
    if (found.length >= 8) break;
  }
  return found;
}

function buildRoots(byLemma) {
  const out = [];
  const dropped = [];
  for (const l of lines("roots.txt")) {
    const [id, spellings, meaning_vi, origin, wordsText] = l.split("|");
    const forms = spellings.split(",");
    const keys = [];
    const lemmas = [];
    for (const w of wordsText.split(" ")) for (const r of byLemma.get(w) ?? []) { keys.push(`${r.word}:${r.pos}`); if (!lemmas.includes(w)) lemmas.push(w); }
    const table = [...new Set(keys)].slice(0, TABLE_CAP);
    if (table.length < 6 || lemmas.length < 5) { dropped.push(`${id} (${table.length} keys)`); continue; }
    const cefr = minCefr(table.map((k) => byLemma.get(k.split(":")[0]).find((r) => r.pos === k.split(":")[1]).cefr));
    out.push({
      kind: "root", id, form: `-${forms[0]}-`, alt: forms[1] ? `-${forms[1]}-` : "", forms, meaning_vi, cefr,
      origin_note_vi: `Gốc ${origin}. Tiền tố, hậu tố và nghĩa "vì sao" do Claude tự viết cho người học.`,
      table, affixes: affixesFor(lemmas, forms), groups: [],
    });
  }
  return { roots: out, dropped };
}

function buildAffixRows(byLemma) {
  const rows = [];
  const dropped = [];
  for (const a of affixDefs) {
    const keys = [];
    for (const w of a.words) for (const r of byLemma.get(w) ?? []) keys.push(`${r.word}:${r.pos}`);
    const table = [...new Set(keys)].slice(0, TABLE_CAP);
    if (table.length < 6) { dropped.push(`${a.kind}:${a.id} (${table.length})`); continue; }
    const first = a.variants[0];
    rows.push({
      kind: a.kind, id: (a.kind === "prefix" ? "pf" : "sf") + a.id, form: a.kind === "prefix" ? `${first}-` : `-${first}`, alt: "", forms: a.variants,
      meaning_vi: a.gloss_vi, cefr: minCefr(table.map((k) => byLemma.get(k.split(":")[0]).find((r) => r.pos === k.split(":")[1]).cefr)),
      origin_note_vi: `Nguồn gốc ${a.origin}. Nghĩa "vì sao" do Claude tự viết cho người học.`,
      table, affixes: [{ text: a.text, gloss_vi: a.gloss_vi }], groups: [],
    });
  }
  return { rows, dropped };
}

const row = (n, g) => `| ${n} | ${g.slug} | ${g.type} | ${g.cefr} | general | ${g.words.join(", ")} |`;
const partBlock = (part, title, groups) => `\n## ${title}\n\nPart: \`${part}\`\n\n| # | slug | type | cefr | topic | words |\n| --- | --- | --- | --- | --- | --- |\n${groups.map((g, i) => row(i + 1, g)).join("\n")}\n`;

function main() {
  const dry = process.argv.includes("--dry");
  const added = dry ? 0 : addExtras();
  const rows = loadWordRows();
  const byLemma = new Map();
  for (const r of rows) { if (!byLemma.has(r.word)) byLemma.set(r.word, []); byLemma.get(r.word).push(r); }
  const cefrOf = (k) => byLemma.get(k.split(":")[0]).find((r) => r.pos === k.split(":")[1]).cefr;

  const gap = buildGap({ plans: ["plan-v2.md"] }).filter((g) => g.scope === "in" && g.status === "gap");
  const free = new Set(gap.map((g) => `${g.word}:${g.pos}`));

  // ---- roots: root groups take the free words of the root table ----
  const { roots, dropped } = buildRoots(byLemma);
  const rootGroups = [];
  for (const r of roots) {
    const mine = r.table.filter((k) => free.has(k));
    const { sizes } = groupSizes(mine.length);
    const { groups } = chunkDistinct(mine, sizes);
    const ok = groups.filter((g) => g.length >= 6);
    ok.forEach((words, i) => {
      words.forEach((k) => free.delete(k));
      const cefr = maxCefr(words.map(cefrOf));
      const slug = `${cefr.toLowerCase()}-general-root-${r.id}-${ok.length === 1 ? "all" : i + 1}`;
      r.groups.push(slug);
      rootGroups.push({ slug, type: "root", cefr, words, rootId: r.id });
    });
  }
  const { rows: affixRows, dropped: droppedAffix } = buildAffixRows(byLemma);

  // ---- parts of plan-full: split roots (and affix rows) into PARTS parts with a similar number of root-group words ----
  const total = rootGroups.reduce((n, g) => n + g.words.length, 0);
  let cum = 0;
  const partOfRoot = new Map();
  for (const r of roots) {
    const w = rootGroups.filter((g) => g.rootId === r.id).reduce((n, g) => n + g.words.length, 0);
    partOfRoot.set(r.id, Math.min(PARTS, 1 + Math.floor((cum * PARTS) / total)));
    cum += w;
  }
  const full = [
    ...roots.map((r) => ({ ...r, part: `roots-${partOfRoot.get(r.id)}` })),
    ...affixRows.map((r, i) => ({ ...r, part: `roots-${1 + Math.floor((i * PARTS) / affixRows.length)}` })),
  ];

  // ---- cov pool: linking words, phrasal verbs, then everything else ----
  const covGroups = [];
  const take = (keys, slugOf, type) => {
    keys.forEach((k) => free.delete(k));
    return { slug: slugOf, type, cefr: maxCefr(keys.map(cefrOf)), words: keys };
  };
  for (const [fn, list] of Object.entries(LINKERS)) {
    const keys = [...free].filter((k) => list.includes(k.split(":")[0]) && !k.includes(" "));
    const { groups } = chunkDistinct(keys, groupSizes(keys.length).sizes);
    groups.filter((ks) => ks.length >= 6).forEach((ks, i, all) => { const g = take(ks, "", "collocation"); g.slug = `${g.cefr.toLowerCase()}-general-linking-${fn}${all.length > 1 ? `-${i + 1}` : ""}`; covGroups.push(g); });
  }
  const phrasal = [...free].filter((k) => k.includes(" ") && k.endsWith(":verb")).sort();
  const used = new Set(covGroups.map((g) => g.slug));
  const lemma = (x) => kebab(x.split(":")[0]).replace(/^root$/, "rootword"); // a slug may only contain "-root-" in a root group
  const place = (keys, slugOf, type) => {
    const { groups, left } = chunkDistinct(keys, balanced(keys.length, 7));
    const homeless = squeeze(groups, left);
    if (homeless.length) throw new Error(`could not place: ${homeless.join(", ")}`);
    groups.filter((g) => g.length).forEach((ks, i) => {
      const g = take(ks, "", type);
      let slug = slugOf(g, ks, i);
      for (let n = 2; used.has(slug); n++) slug = `${slugOf(g, ks, i)}-${n}`;
      used.add(slug);
      g.slug = slug;
      covGroups.push(g);
    });
  };
  place(phrasal, (g, ks, i) => `${g.cefr.toLowerCase()}-general-phrasal-${lemma(ks[0].split(" ")[0])}-${i + 1}`, "collocation");
  const rest = [...free].sort((a, b) => cefrIdx(cefrOf(a)) - cefrIdx(cefrOf(b)) || a.localeCompare(b));
  place(rest, (g, ks) => `${g.cefr.toLowerCase()}-general-${lemma(ks[0])}-to-${lemma(ks.at(-1))}`, "topic");

  // ---- write ----
  const rootPart = (g) => partOfRoot.get(g.rootId);
  const byRootPart = (n) => rootGroups.filter((g) => rootPart(g) === n);
  const covWords = covGroups.reduce((n, g) => n + g.words.length, 0);
  let covCum = 0;
  const covParts = Array.from({ length: COV_PARTS }, () => []);
  for (const g of covGroups) {
    covParts[Math.min(COV_PARTS - 1, Math.floor((covCum * COV_PARTS) / covWords))].push(g);
    covCum += g.words.length;
  }
  const head = `# Plan v3: nhóm từ còn thiếu để đủ cho IELTS 7.0\n\nSinh bằng \`node content/scripts/word-groups/build-plan-full.mjs\` từ \`content/vocab/batches/spec/\` (không sửa tay: sửa spec rồi chạy lại). Kiểm tra: \`node content/scripts/word-groups/check-plan.mjs content/vocab/batches/plan-v3.md\`.\n\n- Phần \`roots-1\`…\`roots-4\`: nhóm gốc từ của các gốc trong [\`roots/plan-full.jsonl\`](../../seed/vocab/roots/plan-full.jsonl) (worker \`roots-N\`).\n- Phần \`cov-1\`…\`cov-${COV_PARTS}\`: phần còn lại của bảng từ trong phạm vi (worker \`cov-N\`): họ từ/chủ đề (xếp theo cấp rồi theo chữ cái nên cùng cấp, hay cùng gốc), cụm động từ (\`phrasal\`), từ nối (\`linking\`; loại \`collocation\`).\n- Không từ nào trùng với plan-v2, nhóm đã viết, hay nhóm khác trong plan này.\n`;
  const md = head
    + [1, 2, 3, 4].map((n) => partBlock(`roots-${n}`, `Gốc từ · roots-${n} (${byRootPart(n).length} nhóm)`, byRootPart(n))).join("")
    + covParts.map((gs, i) => partBlock(`cov-${i + 1}`, `Phủ từ còn thiếu · cov-${i + 1} (${gs.length} nhóm)`, gs)).join("");
  if (!dry) {
    writeFileSync(rootsOut, full.map((r) => JSON.stringify(r)).join("\n") + "\n");
    writeFileSync(planOut, md);
  }
  const wordsIn = (gs) => gs.reduce((n, g) => n + g.words.length, 0);
  console.log(JSON.stringify({
    extrasAdded: added, rootsKept: roots.length, rootsDropped: dropped, affixRows: affixRows.length, prefixes: affixRows.filter((r) => r.kind === "prefix").length, suffixes: affixRows.filter((r) => r.kind === "suffix").length, affixDropped: droppedAffix,
    rootGroups: rootGroups.length, rootGroupWords: wordsIn(rootGroups), covGroups: covGroups.length, covWords, leftover: free.size,
    perRootPart: [1, 2, 3, 4].map((n) => [byRootPart(n).length, wordsIn(byRootPart(n))]), perCovPart: covParts.map((g) => [g.length, wordsIn(g)]),
  }, null, 1));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
