// Writes docs/specs/sprint-5/road-7-0-by-day.md (Vietnamese, for the owner) from content/road/curriculum.json.
// Usage: node content/road/render.mjs      (run after build.mjs)
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { root } from "../scripts/word-groups/lib.mjs";
import { loadSources } from "./sources.mjs";
import { validate } from "./validate.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(root, "docs/specs/sprint-5/road-7-0-by-day.md");
const num = (n) => n.toLocaleString("de-DE");
const cell = (s) => s.replaceAll("|", "/");

export function render(c, src) {
  const { stats } = validate(c, src);
  const items = c.days.flatMap((d) => d.items.map((i) => ({ ...i, day: d.day })));
  const count = (pred) => items.filter(pred).length;
  const refs = (pred) => new Set(items.filter(pred).flatMap((i) => [i.ref].flat()));
  const roadGroups = [...refs((i) => i.kind === "vocab_new")].map((r) => src.groups.get(r.slice(6)));
  const tierRows = c.tiers.map((t) => {
    const ds = c.days.filter((d) => d.tier === t.code);
    const focus = c.units.filter((u) => u.tier === t.code).map((u) => u.focus_vi);
    return `| ${t.name_vi} | ${t.units[0]}–${t.units[1]} | ${ds[0].day}–${ds.at(-1).day} | ${t.code === "foundation" || t.code === "format" ? `${focus[0]} → ${focus.at(-1)}` : focus[0]} |`;
  });
  const reuse = (label, pred, total) => {
    const used = count(pred);
    const unique = refs(pred).size;
    return `| ${label} | ${used} | ${unique}${total ? ` / ${total}` : ""} | ${unique ? (used / unique).toFixed(1) : "–"} |`;
  };
  const lines = [
    "# Lộ trình 0 → 7.0 theo từng ngày",
    "",
    "Sinh tự động từ [curriculum.json](../../../content/road/curriculum.json) (`node content/road/build.mjs && node content/road/render.mjs`), không sửa tay. Cấu trúc: [F11 · Nội dung theo tầng](F11-road.md#nội-dung-theo-tầng).",
    "",
    `- ${c.days_total} ngày = ${c.units.length} chặng × 10 bước + ${c.milestones.length} ngày Kiểm tra mốc. Mỗi ngày ≤ 3 việc, khoảng ${c.minutes_per_day} phút.`,
    "- **Việc phải xong** = mục bắt buộc của ngày: xong là đạt chuỗi ngày và mở ngày sau. **Bổ sung** làm thêm nếu còn thời gian.",
    "- Từ mới: mỗi mục \"Từ mới\" có sẵn phần ôn nhóm đã học 1, 3, 7, 16 ngày trước.",
    "",
    "## Tổng quan",
    "",
    "| Tầng | Chặng | Ngày | Trọng tâm |",
    "| --- | --- | --- | --- |",
    ...tierRows,
    "",
    "| Mốc | Ngày | Band đích | Từ đã dạy | Từ đã thuộc cần có |",
    "| --- | --- | --- | --- | --- |",
    ...c.milestones.map((m) => `| ${m.m} | ${m.day} | ${m.band.toFixed(1)} | ${num(m.words_taught)} | ${num(m.words_required)} |`),
    "",
    "## Nội dung còn thiếu",
    "",
    "Đường học đã trỏ tới đúng id; các mục dưới đây app mở được nhưng nội dung chưa đủ hoặc phải dùng lại.",
    "",
    "| Loại | Số lần trên đường | Bài khác nhau | Trung bình mỗi bài dùng |",
    "| --- | --- | --- | --- |",
    reuse("Viết Task 2", (i) => i.kind === "writing_task2" || i.kind === "writing_rewrite", src.writing.size),
    reuse("Viết Task 1", (i) => i.kind === "writing_task1", null),
    reuse("Nói (Part 1–3)", (i) => i.kind.startsWith("speaking"), src.speaking.size),
    reuse("Bài đọc/nghe trong đề", (i) => (i.kind === "reading" || i.kind === "listening" || i.kind === "shadowing") && i.ref.startsWith("test:"), null),
    reuse("Chép chính tả + Shadowing", (i) => i.ref.startsWith?.("dictation:"), src.dictation.size),
    "",
    `- **Ngữ pháp chưa có bài**: ${stats.grammarPlanned.length} chủ điểm, ${count((i) => i.kind === "grammar" && stats.grammarPlanned.includes(i.ref))} ngày (${stats.grammarPlanned.map((r) => `\`${r.slice(8)}\``).join(", ")}).`,
    `- **Nghe/Đọc theo cấp** (\`graded:\`): ${count((i) => i.kind.endsWith("_graded"))} ngày, chưa có bài nào.`,
    `- **Bộ câu theo dạng đề** (\`qtype:\`, ngân hàng câu): ${count((i) => (i.kind === "reading" || i.kind === "listening") && i.ref.startsWith("qtype:"))} ngày luyện + ${count((i) => i.kind === "question_type_lesson")} bài học dạng đề (S6 F5) chưa viết; dạng đã hết câu trong 5 đề nên cần ngân hàng câu: ${[...refs((i) => i.ref.startsWith?.("qtype:") && i.kind !== "question_type_lesson")].map((r) => `\`${r.slice(6)}\``).join(", ")}.`,
    `- **Phát âm F8**: ${count((i) => i.kind === "pronunciation")} ngày trỏ tới 60 bước \`s0-1\`…\`s7-7\`, nội dung bước chưa viết.`,
    `- **Nhóm từ**: đường dạy ${roadGroups.length} nhóm, đã viết ${roadGroups.filter((g) => g.written).length}; ${src.groups.size - roadGroups.length} nhóm còn lại (${num([...src.groups.values()].filter((g) => !roadGroups.includes(g)).reduce((n, g) => n + g.words.length, 0))} từ) chỉ ở tab Từ vựng.`,
    "",
  ];
  for (const t of c.tiers) {
    lines.push(`## ${t.name_vi} (chặng ${t.units[0]}–${t.units[1]})`, "");
    for (const u of c.units.filter((x) => x.tier === t.code)) {
      lines.push(`### Chặng ${u.unit} · ${u.topic_vi} · ${u.focus_vi} (ngày ${u.first_day}–${u.last_day})`, "", "| Ngày | Việc phải xong | Bổ sung | Phút |", "| --- | --- | --- | --- |");
      for (const d of c.days.filter((x) => x.unit === u.unit)) {
        const [first, ...rest] = d.items;
        const minutes = d.items.reduce((s, i) => s + i.minutes, 0);
        lines.push(`| ${d.day} | ${cell(first.title_vi)} | ${cell(rest.map((i) => i.title_vi).join(" · ") || "–")} | ${minutes} |`);
      }
      lines.push("");
    }
  }
  return lines.join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const c = JSON.parse(readFileSync(path.join(here, "curriculum.json"), "utf8"));
  writeFileSync(out, render(c, loadSources()));
  console.log(`→ ${path.relative(process.cwd(), out)}`);
}
