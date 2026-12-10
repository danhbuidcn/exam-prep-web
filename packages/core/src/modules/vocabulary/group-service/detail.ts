import { AppError } from "@exam-prep/shared";
import { aiAvailable } from "../../../platform/ai/ai-jobs";
import { contentDb } from "../../../platform/database/content-client";
import { check } from "../../../platform/database/check-result";
import type { UserContext } from "../../../platform/user-context";
import { firstSense, hashOf, parsePassage, shuffleOptions, type GroupType } from "../word-entry";
import { entriesByIds, nextGroupOf, readGroupRows, readProgress, type GroupRow, type ProgressRow } from "./repo";
import type { GroupContrast, GroupDetail, GroupExercises, GroupWord, Mcq } from "./types";

type RawMcq = { q?: string; options?: string[]; answer?: number; why_vi?: string; kind_vi?: string };

function mcqOf(raw: RawMcq | null | undefined, seed: number): Mcq | null {
  if (!raw?.q || !Array.isArray(raw.options) || typeof raw.answer !== "number") return null;
  const shuffled = shuffleOptions(raw.options, raw.answer, seed);
  return { q: raw.q, options: shuffled.options, answer: shuffled.answer, whyVi: raw.why_vi ?? "" };
}

type RawContrast = { word?: string; label?: string; note_vi?: string; example_en?: string | null };

export function normalizeContrast(raw: unknown): GroupContrast | null {
  if (!raw) return null;
  const rows: RawContrast[] = Array.isArray(raw) ? raw : ((raw as { rows?: RawContrast[] }).rows ?? []);
  if (!rows.length) return null;
  return {
    titleVi: Array.isArray(raw) ? null : ((raw as { title_vi?: string }).title_vi ?? null),
    rows: rows.map((r) => ({ label: r.label ?? r.word ?? "", noteVi: r.note_vi ?? "", exampleEn: r.example_en ?? null })),
  };
}

export async function getGroup(ctx: UserContext, slug: string): Promise<GroupDetail> {
  const row = check<Record<string, unknown> | null>(
    await contentDb().from("word_groups").select("*").eq("program", "ielts").eq("slug", slug).is("archived_at", null).maybeSingle(),
  );
  if (!row) throw new AppError("group_not_found");
  const g = row as unknown as GroupRow & {
    hook_vi: string | null;
    link_vi: string | null;
    diagram: unknown;
    passage_en: string;
    passage_vi: string;
    contrast: unknown;
    exercises: Record<string, RawMcq & { say?: string; hint_vi?: string; answer?: string | number; prompt_vi?: string }> | null;
  };
  const type: GroupType = g.type ?? "topic";
  const byId = await entriesByIds(g.word_ids);
  const words = g.word_ids.map((id) => byId.get(id)).filter((w): w is GroupWord => Boolean(w));
  if (!words.length) throw new AppError("group_has_no_entries");

  let root: GroupDetail["root"] = null;
  if (g.root_slug) {
    const r = check<{ slug: string; form: string; alt: string; forms: string[]; meaning_vi: string } | null>(
      await contentDb()
        .from("word_roots")
        .select("slug, form, alt, forms, meaning_vi")
        .eq("program", "ielts")
        .eq("slug", g.root_slug)
        .maybeSingle(),
    );
    if (r) root = { slug: r.slug, form: r.form, alt: r.alt, forms: r.forms, meaningVi: r.meaning_vi, part: g.root_part };
  }

  const ex = g.exercises;
  const seed = hashOf(slug);
  const exercises: GroupExercises = {
    fill: mcqOf(ex?.fill, seed + 1),
    coll: mcqOf(ex?.coll, seed + 2),
    form: ex?.form
      ? (() => {
          const m = mcqOf(ex.form, seed + 3);
          return m ? { ...m, kindVi: ex.form.kind_vi ?? "" } : null;
        })()
      : null,
    listen:
      ex?.listen?.say && ex.listen.answer
        ? { say: ex.listen.say, hintVi: ex.listen.hint_vi ?? "", answer: String(ex.listen.answer) }
        : null,
    recall: mcqOf(ex?.recall, seed + 5),
    write: ex?.write?.prompt_vi ? { promptVi: ex.write.prompt_vi } : null,
  };

  const defs = words.map((w) => firstSense(w.entry)?.definition_en ?? "");
  const order = shuffleOptions(
    defs.map((_, i) => String(i)),
    0,
    seed + 9,
  ).options.map(Number);
  const match = { words: words.map((w) => w.lemma), definitions: order.map((i) => defs[i]), match: words.map((_, i) => order.indexOf(i)) };

  const progressRow = check<ProgressRow | null>(
    await ctx.db
      .from("user_group_progress")
      .select("group_slug, first_try_correct, questions, words")
      .eq("program", "ielts")
      .eq("group_slug", slug)
      .maybeSingle(),
  );
  const all = await readGroupRows();
  const done = new Set((await readProgress(ctx)).keys());
  done.add(slug);

  return {
    slug,
    type,
    cefr: g.cefr,
    topic: g.topic,
    titleEn: g.title_en,
    titleVi: g.title_vi,
    hookVi: g.hook_vi,
    linkVi: g.link_vi,
    minutes: g.minutes ?? Math.max(4, Math.round(words.length * 1.2)),
    diagram: g.diagram ?? null,
    passage: parsePassage(g.passage_en),
    passageVi: g.passage_vi,
    contrast: normalizeContrast(g.contrast),
    words,
    root,
    exercises,
    match,
    progress: progressRow ? { done: true, firstTryCorrect: progressRow.first_try_correct, questions: progressRow.questions } : null,
    nextSlug: nextGroupOf(all, done)?.slug ?? null,
    aiAvailable: aiAvailable(),
  };
}
