import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AttemptRow, TestRow } from "@exam-prep/core";

const getAttemptTestAction = vi.fn();
vi.mock("../api/test-taker-actions", () => ({ getAttemptTestAction: (...a: unknown[]) => getAttemptTestAction(...a) }));
vi.mock("./taker", () => ({ Taker: ({ test }: { test: TestRow }) => <p>taker:{test.title}</p> }));

import { readCache, writeCache } from "@/lib/content-cache";
import { CachedTaker } from "./cached-taker";

const attempt = (over: Partial<AttemptRow> = {}) =>
  ({ id: "a1", test_ref: "t1", content_version: 2, mode: "practice", feedback_mode: "end", ...over }) as AttemptRow;
const test = (title: string) => ({ title, skill: "reading" }) as TestRow;

beforeEach(() => {
  localStorage.clear();
  getAttemptTestAction.mockReset();
});

describe("CachedTaker", () => {
  it("fetches once, then opens from the browser copy without calling the server", async () => {
    getAttemptTestAction.mockResolvedValue(test("Fresh"));
    const first = render(<CachedTaker attempt={attempt()} locale="vi" />);
    await screen.findByText("taker:Fresh");
    expect(readCache("ielts-test", "t1", 2)).toEqual(test("Fresh"));
    first.unmount();
    render(<CachedTaker attempt={attempt()} locale="vi" />);
    await screen.findByText("taker:Fresh");
    expect(getAttemptTestAction).toHaveBeenCalledTimes(1);
  });

  it("a new content version is a cache miss", async () => {
    writeCache("ielts-test", "t1", 1, test("Old"));
    getAttemptTestAction.mockResolvedValue(test("New"));
    render(<CachedTaker attempt={attempt()} locale="vi" />);
    await screen.findByText("taker:New");
  });

  it("with instant feedback it neither reads nor writes the cache (the copy has answers)", async () => {
    writeCache("ielts-test", "t1", 2, test("Hidden"));
    getAttemptTestAction.mockResolvedValue(test("Revealed"));
    render(<CachedTaker attempt={attempt({ feedback_mode: "instant" })} locale="vi" />);
    await screen.findByText("taker:Revealed");
    expect(readCache("ielts-test", "t1", 2)).toEqual(test("Hidden"));
  });

  it("shows an error when the fetch fails", async () => {
    getAttemptTestAction.mockResolvedValue(null);
    render(<CachedTaker attempt={attempt()} locale="vi" />);
    await screen.findByText("Không tải được dữ liệu.");
  });
});
