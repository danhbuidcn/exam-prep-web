"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** The part of the browser speech-to-text API this hook uses (it is not in the TypeScript DOM types). */
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type RecognitionConstructor = new () => Recognition;

function recognitionConstructor(): RecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** Speech to text for the chat box: `onText` gets everything said since the mic was turned on. */
export function useDictation(lang: string, onText: (spoken: string) => void) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const active = useRef<Recognition | null>(null);
  const onTextRef = useRef(onText);
  onTextRef.current = onText;

  useEffect(() => {
    setSupported(recognitionConstructor() !== null);
    return () => active.current?.stop();
  }, []);

  const toggle = useCallback(() => {
    if (active.current) {
      active.current.stop();
      return;
    }
    const Ctor = recognitionConstructor();
    if (!Ctor) return;
    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const spoken = Array.from(event.results, (result) => result[0]?.transcript ?? "").join("");
      onTextRef.current(spoken);
    };
    const finish = () => {
      active.current = null;
      setListening(false);
    };
    recognition.onend = finish;
    recognition.onerror = finish;
    active.current = recognition;
    setListening(true);
    recognition.start();
  }, [lang]);

  return { supported, listening, toggle };
}
