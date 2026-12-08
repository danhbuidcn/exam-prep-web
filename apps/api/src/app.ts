import { Hono } from "hono";
import { readAppVersion } from "@exam-prep/core";
import { requireAuth, type Env } from "./auth";
import { onError } from "./errors";
import { mountDictation } from "./routes/dictation";
import { mountExam } from "./routes/exam";
import { mountExaminer } from "./routes/examiner";
import { mountGrammar } from "./routes/grammar";
import { mountLessons } from "./routes/lessons";
import { mountMe } from "./routes/me";
import { mountMockTests } from "./routes/mock-tests";
import { mountPlan } from "./routes/plan";
import { mountPronunciation } from "./routes/pronunciation";
import { mountSamples } from "./routes/samples";
import { mountShadowing } from "./routes/shadowing";
import { mountTools } from "./routes/tools";
import { mountTutor } from "./routes/tutor";
import { mountVocab } from "./routes/vocab";
import { mountWordGroups } from "./routes/word-groups";
import { mountWritingSpeaking } from "./routes/writing-speaking";

export const app = new Hono<Env>().basePath("/api/v1");

app.onError(onError);
app.notFound((c) => c.json({ error: { code: "not_found", message: "Not found" } }, 404));

app.get("/health", (c) => c.json({ ok: true }));
app.get("/app-version", async (c) => c.json(await readAppVersion()));

app.use("/me/*", requireAuth);
app.use("/ai/*", requireAuth);
app.use("/ielts/*", requireAuth);

const mounts = [
  mountMe,
  mountMockTests,
  mountExam,
  mountVocab,
  mountWordGroups,
  mountGrammar,
  mountDictation,
  mountWritingSpeaking,
  mountPlan,
  mountShadowing,
  mountLessons,
  mountTutor,
  mountTools,
  mountSamples,
  mountPronunciation,
  mountExaminer,
];
for (const mount of mounts) mount(app);
