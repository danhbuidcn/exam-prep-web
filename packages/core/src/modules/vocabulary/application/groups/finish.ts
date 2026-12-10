import { AppError } from "@exam-prep/shared";
import type { VocabularyPorts } from "../vocabulary-ports";
import { newCardState } from "../../../study";
import { saveWord } from "../vocab/my-words";
import { findForm } from "../../domain/word-entry";
import { nextGroupOf } from "../../domain/group-rows";
import { entriesByIds, readGroupRows, readProgress } from "./group-data";
import type { GroupDoneInput, GroupSentenceResult } from "../../domain/group-types";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function completeGroup(ports: VocabularyPorts, slug: string, input: GroupDoneInput) {
  const g = await ports.library.group(slug);
  if (!g) throw new AppError("group_not_found");
  const questions = Math.max(0, Math.round(input.questions));
  const firstTryCorrect = Math.min(questions, Math.max(0, Math.round(input.firstTryCorrect)));

  const known = new Set((await ports.words.byRefs(g.word_ids)).filter((row) => row.kind === "word").map((row) => row.content_ref));
  const userWordIds: string[] = [];
  for (const id of g.word_ids)
    userWordIds.push(await saveWord(ports, { kind: "word", contentRef: id, source: "group", sourceRef: slug, sourceTitle: g.title_en }));

  const now = ports.now();
  const dueTomorrow = new Date(now.getTime() + DAY_MS).toISOString();
  const cards = userWordIds.flatMap((userWordId) =>
    (["recognition", "production"] as const).map((direction) => ({
      user_word_id: userWordId,
      direction,
      ...newCardState(now),
      due: dueTomorrow,
    })),
  );
  await ports.srs.addCards(ports.userId, cards);

  await ports.groups.complete(ports.userId, slug, {
    completed_at: now.toISOString(),
    first_try_correct: firstTryCorrect,
    questions,
    words: g.word_ids.length,
  });
  const paid = await ports.xp.awardSessionOnce(`group:${slug}`);
  const all = await readGroupRows(ports);
  const done = new Set((await readProgress(ports)).keys());
  return {
    xp: paid ? 25 : 0,
    words: g.word_ids.length,
    newWords: g.word_ids.filter((id) => !known.has(id)).length,
    cards: cards.length,
    nextSlug: nextGroupOf(all, done)?.slug ?? null,
  };
}

export async function checkGroupSentence(ports: VocabularyPorts, slug: string, sentence: string): Promise<GroupSentenceResult> {
  const g = await ports.library.group(slug);
  if (!g) throw new AppError("group_not_found");
  const byId = await entriesByIds(ports, g.word_ids);
  const text = sentence.trim().slice(0, 300);
  const used = [...byId.values()].filter((w) => findForm(text, w.forms)).map((w) => w.lemma);
  if (used.length < 2) return { status: "few", used };
  const res = await ports.ai.checkSentence(used.join(", "), text);
  if (res.status !== "done")
    return { status: res.status === "unavailable" || res.status === "quota" || res.status === "timeout" ? res.status : "error", used };
  return { status: "done", used, grammarOk: res.result.usesWord && res.result.grammarOk, noteVi: res.result.noteVi };
}
