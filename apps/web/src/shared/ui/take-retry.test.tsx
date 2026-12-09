import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RetryBox, sameAnswer, useRetry } from "./take-retry";

describe("sameAnswer", () => {
  it("ignores case, spaces, curly quotes and end punctuation", () => {
    expect(sameAnswer("  She  DOESN’T like it ", ["She doesn't like it."])).toBe(true);
    expect(sameAnswer("B", ["B"])).toBe(true);
    expect(sameAnswer("goes", ["go"])).toBe(false);
  });
});

describe("useRetry", () => {
  it("hides the answer after a wrong first try, shows it after a wrong retry, and resets on a new question", () => {
    const { result, rerender } = renderHook(({ k }) => useRetry(k), { initialProps: { k: 1 } });
    act(() => result.current.first(false));
    expect(result.current.state).toBe("wrong");
    expect(result.current.open).toBe(false);
    act(() => result.current.again());
    act(() => result.current.second(false));
    expect(result.current.state).toBe("shown");
    expect(result.current.open).toBe(true);
    rerender({ k: 2 });
    expect(result.current.state).toBe("none");
    act(() => result.current.first(false));
    act(() => result.current.again());
    act(() => result.current.second(true));
    expect(result.current.state).toBe("late");
  });
});

describe("RetryBox", () => {
  it("offers try again and see the answer", () => {
    const again = vi.fn(),
      show = vi.fn();
    render(<RetryBox locale="vi" onAgain={again} onShow={show} />);
    fireEvent.click(screen.getByRole("button", { name: /Làm lại/ }));
    fireEvent.click(screen.getByRole("button", { name: /Xem đáp án/ }));
    expect(again).toHaveBeenCalledOnce();
    expect(show).toHaveBeenCalledOnce();
  });
});
