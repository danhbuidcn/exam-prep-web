import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { clearSaved, SavedScope, useSavedState } from "./saved-state";

function Counter() {
  const [n, setN] = useSavedState("n", 0, (v): v is number => typeof v === "number");
  return <button type="button" onClick={() => setN(n + 1)}>{`n=${n}`}</button>;
}

describe("useSavedState", () => {
  beforeEach(() => localStorage.clear());

  it("brings the value back after the page is opened again", () => {
    const first = render(
      <SavedScope scope="lesson-progress:u:t:a">
        <Counter />
      </SavedScope>,
    );
    fireEvent.click(screen.getByRole("button"));
    fireEvent.click(screen.getByRole("button"));
    first.unmount();
    render(
      <SavedScope scope="lesson-progress:u:t:a">
        <Counter />
      </SavedScope>,
    );
    expect(screen.getByRole("button").textContent).toBe("n=2");
  });

  it("keeps lessons apart and forgets a cleared lesson", () => {
    const first = render(
      <SavedScope scope="lesson-progress:u:t:a">
        <Counter />
      </SavedScope>,
    );
    fireEvent.click(screen.getByRole("button"));
    first.unmount();
    render(
      <SavedScope scope="lesson-progress:u:t:b">
        <Counter />
      </SavedScope>,
    );
    expect(screen.getByRole("button").textContent).toBe("n=0");
    clearSaved("lesson-progress:u:t:a");
    expect(localStorage.getItem("lesson-progress:u:t:a")).toBeNull();
  });

  it("ignores a saved value of the wrong shape", () => {
    localStorage.setItem("lesson-progress:u:t:a", JSON.stringify({ n: "oops" }));
    render(
      <SavedScope scope="lesson-progress:u:t:a">
        <Counter />
      </SavedScope>,
    );
    expect(screen.getByRole("button").textContent).toBe("n=0");
  });

  it("does nothing without a scope", () => {
    render(<Counter />);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("button").textContent).toBe("n=1");
    expect(localStorage.length).toBe(0);
  });
});
