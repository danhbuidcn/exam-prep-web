// S6 F1–F2: shadowing library and player data. No table of its own yet (the `media` tables come with the
// VOA import, S8): lessons come from the dictation lessons (sentence audio + Vietnamese) and the Speaking
// tests (questions, read by the browser voice), as in the mockup.
import { randomUUID } from "node:crypto";
import { contentDb } from "../../content/client";
import { NotFoundError } from "../../errors";
import { awardXpOnce } from "../../progress/service";
import { XP } from "../../progress/xp";
import { dictationWords } from "../../study/answers";
import type { UserContext } from "../../user-context";
import { speakingTests, type SpeakingTest } from "../../ws/prompts-repo";
import { SHADOW_XP_MIN, scoreShadow, type ShadowScore } from "./score";
import { userLessons } from "./user-audio";

/** `user` lessons are the learner's own audio (Q28); the library shows them in their own tab. */
export type ShadowKind = "news" | "conversation" | "story" | "lesson" | "pronunciation" | "speaking_mock" | "user";
export const SHADOW_KINDS: ShadowKind[] = ["news", "conversation", "story", "lesson", "pronunciation", "speaking_mock"];

export type ShadowLesson = {
  id: string;
  kind: ShadowKind;
  title: string;
  /** Vietnamese title or topic, shown as "N câu · <category>". */
  category: string;
  cefr: string;
  seconds: number;
  sentences: number;
  part: 1 | 2 | 3 | null;
};
/** `start`/`end` (seconds) are set when the sentence is a range inside one longer audio file. */
export type ShadowSentence = { text: string; vi: string | null; audioUrl: string | null; seconds: number; start?: number; end?: number };
export type ShadowLessonDetail = ShadowLesson & { lines: ShadowSentence[] };

type DictationItem = { id: string; title: string; title_vi: string | null; cefr: string | null; topic: string | null; sentences: { text: string; vi: string; audio_path?: string | null }[]; sort_order: number };

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

/** About 2.5 words a second plus a short pause, until the player knows the real audio length. */
const sentenceSeconds = (text: string) => Math.max(2, Math.round((dictationWords(text).length / 2.5 + 0.8) * 10) / 10);

const audioUrl = (path: string | null | undefined) => (path ? contentDb().storage.from("audio").getPublicUrl(path).data.publicUrl : null);

async function dictationItems(): Promise<DictationItem[]> {
  return check<DictationItem[]>(
    await contentDb().from("dictation_items").select("id, title, title_vi, cefr, topic, sentences, sort_order").eq("program", "ielts").is("archived_at", null).order("sort_order"),
  );
}

function fromDictation(it: DictationItem): ShadowLessonDetail {
  const lines = it.sentences.map((s) => ({ text: s.text, vi: s.vi || null, audioUrl: audioUrl(s.audio_path), seconds: sentenceSeconds(s.text) }));
  return {
    id: `dc-${it.id}`,
    kind: "story",
    title: it.title,
    category: it.title_vi ?? it.topic ?? "",
    cefr: it.cefr ?? "A2",
    seconds: Math.round(lines.reduce((sum, l) => sum + l.seconds, 0)),
    sentences: lines.length,
    part: null,
    lines,
  };
}

const PART_CEFR = { 1: "B1", 2: "B2", 3: "C1" } as const;

function fromSpeaking(t: SpeakingTest): ShadowLessonDetail[] {
  const parts: [1 | 2 | 3, string[]][] = [
    [1, t.part1.flatMap((p) => p.questions.map((q) => q.text))],
    [2, t.part2.cue_card ? [t.part2.cue_card.title, ...t.part2.cue_card.bullets.map((b) => `You should say ${b}.`)] : t.part2.questions.map((q) => q.text)],
    [3, t.part3.questions.map((q) => q.text)],
  ];
  return parts
    .filter(([, texts]) => texts.length)
    .map(([part, texts]) => {
      const lines = texts.map((text) => ({ text, vi: null, audioUrl: null, seconds: sentenceSeconds(text) }));
      return {
        id: `sp-${t.id}-${part}`,
        kind: "speaking_mock" as const,
        title: `${t.name} · Part ${part}`,
        category: `Part ${part}`,
        cefr: PART_CEFR[part],
        seconds: Math.round(lines.reduce((sum, l) => sum + l.seconds, 0)),
        sentences: lines.length,
        part,
        lines,
      };
    });
}

async function allLessons(ctx: UserContext): Promise<ShadowLessonDetail[]> {
  const [dictation, speaking, own] = await Promise.all([dictationItems(), speakingTests(), userLessons(ctx)]);
  return [...dictation.map(fromDictation), ...speaking.flatMap(fromSpeaking), ...own];
}

const summary = ({ lines: _lines, ...rest }: ShadowLessonDetail): ShadowLesson => rest;

export async function listShadowing(ctx: UserContext): Promise<ShadowLesson[]> {
  return (await allLessons(ctx)).map(summary);
}

async function lessonById(ctx: UserContext, id: string): Promise<ShadowLessonDetail> {
  const found = (await allLessons(ctx)).find((l) => l.id === id);
  if (!found) throw new NotFoundError("Shadowing lesson not found");
  return found;
}

/**
 * The player shows every sentence's text. A dictation lesson's text is otherwise hidden until checked (C1),
 * so opening it here marks its sentences as seen today: dictation then pays no XP for them until tomorrow.
 */
export async function getShadowing(ctx: UserContext, id: string): Promise<ShadowLessonDetail & { prev: string | null; next: string | null }> {
  const all = await allLessons(ctx);
  const at = all.findIndex((l) => l.id === id);
  if (at < 0) throw new NotFoundError("Shadowing lesson not found");
  const lesson = all[at];
  if (id.startsWith("dc-")) {
    const seenOn = new Date().toISOString().slice(0, 10);
    const marker = randomUUID();
    const rows = lesson.lines.map((_, i) => ({ user_id: ctx.userId, item_ref: id.slice(3), sentence_index: i, seen_on: seenOn, attempt_id: marker }));
    check(await ctx.db.from("dictation_seen").upsert(rows, { onConflict: "user_id,item_ref,sentence_index,seen_on", ignoreDuplicates: true }));
  }
  const sameKind = all.filter((l) => l.kind === lesson.kind);
  const k = sameKind.indexOf(lesson);
  return { ...lesson, prev: sameKind[k - 1]?.id ?? null, next: sameKind[k + 1]?.id ?? null };
}

/**
 * Scores what speech to text heard for one sentence. The first time a sentence reaches 50% on a day it
 * pays +10 XP (`shadow_sentence`, once per lesson, sentence and day).
 */
export async function scoreShadowSentence(ctx: UserContext, id: string, index: number, said: string): Promise<ShadowScore & { xp: number }> {
  const lesson = await lessonById(ctx, id);
  const line = lesson.lines[index];
  if (!line) throw new NotFoundError("Sentence not found");
  const score = scoreShadow(line.text, said);
  let xp = 0;
  if (score.pct >= SHADOW_XP_MIN) {
    const day = new Date().toISOString().slice(0, 10);
    if (await awardXpOnce(ctx, "shadow_sentence", `${id}:${index}:${day}`)) xp = XP.shadow_sentence;
  }
  return { ...score, xp };
}
