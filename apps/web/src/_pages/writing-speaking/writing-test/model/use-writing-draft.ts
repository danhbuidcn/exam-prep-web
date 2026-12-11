"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { countWords } from "@exam-prep/core/src/modules/writing-speaking/domain/text";
import { withRoadNode } from "@/entities/learning-road";
import type { WritingTaking } from "@/features/writing-speaking";
import { writingSpeakingApiAction } from "@/shared/api";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";

export const FLOOR: Record<number, number> = { 1: 75, 2: 125 };
export type Save = { state: "idle" | "saving" | "saved" | "offline"; at?: string };
const localKey = (attemptId: string, task: number) => `ws-draft:${attemptId}:${task}`;

function readLocal(attemptId: string, task: number): { text: string; at: number } | null {
  try {
    const raw = localStorage.getItem(localKey(attemptId, task));
    return raw ? (JSON.parse(raw) as { text: string; at: number }) : null;
  } catch {
    return null;
  }
}
function writeLocal(attemptId: string, task: number, text: string) {
  try {
    localStorage.setItem(localKey(attemptId, task), JSON.stringify({ text, at: Date.now() }));
  } catch {}
}

export function useWritingDraft(data: WritingTaking, locale: Locale, roadNode: string | null) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const attemptId = data.attempt.id;
  const whole = data.attempt.scope === "full";
  const totalSeconds = data.tasks.reduce((a, x) => a + x.prompt.minutes * 60, 0);
  const [task, setTask] = useState<number>(data.tasks[0].task);
  const [texts, setTexts] = useState<Record<number, string>>(() => Object.fromEntries(data.tasks.map((x) => [x.task, x.text])));
  const [elapsed, setElapsed] = useState(data.attempt.elapsedSeconds);
  const [save, setSave] = useState<Save>(() => {
    const at = data.tasks
      .map((x) => x.savedAt)
      .filter(Boolean)
      .sort()
      .pop();
    return at ? { state: "saved", at: at as string } : { state: "idle" };
  });
  const [dialog, setDialog] = useState<null | "empty" | "exit">(null);
  const [submitting, setSubmitting] = useState(false);
  const [shortAlert, setShortAlert] = useState<number | null>(null);
  const dirty = useRef<Set<number>>(new Set());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const elapsedRef = useRef(elapsed);
  elapsedRef.current = elapsed;
  const textsRef = useRef(texts);
  textsRef.current = texts;
  const submittedRef = useRef(false);

  useEffect(() => {
    const restored: Record<number, string> = {};
    for (const x of data.tasks) {
      const local = readLocal(attemptId, x.task);
      const serverAt = x.savedAt ? Date.parse(x.savedAt) : 0;
      if (local && local.at > serverAt && local.text !== x.text) {
        restored[x.task] = local.text;
        dirty.current.add(x.task);
      }
    }
    if (Object.keys(restored).length) setTexts((s) => ({ ...s, ...restored }));
  }, [attemptId, data.tasks]);

  const flush = useCallback(async () => {
    if (!dirty.current.size || submittedRef.current) return;
    const tasks = [...dirty.current];
    setSave((s) => ({ ...s, state: "saving" }));
    try {
      let at = "";
      for (const k of tasks) {
        const sent = textsRef.current[k] ?? "";
        const res = await writingSpeakingApiAction<{ savedAt: string }>("PUT", `/ielts/writing/attempts/${attemptId}/draft`, {
          task: k,
          text: sent,
          elapsedSeconds: elapsedRef.current,
        });
        if ((textsRef.current[k] ?? "") === sent) dirty.current.delete(k);
        at = res.savedAt;
      }
      setSave({ state: "saved", at });
    } catch {
      setSave((s) => ({ ...s, state: "offline" }));
    }
  }, [attemptId]);

  useEffect(() => {
    if (save.state !== "offline") return;
    const id = setInterval(() => void flush(), 10_000);
    return () => clearInterval(id);
  }, [save.state, flush]);

  const doSubmit = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const res = await writingSpeakingApiAction<{ xp: number }>("POST", `/ielts/writing/attempts/${attemptId}/submit`, {
        texts: Object.fromEntries(Object.entries(textsRef.current).map(([k, v]) => [k, v])),
        elapsedSeconds: elapsedRef.current,
      });
      for (const x of data.tasks) {
        try {
          localStorage.removeItem(localKey(attemptId, x.task));
        } catch {}
      }
      if (res.xp) toast.success(fill(tr("writingSpeaking.xpGained"), { n: res.xp }));
      router.push(withRoadNode(`/ielts/feedback/writing/${attemptId}`, roadNode));
    } catch {
      submittedRef.current = false;
      setSubmitting(false);
      toast.error(tr("writingSpeaking.submitFailed"));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId, data.tasks, router, roadNode]);

  useEffect(() => {
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const remaining = totalSeconds - elapsed;
  useEffect(() => {
    if (whole && remaining <= 0 && !submittedRef.current) {
      toast(tr("writingSpeaking.timesUp"));
      void doSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [whole, remaining <= 0, doSubmit]);

  const onChange = (value: string) => {
    setTexts((s) => ({ ...s, [task]: value }));
    writeLocal(attemptId, task, value);
    dirty.current.add(task);
    setShortAlert(null);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush(), 3000);
  };

  const submit = () => {
    const filled = data.tasks.filter((x) => countWords(texts[x.task] ?? "") > 0);
    const short = filled.find((x) => countWords(texts[x.task] ?? "") < FLOOR[x.task]);
    if (short || !filled.length) {
      const k = short?.task ?? task;
      setTask(k);
      setShortAlert(k);
      return;
    }
    if (whole && filled.length < data.tasks.length) return setDialog("empty");
    void doSubmit();
  };

  const saveAll = async () => {
    for (const x of data.tasks) dirty.current.add(x.task);
    await flush();
  };

  return {
    task,
    setTask,
    texts,
    save,
    dialog,
    setDialog,
    submitting,
    shortAlert,
    remaining,
    whole,
    onChange,
    submit,
    doSubmit,
    flush,
    saveAll,
  };
}
