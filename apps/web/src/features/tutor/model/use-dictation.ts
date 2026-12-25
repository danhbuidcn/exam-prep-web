"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  start: () => void;
  stop: () => void;
};
type RecognitionConstructor = new () => Recognition;

function recognitionConstructor(): RecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export type DictationError = "denied" | "failed";

export function useDictation(lang: string) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<DictationError | null>(null);
  const active = useRef<Recognition | null>(null);

  const stop = useCallback(() => {
    const recognition = active.current;
    if (!recognition) return;
    active.current = null;
    recognition.onresult = recognition.onend = recognition.onerror = null;
    recognition.stop();
    setListening(false);
  }, []);

  useEffect(() => {
    setSupported(recognitionConstructor() !== null);
    return stop;
  }, [stop]);

  const start = useCallback(() => {
    stop();
    setTranscript("");
    setError(null);
    const Ctor = recognitionConstructor();
    if (!Ctor) {
      setError("failed");
      return;
    }
    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      setTranscript(Array.from(event.results, (result) => result[0]?.transcript ?? "").join(""));
    };
    const finish = () => {
      active.current = null;
      setListening(false);
    };
    recognition.onend = finish;
    recognition.onerror = (event) => {
      const code = event?.error;
      if (code === "not-allowed" || code === "service-not-allowed") setError("denied");
      else if (code !== "no-speech" && code !== "aborted") setError("failed");
      finish();
    };
    active.current = recognition;
    setListening(true);
    recognition.start();
  }, [lang, stop]);

  return { supported, listening, transcript, error, start, stop };
}
