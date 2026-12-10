import * as prompts from "./application/prompts";
import { supabasePromptCatalog } from "./infrastructure/supabase-prompt-catalog";

export {
  flattenQuestions,
  testPrompts,
  visualText,
  type FlatQuestion,
  type SpeakingPrompt,
  type SpeakingQuestion,
  type SpeakingTest,
  type Toolkit,
  type WritingPrompt,
  type WritingTest,
} from "./domain/prompts";
export { clearPromptCache } from "./infrastructure/supabase-prompt-catalog";

export const promptCatalog = () => supabasePromptCatalog.load();
export const writingTests = () => prompts.writingTests(supabasePromptCatalog);
export const writingTest = (id: string) => prompts.writingTest(supabasePromptCatalog, id);
export const speakingTests = () => prompts.speakingTests(supabasePromptCatalog);
export const speakingTest = (id: string) => prompts.speakingTest(supabasePromptCatalog, id);
