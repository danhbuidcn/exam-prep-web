import { readFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";

const ORIGIN = "https://app.test";
const PAGE = `${ORIGIN}/ielts/plan?_rsc=abc`;
const source = readFileSync(path.resolve(__dirname, "../../public/sw.js"), "utf8");

const payload = (build: string) => `1:I[545,["545","static/chunks/545-${build}.js"],"DayMap"]`;
const file = (build: string) => `${ORIGIN}/_next/static/chunks/545-${build}.js`;

function startWorker() {
  const server = new Map<string, string>();
  const state = { offline: false };
  const store = new Map<string, Response>();
  const urlOf = (key: Request | string) => (typeof key === "string" ? key : key.url);
  const cache = {
    match: async (key: Request | string) => store.get(urlOf(key))?.clone(),
    put: async (key: Request | string, response: Response) => void store.set(urlOf(key), response),
    delete: async (key: Request | string) => store.delete(urlOf(key)),
  };
  const caches = { open: async () => cache, keys: async () => [], delete: async () => store.clear() };
  const fetchStub = async (input: Request | string) => {
    if (state.offline) throw new TypeError("offline");
    const body = server.get(urlOf(input));
    const response = new Response(body ?? "", { status: body === undefined ? 404 : 200 });
    return Object.defineProperty(response, "type", { value: "basic" });
  };
  const handlers: Record<string, (event: unknown) => void> = {};
  const self = { location: { origin: ORIGIN }, addEventListener: (name: string, fn: (event: unknown) => void) => (handlers[name] = fn) };
  new Function("self", "caches", "fetch", source)(self, caches, fetchStub);

  const open = async (url: string) => {
    const background: Promise<unknown>[] = [];
    let answer: Promise<Response> | undefined;
    handlers.fetch({
      request: new Request(url, { headers: { RSC: "1" } }),
      respondWith: (response: Promise<Response>) => (answer = response),
      waitUntil: (work: Promise<unknown>) => background.push(work),
    });
    const text = await (await answer!).text();
    await Promise.all(background);
    return text;
  };
  const deploy = (build: string) => {
    server.clear();
    server.set(PAGE, payload(build)).set(file(build), "js");
  };
  return { open, deploy, server, state };
}

describe("service worker page cache", () => {
  let worker: ReturnType<typeof startWorker>;
  beforeEach(async () => {
    worker = startWorker();
    worker.deploy("old");
    await worker.open(PAGE);
  });

  it("opens the new page when a deploy removed the files of the cached one", async () => {
    worker.deploy("new");
    expect(await worker.open(PAGE)).toBe(payload("new"));
  });

  it("still answers from the cache while the files exist", async () => {
    worker.server.set(PAGE, "changed data");
    expect(await worker.open(PAGE)).toBe(payload("old"));
  });

  it("still answers from the cache offline", async () => {
    worker.state.offline = true;
    expect(await worker.open(PAGE)).toBe(payload("old"));
  });
});
