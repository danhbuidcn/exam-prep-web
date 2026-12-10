import type { TestProgress, TestSummary } from "@exam-prep/core";
import { cn } from "@/shared/lib";

export type Search = {
  tab?: string;
  skill?: string;
  module?: string;
  series?: string;
  by?: string;
  topic?: string;
  pick?: string;
  empty?: string;
  q?: string;
  page?: string;
  size?: string;
  mode?: string;
  type?: string;
};

export type TestItem = TestSummary & { progress: TestProgress };

export const TOPIC_KEYS = [
  "society",
  "business",
  "education",
  "arts",
  "science",
  "environment",
  "health",
  "history",
  "travel",
  "nature",
  "cities",
  "psychology",
  "dailyLife",
] as const;

export const TYPE_LABEL: Record<string, string> = {
  note_completion: "Note/Form completion",
  sentence_completion: "Sentence completion",
  summary_completion: "Summary completion",
  multiple_choice: "Multiple choice",
  matching: "Matching features",
  matching_headings: "Matching headings",
  matching_information: "Matching information",
  true_false_not_given: "True/False/Not Given",
  yes_no_not_given: "Yes/No/Not Given",
  short_answer: "Short answer",
};

export const pill = (active: boolean, disabled = false) =>
  cn(
    "shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium",
    active ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground",
    !disabled && !active && "hover:text-foreground",
    disabled && "opacity-50",
  );
