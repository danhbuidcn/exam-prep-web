import { AudioLines, Award, BookOpen, Flag, Headphones, Languages, Mic, PenLine, Repeat, SpellCheck, Trophy, type LucideIcon } from "lucide-react";

export type Skill = "p" | "r" | "l" | "w" | "s" | "a" | "n";
/** Item kind → skill colour (`k-*` in road.css) and icon. */
export const KIND: Record<string, [Skill, LucideIcon]> = {
  pronunciation: ["n", AudioLines], grammar: ["p", SpellCheck], grammar_check: ["p", SpellCheck], vocab_new: ["p", Languages], vocab_review: ["p", Repeat],
  reading: ["r", BookOpen], reading_graded: ["r", BookOpen], question_type_lesson: ["r", BookOpen], listening: ["l", Headphones], listening_graded: ["l", Headphones],
  dictation: ["l", Headphones], shadowing: ["l", Headphones], speaking: ["s", Mic], speaking_p1: ["s", Mic], mistake_log: ["p", Repeat],
  writing_task1: ["w", PenLine], writing_task2: ["w", PenLine], writing_sentence: ["w", PenLine], writing_paragraph: ["w", PenLine], writing_rewrite: ["w", PenLine],
  weekly_check: ["a", Award], foundation_check: ["a", Flag], milestone_check: ["a", Trophy],
};

/** Text colour and soft background of the icon cell on "Hôm nay" (Q39b): skill tokens, 14% tint. */
export const ICON_CELL: Record<Skill, string> = {
  p: "bg-primary-text/14 text-primary-text",
  n: "bg-skill-s/14 text-skill-s",
  r: "bg-skill-r/14 text-skill-r",
  l: "bg-skill-l/14 text-skill-l",
  w: "bg-skill-w/14 text-skill-w",
  s: "bg-skill-s/14 text-skill-s",
  a: "bg-warning/14 text-warning",
};
