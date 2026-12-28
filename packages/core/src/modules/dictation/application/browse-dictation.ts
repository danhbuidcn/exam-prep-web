import { LIST_PAGE_SIZE, listOf, type ListSpec } from "@exam-prep/shared";
import { dictationPieces } from "../../study";
import { boxPositions, estimatedSeconds, type DictationMode } from "../domain/dictation";
import type { DictationPorts } from "./practice-dictation";

export async function listDictation({ content, attempts }: DictationPorts) {
  const [items, all] = await Promise.all([content.items(), attempts.listNewestFirst()]);
  return items.map((item) => {
    const mine = all.filter((attempt) => attempt.item_ref === item.id);
    const open = mine.find((attempt) => !attempt.finished_at);
    const lastDone = mine.find((attempt) => attempt.finished_at);
    return {
      id: item.id,
      title: item.title,
      titleVi: item.title_vi,
      cefr: item.cefr,
      topic: item.topic,
      sentences: item.sentences.length,
      seconds: estimatedSeconds(item),
      open: open ? { mode: open.mode, done: open.results.filter(Boolean).length } : null,
      lastAccuracy: lastDone?.accuracy ?? null,
    };
  });
}

export const DICTATION_LIST: ListSpec<Awaited<ReturnType<typeof listDictation>>[number]> = {
  mode: "page",
  size: LIST_PAGE_SIZE,
  text: (item) => `${item.title} ${item.titleVi ?? ""} ${item.topic ?? ""}`,
  filters: { level: (item) => item.cefr, topic: (item) => item.topic },
};

export async function listDictationPage(ports: DictationPorts, raw: Record<string, string | undefined>) {
  const rows = (await listDictation(ports)).sort(
    (a, b) =>
      (a.cefr ?? "").localeCompare(b.cefr ?? "") || a.title.localeCompare(b.title, "en", { numeric: true }) || (a.id < b.id ? -1 : 1),
  );
  return listOf(rows, raw, DICTATION_LIST);
}

export async function getDictation({ content, attempts }: DictationPorts, id: string, mode: DictationMode) {
  const item = await content.item(id);
  const open = await attempts.findOpen(id, mode);
  const lastDone = (await attempts.listNewestFirst()).find((attempt) => attempt.item_ref === id && attempt.finished_at);
  const items = await content.items();
  const next = items[items.findIndex((candidate) => candidate.id === id) + 1];
  return {
    id: item.id,
    title: item.title,
    titleVi: item.title_vi,
    cefr: item.cefr,
    topic: item.topic,
    audioUrl: item.audio_url,
    sentences: item.sentences.map((sentence) => {
      const boxes = new Set(boxPositions(sentence, mode));
      return {
        audioUrl: content.audioUrl(sentence.audio_path),
        boxes: boxes.size,
        pieces: dictationPieces(sentence.text, (index) => boxes.has(index)),
      };
    }),
    attempt: open ? { id: open.id, index: open.current_index, results: open.results } : null,
    lastDoneId: lastDone?.id ?? null,
    nextId: next?.id ?? null,
  };
}
