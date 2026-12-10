import { check } from "../../../platform/database/check-result";

const PAGE = 1000;

export async function pageAll<T>(
  page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const part = check<T[]>(await page(from, from + PAGE - 1));
    rows.push(...part);
    if (part.length < PAGE) return rows;
  }
}

export async function inBatches<T>(ids: string[], size: number, load: (batch: string[]) => Promise<T[]>): Promise<T[]> {
  const rows: T[] = [];
  for (let at = 0; at < ids.length; at += size) rows.push(...(await load(ids.slice(at, at + size))));
  return rows;
}
