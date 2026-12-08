import type { Hono } from "hono";
import { z } from "zod";
import { aiAvailable, checkGroupSentence, completeGroup, getGroup, getRoot, getWordPage, listGroupPage, listGroups, listRootPage, nextGroupSlug, readProfile, vocabOverview } from "@exam-prep/core";
import type { Env } from "../auth";
import { readJson } from "../request";

export function mountWordGroups(app: Hono<Env>) {
  app.get("/ielts/vocab/groups", async (c) => c.json(await listGroups(c.get("user"))));
  // Paged lists (search `q`, filters, `page`/`size`): docs/specs/design/lists.md
  app.get("/ielts/vocab/group-list", async (c) => c.json(await listGroupPage(c.get("user"), c.req.query())));
  app.get("/ielts/vocab/root-list", async (c) => c.json(await listRootPage(c.get("user"), c.req.query())));
  app.get("/ielts/vocab/overview", async (c) => {
    const user = c.get("user");
    const profile = await readProfile(user);
    return c.json({ ...(await vocabOverview(user, profile.timezone)), aiAvailable: aiAvailable() });
  });
  app.get("/ielts/vocab/next-group", async (c) => c.json({ slug: await nextGroupSlug(c.get("user")) }));
  app.get("/ielts/vocab/groups/:slug", async (c) => c.json(await getGroup(c.get("user"), c.req.param("slug"))));
  app.post("/ielts/vocab/groups/:slug/complete", async (c) => {
    const input = z.object({ firstTryCorrect: z.number().int().min(0).max(100), questions: z.number().int().min(0).max(100) }).parse(await readJson(c.req));
    return c.json(await completeGroup(c.get("user"), c.req.param("slug"), input), 201);
  });
  app.post("/ielts/vocab/groups/:slug/sentence", async (c) => {
    const { sentence } = z.object({ sentence: z.string().trim().min(1).max(300) }).parse(await readJson(c.req));
    return c.json(await checkGroupSentence(c.get("user"), c.req.param("slug"), sentence));
  });
  app.get("/ielts/vocab/roots/:slug", async (c) => c.json(await getRoot(c.get("user"), c.req.param("slug"))));
  app.get("/ielts/vocab/entries/:lemma", async (c) => c.json(await getWordPage(c.get("user"), c.req.param("lemma"))));
}
