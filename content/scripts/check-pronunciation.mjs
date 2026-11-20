// Checks the F8 pronunciation unit files: valid IPA, answers among the options, 8–10 items per step, audio present.
// Usage: node content/scripts/check-pronunciation.mjs [--audio]   (--audio: every clip exists in content/seed/pronunciation-audio/)
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { audioName, checkUnit, exampleAudioSource, itemAudioSource } from "./pronunciation-format.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const unitsDir = path.join(root, "content/pronunciation/units");
const audioDir = path.join(root, "content/seed/pronunciation-audio");
const withAudio = process.argv.includes("--audio");

let failed = 0;
let items = 0;
const files = readdirSync(unitsDir).filter((f) => /^unit-\d\.json$/.test(f)).sort();
for (const file of files) {
  const unit = JSON.parse(readFileSync(path.join(unitsDir, file), "utf8"));
  const errors = checkUnit(unit, Number(file.match(/\d/)[0]));
  if (withAudio) {
    for (const step of unit.steps ?? []) {
      const sources = [...(step.items ?? []).map(itemAudioSource), ...(step.cards ?? []).flatMap((c) => (c.examples ?? []).map(exampleAudioSource))].filter(Boolean);
      for (const s of sources) if (!existsSync(path.join(audioDir, audioName(s)))) errors.push(`s${unit.unit}-${step.no}: no audio for ${s.text ?? s.ipa} (run scripts/gen-pronunciation-audio.sh)`);
    }
  }
  items += (unit.steps ?? []).reduce((n, s) => n + (s.items?.length ?? 0), 0);
  if (errors.length) {
    failed += errors.length;
    console.error(`✗ ${file}\n  ${errors.join("\n  ")}`);
  } else console.log(`✓ ${file}: ${unit.steps.length} steps`);
}
console.log(`${files.length} units, ${items} items, ${failed} problems`);
process.exit(failed ? 1 : 0);
