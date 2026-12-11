import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import type { PronItem, PronLearnerItem } from "@exam-prep/core";
import { gradeItem, itemForLearner } from "@exam-prep/core/src/modules/pronunciation/domain/grade";
import { answerOf, answerText, blankDraft, isReady, type Checked, type Draft } from "../model/item-draft";
import { ItemStage } from "./pronunciation-items";

const through: PronItem = {
  type: "group",
  word: "through",
  parts: [
    ["th", "/θ/"],
    ["r", "/r/"],
    ["ough", "/uː/"],
  ],
  target: 2,
  why: "ough = /uː/",
};
const sortS: PronItem = {
  type: "sort",
  prompt: "-s",
  bins: ["s", "z", "ɪz"],
  words: [
    ["cats", "s"],
    ["dogs", "z"],
    ["buses", "ɪz"],
  ],
  why: "by the last sound",
};
const learner = (item: PronItem): PronLearnerItem => ({ ...itemForLearner(item), index: 0, audioUrl: null });

function Harness({ item, checked, onDraft }: { item: PronLearnerItem; checked: Checked | null; onDraft: (d: Draft) => void }) {
  const [draft, setDraft] = useState(blankDraft(item));
  return (
    <ItemStage
      item={item}
      draft={draft}
      checked={checked}
      locale="vi"
      onDraft={(d) => {
        setDraft(d);
        onDraft(d);
      }}
      onPlay={() => undefined}
      onSubmit={() => undefined}
      onPickFirst={() => undefined}
    />
  );
}

describe("ItemStage", () => {
  it("group: tapping the letters of /uː/ builds an answer the server grades right", () => {
    let draft: Draft | null = null;
    const item = learner(through);
    render(<Harness item={item} checked={null} onDraft={(d) => (draft = d)} />);
    const letters = screen.getAllByRole("button");
    expect(letters.map((b) => b.textContent).join("")).toBe("through");
    for (const i of [3, 4, 5, 6]) fireEvent.click(letters[i]);
    expect(isReady(item, draft!)).toBe(true);
    expect(gradeItem(through, answerOf(item, draft!))).toBe(true);
  });

  it("sort: a word goes into the tapped bin; all placed → ready, graded by bin per word", () => {
    let draft: Draft | null = null;
    const item = learner(sortS);
    render(<Harness item={item} checked={null} onDraft={(d) => (draft = d)} />);
    fireEvent.click(screen.getByRole("button", { name: "Rổ /s/" }));
    expect(draft).toBeNull();
    for (const [word, bin] of [
      ["cats", "s"],
      ["dogs", "z"],
      ["buses", "ɪz"],
    ]) {
      fireEvent.click(screen.getByRole("button", { name: word }));
      fireEvent.click(screen.getByRole("button", { name: `Rổ /${bin}/` }));
    }
    expect(isReady(item, draft!)).toBe(true);
    expect(gradeItem(sortS, answerOf(item, draft!))).toBe(true);
  });

  it("after the check, the right letters are marked and the split is shown", () => {
    render(
      <Harness
        item={learner(through)}
        checked={{ correct: false, counted: true, item: through, audioUrl: null }}
        onDraft={() => undefined}
      />,
    );
    const okLetters = screen.getAllByRole("button").filter((b) => b.className.includes(" ok"));
    expect(okLetters.map((b) => b.textContent).join("")).toBe("ough");
    expect(screen.getByText("/uː/")).toBeTruthy();
  });
});

describe("answerText", () => {
  it("says the answer in one line per type", () => {
    expect(answerText("vi", { type: "count", word: "fish", ipa: "/fɪʃ/", options: ["2", "3"], answer: "3", why: "" })).toBe("3 âm /fɪʃ/");
    expect(answerText("vi", through)).toBe("o·u·g·h = /uː/");
    expect(answerText("vi", { type: "silent", word: "lamb", ipa: "/læm/", silent: [3], why: "" })).toBe("chữ b · /læm/");
    expect(
      answerText("vi", {
        type: "stress",
        word: "photography",
        syllables: ["pho", "tog", "ra", "phy"],
        answer: 1,
        ipa: "/fəˈtɒɡrəfi/",
        why: "",
      }),
    ).toBe("pho·TOG·ra·phy /fəˈtɒɡrəfi/");
    expect(
      answerText("vi", {
        type: "pair",
        options: [
          ["ship", "/ʃɪp/"],
          ["sheep", "/ʃiːp/"],
        ],
        answer: "ship",
        why: "",
      }),
    ).toBe("ship /ʃɪp/");
  });

  it("sort: only the words placed in the wrong bin", () => {
    const draft = { ...blankDraft(learner(sortS)), place: ["s", "s", "ɪz"] };
    expect(answerText("vi", sortS, draft)).toBe("dogs → /z/");
  });
});
