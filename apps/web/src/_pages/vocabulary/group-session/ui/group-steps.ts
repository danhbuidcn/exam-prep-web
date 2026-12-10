import type { GroupDetail } from "@/features/vocabulary";

type StepKind = "hook" | "passage" | "card" | "contrast" | "match" | "fill" | "coll" | "form" | "listen" | "recall" | "write" | "done";

export type Step = { id: string; kind: StepKind; i?: number };

export const PRACTICE: StepKind[] = ["match", "fill", "coll", "form", "listen", "recall"];

export function buildSteps(group: Pick<GroupDetail, "words" | "contrast" | "exercises">): Step[] {
  const x = group.exercises;
  const steps: Step[] = [
    { id: "hook", kind: "hook" },
    { id: "passage", kind: "passage" },
  ];
  group.words.forEach((_, i) => steps.push({ id: `card-${i}`, kind: "card", i }));
  if (group.contrast) steps.push({ id: "contrast", kind: "contrast" });
  steps.push({ id: "match", kind: "match" });
  if (x.fill) steps.push({ id: "fill", kind: "fill" });
  if (x.coll) steps.push({ id: "coll", kind: "coll" });
  if (x.form) steps.push({ id: "form", kind: "form" });
  if (x.listen) steps.push({ id: "listen", kind: "listen" });
  if (x.recall) steps.push({ id: "recall", kind: "recall" });
  if (x.write) steps.push({ id: "write", kind: "write" });
  steps.push({ id: "done", kind: "done" });
  return steps;
}

export const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[\s.!?,;:]+$/, "");
