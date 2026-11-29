import { describe, expect, it } from "vitest";
import { foldText, listOf, listQueryString, pageNumbers, parseListParams, type ListSpec } from "./list";

type Item = { id: number; name: string; level: string; tags: string[] };
const items: Item[] = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  name: i % 5 === 0 ? `Thực phẩm ${i}` : `Item ${i}`,
  level: i % 2 ? "B1" : "A2",
  tags: i % 3 === 0 ? ["x", "y"] : ["y"],
}));
const spec: ListSpec<Item> = {
  mode: "page",
  size: 12,
  text: (item) => item.name,
  filters: { level: (item) => item.level, tag: (item) => item.tags },
  values: { level: ["A2", "B1"] },
};

describe("foldText", () => {
  it("ignores case, accents and đ", () => {
    expect(foldText("Thực phẩm")).toBe("thuc pham");
    expect(foldText("Đường")).toBe("duong");
  });
});

describe("parseListParams", () => {
  it("clamps and drops unknown values", () => {
    const p = parseListParams({ q: "  hello ".padEnd(100, "x"), level: "Z9", tag: "y", page: "-3", size: "500", bogus: "1" }, spec);
    expect(p.q.length).toBe(60);
    expect(p.filters).toEqual({ tag: "y" });
    expect(p.page).toBe(1);
    expect(p.size).toBe(100);
  });
  it("accepts URLSearchParams and treats `all` as no filter", () => {
    expect(parseListParams(new URLSearchParams("level=all&page=2"), spec)).toMatchObject({ filters: {}, page: 2, size: 12 });
  });
});

describe("listOf (page mode)", () => {
  it("returns one page with total and stable order", () => {
    const r = listOf(items, { page: "2" }, spec);
    expect(r.total).toBe(50);
    expect(r.page).toBe(2);
    expect(r.items.map((x) => x.id)).toEqual(items.slice(12, 24).map((x) => x.id));
  });
  it("clamps a page past the end to the last page", () => {
    const r = listOf(items, { page: "99" }, spec);
    expect(r.page).toBe(5);
    expect(r.items).toHaveLength(2);
  });
  it("searches without accents", () => {
    const r = listOf(items, { q: "thuc pham" }, spec);
    expect(r.total).toBe(10);
  });
  it("ignores a filter value that no item has", () => {
    expect(listOf(items, { tag: "nope" }, spec).total).toBe(50);
  });
  it("combines filters with and, and counts facets without the filter itself", () => {
    const r = listOf(items, { level: "B1", tag: "x" }, spec);
    expect(r.items.every((x) => x.level === "B1" && x.tags.includes("x"))).toBe(true);
    // level facet ignores the level filter but keeps the tag filter: 17 items with tag x, split by level.
    expect(r.facets.level.A2 + r.facets.level.B1).toBe(17);
    expect(r.facets.tag.x).toBe(r.total);
    expect(r.facets.level.all).toBe(17);
  });
});

describe("listOf (more mode)", () => {
  const more: ListSpec<Item> = { ...spec, mode: "more", size: 30 };
  it("slices by offset/limit", () => {
    const r = listOf(items, { offset: "30" }, more);
    expect(r.items).toHaveLength(20);
    expect(r.offset).toBe(30);
    expect(r.total).toBe(50);
  });
});

describe("pageNumbers", () => {
  it("keeps first, last and current ± 1", () => {
    expect(pageNumbers(8, 24)).toEqual([1, "…", 7, 8, 9, "…", 24]);
    expect(pageNumbers(1, 3)).toEqual([1, 2, 3]);
    expect(pageNumbers(2, 4)).toEqual([1, 2, 3, 4]);
  });
});

describe("listQueryString", () => {
  it("leaves defaults out", () => {
    expect(listQueryString({ q: "a", filters: { level: "all", tag: "y" }, page: 1, size: 12 }, { size: 12 })).toBe("q=a&tag=y");
    expect(listQueryString({ page: 3, size: 24 }, { size: 12 })).toBe("page=3&size=24");
  });
});
