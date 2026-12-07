// Quick check of authoring modules: node content/scripts/ielts-tests/check.mjs listening-3 reading-4 …
// Builds each module in memory (throws if an evidence quote is not in the text) and prints size + question-type mix.
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
let bad = 0;
for (const name of process.argv.slice(2)) {
  const { default: t } = await import(path.join(here, `${name}.mjs`));
  const problems = [];
  if (t.question_count !== 40) problems.push(`question_count ${t.question_count}`);
  const words = (s) => (s.paragraphs ?? s.transcript).map((p) => p.text).join(" ").split(/\s+/).length;
  const sizes = t.body.sections.map(words);
  const min = t.skill === "reading" ? 350 : 260;
  sizes.forEach((n, i) => n < min && problems.push(`section ${i + 1} only ${n} words (min ${min})`));
  const answers = t.body.sections.flatMap((s) => s.groups.flatMap((g) => g.questions));
  for (const q of answers) if (!q.explanation || !q.evidenceSpan) problems.push(`${q.id} lacks explanation/evidence`);
  const types = [...new Set(t.body.sections.flatMap((s) => s.groups.map((g) => g.type)))];
  console.log(`${name}: ${t.title} · ${sizes.join("/")} words · ${types.join(", ")}${problems.length ? `\n  PROBLEMS: ${problems.join("; ")}` : ""}`);
  bad += problems.length;
}
process.exit(bad ? 1 : 0);
