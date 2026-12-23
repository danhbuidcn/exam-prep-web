import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { appSpeechAvailable, listen } from "./app-speech";

const post = vi.fn();
const fire = (detail: object) => window.dispatchEvent(new CustomEvent("examapp:speech", { detail }));
const sentId = () => JSON.parse(post.mock.calls[0][0]).id as number;

beforeEach(() => {
  vi.useFakeTimers();
  post.mockClear();
  Object.assign(window, { ReactNativeWebView: { postMessage: post }, __EXAM_APP__: { speech: true } });
});
afterEach(() => {
  vi.useRealTimers();
  delete (window as unknown as Record<string, unknown>).ReactNativeWebView;
  delete (window as unknown as Record<string, unknown>).__EXAM_APP__;
});

describe("app speech bridge", () => {
  it("is unavailable outside the app", () => {
    delete (window as unknown as Record<string, unknown>).__EXAM_APP__;
    expect(appSpeechAvailable()).toBe(false);
  });

  it("sends start, passes partials, resolves with the final text", async () => {
    const partial = vi.fn();
    const s = listen({ seconds: 3, onPartial: partial });
    expect(JSON.parse(post.mock.calls[0][0])).toMatchObject({ v: 1, type: "start", lang: "en-US" });
    fire({ id: sentId(), type: "partial", text: "he" });
    fire({ id: sentId(), type: "final", text: "hello" });
    expect(partial).toHaveBeenCalledWith("he");
    await expect(s.done).resolves.toEqual({ text: "hello" });
  });

  it("ignores events of an older session and maps errors", async () => {
    const s = listen({ seconds: 3 });
    fire({ id: sentId() + 99, type: "final", text: "stale" });
    fire({ id: sentId(), type: "error", reason: "denied" });
    await expect(s.done).resolves.toEqual({ error: "denied" });
  });

  it("times out as no-speech and sends stop", async () => {
    const s = listen({ seconds: 3 });
    vi.advanceTimersByTime(8000);
    await expect(s.done).resolves.toEqual({ error: "no-speech" });
    expect(JSON.parse(post.mock.calls[1][0]).type).toBe("stop");
  });

  it("cancel stops the shell and resolves cancelled", async () => {
    const s = listen({ seconds: 3 });
    s.cancel();
    await expect(s.done).resolves.toEqual({ error: "cancelled" });
    expect(JSON.parse(post.mock.calls[1][0]).type).toBe("stop");
  });
});
