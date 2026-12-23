import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const score = vi.fn();
const upload = vi.fn();
vi.mock("@/shared/api", () => ({
  scoreShadowAction: (...a: unknown[]) => score(...a),
  writingSpeakingUpload: (...a: unknown[]) => upload(...a),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

import { useShadowRecording } from "./use-shadow-recording";

const post = vi.fn();
const fire = (detail: object) => window.dispatchEvent(new CustomEvent("examapp:speech", { detail }));
const sentId = () => JSON.parse(post.mock.calls[0][0]).id as number;

const setup = () => {
  const setNote = vi.fn();
  const playback = { at: 0, opts: { speed: 1 }, durations: { current: [] as number[] }, halt: vi.fn(), setNote } as never;
  const lesson = { id: "l1", lines: [{ seconds: 3 }] } as never;
  const hook = renderHook(() => useShadowRecording(lesson, playback, "en"));
  return { ...hook, setNote };
};

beforeEach(() => {
  post.mockClear();
  score.mockReset().mockResolvedValue({ xp: 0 });
  upload.mockReset();
  Object.assign(window, { ReactNativeWebView: { postMessage: post }, __EXAM_APP__: { speech: true } });
});
afterEach(() => {
  delete (window as unknown as Record<string, unknown>).ReactNativeWebView;
  delete (window as unknown as Record<string, unknown>).__EXAM_APP__;
});

describe("useShadowRecording in the app", () => {
  it("scores the text heard by the shell and uploads no audio", async () => {
    const { result } = setup();
    let p: Promise<void> = Promise.resolve();
    act(() => void (p = result.current.record() as Promise<void>));
    expect(result.current.recorder.recording).toBe(true);
    await act(async () => {
      fire({ id: sentId(), type: "final", text: "hello world" });
      await p;
    });
    expect(score).toHaveBeenCalledWith("l1", 0, "hello world");
    expect(upload).not.toHaveBeenCalled();
    expect(result.current.recorder.recording).toBe(false);
  });

  it.each([
    ["denied", "micDenied"],
    ["no-speech", "silent"],
    ["unavailable", "noSpeech"],
  ])("maps shell error %s to note %s without scoring", async (reason, note) => {
    const { result, setNote } = setup();
    let p: Promise<void> = Promise.resolve();
    act(() => void (p = result.current.record() as Promise<void>));
    await act(async () => {
      fire({ id: sentId(), type: "error", reason });
      await p;
    });
    expect(setNote).toHaveBeenLastCalledWith(note);
    expect(score).not.toHaveBeenCalled();
  });

  it("treats blank text as silent and tells the shell to stop on unmount", async () => {
    const { result, setNote, unmount } = setup();
    let p: Promise<void> = Promise.resolve();
    act(() => void (p = result.current.record() as Promise<void>));
    await act(async () => {
      fire({ id: sentId(), type: "final", text: "   " });
      await p;
    });
    expect(setNote).toHaveBeenLastCalledWith("silent");
    post.mockClear();
    act(() => void result.current.record());
    unmount();
    expect(post.mock.calls.map((c) => JSON.parse(c[0]).type)).toContain("stop");
  });

  it("outside the app never talks to the shell", () => {
    delete (window as unknown as Record<string, unknown>).__EXAM_APP__;
    const { result } = setup();
    act(() => void result.current.record());
    expect(post).not.toHaveBeenCalled();
  });
});
