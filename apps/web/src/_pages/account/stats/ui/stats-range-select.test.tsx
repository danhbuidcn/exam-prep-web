import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { StatsRangeSelect } from "./stats-range-select";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

describe("StatsRangeSelect", () => {
  it("opens the chosen range", () => {
    render(<StatsRangeSelect range="month" locale="vi" />);
    const select = screen.getByTestId("stats-range") as HTMLSelectElement;
    expect(select.value).toBe("month");
    fireEvent.change(select, { target: { value: select.options[0].value } });
    expect(push).toHaveBeenCalledWith(`/ielts/stats?range=${select.options[0].value}`);
  });
});
