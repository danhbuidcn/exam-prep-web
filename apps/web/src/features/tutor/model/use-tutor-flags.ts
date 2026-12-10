"use client";

import { useEffect, useRef, useState } from "react";
import { parseTutorReply } from "@exam-prep/core/src/modules/tutor/domain/reply";
import type { Locale } from "@exam-prep/i18n";
import { speakText } from "./speak-text";

const AUTO_READ_KEY = "s6.tutor.autoread";
const WIDE_KEY = "s6.tutor.wide";

function saveFlag(key: string, on: boolean) {
  try {
    localStorage.setItem(key, on ? "1" : "0");
  } catch {}
}

type LastMessage = { role: string; text: string; stopped?: boolean } | undefined;

export function useTutorFlags({ busy, lastMessage, locale }: { busy: boolean; lastMessage: LastMessage; locale: Locale }) {
  const [autoRead, setAutoRead] = useState(false);
  const [wide, setWide] = useState(false);
  const wasBusy = useRef(false);

  useEffect(() => {
    try {
      setAutoRead(localStorage.getItem(AUTO_READ_KEY) === "1");
      setWide(localStorage.getItem(WIDE_KEY) === "1");
    } catch {}
  }, []);

  useEffect(() => {
    if (wasBusy.current && !busy && autoRead && lastMessage?.role === "model" && !lastMessage.stopped && lastMessage.text) {
      speakText(parseTutorReply(lastMessage.text).text, locale);
    }
    wasBusy.current = busy;
  }, [busy, autoRead, lastMessage, locale]);

  const toggleWide = () => {
    setWide(!wide);
    saveFlag(WIDE_KEY, !wide);
  };
  const toggleAutoRead = () => {
    const next = !autoRead;
    setAutoRead(next);
    saveFlag(AUTO_READ_KEY, next);
    if (!next) window.speechSynthesis?.cancel();
  };

  return { autoRead, wide, toggleWide, toggleAutoRead };
}
