import { describe, expect, it } from "@jest/globals";

import { appFlagScript, parseSpeechCommand, reasonOf, speechEventScript } from "@/features/web/speech-bridge";

const APP = "https://exam.example.com";
const msg = (m: object) => JSON.stringify(m);

describe("parseSpeechCommand", () => {
  it("passes a read-aloud command from the app host only", () => {
    const say = { v: 1, type: "say", text: "My job isn't boring.", lang: "en-GB", rate: 0.9 };
    expect(parseSpeechCommand(msg(say), APP, APP)).toEqual({ type: "say", text: say.text, lang: "en-GB", rate: 0.9 });
    expect(parseSpeechCommand(msg(say), "https://evil.test/", APP)).toBeNull();
    expect(parseSpeechCommand(msg({ ...say, lang: "fr-FR" }), APP, APP)).toBeNull();
  });

  it("accepts start and stop from the app host", () => {
    expect(parseSpeechCommand(msg({ v: 1, type: "start", id: 3, lang: "en-US" }), `${APP}/ielts`, APP)).toEqual({
      type: "start",
      id: 3,
      lang: "en-US",
    });
    expect(parseSpeechCommand(msg({ v: 1, type: "stop", id: 3 }), `${APP}/x`, APP)).toEqual({ type: "stop", id: 3 });
  });
  it("rejects other hosts, bad version, bad shape and unknown lang", () => {
    const ok = msg({ v: 1, type: "start", id: 1, lang: "en-US" });
    expect(parseSpeechCommand(ok, "https://evil.test/", APP)).toBeNull();
    expect(parseSpeechCommand(msg({ v: 2, type: "stop", id: 1 }), APP, APP)).toBeNull();
    expect(parseSpeechCommand(msg({ v: 1, type: "start", id: 1, lang: "fr-FR" }), APP, APP)).toBeNull();
    expect(parseSpeechCommand(msg({ v: 1, type: "boom", id: 1 }), APP, APP)).toBeNull();
    expect(parseSpeechCommand("nope", APP, APP)).toBeNull();
  });
});

describe("helpers", () => {
  it("maps library error codes", () => {
    expect(reasonOf("not-allowed")).toBe("denied");
    expect(reasonOf("no-speech")).toBe("no-speech");
    expect(reasonOf("service-not-allowed")).toBe("unavailable");
    expect(reasonOf("network")).toBe("other");
  });
  it("builds scripts", () => {
    expect(speechEventScript({ id: 2, type: "final", text: "hi" })).toContain('"examapp:speech"');
    expect(appFlagScript(true, "0.7.1", 11)).toBe('window.__EXAM_APP__={"speech":true,"tts":true,"version":"0.7.1","build":11};true;');
  });
});
