import { afterEach, expect, it, vi } from "vitest";
import { playAnswerSound } from "./answer-sound";

afterEach(() => vi.unstubAllGlobals());

it("stays silent without Web Audio, plays rising tones when right and falling when wrong", () => {
  expect(() => playAnswerSound(true)).not.toThrow();
  const played: number[] = [];
  vi.stubGlobal(
    "AudioContext",
    class {
      currentTime = 0;
      destination = {};
      resume = () => Promise.resolve();
      createOscillator = () => {
        const tone = {
          frequency: { value: 0 },
          connect: (node: { connect: () => void }) => node,
          start: () => played.push(tone.frequency.value),
          stop: () => {},
        };
        return tone;
      };
      createGain = () => ({ gain: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} }, connect: () => {} });
    },
  );
  playAnswerSound(true);
  playAnswerSound(false);
  expect(played).toEqual([660, 880, 220, 165]);
});
