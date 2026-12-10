import type { Lesson } from "../../lesson-types";

export const readingTfngLessonEn: Lesson = {
  code: "rd-tfng",
  tab: "reading",
  title: "True / False / Not Given",
  description: "Tell False from Not Given in 3 steps.",
  level: "foundation",
  minutes: 18,
  criteria: ["reading"],
  goals: ["Tell False from Not Given", "Find the matching sentence in the passage", "Avoid using outside knowledge"],
  sections: [
    {
      id: "definitions",
      title: "What the three answers mean",
      steps: [
        {
          kind: "teach",
          id: "t1",
          text: "The three answers:\n\n**True:** the passage says the same as the statement.\n**False:** the passage says the **opposite** of the statement.\n**Not Given:** the passage **does not say** anything about it, so you cannot check it.\n\nThree steps: **1.** underline the keywords in the statement; **2.** find the matching sentence in the passage; **3.** compare the meaning, using only the passage, not what you know.",
          more: [
            'Example: Passage: "The museum opens at 9 a.m." Statement "The museum opens at 10 a.m." → False (it is mentioned and different). "The museum is free on Sundays." → Not Given (the passage does not mention it).',
          ],
        },
        {
          kind: "choice",
          id: "c1",
          prompt: 'Passage: "Most students walk to school." Statement: "Most students travel to school by bus." Answer?',
          options: ["True", "False", "Not Given"],
          answer: 1,
          hint: "The passage clearly says how students get to school, and it is different.",
          why: "The passage says walking, the statement says by bus: they contradict each other, so it is False.",
        },
        {
          kind: "choice",
          id: "c2",
          prompt: 'Passage: "The library has 5,000 books." Statement: "The library was built in 1990." Answer?',
          options: ["True", "False", "Not Given"],
          answer: 2,
          hint: "Does the passage mention the year the library was built?",
          why: "The passage says nothing about the building year, so it is Not Given (not False).",
        },
        {
          kind: "short",
          id: "s1",
          prompt: "Type the answer when the passage says the opposite of the statement (exactly one word: True, False or Not Given).",
          accepted: ["false"],
          hint: "The passage has the information, but it contradicts the statement.",
          why: "Answer: False.",
        },
      ],
    },
    {
      id: "traps",
      title: "Common traps",
      steps: [
        {
          kind: "teach",
          id: "t2",
          text: 'Common traps:\n\n**1.** Absolute words: "all", "never", "only" in the statement while the passage uses "most", "rarely".\n**2.** The passage answers only half of the statement → usually Not Given.\n**3.** You "know" it is true in real life, but the passage does not say it → still Not Given.',
        },
        {
          kind: "choice",
          id: "c3",
          prompt: 'Passage: "Most visitors arrive by train." Statement: "All visitors arrive by train." Answer?',
          options: ["True", "False", "Not Given"],
          answer: 1,
          hint: 'Compare "most" with "all".',
          why: '"Most" means not all, so "All visitors" contradicts the passage: False.',
        },
        {
          kind: "dictation",
          id: "d1",
          prompt: "Listen to the sentence and type it word for word.",
          sentence: "If the passage does not mention it, the answer is Not Given.",
          hint: 'Listen to the end: "the answer is Not Given".',
          why: 'Correct sentence: "If the passage does not mention it, the answer is Not Given."',
        },
      ],
    },
  ],
};
