import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AudioBar, storedRate } from "./take-audio";

const ctrlTap = () => {
  fireEvent.keyDown(window, { key: "Control" });
  fireEvent.keyUp(window, { key: "Control" });
};

describe("AudioBar", () => {
  beforeEach(() => localStorage.clear());

  it("plays on click and replays when Ctrl is tapped alone", () => {
    const onPlay = vi.fn();
    render(<AudioBar locale="vi" onPlay={onPlay} />);
    fireEvent.click(screen.getByRole("button", { name: "Nghe" }));
    ctrlTap();
    expect(onPlay).toHaveBeenCalledTimes(2);
  });

  it("ignores Ctrl used with another key", () => {
    const onPlay = vi.fn();
    render(<AudioBar locale="vi" onPlay={onPlay} />);
    fireEvent.keyDown(window, { key: "Control" });
    fireEvent.keyDown(window, { key: "c", ctrlKey: true });
    fireEvent.keyUp(window, { key: "Control" });
    expect(onPlay).not.toHaveBeenCalled();
  });

  it("stays silent while its step is hidden", () => {
    const onPlay = vi.fn();
    render(
      <div hidden>
        <AudioBar locale="vi" onPlay={onPlay} />
      </div>,
    );
    ctrlTap();
    expect(onPlay).not.toHaveBeenCalled();
  });

  it("plays at the chosen speed and remembers it", () => {
    const onPlay = vi.fn();
    const { unmount } = render(<AudioBar locale="vi" onPlay={onPlay} />);
    fireEvent.click(screen.getByRole("button", { name: "0.5×" }));
    fireEvent.click(screen.getByRole("button", { name: "Nghe" }));
    expect(onPlay).toHaveBeenLastCalledWith(0.5);
    expect(storedRate()).toBe(0.5);
    unmount();
    render(<AudioBar locale="vi" onPlay={onPlay} />);
    act(() => undefined);
    expect(screen.getByRole("button", { name: "0.5×" }).getAttribute("aria-pressed")).toBe("true");
  });
});
