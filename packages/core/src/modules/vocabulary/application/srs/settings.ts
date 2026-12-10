import { EXERCISES, type SrsSettings } from "../../domain/srs-session";
import type { VocabularyPorts } from "../vocabulary-ports";

export async function readSrsSettings(ports: VocabularyPorts): Promise<SrsSettings> {
  const row = await ports.srs.settings(ports.userId);
  return {
    mode: row.vocab_mode,
    batch: row.vocab_batch,
    exercises: row.vocab_exercises.filter((exercise) => EXERCISES.includes(exercise)),
  };
}

export async function updateSrsSettings(ports: VocabularyPorts, settings: SrsSettings): Promise<SrsSettings> {
  await ports.srs.saveSettings(ports.userId, {
    vocab_mode: settings.mode,
    vocab_batch: settings.batch,
    vocab_exercises: settings.exercises,
  });
  return settings;
}
