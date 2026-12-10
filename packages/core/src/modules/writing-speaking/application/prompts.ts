import {
  findSpeakingTest,
  findWritingTest,
  groupSpeakingTests,
  groupWritingTests,
  type PromptCatalog,
  type SpeakingTest,
  type WritingTest,
} from "../domain/prompts";

export async function writingTests(prompts: PromptCatalog): Promise<WritingTest[]> {
  return groupWritingTests((await prompts.load()).writing);
}

export async function writingTest(prompts: PromptCatalog, id: string): Promise<WritingTest> {
  return findWritingTest(await writingTests(prompts), id);
}

export async function speakingTests(prompts: PromptCatalog): Promise<SpeakingTest[]> {
  return groupSpeakingTests((await prompts.load()).speaking);
}

export async function speakingTest(prompts: PromptCatalog, id: string): Promise<SpeakingTest> {
  return findSpeakingTest(await speakingTests(prompts), id);
}
