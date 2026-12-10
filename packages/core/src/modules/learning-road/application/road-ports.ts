import type { listDictation } from "../../dictation";
import type { nextGrammarLesson, nextGrammarLessonIn } from "../../grammar";
import type { readBandInput, readPlacement, readPlanProfile, readTypeStats } from "../../study-plan";
import type { vocabToday } from "../../vocabulary";
import type { listWriting } from "../../writing-speaking";
import type { RoadRepository, RoadWordContent } from "../domain/road-repository";

type WithoutContext<F> = F extends (context: never, ...args: infer A) => infer R ? (...args: A) => R : never;

export type RoadSources = {
  planProfile: WithoutContext<typeof readPlanProfile>;
  bandInput: WithoutContext<typeof readBandInput>;
  placement: WithoutContext<typeof readPlacement>;
  typeStats: WithoutContext<typeof readTypeStats>;
  vocabToday: WithoutContext<typeof vocabToday>;
  nextGrammarLesson: WithoutContext<typeof nextGrammarLesson>;
  nextGrammarLessonIn: WithoutContext<typeof nextGrammarLessonIn>;
  listDictation: WithoutContext<typeof listDictation>;
  listWriting: WithoutContext<typeof listWriting>;
};

export type RoadPorts = {
  road: RoadRepository;
  words: RoadWordContent;
  sources: RoadSources;
  userId: string;
  now: () => Date;
};
