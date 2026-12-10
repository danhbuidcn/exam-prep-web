export { errorLogPage, readErrorLog, setReason, type ErrorItem } from "./attempts/error-log";
export {
  EXAM_SECTIONS,
  advanceExam,
  findOpenExam,
  getExam,
  listExamSeries,
  readExamResult,
  startExam,
  startExamSection,
  type ExamResult,
  type ExamSeries,
  type ExamState,
} from "./attempts/exam";
export { historyPage, testListPage } from "./attempts/lists";
export {
  discardAttempt,
  getAttempt,
  readHistory,
  readResult,
  readTestProgress,
  saveProgress,
  startAttempt,
  submitAttempt,
  testForTaking,
  type AttemptMode,
  type AttemptRow,
  type HistoryItem,
  type ResultDetail,
  type SubmitResult,
  type TestProgress,
} from "./attempts/service";
export { ensureContentExists } from "./content/ensure-exists";
export {
  clearTestCache,
  getTestById,
  listTestFacets,
  listTests,
  type TestFacet,
  type TestRow,
  type TestSummary,
} from "./content/tests-repo";
export { sectionText, validateTestBody } from "./content/validate-test";
export { gradeAttempt, guessReason, type AttemptResult, type PartResult, type QuestionResult } from "./scoring/grade-test";
export {
  bandForRawScore,
  cefrForBand,
  describeBand,
  gradeQuestion,
  overallBand,
  roundBand,
  speakingBand,
  writingBand,
  type BandWord,
  type Cefr,
  type GradableQuestion,
  type ReadingModule,
  type Skill,
  type SkillBands,
} from "./scoring";
