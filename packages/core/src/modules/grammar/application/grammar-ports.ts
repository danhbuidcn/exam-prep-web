import type {
  GrammarAi,
  GrammarCheckRepository,
  GrammarContent,
  GrammarLearner,
  GrammarMistakeRepository,
  GrammarProgressRepository,
  GrammarXpAwarder,
} from "../domain/grammar-repository";

export type GrammarPorts = {
  content: GrammarContent;
  progress: GrammarProgressRepository;
  mistakes: GrammarMistakeRepository;
  checks: GrammarCheckRepository;
  learner: GrammarLearner;
  ai: GrammarAi;
  xp: GrammarXpAwarder;
  userId: string;
  now: () => Date;
};
