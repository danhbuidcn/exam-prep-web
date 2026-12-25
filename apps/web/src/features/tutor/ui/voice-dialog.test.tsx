import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TutorChat } from "./tutor-chat";

const send = vi.fn();
vi.mock("../model/use-tutor-chat", () => ({
  useTutorChat: () => ({
    messages: [],
    busy: false,
    noai: false,
    send,
    resend: vi.fn(),
    stop: vi.fn(),
    clear: vi.fn(),
    remove: vi.fn(),
    rate: vi.fn(),
  }),
}));

class FakeRecognition {
  static last: FakeRecognition | null = null;
  lang = "";
  interimResults = false;
  continuous = false;
  onresult: ((e: { results: { transcript: string }[][] }) => void) | null = null;
  onend: (() => void) | null = null;
  onerror: ((e: { error?: string }) => void) | null = null;
  started = false;
  stopped = false;
  constructor() {
    FakeRecognition.last = this;
  }
  start() {
    this.started = true;
  }
  stop() {
    this.stopped = true;
  }
}

const renderChat = () => render(<TutorChat locale="vi" program="ielts" userId="u1" name="An" targetBand="7.0" daysLeft={30} />);
const openMic = () => fireEvent.click(screen.getByRole("button", { name: "Nói thành chữ" }));
const speak = (text: string) => act(() => FakeRecognition.last!.onresult!({ results: [[{ transcript: text }]] }));

beforeEach(() => {
  send.mockClear();
  FakeRecognition.last = null;
  (window as unknown as { SpeechRecognition: unknown }).SpeechRecognition = FakeRecognition;
  localStorage.clear();
});

describe("tutor voice popup", () => {
  it("opens the box and starts listening at once, Send is off until words arrive", () => {
    renderChat();
    openMic();
    expect(screen.getByTestId("voice-dialog")).toBeInTheDocument();
    expect(FakeRecognition.last?.started).toBe(true);
    expect(FakeRecognition.last?.lang).toBe("vi-VN");
    expect(screen.getByRole("button", { name: "Gửi" })).toBeDisabled();
  });

  it("Send sends only the spoken words, stops the mic, closes the box and keeps typed text", () => {
    renderChat();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "đã gõ" } });
    openMic();
    speak("xin chào gia sư");
    expect(screen.getByTestId("voice-text")).toHaveTextContent("xin chào gia sư");
    const recognition = FakeRecognition.last!;
    fireEvent.click(screen.getByRole("button", { name: "Gửi" }));
    expect(send).toHaveBeenCalledWith("xin chào gia sư");
    expect(recognition.stopped).toBe(true);
    expect(screen.queryByTestId("voice-dialog")).toBeNull();
    expect(screen.getByRole("textbox")).toHaveValue("đã gõ");
  });

  it("Cancel stops the mic, sends nothing and keeps typed text", () => {
    renderChat();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "đã gõ" } });
    openMic();
    speak("bỏ đi");
    const recognition = FakeRecognition.last!;
    fireEvent.click(screen.getByRole("button", { name: "Huỷ" }));
    expect(recognition.stopped).toBe(true);
    expect(send).not.toHaveBeenCalled();
    expect(screen.queryByTestId("voice-dialog")).toBeNull();
    expect(screen.getByRole("textbox")).toHaveValue("đã gõ");
  });

  it("shows a denied-mic error inside the box", () => {
    renderChat();
    openMic();
    act(() => FakeRecognition.last!.onerror!({ error: "not-allowed" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Chưa cho dùng micro");
    expect(screen.getByRole("button", { name: "Gửi" })).toBeDisabled();
  });
});
