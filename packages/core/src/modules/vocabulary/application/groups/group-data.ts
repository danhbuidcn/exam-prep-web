import { toGroupWord, type GroupRow, type ProgressRow } from "../../domain/group-rows";
import type { GroupWord } from "../../domain/group-types";
import type { VocabularyPorts } from "../vocabulary-ports";

export const readGroupRows = (ports: Pick<VocabularyPorts, "library">): Promise<GroupRow[]> => ports.library.groups();

export async function readProgress(ports: VocabularyPorts): Promise<Map<string, ProgressRow>> {
  return new Map((await ports.groups.progress()).map((row) => [row.group_slug, row]));
}

export async function entriesByIds(ports: Pick<VocabularyPorts, "library">, ids: string[]): Promise<Map<string, GroupWord>> {
  return new Map((await ports.library.entriesByIds(ids)).map((row) => [row.id, toGroupWord(row)]));
}
