import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NavLink } from "./nav-link";

const prefetch = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ prefetch }) }));

describe("NavLink", () => {
  it("fetches the page when the pointer or focus reaches it, and still calls the caller's handler", () => {
    const onFocus = vi.fn();
    render(
      <NavLink href="/ielts/vocab" onFocus={onFocus}>
        Vocab
      </NavLink>,
    );
    const a = screen.getByRole("link", { name: "Vocab" });
    fireEvent.pointerEnter(a);
    expect(prefetch).toHaveBeenCalledWith("/ielts/vocab");
    fireEvent.focus(a);
    expect(onFocus).toHaveBeenCalled();
  });
});
