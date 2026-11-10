"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { TestSection } from "@exam-prep/shared";
import { Button } from "@/components/ui/button";
import { t, type Locale } from "@/lib/i18n";

/**
 * Sample tests have no audio files yet, so the browser reads the transcript aloud:
 * one voice per speaker. Stops when the part changes or the page closes.
 */
export function Narrator({ section, locale, once = false }: { section: TestSection; locale: Locale; once?: boolean }) {
  const [playing, setPlaying] = useState(false);
  // Exam mode: each part plays once, with no pause and no replay.
  const [played, setPlayed] = useState<number[]>([]);
  const done = once && played.includes(section.partNumber);
  const lines = section.transcript ?? [];
  const token = useRef(0);

  const stop = () => {
    token.current += 1;
    window.speechSynthesis?.cancel();
    setPlaying(false);
  };

  useEffect(() => stop, [section.partNumber]);

  const play = () => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const voices = synth.getVoices().filter((v) => v.lang.startsWith("en"));
    const speakers = [...new Set(lines.map((l) => l.speaker))];
    const run = ++token.current;
    setPlaying(true);
    if (once) setPlayed((cur) => [...cur, section.partNumber]);
    lines.forEach((line, index) => {
      const utterance = new SpeechSynthesisUtterance(line.text);
      utterance.lang = "en-GB";
      const who = speakers.indexOf(line.speaker);
      if (voices.length) utterance.voice = voices[who % voices.length];
      utterance.pitch = who % 2 ? 0.8 : 1.15;
      utterance.onend = () => {
        if (index === lines.length - 1 && token.current === run) setPlaying(false);
      };
      synth.speak(utterance);
    });
  };

  return (
    <Button type="button" variant="outline" disabled={once && (playing || done)} onClick={playing ? stop : play} className="gap-2">
      {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
      {once ? t(locale, done || playing ? "examPlayed" : "examPlayOnce") : t(locale, playing ? "ieltsPause" : "ieltsPlay")}
    </Button>
  );
}
