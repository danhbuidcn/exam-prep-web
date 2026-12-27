import type { PlanKind } from "../../study";
import { MAIN_QUESTION_TYPES } from "../domain/curriculum/index";
import { dayOf, type TodayPlan } from "../domain/days/index";
import type { RoadMapData } from "../domain/day-map";
import type { RoadPorts } from "./road-ports";
import type { DayState } from "./road-days";
import { resolveRoadTargets, withRoad, type TargetRequest } from "./road-targets";
const PLAN_KIND: Partial<Record<string, PlanKind>> = {
  vocab_review: "vocab_review",
  reading: "reading",
  listening: "listening",
  speaking: "speaking",
  speaking_p1: "speaking",
  writing_task1: "writing_t1",
  writing_task2: "writing_t2",
  dictation: "dictation",
  weekly_check: "weekly_check",
  grammar_check: "grammar_check",
  writing_sentence: "writing_sentence",
  writing_paragraph: "writing_paragraph",
};
const FIXED: Partial<Record<string, string>> = {
  mistake_log: "/ielts/error-log",
  shadowing: "/ielts/shadowing",
  foundation_check: "/ielts/mock-tests",
  listening_graded: "/ielts/mock-tests?skill=listening",
  reading_graded: "/ielts/mock-tests?skill=reading",
  question_type_lesson: "/ielts/lessons",
  writing_rewrite: "/ielts/writing/short?mode=sentence",
};

export function directHref(kind: string, ref: string | string[]): string | null {
  const first = [ref].flat()[0] ?? "";
  if (kind === "pronunciation" && first.startsWith("pron:")) return `/ielts/pronunciation/step/${first.slice(5)}`;
  if (kind === "grammar" && first.startsWith("grammar:")) {
    const [path, lesson] = first.slice(8).split("#");
    const topic = path.split("/")[1];
    return topic && lesson ? `/ielts/grammar/${topic}/${lesson}/practice` : topic ? `/ielts/grammar/${topic}` : "/ielts/grammar";
  }
  if (kind === "vocab_new" && first.startsWith("group:")) return `/ielts/vocab/group/${first.slice(6)}`;
  if (kind === "milestone_check") return `/ielts/plan/milestone/${first.split(":")[1] ?? 1}`;
  return FIXED[kind] ?? null;
}

export async function withHrefs(ports: RoadPorts, plan: TodayPlan, state: DayState): Promise<TodayPlan> {
  if (plan.finished) return plan;
  const requests: TargetRequest[] = [];
  for (const item of plan.items) {
    const kind = PLAN_KIND[item.kind];
    if (!kind || directHref(item.kind, item.ref)) continue;
    const slug = typeof item.ref === "string" && item.ref.startsWith("qtype:") ? item.ref.slice(6) : null;
    requests.push({
      key: item.key,
      kind,
      skill: null,
      minutes: item.minutes,
      unit: plan.unit ?? 1,
      questionType: slug && MAIN_QUESTION_TYPES.some((q) => q.slug === slug) ? slug : null,
    });
  }
  const bands = { r: state.band ?? 5, l: state.band ?? 5, w: state.band ?? 5, s: state.band ?? 5 };
  const targets = requests.length
    ? await resolveRoadTargets(ports, requests, { today: state.today, module: state.module, bands })
    : new Map();
  return {
    ...plan,
    items: plan.items.map((item) => {
      const href = directHref(item.kind, item.ref) ?? targets.get(item.key)?.href ?? "/ielts/vocab";
      return { ...item, href: withRoad(href, item.key) };
    }),
  };
}

/** Fills `href` on every item of the opened days, so extra items open in done days too. */
export async function withMapHrefs(ports: RoadPorts, map: RoadMapData, state: DayState): Promise<RoadMapData> {
  const open = map.days.filter((d) => d.state === "current" || d.state === "done");
  const items = open.flatMap((d) =>
    dayOf(d.day)!.items.map((item, i) => ({ key: d.items[i].key, kind: item.kind, ref: item.ref, minutes: item.minutes })),
  );
  if (!items.length) return map;
  const plan = { finished: false, unit: map.unit, items } as unknown as TodayPlan;
  const hrefs = new Map((await withHrefs(ports, plan, state)).items.map((i) => [i.key, i.href]));
  return { ...map, days: map.days.map((d) => ({ ...d, items: d.items.map((i) => ({ ...i, href: hrefs.get(i.key) ?? null })) })) };
}
