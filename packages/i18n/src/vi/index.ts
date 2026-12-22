import { mergeMessages } from "../merge";
import { validationVi } from "./validation";
import { authVi } from "./auth";
import { commonVi } from "./common";
import { dashboardVi } from "./dashboard";
import { diagnosticVi } from "./diagnostic";
import { dictationVi } from "./dictation";
import { errorsVi } from "./errors";
import { feedbackVi } from "./feedback";
import { grammarVi } from "./grammar";
import { guideVi } from "./guide";
import { impromptuVi } from "./impromptu";
import { irregularVerbsVi } from "./irregular-verbs";
import { lessonsVi } from "./lessons";
import { listsVi } from "./lists";
import { milestonesVi } from "./milestones";
import { mockTestVi } from "./mock-test";
import { navigationVi } from "./navigation";
import { notificationsVi } from "./notifications";
import { onboardingVi } from "./onboarding";
import { practiceVi } from "./practice";
import { pronunciationVi } from "./pronunciation";
import { roadVi } from "./road";
import { roadMapVi } from "./road-map";
import { roadTopicsVi } from "./road-topics";
import { samplesVi } from "./samples";
import { sentenceWritingVi } from "./sentence-writing";
import { aiKeysVi } from "./ai-keys";
import { settingsVi } from "./settings";
import { topicsVi } from "./topics";
import { shadowingVi } from "./shadowing";
import { speakingTestVi } from "./speaking-test";
import { stageExamVi } from "./stage-exam";
import { statsVi } from "./stats";
import { studyPlanVi } from "./study-plan";
import { todayVi } from "./today";
import { toolsVi } from "./tools";
import { tutorVi } from "./tutor";
import { vocabularyVi } from "./vocabulary";
import { vocabularyCollectionVi } from "./vocabulary-collection";
import { vocabularyTopicsVi } from "./vocabulary-topics";
import { wordGroupsVi } from "./word-groups";
import { writingSpeakingCatalogVi } from "./writing-speaking-catalog";
import { writingSpeakingListVi } from "./writing-speaking-list";
import { writingSpeakingResultVi } from "./writing-speaking-result";
import { writingTaskTypesVi } from "./writing-task-types";
import { writingTestVi } from "./writing-test";

export const vi = mergeMessages(
  validationVi,
  authVi,
  commonVi,
  dashboardVi,
  diagnosticVi,
  dictationVi,
  errorsVi,
  feedbackVi,
  grammarVi,
  guideVi,
  impromptuVi,
  irregularVerbsVi,
  lessonsVi,
  listsVi,
  milestonesVi,
  mockTestVi,
  navigationVi,
  notificationsVi,
  onboardingVi,
  practiceVi,
  pronunciationVi,
  roadVi,
  roadMapVi,
  roadTopicsVi,
  samplesVi,
  sentenceWritingVi,
  aiKeysVi,
  settingsVi,
  topicsVi,
  shadowingVi,
  speakingTestVi,
  stageExamVi,
  statsVi,
  studyPlanVi,
  todayVi,
  toolsVi,
  tutorVi,
  vocabularyVi,
  vocabularyCollectionVi,
  vocabularyTopicsVi,
  wordGroupsVi,
  writingSpeakingCatalogVi,
  writingSpeakingListVi,
  writingSpeakingResultVi,
  writingTaskTypesVi,
  writingTestVi,
);
