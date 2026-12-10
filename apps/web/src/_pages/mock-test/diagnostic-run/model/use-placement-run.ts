import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { AttemptAnswer } from "@exam-prep/shared";
import type { DoneTestlet, NextTestlet, PlacementOutcome } from "@exam-prep/core";
import { regeneratePlanAction } from "../api/regenerate-plan-actions";
import { finishPlacementAction, nextTestletAction } from "../api/diagnostic-run-actions";
import { answeredCount, skillAfter, type Skill } from "./diagnostic-flow";

type Testlet = Extract<NextTestlet, { status: "testlet" }>;
type Done = Record<Skill, DoneTestlet[]>;

export const SKILL_CODE = { reading: "r", listening: "l" } as const;

export function usePlacementRun() {
  const router = useRouter();
  const [done, setDone] = useState<Done>({ reading: [], listening: [] });
  const [skipped, setSkipped] = useState<Skill[]>([]);
  const [testlet, setTestlet] = useState<Testlet | null>(null);
  const [answers, setAnswers] = useState<Record<string, AttemptAnswer>>({});
  const [outcome, setOutcome] = useState<PlacementOutcome | null>(null);
  const [failed, setFailed] = useState<null | (() => void)>(null);
  const [hint, setHint] = useState(false);
  const [pending, start] = useTransition();
  const started = useRef(false);

  const finish = useCallback(
    (all: Done) =>
      start(async () => {
        const result = await finishPlacementAction(all);
        if (!result) return setFailed(() => () => finish(all));
        setFailed(null);
        setTestlet(null);
        setOutcome(result);
      }),
    [],
  );

  const load = useCallback(
    (skill: Skill | null, all: Done) =>
      start(async () => {
        let current = skill;
        while (current) {
          const next = await nextTestletAction(current, all[current]);
          if (!next) return setFailed(() => () => load(current, all));
          if (next.status === "testlet") {
            setFailed(null);
            setAnswers({});
            setHint(false);
            setTestlet(next);
            window.scrollTo({ top: 0 });
            return;
          }
          if (next.status === "empty") setSkipped((cur) => [...cur, current!]);
          current = skillAfter(current, all[current].length, true);
        }
        finish(all);
      }),
    [finish],
  );

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    load("reading", { reading: [], listening: [] });
  }, [load]);

  const submitTestlet = () => {
    if (!testlet) return;
    if (answeredCount(answers) === 0) return setHint(true);
    const skill = testlet.skill;
    const already = done[skill].some((item) => item.ref === testlet.ref);
    const all = already ? done : { ...done, [skill]: [...done[skill], { ref: testlet.ref, answers }] };
    setDone(all);
    const after = skillAfter(skill, all[skill].length);
    if (after) load(after, all);
    else finish(all);
  };

  const restart = () => {
    const empty = { reading: [], listening: [] };
    setOutcome(null);
    setDone(empty);
    setSkipped([]);
    load("reading", empty);
  };

  const updatePlan = () =>
    start(async () => {
      await regeneratePlanAction();
      router.push("/ielts/plan");
    });

  const setAnswer = (id: string, value: string | string[]) => setAnswers((cur) => ({ ...cur, [id]: { ...cur[id], value } }));
  const toggleFlag = (id: string) => setAnswers((cur) => ({ ...cur, [id]: { ...cur[id], flagged: !cur[id]?.flagged } }));

  return { testlet, answers, outcome, failed, hint, pending, skipped, submitTestlet, restart, updatePlan, setAnswer, toggleFlag };
}
