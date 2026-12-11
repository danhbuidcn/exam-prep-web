import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { learningApiAction } from "@/shared/api";
import { withRoadNode } from "@/entities/learning-road";
import type { CheckState } from "@/features/grammar";

export const LETTERS = "ABCD";

type Args = { initial: CheckState; clearRestart: boolean; roadNode: string | null };

export function useCheckRun({ initial, clearRestart, roadNode }: Args) {
  const router = useRouter();
  const [state, setState] = useState(initial);
  const [choice, setChoice] = useState<number | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const resultHref = withRoadNode(`/ielts/grammar/check/result?id=${state.id}`, roadNode);

  useEffect(() => router.prefetch(resultHref), [router, resultHref]);

  useEffect(() => {
    if (clearRestart) router.replace(withRoadNode("/ielts/grammar/check/run", roadNode));
  }, [clearRestart, roadNode, router]);

  const N = state.questions.length;
  const q = state.tierDone ? null : state.questions[state.answered];
  const tierIndex = state.tiers.indexOf(state.tier);
  const nextTier = state.tiers[tierIndex + 1];

  const answer = useCallback(async () => {
    if (!q || choice === undefined || busy) return;
    setBusy(true);
    setError(false);
    try {
      setState(await learningApiAction<CheckState>("POST", `/ielts/grammar/check/${state.id}/answers`, { exerciseRef: q.id, choice }));
      setChoice(undefined);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }, [q, choice, busy, state.id]);

  const decide = async (goOn: boolean) => {
    setBusy(true);
    setError(false);
    try {
      const next = await learningApiAction<CheckState>("POST", `/ielts/grammar/check/${state.id}/continue`, { goOn });
      if (goOn && !next.finished) {
        setState(next);
        setBusy(false);
      } else router.push(resultHref);
    } catch {
      setError(true);
      setBusy(false);
    }
  };

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const target = ev.target as HTMLElement | null;
      if (!q || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === "Enter") {
        if (target?.tagName === "A" || (target?.tagName === "BUTTON" && target.getAttribute("role") !== "radio")) return;
        ev.preventDefault();
        void answer();
        return;
      }
      const k = ev.key.toUpperCase();
      const i = LETTERS.indexOf(k) >= 0 ? LETTERS.indexOf(k) : "1234".indexOf(ev.key);
      if (i >= 0 && i < q.options.length) setChoice(i);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [q, answer]);

  return { state, choice, setChoice, busy, error, resultHref, N, q, tierIndex, nextTier, answer, decide };
}
