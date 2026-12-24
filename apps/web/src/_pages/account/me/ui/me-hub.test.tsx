import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MeHub } from "./me-hub";

vi.mock("next/navigation", () => ({ usePathname: () => "/ielts/me" }));
vi.mock("@/features/auth", () => ({ signOut: vi.fn() }));
vi.mock("@/features/notifications", () => ({ useNotificationRead: () => ({ unread: 0 }) }));

describe("MeHub", () => {
  it("shows the app version first, with no title", () => {
    render(<MeHub name="An" email="an@x.vn" locale="vi" notifications={[]} webVersion="0.7.1" />);
    expect(screen.getByTestId("app-version").textContent).toBe("Phiên bản 0.7.1");
    expect(screen.getByTestId("app-version").nextElementSibling?.tagName).toBe("SECTION");
    expect(screen.queryByRole("heading")).toBeNull();
  });
});
