import type { Hono } from "hono";
import { z } from "zod";
import { findOpenExam, getExam, listExamSeries, readExamResult, startExam, startExamSection } from "@exam-prep/core";
import { type Env } from "../middleware/auth";
import { readJson } from "../http/request";

const moduleSchema = z.enum(["academic", "general"]);

export function mountMockTestExam(app: Hono<Env>) {
  app.get("/ielts/exam/series", async (c) => {
    const module = moduleSchema.parse(c.req.query("module") ?? "academic");
    return c.json({ series: await listExamSeries(c.get("user"), module) });
  });

  app.post("/ielts/exam", async (c) => {
    const input = z.object({ series: z.string().min(1), module: moduleSchema }).parse(await readJson(c.req));
    return c.json(await startExam(c.get("user"), input), 201);
  });

  app.get("/ielts/exam/open", async (c) => c.json({ open: await findOpenExam(c.get("user")) }));

  app.get("/ielts/exam/:id", async (c) => c.json(await getExam(c.get("user"), c.req.param("id"))));

  app.post("/ielts/exam/:id/section", async (c) => c.json(await startExamSection(c.get("user"), c.req.param("id")), 201));

  app.get("/ielts/exam/:id/result", async (c) => c.json(await readExamResult(c.get("user"), c.req.param("id"))));
}
