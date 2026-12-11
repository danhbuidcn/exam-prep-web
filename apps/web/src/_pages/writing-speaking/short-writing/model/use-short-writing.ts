"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { ShortWritingView } from "@exam-prep/core";
import { ROAD_HREF } from "@/entities/learning-road";
import { writingSpeakingApiAction } from "@/shared/api";
import { t, type Locale } from "@exam-prep/i18n";
import { DEFAULT_TIMEZONE } from "@exam-prep/shared";
import { canSubmitShort } from "@exam-prep/core/src/modules/writing-speaking/domain/short-text";

export type Save = { state: "idle" | "saving" | "saved" | "offline"; at?: string };

export const hm = (iso: string) =>
  new Date(iso).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", timeZone: DEFAULT_TIMEZONE });

export const WRITING_HREF = "/ielts/mock-tests?skill=writing";
const POLL_MS = 3000;

export function useShortWriting(initial: ShortWritingView, locale: Locale, roadNode: string | null) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [text, setText] = useState(initial.text);
  const [save, setSave] = useState<Save>(initial.savedAt ? { state: "saved", at: initial.savedAt } : { state: "idle" });
  const [busy, setBusy] = useState(false);
  const textRef = useRef(text);
  textRef.current = text;
  const dirty = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mode = data.mode;

  const flush = useCallback(async () => {
    if (!dirty.current) return;
    const sent = textRef.current;
    setSave((s) => ({ ...s, state: "saving" }));
    try {
      const res = await writingSpeakingApiAction<{ savedAt: string }>("PUT", `/ielts/writing/short/${data.id}/draft`, { text: sent });
      if (textRef.current === sent) dirty.current = false;
      setSave({ state: "saved", at: res.savedAt });
    } catch {
      setSave((s) => ({ ...s, state: "offline" }));
    }
  }, [data.id]);

  useEffect(() => {
    if (save.state !== "offline") return;
    const id = setInterval(() => void flush(), 10_000);
    return () => clearInterval(id);
  }, [save.state, flush]);

  useEffect(() => {
    if (data.state === "draft" || new URLSearchParams(window.location.search).get("id") === data.id) return;
    router.replace(
      `/ielts/writing/short?mode=${data.mode}&unit=${data.unit}&id=${data.id}${roadNode ? `&from=road&node=${roadNode}` : ""}`,
      { scroll: false },
    );
  }, [data.state, data.id, data.mode, data.unit, roadNode, router]);

  useEffect(() => {
    if (data.state !== "grading") return;
    const id = setInterval(() => {
      writingSpeakingApiAction<ShortWritingView>("POST", `/ielts/writing/short/${data.id}/refresh`)
        .then(setData)
        .catch(() => undefined);
    }, POLL_MS);
    return () => clearInterval(id);
  }, [data.state, data.id]);

  const onChange = (value: string) => {
    setText(value);
    dirty.current = true;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush(), 2000);
  };

  const submit = async () => {
    if (!canSubmitShort(mode, text) || busy) return;
    setBusy(true);
    if (timer.current) clearTimeout(timer.current);
    try {
      const next = await writingSpeakingApiAction<ShortWritingView>("POST", `/ielts/writing/short/${data.id}/submit`, { text });
      dirty.current = false;
      setData(next);
      window.scrollTo({ top: 0 });
    } catch {
      toast.error(tr("writingSpeaking.submitFailed"));
    } finally {
      setBusy(false);
    }
  };

  const redo = async () => {
    setBusy(true);
    try {
      const next = await writingSpeakingApiAction<ShortWritingView>("POST", "/ielts/writing/short", { unit: data.unit, fresh: true });
      setData(next);
      setText("");
      setSave({ state: "idle" });
      router.replace(`/ielts/writing/short?mode=${mode}&unit=${data.unit}${roadNode ? `&from=road&node=${roadNode}` : ""}`, {
        scroll: false,
      });
    } catch {
      toast.error(tr("writingSpeaking.saveFailed"));
    } finally {
      setBusy(false);
    }
  };

  const regrade = async () => {
    setBusy(true);
    try {
      setData(await writingSpeakingApiAction<ShortWritingView>("POST", `/ielts/writing/short/${data.id}/regrade`));
    } catch {
      toast.error(tr("writingSpeaking.saveFailed"));
    } finally {
      setBusy(false);
    }
  };

  const exit = async () => {
    await flush();
    router.push(roadNode ? ROAD_HREF : WRITING_HREF);
  };

  return { data, text, save, busy, flush, onChange, submit, redo, regrade, exit };
}
