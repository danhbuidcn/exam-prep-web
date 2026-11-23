"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { parseTutorReply } from "@exam-prep/core/src/s6/tutor/reply";
import { loadChat, newId, saveChat, type ChatMessage } from "./chat-store";
import { streamTutorAnswer, TutorStreamError } from "./stream-chat";

/** What the server gets: plain answers (no meta block), no empty or stopped-before-the-first-word messages. */
function toWire(messages: ChatMessage[]) {
  return messages
    .map((m) => ({ role: m.role, text: m.role === "model" ? parseTutorReply(m.text).text : m.text }))
    .filter((m) => m.text.trim() !== "");
}

export function useTutorChat(storageKey: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [noai, setNoai] = useState(false);
  const ref = useRef<ChatMessage[]>([]);
  const abort = useRef<AbortController | null>(null);

  const commit = useCallback((next: ChatMessage[]) => {
    ref.current = next;
    setMessages(next);
  }, []);
  const patch = useCallback(
    (id: string, change: Partial<ChatMessage>) => commit(ref.current.map((m) => (m.id === id ? { ...m, ...change } : m))),
    [commit],
  );

  useEffect(() => {
    commit(loadChat(storageKey));
    setLoaded(true);
  }, [storageKey, commit]);

  useEffect(() => {
    if (loaded && !busy) saveChat(storageKey, messages);
  }, [loaded, busy, messages, storageKey]);

  useEffect(() => () => abort.current?.abort(), []);

  /** Asks for an answer to `history` (which ends with the learner message `userId`). */
  const ask = useCallback(
    async (history: ChatMessage[], userId: string) => {
      const answer: ChatMessage = { id: newId(), role: "model", text: "" };
      commit([...history, answer]);
      const controller = new AbortController();
      abort.current = controller;
      setBusy(true);
      try {
        await streamTutorAnswer(toWire(history), (text) => patch(answer.id, { text }), controller.signal);
      } catch (e) {
        const dropAnswer = () => commit(ref.current.filter((m) => m.id !== answer.id));
        if (controller.signal.aborted) {
          patch(answer.id, { stopped: true });
        } else if (e instanceof TutorStreamError && e.kind === "noai") {
          dropAnswer();
          setNoai(true);
        } else {
          const partial = ref.current.find((m) => m.id === answer.id)?.text ?? "";
          if (partial !== "") {
            patch(answer.id, { stopped: true });
          } else {
            dropAnswer();
            patch(userId, { failed: e instanceof TutorStreamError && e.kind === "quota" ? "quota" : "error" });
          }
        }
      } finally {
        if (abort.current === controller) abort.current = null;
        setBusy(false);
      }
    },
    [commit, patch],
  );

  const send = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text || abort.current) return;
      setNoai(false);
      const user: ChatMessage = { id: newId(), role: "user", text };
      void ask([...ref.current, user], user.id);
    },
    [ask],
  );

  /** Send the failed learner message again (it is the last one). */
  const resend = useCallback(() => {
    const last = ref.current[ref.current.length - 1];
    if (!last || last.role !== "user" || abort.current) return;
    setNoai(false);
    void ask(ref.current.map((m) => (m.id === last.id ? { ...m, failed: undefined } : m)), last.id);
  }, [ask]);

  const stop = useCallback(() => abort.current?.abort(), []);
  const clear = useCallback(() => {
    abort.current?.abort();
    commit([]);
  }, [commit]);
  const remove = useCallback((id: string) => commit(ref.current.filter((m) => m.id !== id)), [commit]);
  const rate = useCallback(
    (id: string, v: "up" | "down") => patch(id, { feedback: ref.current.find((m) => m.id === id)?.feedback === v ? undefined : v }),
    [patch],
  );

  return { messages, busy, noai, send, resend, stop, clear, remove, rate };
}
