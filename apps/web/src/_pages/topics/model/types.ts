export type LessonStatus = "new" | "doing" | "done";
export type TopicStep = "learn" | "practice" | "roleplay" | "quiz" | "result";

export type TopicSummary = {
  id: string;
  title: string;
  titleVi: string | null;
  cefr: string;
  group: string;
  lessons: { title: string; titleVi: string; minutes: number; status: LessonStatus }[];
};
export type TopicList = { items: TopicSummary[]; resume: { id: string; lesson: number; step: TopicStep } | null };

export type Phrase = {
  text: string;
  vi: string;
  audioUrl: string | null;
  use_vi?: string;
  register?: "polite" | "neutral" | "casual";
  speaker?: string;
};
export type Question = {
  q: string;
  options: string[];
  answer: number;
  skill: "say" | "understand" | "polite";
  evidence: string;
  explain_vi: string;
};
export type Lesson = {
  title: string;
  title_vi: string;
  kind: "phrases" | "dialogue" | "roleplay";
  est_minutes: number;
  phrases?: Phrase[];
  sentences: Phrase[];
  questions: Question[];
  vocab: { word: string; vi: string }[];
  roleplay?: { partner: string; you: string; hints: { line: number; hint: string; hint_vi: string }[] };
  speak?: { q: string; q_vi: string; sample: string; sample_vi: string };
  status: LessonStatus;
  step: TopicStep;
  answers: (number | null)[];
};
export type TopicDetail = {
  id: string;
  title: string;
  titleVi: string | null;
  cefr: string;
  group: string;
  goals: string[];
  lessons: Lesson[];
};

export const STEP_ORDER: TopicStep[] = ["learn", "practice", "roleplay", "quiz", "result"];
