import { mergeMessages } from "../merge";
import { validationEn } from "./validation";
import { authEn } from "./auth";
import { commonEn } from "./common";
import { dashboardEn } from "./dashboard";
import { diagnosticEn } from "./diagnostic";
import { dictationEn } from "./dictation";
import { errorsEn } from "./errors";
import { feedbackEn } from "./feedback";
import { grammarEn } from "./grammar";
import { guideEn } from "./guide";
import { impromptuEn } from "./impromptu";
import { irregularVerbsEn } from "./irregular-verbs";
import { lessonsEn } from "./lessons";
import { listsEn } from "./lists";
import { milestonesEn } from "./milestones";
import { mockTestEn } from "./mock-test";
import { navigationEn } from "./navigation";
import { notificationsEn } from "./notifications";
import { onboardingEn } from "./onboarding";
import { practiceEn } from "./practice";
import { pronunciationEn } from "./pronunciation";
import { roadEn } from "./road";
import { roadMapEn } from "./road-map";
import { roadTopicsEn } from "./road-topics";
import { samplesEn } from "./samples";
import { sentenceWritingEn } from "./sentence-writing";
import { aiKeysEn } from "./ai-keys";
import { settingsEn } from "./settings";
import { topicsEn } from "./topics";
import { shadowingEn } from "./shadowing";
import { speakingTestEn } from "./speaking-test";
import { stageExamEn } from "./stage-exam";
import { statsEn } from "./stats";
import { studyPlanEn } from "./study-plan";
import { todayEn } from "./today";
import { toolsEn } from "./tools";
import { tutorEn } from "./tutor";
import { vocabularyEn } from "./vocabulary";
import { vocabularyCollectionEn } from "./vocabulary-collection";
import { vocabularyTopicsEn } from "./vocabulary-topics";
import { wordGroupsEn } from "./word-groups";
import { writingSpeakingCatalogEn } from "./writing-speaking-catalog";
import { writingSpeakingListEn } from "./writing-speaking-list";
import { writingSpeakingResultEn } from "./writing-speaking-result";
import { writingTaskTypesEn } from "./writing-task-types";
import { writingTestEn } from "./writing-test";

export const en = mergeMessages(
  validationEn,
  authEn,
  commonEn,
  dashboardEn,
  diagnosticEn,
  dictationEn,
  errorsEn,
  feedbackEn,
  grammarEn,
  guideEn,
  impromptuEn,
  irregularVerbsEn,
  lessonsEn,
  listsEn,
  milestonesEn,
  mockTestEn,
  navigationEn,
  notificationsEn,
  onboardingEn,
  practiceEn,
  pronunciationEn,
  roadEn,
  roadMapEn,
  roadTopicsEn,
  samplesEn,
  sentenceWritingEn,
  aiKeysEn,
  settingsEn,
  topicsEn,
  shadowingEn,
  speakingTestEn,
  stageExamEn,
  statsEn,
  studyPlanEn,
  todayEn,
  toolsEn,
  tutorEn,
  vocabularyEn,
  vocabularyCollectionEn,
  vocabularyTopicsEn,
  wordGroupsEn,
  writingSpeakingCatalogEn,
  writingSpeakingListEn,
  writingSpeakingResultEn,
  writingTaskTypesEn,
  writingTestEn,
);
