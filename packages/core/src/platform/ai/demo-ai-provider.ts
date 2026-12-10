import { demoAiText } from "@exam-prep/i18n";
import type { z } from "zod";
import type { AiProvider } from "./ai-provider";
import { gradeSpeaking } from "./demo/demo-speaking";
import { gradeShortWriting, otherTasks, rewriteCheck } from "./demo/demo-tools";
import { gradeWriting } from "./demo/demo-writing";

const ENGLISH_NOTE = "in simple English";

export class DemoProvider implements AiProvider {
  name = "demo";
  async generateJson<T>(req: { system?: string; prompt: string; schema: z.ZodType<T>; kind?: string }): Promise<T> {
    const input = JSON.parse(req.prompt);
    const text = demoAiText(req.system?.includes(ENGLISH_NOTE) ? "en" : "vi");
    const out =
      req.kind === "grade_writing"
        ? gradeWriting(input, text)
        : req.kind === "grade_speaking"
          ? gradeSpeaking(input, text)
          : req.kind === "rewrite_check"
            ? rewriteCheck(input, text)
            : req.kind === "grade_short_writing"
              ? gradeShortWriting(input, text)
              : (otherTasks(text)[req.kind ?? ""] ?? (() => ({})))(input);
    return req.schema.parse(out);
  }
  async *chat(): AsyncIterable<string> {
    yield "demo";
  }
}
