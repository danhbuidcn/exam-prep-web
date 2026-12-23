import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Profile } from "@exam-prep/shared";

const saveSettings = vi.fn();
vi.mock("../api/settings-actions", () => ({
  saveSettings: (...a: unknown[]) => saveSettings(...a),
  setVoiceConsent: vi.fn(),
}));
vi.mock("../api/preference-actions", () => ({ setThemeAction: vi.fn(), setLocaleAction: vi.fn(), setProgramAction: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { setProgramAction } from "../api/preference-actions";
import { SettingsForm } from "./settings-form";

const profile = {
  target_overall: 7,
  target_l: 7.5,
  target_r: 7.5,
  target_w: 6.5,
  target_s: 6.5,
  ielts_module: "academic",
  exam_date: null,
  toeic_target: 800,
  toeic_exam_date: null,
  minutes_per_day: 90,
  days_per_week: 6,
  timezone: "Asia/Ho_Chi_Minh",
  reminder_time: "20:00:00",
  send_audio_to_ai: false,
  theme: "system",
} as unknown as Profile;

const renderForm = () =>
  render(<SettingsForm profile={profile} usage={{ used: 1, limit: 20 }} locale="vi" program="ielts" webVersion="0.7.1" />);

beforeEach(() => vi.resetAllMocks());

describe("SettingsForm", () => {
  it("shows the error under the box and does not save when minutes are out of range", () => {
    renderForm();
    fireEvent.change(screen.getByDisplayValue("90"), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));
    expect(screen.getByText("Thời gian học mỗi ngày phải từ 15 đến 240 phút")).toBeTruthy();
    expect(saveSettings).not.toHaveBeenCalled();
  });

  it("saves the draft when every field is valid", async () => {
    saveSettings.mockResolvedValue({});
    renderForm();
    fireEvent.change(screen.getByDisplayValue("90"), { target: { value: "120" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));
    await waitFor(() => expect(saveSettings).toHaveBeenCalledWith(expect.objectContaining({ minutes_per_day: "120" })));
  });

  it("picks a time zone and an exam date from the drawn pickers", async () => {
    saveSettings.mockResolvedValue({});
    renderForm();
    fireEvent.click(screen.getByRole("button", { name: "Múi giờ" }));
    fireEvent.click(screen.getByRole("option", { name: "(GMT+9) Tokyo" }));
    fireEvent.click(screen.getByRole("button", { name: "Ngày thi IELTS" }));
    fireEvent.click(screen.getByRole("button", { name: "Tháng sau" }));
    const day = screen
      .getAllByRole("button")
      .find((b) => /^15\/\d\d\/\d{4}$/.test(b.getAttribute("aria-label") ?? "") && !b.hasAttribute("disabled"))!;
    fireEvent.click(day);
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));
    await waitFor(() =>
      expect(saveSettings).toHaveBeenCalledWith(
        expect.objectContaining({ timezone: "Asia/Tokyo", exam_date: expect.stringMatching(/-15$/) }),
      ),
    );
  });

  it("sends the retake button to the placement test", () => {
    const { container } = renderForm();
    const hrefs = [...container.querySelectorAll("a")].map((link) => link.getAttribute("href"));
    expect(hrefs).toContain("/ielts/diagnostic");
    expect(hrefs.filter((href) => href?.includes("placement"))).toEqual([]);
  });

  it("does not offer TOEIC while only IELTS is built", () => {
    renderForm();
    expect(screen.queryByRole("radio", { name: "TOEIC" })).toBeNull();
    expect(screen.queryByText("TOEIC")).toBeNull();
    expect(setProgramAction).not.toHaveBeenCalled();
  });

  it("phone list: editing minutes in the dialog saves at once", async () => {
    saveSettings.mockResolvedValue({});
    renderForm();
    fireEvent.click(screen.getByRole("button", { name: /^Phút mỗi ngày\s*90 phút/ }));
    const box = await screen.findByLabelText("Phút mỗi ngày", { selector: "[role=dialog] input" });
    fireEvent.change(box, { target: { value: "45" } });
    fireEvent.click(screen.getByRole("button", { name: "Xong" }));
    await waitFor(() =>
      expect(saveSettings).toHaveBeenCalledWith(expect.objectContaining({ minutes_per_day: "45", timezone: "Asia/Ho_Chi_Minh" })),
    );
  });

  it("phone list: a wrong value stays in the dialog with the error and is not saved", async () => {
    renderForm();
    fireEvent.click(screen.getByRole("button", { name: /^Ngày mỗi tuần/ }));
    const box = await screen.findByLabelText("Ngày mỗi tuần", { selector: "[role=dialog] input" });
    fireEvent.change(box, { target: { value: "9" } });
    fireEvent.click(screen.getByRole("button", { name: "Xong" }));
    expect(await screen.findByText("Số ngày học mỗi tuần phải từ 3 đến 7")).toBeTruthy();
    expect(saveSettings).not.toHaveBeenCalled();
  });

  it("phone list: picking a time zone saves at once", async () => {
    saveSettings.mockResolvedValue({});
    renderForm();
    fireEvent.click(screen.getByRole("button", { name: /^Múi giờ\s*\(GMT\+7\)/ }));
    fireEvent.click(await screen.findByRole("option", { name: "(GMT+8) Singapore" }));
    await waitFor(() => expect(saveSettings).toHaveBeenCalledWith(expect.objectContaining({ timezone: "Asia/Singapore" })));
  });
});
