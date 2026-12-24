import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MeHub } from "./me-hub";

vi.mock("next/navigation", () => ({ usePathname: () => "/ielts/me" }));
vi.mock("@/features/auth", () => ({ signOut: vi.fn() }));
vi.mock("@/features/notifications", () => ({ useNotificationRead: () => ({ unread: 0 }) }));

describe("MeHub", () => {
  it("shows the app version at the bottom", () => {
    render(<MeHub name="An" email="an@x.vn" locale="vi" notifications={[]} webVersion="0.7.1" />);
    expect(screen.getByTestId("app-version").textContent).toBe("Phiên bản 0.7.1");
  });
});
