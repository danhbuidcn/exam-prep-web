import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { StateCard } from "./state-card";

vi.mock("./state-card.css", () => ({}));
vi.mock("./sprout.css", () => ({}));

describe("StateCard", () => {
  it("shows the title, the sentence and the one action", () => {
    render(<StateCard title="Không tải được" body="Kiểm tra mạng rồi thử lại." action={<button>Thử lại</button>} />);
    expect(screen.getByRole("heading", { name: "Không tải được" })).toBeTruthy();
    expect(screen.getByText("Kiểm tra mạng rồi thử lại.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Thử lại" })).toBeTruthy();
  });
});
