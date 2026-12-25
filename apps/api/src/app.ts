import { Hono } from "hono";
import { readAppVersion } from "@exam-prep/core";
import { requireAuth, type Env } from "./middleware/auth";
import { notFoundResponse, onError } from "./http/errors";
import { mountAppDownload } from "./routes/app-download.routes";
import { mountDictation } from "./routes/dictation.routes";
import { mountMockTestExam } from "./routes/mock-test-exam.routes";
import { mountSpeakingExaminer } from "./routes/writing-speaking-examiner.routes";
import { mountGrammar } from "./routes/grammar.routes";
import { mountLearningRoad } from "./routes/learning-road.routes";
import { mountLesson } from "./routes/lesson.routes";
import { mountAccount } from "./routes/account.routes";
import { mountAiKeys } from "./routes/ai-keys.routes";
import { mountMockTest } from "./routes/mock-test.routes";
import { mountStudyPlan } from "./routes/study-plan.routes";
import { mountPronunciation } from "./routes/pronunciation.routes";
import { mountSample } from "./routes/sample.routes";
import { mountShadowing } from "./routes/shadowing.routes";
import { mountWritingTools } from "./routes/writing-speaking-tools.routes";
import { mountTutor } from "./routes/tutor.routes";
import { mountVocabulary } from "./routes/vocabulary.routes";
import { mountVocabularyGroups } from "./routes/vocabulary-groups.routes";
import { mountWritingSpeaking } from "./routes/writing-speaking.routes";

export const app = new Hono<Env>().basePath("/api/v1");

app.onError(onError);
app.notFound(notFoundResponse);

app.get("/health", (c) => c.json({ ok: true }));
app.get("/app-version", async (c) => c.json(await readAppVersion()));

app.use("/me/*", requireAuth);
app.use("/ai/*", requireAuth);
app.use("/ielts/*", requireAuth);

const mounts = [
  mountAppDownload,
  mountAccount,
  mountAiKeys,
  mountMockTest,
  mountMockTestExam,
  mountVocabulary,
  mountVocabularyGroups,
  mountGrammar,
  mountDictation,
  mountWritingSpeaking,
  mountStudyPlan,
  mountLearningRoad,
  mountShadowing,
  mountLesson,
  mountTutor,
  mountWritingTools,
  mountSample,
  mountPronunciation,
  mountSpeakingExaminer,
];
for (const mount of mounts) mount(app);
