let ctx: AudioContext | null = null;

/** Two short generated tones: rising for a right answer, low and falling for a wrong one. */
export function playAnswerSound(ok: boolean) {
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    const start = ctx.currentTime;
    (ok ? [660, 880] : [220, 165]).forEach((frequency, i) => {
      const at = start + i * 0.12;
      const tone = ctx!.createOscillator();
      const volume = ctx!.createGain();
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(0.2, at);
      volume.gain.exponentialRampToValueAtTime(0.001, at + 0.18);
      tone.connect(volume).connect(ctx!.destination);
      tone.start(at);
      tone.stop(at + 0.18);
    });
  } catch {}
}
