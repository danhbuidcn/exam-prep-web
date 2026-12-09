import { describe, expect, it } from "vitest";
import { parseMarkdown } from "./markdown";

describe("parseMarkdown", () => {
  it("reads a quote with italic text, no raw marks left", () => {
    const [block] = parseMarkdown('> *"She has lived here since 2010."*');
    expect(block).toEqual({ kind: "quote", inline: [{ kind: "italic", text: '"She has lived here since 2010."' }] });
  });
  it("groups list lines and keeps bold inside paragraphs", () => {
    const blocks = parseMarkdown("Use **since** now:\n\n- one\n- two\n\n1. a\n2. b");
    expect(blocks.map((b) => b.kind)).toEqual(["p", "ul", "ol"]);
    expect(blocks[1]).toMatchObject({ items: [[{ text: "one" }], [{ text: "two" }]] });
    expect(blocks[0]).toMatchObject({
      inline: [
        { kind: "text", text: "Use " },
        { kind: "bold", text: "since" },
        { kind: "text", text: " now:" },
      ],
    });
  });
  it("leaves a lone asterisk and snake_case alone", () => {
    expect(parseMarkdown("2 * 3 and snake_case_name")).toEqual([
      { kind: "p", inline: [{ kind: "text", text: "2 * 3 and snake_case_name" }] },
    ]);
  });
});
