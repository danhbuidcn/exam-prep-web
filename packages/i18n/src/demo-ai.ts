import type { DemoAiText } from "./demo-ai-types";
import { demoAiEn } from "./en/demo-ai";
import { demoAiVi } from "./vi/demo-ai";

export type * from "./demo-ai-types";

export function demoAiText(locale: "vi" | "en"): DemoAiText {
  return locale === "en" ? demoAiEn : demoAiVi;
}
