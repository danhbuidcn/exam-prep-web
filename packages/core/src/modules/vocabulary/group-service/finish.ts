import { AppError } from "@exam-prep/shared";
import { askNow } from "../../../platform/ai/ai-jobs";
import { contentDb } from "../../../platform/database/content-client";
import { check } from "../../../platform/database/check-result";
import { awardXpOnce } from "../../progress";
import type { UserContext } from "../../../platform/user-context";
import { sentenceCheck } from "../ai-handlers";
import { newCardState } from "../../study";
import { saveWord } from "../vocab-service/index";
import { findForm } from "../word-entry";
import { entriesByIds, nextGroupOf, readGroupRows, readProgress } from "./repo";
import type { GroupDoneInput, GroupSentenceResult } from "./types";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function completeGroup(ctx: UserContext, slug: string, input: GroupDoneInput) {
  const g = check<{ slug: string; title_en: string; word_ids: string[] } | null>(
    await contentDb()
      .from("word_groups")
      .select("slug, title_en, word_ids")
      .eq("program", "ielts")
      .eq("slug", slug)
      .is("archived_at", null)
      .maybeSingle(),
  );
  if (!g) throw new AppError("group_not_found");
  const questions = Math.max(0, Math.round(input.questions));
  const firstTryCorrect = Math.min(questions, Math.max(0, Math.round(input.firstTryCorrect)));

  const before = check<{ content_ref: string | null }[]>(
    await ctx.db.from("user_words").select("content_ref").eq("kind", "word").in("content_ref", g.word_ids),
  );
  const known = new Set(before.map((r) => r.content_ref));
  const userWordIds: string[] = [];
  for (const id of g.word_ids)
    userWordIds.push(await saveWord(ctx, { kind: "word", contentRef: id, source: "group", sourceRef: slug, sourceTitle: g.title_en }));

  const now = new Date();
  const dueTomorrow = new Date(now.getTime() + DAY_MS).toISOString();
  const cards = userWordIds.flatMap((userWordId) =>
    (["recognition", "production"] as const).map((direction) => ({
      user_id: ctx.userId,
      user_word_id: userWordId,
      direction,
      ...newCardState(now),
      due: dueTomorrow,
    })),
  );
  check(await ctx.db.from("srs_cards").upsert(cards, { onConflict: "user_word_id,direction", ignoreDuplicates: true }));

  check(
    await ctx.db.from("user_group_progress").upsert(
      {
        user_id: ctx.userId,
        program: "ielts",
        group_slug: slug,
        completed_at: now.toISOString(),
        first_try_correct: firstTryCorrect,
        questions,
        words: g.word_ids.length,
      },
      { onConflict: "user_id,program,group_slug" },
    ),
  );
  const paid = await awardXpOnce(ctx, "vocab_session", `group:${slug}`);
  const all = await readGroupRows();
  const done = new Set((await readProgress(ctx)).keys());
  return {
    xp: paid ? 25 : 0,
    words: g.word_ids.length,
    newWords: g.word_ids.filter((id) => !known.has(id)).length,
    cards: cards.length,
    nextSlug: nextGroupOf(all, done)?.slug ?? null,
  };
}

export async function checkGroupSentence(ctx: UserContext, slug: string, sentence: string): Promise<GroupSentenceResult> {
  const g = check<{ word_ids: string[] } | null>(
    await contentDb().from("word_groups").select("word_ids").eq("program", "ielts").eq("slug", slug).is("archived_at", null).maybeSingle(),
  );
  if (!g) throw new AppError("group_not_found");
  const byId = await entriesByIds(g.word_ids);
  const text = sentence.trim().slice(0, 300);
  const used = [...byId.values()].filter((w) => findForm(text, w.forms)).map((w) => w.lemma);
  if (used.length < 2) return { status: "few", used };
  const res = await askNow(sentenceCheck, { word: used.join(", "), sentence: text }, ctx.userId);
  if (res.status !== "done")
    return { status: res.status === "unavailable" || res.status === "quota" || res.status === "timeout" ? res.status : "error", used };
  return { status: "done", used, grammarOk: res.result.usesWord && res.result.grammarOk, noteVi: res.result.noteVi };
}
