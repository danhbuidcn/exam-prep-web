import { afterAll, describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { adminContentDb, contentDb, hasContentDb } from "../../platform/database/content-client";
import { ensureContentExists } from "./index";
import { clearTestCache, getTestById, listTests } from "./index";

const id = randomUUID();
const row = {
  id,
  program: "ielts",
  skill: "reading",
  module: "academic",
  series: "Unit test",
  test_no: 1,
  title: "Cache test",
  question_count: 1,
  body: { sections: [] },
};

describe.skipIf(!hasContentDb)("content database", () => {
  afterAll(async () => {
    await adminContentDb().from("tests").delete().eq("id", id);
  });

  it("the app (anon key) can read tests but cannot write, update or delete", async () => {
    const seed = await adminContentDb().from("tests").insert(row);
    expect(seed.error).toBeNull();
    const read = await contentDb().from("tests").select("id").eq("id", id);
    expect(read.data).toHaveLength(1);
    expect(
      (
        await contentDb()
          .from("tests")
          .insert({ ...row, id: randomUUID() })
      ).error,
    ).not.toBeNull();
    await contentDb().from("tests").update({ title: "hacked" }).eq("id", id);
    await contentDb().from("tests").delete().eq("id", id);
    const after = await adminContentDb().from("tests").select("title").eq("id", id).single();
    expect(after.data?.title).toBe("Cache test");
  });

  it("lists latest non-archived versions and hides the body", async () => {
    await adminContentDb()
      .from("tests")
      .insert({ ...row, version: 2, title: "Cache test v2" });
    await adminContentDb().from("tests").update({ archived_at: new Date().toISOString() }).eq("id", id).eq("version", 1);
    const list = await listTests({ program: "ielts", skill: "reading" });
    const mine = list.filter((t) => t.id === id);
    expect(mine).toHaveLength(1);
    expect(mine[0].title).toBe("Cache test v2");
    expect("body" in mine[0]).toBe(false);
  });

  it("getTestById reads once per id+version, then serves from memory", async () => {
    clearTestCache();
    const first = await getTestById(id, 2);
    expect(first?.title).toBe("Cache test v2");
    await adminContentDb().from("tests").update({ title: "changed behind the cache" }).eq("id", id).eq("version", 2);
    const second = await getTestById(id, 2);
    expect(second?.title).toBe("Cache test v2");
    expect(await getTestById(randomUUID(), 1)).toBeNull();
  });

  it("ensureContentExists passes for a real id+version and throws for a missing one", async () => {
    await expect(ensureContentExists("tests", id, 2)).resolves.toBeUndefined();
    await expect(ensureContentExists("tests", id, 99)).rejects.toThrow("Content not found");
    await expect(ensureContentExists("tests", randomUUID())).rejects.toThrow("Content not found");
  });
});

describe.skipIf(!hasContentDb)("test facets", () => {
  it("gives each part's topic and question types", async () => {
    const { listTestFacets } = await import("./index");
    const facets = await listTestFacets("ielts");
    const listening = facets.find((f) => f.id === "6b7731ae-691d-496a-b20d-31f171a6727a")!;
    expect(listening.sections.map((s) => s.topic)).toEqual(["Đời sống hằng ngày", "Sức khoẻ", "Động vật & Thiên nhiên", "Môi trường"]);
    expect(listening.sections[0]).toMatchObject({ partNumber: 1, questions: 10, types: { note_completion: 10 } });
    expect(listening.sections[1].types).toEqual({ multiple_choice: 5, matching: 5 });
    expect(listening.sections[2].questions).toBe(10);
  });
});
