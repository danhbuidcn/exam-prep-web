// Builds content/seed/ielts-tests/*.json from the authoring modules in ielts-tests/.
import { readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, "../seed/ielts-tests");
for (const file of readdirSync(path.join(here, "ielts-tests")).filter((f) => /^(listening|reading)-.*\.mjs$/.test(f)).sort()) {
  const { default: test } = await import(path.join(here, "ielts-tests", file));
  const name = file.replace(/\.mjs$/, ".json");
  writeFileSync(path.join(out, name), JSON.stringify(test, null, 2) + "\n");
  console.log(`${name}: ${test.question_count} questions`);
}
