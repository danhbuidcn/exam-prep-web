import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { LinkPending } from "./link-pending";

const status = vi.hoisted(() => ({ pending: false }));
vi.mock("next/link", () => ({ useLinkStatus: () => status }));

describe("LinkPending", () => {
  it("renders nothing while idle", () => {
    status.pending = false;
    const { container } = render(<LinkPending />);
    expect(container.querySelector("[data-link-pending]")).toBeNull();
  });
  it("shows a dot while the link is loading", () => {
    status.pending = true;
    const { container } = render(<LinkPending />);
    expect(container.querySelector("[data-link-pending]")).not.toBeNull();
  });
});
