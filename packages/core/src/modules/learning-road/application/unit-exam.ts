import { AppError } from "@exam-prep/shared";
import { grammarCatalog } from "../../grammar";
import type { RoadPorts } from "./road-ports";
import { curriculum, currentDay, dayOf, ROAD_TOTAL_DAYS } from "../domain/days/index";
import { loadDays } from "./road-days";
import {
  EXAM_MINUTES,
  EXAM_QUESTIONS,
  buildExam,
  gradeExam,
  seededRandom,
  type ExamGrade,
  type ExamQuestion,
  type GrammarEntry,
  type VocabEntry,
} from "../domain/unit-exam";

function refsOf(unit: number) {
  const { first_day, last_day } = curriculum.units[unit - 1];
  const groups = new Set<string>();
  const grammar: { topic: string; lesson: string | null }[] = [];
  for (let day = first_day; day <= last_day; day++) {
    for (const item of curriculum.days[day - 1].items) {
      for (const ref of [item.ref].flat()) {
        if ((item.kind === "vocab_new" || item.kind === "vocab_review") && ref.startsWith("group:")) groups.add(ref.slice(6));
        if (item.kind === "grammar" && ref.startsWith("grammar:")) {
          const [path, lesson] = ref.slice(8).split("#");
          grammar.push({ topic: path.split("/")[1] ?? "", lesson: lesson ?? null });
        }
      }
    }
  }
  return { groups: [...groups], grammar };
}

async function vocabPool(ports: RoadPorts, unit: number): Promise<VocabEntry[]> {
  const slugs = refsOf(unit).groups;
  if (!slugs.length) return [];
  const ids = [...new Set(await ports.words.groupWordIds(slugs))];
  const rows = await ports.words.words(ids);
  return rows.flatMap((row) => (row.meaning_vi ? [{ id: row.id, lemma: row.lemma, meaning: row.meaning_vi }] : []));
}

async function grammarPool(unit: number): Promise<GrammarEntry[]> {
  const wanted = refsOf(unit).grammar;
  if (!wanted.length) return [];
  const catalog = await grammarCatalog();
  const out = new Map<string, GrammarEntry>();
  for (const { topic, lesson } of wanted) {
    const topicRow = catalog.topics.find((t) => t.slug === topic);
    const lessons = catalog.lessons.filter((l) => l.topic_id === topicRow?.id && (!lesson || l.slug === lesson));
    for (const e of catalog.exercises) {
      const answer = e.answers[0] ? e.answers[0].toUpperCase().charCodeAt(0) - 65 : -1;
      if (e.type === "recognition" && e.options && answer >= 0 && answer < e.options.length && lessons.some((l) => l.id === e.lesson_id)) {
        out.set(e.id, { id: e.id, prompt: e.prompt, options: e.options, answer, explanation: e.explanation_vi });
      }
    }
  }
  return [...out.values()];
}

export type UnitExam = { id: string; unit: number; total: number; minutes: number; questions: ExamQuestion[] };

export async function startUnitExam(ports: RoadPorts, unit: number): Promise<UnitExam> {
  const state = await loadDays(ports);
  const current = currentDay(state.startDay, state.doneOn);
  if (current > ROAD_TOTAL_DAYS || dayOf(current)!.unit !== unit) throw new AppError("skip_only_current_unit");
  const questions = buildExam(
    await vocabPool(ports, unit),
    await grammarPool(unit),
    seededRandom(ports.now().getTime() ^ Math.floor(Math.random() * 2 ** 31)),
  );
  if (questions.length < Math.min(15, EXAM_QUESTIONS)) throw new AppError("not_enough_unit_questions");
  const row = await ports.road.createUnitExam(ports.userId, unit, questions);
  return { id: row.id, unit, total: questions.length, minutes: EXAM_MINUTES, questions };
}

export type UnitExamResult = ExamGrade & { unit: number; current: number };

export async function finishUnitExam(ports: RoadPorts, id: string, picks: (number | null)[]): Promise<UnitExamResult> {
  const row = await ports.road.findUnitExam(id);
  if (!row) throw new AppError("exam_not_found");
  if (row.finished_at) throw new AppError("exam_already_graded");
  const grade = gradeExam(row.questions, picks);
  const saved = await ports.road.gradeUnitExam(id, { score: grade.score, passed: grade.passed }, ports.now().toISOString());
  if (!saved) throw new AppError("exam_already_graded");
  const state = await loadDays(ports);
  return { ...grade, unit: row.unit, current: currentDay(state.startDay, state.doneOn) };
}
