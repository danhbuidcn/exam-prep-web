import { listOf, type ListResult, type ListSpec } from "@exam-prep/shared";
import { stateOf } from "../../domain/library-word";
import type { VocabularyPorts } from "../vocabulary-ports";
import { myStates } from "./my-words";

const IDEA_CHARS = 600;

export async function listCollocations(ports: VocabularyPorts) {
  const [rows, states] = await Promise.all([ports.library.collocations(), myStates(ports)]);
  return rows.map((row) => ({ ...row, ...stateOf(states, row.id) }));
}

export async function listPhrasalVerbs(ports: VocabularyPorts) {
  const [rows, states] = await Promise.all([ports.library.phrasalVerbs(), myStates(ports)]);
  return rows.map((row) => ({ ...row, senses: row.senses ?? [], ...stateOf(states, row.id) }));
}

export type CollocationItem = Awaited<ReturnType<typeof listCollocations>>[number];
export type PhrasalItem = Awaited<ReturnType<typeof listPhrasalVerbs>>[number];

export const COLLOCATION_LIST: ListSpec<CollocationItem> = {
  mode: "page",
  size: 10,
  text: (item) => `${item.phrase} ${item.meaning_vi ?? ""}`,
  filters: { topic: (item) => item.topic, cefr: (item) => item.cefr },
};

export const PHRASAL_LIST: ListSpec<PhrasalItem> = {
  mode: "page",
  size: 10,
  text: (item) => `${item.phrase} ${item.senses.map((sense) => sense.meaning_vi ?? "").join(" ")}`,
  filters: { type: (item) => item.type, use: (item) => item.register },
};

export async function listCollocationPage(
  ports: VocabularyPorts,
  raw: Record<string, string | undefined>,
): Promise<ListResult<CollocationItem>> {
  const rows = (await listCollocations(ports)).sort(
    (a, b) => a.topic.localeCompare(b.topic) || a.phrase.localeCompare(b.phrase) || (a.id < b.id ? -1 : 1),
  );
  return listOf(rows, raw, COLLOCATION_LIST);
}

export async function listPhrasalPage(ports: VocabularyPorts, raw: Record<string, string | undefined>): Promise<ListResult<PhrasalItem>> {
  const rows = (await listPhrasalVerbs(ports)).sort((a, b) => a.phrase.localeCompare(b.phrase));
  return listOf(rows, raw, PHRASAL_LIST);
}

export async function listIdeas(ports: VocabularyPorts) {
  const [ideas, mine] = await Promise.all([ports.library.ideas(), ports.words.myIdeas()]);
  return { ideas, mine };
}

export async function saveIdea(ports: VocabularyPorts, input: { text: string; topic?: string | null; ideaRef?: string | null }) {
  return ports.words.addIdea(ports.userId, {
    text: input.text.trim().slice(0, IDEA_CHARS),
    topic: input.topic ?? null,
    idea_ref: input.ideaRef ?? null,
  });
}

export const deleteIdea = (ports: VocabularyPorts, id: string) => ports.words.removeIdea(id);
