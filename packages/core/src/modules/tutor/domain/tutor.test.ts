import { describe, expect, it } from "vitest";
import { buildTutorSystem, tutorDaysUntil, isAllowedAction, parseTutorReply, tutorHistory, tutorRequestSchema } from "../index";

describe("parseTutorReply", () => {
  it("splits the answer from the meta block", () => {
    const r = parseTutorReply('Hello there.\n<meta>{"actions":["lessons","mock-tests?skill=reading"],"suggest":["A?","B?"]}</meta>');
    expect(r).toEqual({ text: "Hello there.", actions: ["lessons", "mock-tests?skill=reading"], suggest: ["A?", "B?"] });
  });

  it("keeps only allowed action codes, at most 2, without duplicates", () => {
    const r = parseTutorReply(
      'x<meta>{"actions":["evil","lessons","lessons","grammar","vocab","mock-tests?skill=cooking","plan?x=1"],"suggest":[]}</meta>',
    );
    expect(r.actions).toEqual(["lessons", "grammar"]);
  });

  it("drops a broken block but still shows the answer", () => {
    expect(parseTutorReply("Answer.\n<meta>{oops</meta>")).toEqual({ text: "Answer.", actions: [], suggest: [] });
    expect(parseTutorReply('Answer.\n<meta>{"actions":[]')).toEqual({ text: "Answer.", actions: [], suggest: [] });
    expect(parseTutorReply("Answer.\n<meta>[1,2]</meta>").actions).toEqual([]);
  });

  it("never shows a meta tag that is still arriving", () => {
    expect(parseTutorReply("Step one.\n<me").text).toBe("Step one.");
    expect(parseTutorReply("a < b").text).toBe("a < b");
    expect(parseTutorReply('Step one.\n<meta>{"act').text).toBe("Step one.");
  });

  it("ignores non-string suggestions and trims", () => {
    const r = parseTutorReply('x<meta>{"suggest":[" Hi ",3,"",null,"b","c"]}</meta>');
    expect(r.suggest).toEqual(["Hi", "b"]);
  });
});

describe("isAllowedAction", () => {
  it.each([
    ["samples", true],
    ["mock-tests?skill=writing", true],
    ["mock-tests", true],
    ["grammar?skill=writing", false],
    ["../x", false],
    ["", false],
    [5, false],
  ])("%s -> %s", (code, ok) => expect(isAllowedAction(code)).toBe(ok));
});

describe("request", () => {
  it("rejects empty and long messages", () => {
    expect(tutorRequestSchema.safeParse({ messages: [] }).success).toBe(false);
    expect(tutorRequestSchema.safeParse({ messages: [{ role: "user", text: "x".repeat(2001) }] }).success).toBe(false);
    expect(tutorRequestSchema.safeParse({ messages: [{ role: "user", text: "hi" }] }).success).toBe(true);
  });

  it("keeps the last 20, starting at a learner message", () => {
    const msgs = Array.from({ length: 30 }, (_, i) => ({ role: i % 2 === 0 ? ("user" as const) : ("model" as const), text: `m${i}` }));
    msgs.push({ role: "user", text: "last" });
    const h = tutorHistory(msgs);
    expect(h.length).toBeLessThanOrEqual(20);
    expect(h[0].role).toBe("user");
    expect(h[h.length - 1].text).toBe("last");
  });

  it("returns nothing when the last message is not the learner's", () => {
    expect(
      tutorHistory([
        { role: "user", text: "a" },
        { role: "model", text: "b" },
      ]),
    ).toEqual([]);
  });
});

describe("buildTutorSystem", () => {
  const ctx = { name: "An", targetBand: 7, examDate: "2026-12-25", locale: "vi" as const, today: "2026-11-23" };
  it("includes the profile and the meta contract", () => {
    const s = buildTutorSystem(ctx);
    expect(s).toContain("Name: An");
    expect(s).toContain("Target overall band: 7");
    expect(s).toContain("32 days left");
    expect(s).toContain("Vietnamese");
    expect(s).toContain("<meta>");
    expect(s).toContain("Never write a whole essay");
  });
  it("copes with an empty profile", () => {
    const s = buildTutorSystem({ ...ctx, name: null, targetBand: null, examDate: null, locale: "en" });
    expect(s).toContain("not set");
    expect(s).toContain("Answer in English");
  });
  it("tutorDaysUntil ignores past dates", () => {
    expect(tutorDaysUntil("2026-11-01", "2026-11-23")).toBeNull();
    expect(tutorDaysUntil("2026-11-23", "2026-11-23")).toBe(0);
  });
});
