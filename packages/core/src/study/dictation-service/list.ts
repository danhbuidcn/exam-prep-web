import { listOf, type ListSpec } from "@exam-prep/shared";
import type { UserContext } from "../../user-context";
import { dictationPieces } from "../answers";
import { check } from "../../db/check";
import { ATTEMPT_COLUMNS, AttemptRow, DictationMode, audioUrl, boxPositions, item, items, seconds } from "./repo";

export async function listDictation(ctx: UserContext) {
  const [all, attempts] = await Promise.all([
    items(),
    ctx.db.from("dictation_attempts").select(ATTEMPT_COLUMNS).order("created_at", { ascending: false }).then((r) => check<AttemptRow[]>(r as never)),
  ]);
  return all.map((it) => {
    const mine = attempts.filter((a) => a.item_ref === it.id);
    const open = mine.find((a) => !a.finished_at);
    const lastDone = mine.find((a) => a.finished_at);
    return {
      id: it.id, title: it.title, titleVi: it.title_vi, cefr: it.cefr, topic: it.topic, sentences: it.sentences.length, seconds: seconds(it),
      open: open ? { mode: open.mode, done: open.results.filter(Boolean).length } : null,
      lastAccuracy: lastDone?.accuracy ?? null,
    };
  });
}

export const DICTATION_LIST: ListSpec<Awaited<ReturnType<typeof listDictation>>[number]> = {
  mode: "page",
  size: 12,
  text: (it) => `${it.title} ${it.titleVi ?? ""} ${it.topic ?? ""}`,
  filters: { level: (it) => it.cefr, topic: (it) => it.topic },
};

/** Lessons of one page (L9): by level, then title. */
export async function listDictationPage(ctx: UserContext, raw: Record<string, string | undefined>) {
  const rows = (await listDictation(ctx)).sort((a, b) => (a.cefr ?? "").localeCompare(b.cefr ?? "") || a.title.localeCompare(b.title, "en", { numeric: true }) || (a.id < b.id ? -1 : 1));
  return listOf(rows, raw, DICTATION_LIST);
}

/**
 * The lesson for one mode. Per sentence only the audio URL and the pieces to draw are sent: boxes carry
 * their length, never their word; texts and translations come with the check (C1).
 */
export async function getDictation(ctx: UserContext, id: string, mode: DictationMode) {
  const it = await item(id);
  const open = check<AttemptRow[]>(
    await ctx.db.from("dictation_attempts").select(ATTEMPT_COLUMNS).eq("item_ref", id).eq("mode", mode).is("finished_at", null).order("created_at", { ascending: false }).limit(1) as never,
  )[0];
  const all = await items();
  const next = all[all.findIndex((x) => x.id === id) + 1];
  return {
    id: it.id, title: it.title, titleVi: it.title_vi, cefr: it.cefr, topic: it.topic, audioUrl: it.audio_url,
    sentences: it.sentences.map((s) => {
      const boxes = new Set(boxPositions(s, mode));
      return { audioUrl: audioUrl(s.audio_path), boxes: boxes.size, pieces: dictationPieces(s.text, (i) => boxes.has(i)) };
    }),
    attempt: open ? { id: open.id, index: open.current_index, results: open.results } : null,
    nextId: next?.id ?? null,
  };
}
