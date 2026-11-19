// Prints word groups with their full entries as readable Markdown (for quality review).
// Usage: node content/scripts/word-groups/print-group.mjs (--batch <name>[,<name>] | --slug <slug>[,<slug>]) [--out <file.md>]
import { writeFileSync } from "node:fs";
import path from "node:path";
import { entriesDir, groupsDir, jsonlFiles, readJsonl, root } from "./lib.mjs";

const arg = (name) => (process.argv.includes(`--${name}`) ? process.argv[process.argv.indexOf(`--${name}`) + 1] : null);
const batch = arg("batch");
const slugs = arg("slug")?.split(",");
if (!batch && !slugs) throw new Error("--batch <name> or --slug <slug> is required");

const entries = new Map(jsonlFiles(entriesDir).flatMap(readJsonl).map((x) => [`${x.value.lemma}:${x.value.pos}`, x.value]));
const groups = (batch ? batch.split(",").flatMap((b) => readJsonl(path.join(groupsDir, `${b}.jsonl`))) : jsonlFiles(groupsDir).flatMap(readJsonl))
  .map((x) => x.value)
  .filter((g) => !slugs || slugs.includes(g.slug));
if (!groups.length) throw new Error("No group found");

const bold = (passage) => passage.replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, "**$1**");
const list = (items) => (items.length ? items.join(" · ") : "—");

function entryMd(e) {
  const out = [`#### ${e.lemma} · ${e.pos} · ${e.cefr}`, "", `UK ${e.ipa_uk} · US ${e.ipa_us}`, ""];
  e.senses.forEach((s, i) => {
    const extra = [s.pattern && `\`${s.pattern}\``, s.register && `_${s.register}_`].filter(Boolean).join(" · ");
    out.push(`${i + 1}. ${s.definition_en} — **${s.meaning_vi}**${extra ? ` · ${extra}` : ""}`);
    for (const x of s.examples) out.push(`   - ${x.en}  \n     _${x.vi}_`);
  });
  out.push(
    "",
    `- **Collocation:** ${list(e.collocations)}`,
    `- **Họ từ:** ${list(e.family.map((f) => `${f.word} (${f.pos})`))}`,
    `- **Đồng nghĩa:** ${list(e.synonyms.map((s) => `${s.word} — ${s.note_vi}`))}`,
    `- **Trái nghĩa:** ${list(e.antonyms)}`,
    ...e.mistakes_vi.map((m) => `- **Lỗi hay gặp:** ✗ ${m.wrong} → ✓ ${m.right} — ${m.note_vi}`),
    `- **IELTS:** ${e.ielts_tip}`,
    "",
  );
  return out.join("\n");
}

const md = [
  `# Nhóm từ — ${batch ? `lô ${batch.split(",").map((b) => `\`${b}\``).join(", ")}` : slugs.join(", ")}`,
  "",
  `Sinh bởi \`node content/scripts/word-groups/print-group.mjs ${batch ? `--batch ${batch}` : `--slug ${slugs.join(",")}`}\` từ \`content/seed/vocab/\`; không sửa tay. Định dạng: [word-groups-format.md](../../../../content/seed/vocab/word-groups-format.md).`,
  "",
  ...groups.map((g, i) => `${i + 1}. [${g.title_en} — ${g.title_vi}](#${g.slug}) · ${g.cefr} · ${g.topic} · ${g.words.length} từ`),
  "",
];
for (const g of groups) {
  md.push(`<a id="${g.slug}"></a>`, "", `## ${g.title_en} — ${g.title_vi}`, "", `\`${g.slug}\` · ${g.cefr} · ${g.topic} · ${g.words.map((k) => k.split(":")[0]).join(", ")}`, "");
  md.push("### Đoạn văn", "", bold(g.passage_en), "", `> ${g.passage_vi}`, "");
  if (g.contrast) {
    md.push("### Phân biệt", "", "| Từ | Khác nhau | Ví dụ |", "| --- | --- | --- |");
    for (const c of g.contrast) md.push(`| ${c.word} | ${c.note_vi} | ${c.example_en} |`);
    md.push("");
  }
  md.push("### Mục từ", "");
  for (const key of g.words) md.push(entries.has(key) ? entryMd(entries.get(key)) : `#### ${key} — (chưa có mục từ)\n`);
}

const text = `${md.join("\n").trim()}\n`;
const out = arg("out");
if (out) {
  writeFileSync(path.resolve(root, out), text);
  console.log(`${out}: ${groups.length} groups`);
} else process.stdout.write(text);
