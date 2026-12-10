import type { Lesson } from "../../lesson-types";

export const writingTask2LessonsEn: Lesson[] = [
  {
    code: "w2-intro",
    tab: "w2",
    title: "Task 2 introduction: paraphrasing the question",
    description: "Turn the question into an opening sentence with a clear position, without copying it.",
    level: "foundation",
    minutes: 15,
    criteria: ["task"],
    goals: ["Spot the 2 parts of a Task 2 question", "Paraphrase the question into an opening sentence", "State a clear position"],
    sections: [
      {
        id: "understand",
        title: "Understanding the question",
        steps: [
          {
            kind: "teach",
            id: "t1",
            text: 'A Task 2 question usually has two parts: the **topic** and the **question**. A good opening paraphrases the topic and then answers the question.\n\nExample question: "Many people think homework should be banned." → "It is argued by many that students should no longer be given homework."',
            more: [
              "Paraphrasing means saying the same idea with different words and structures, without adding or removing ideas.",
              'Another example: "Public transport should be free." → "It has been suggested that buses and trains ought to cost nothing."',
            ],
          },
          {
            kind: "choice",
            id: "c1",
            prompt: 'Which sentence best paraphrases "Many people believe that cities are too crowded"?',
            options: [
              "Many people believe cities are too crowded.",
              "A large number of individuals feel that urban areas are overpopulated.",
              "Cities are crowded.",
            ],
            answer: 1,
            hint: "The right answer changes the key words and structure but keeps the meaning.",
            why: 'Option B changes "many people → a large number of individuals", "cities → urban areas", "crowded → overpopulated". Option A copies the question; option C loses the idea "many people believe".',
          },
        ],
      },
      {
        id: "opening",
        title: "Writing the opening sentence",
        steps: [
          {
            kind: "teach",
            id: "t2",
            text: "Opening sentence = paraphrase + position.\n\nPattern: **It is argued that … ; I strongly agree/disagree because …**\n\nDo a few short exercises to get used to academic words.",
          },
          {
            kind: "short",
            id: "s1",
            prompt: 'Type an academic synonym for "important".',
            accepted: ["significant", "essential", "vital", "crucial", "key", "major"],
            hint: 'It starts with "s" or "c".',
            why: "Suggested answer: significant (essential, vital, crucial, key and major are accepted too).",
          },
          {
            kind: "dictation",
            id: "d1",
            prompt: "Listen to the sentence and type it word for word.",
            sentence: "Many people believe that cities are too crowded.",
            hint: 'Listen again more slowly, and listen for "too crowded".',
            why: 'Correct sentence: "Many people believe that cities are too crowded."',
          },
        ],
      },
      {
        id: "check",
        title: "Quick check",
        steps: [
          {
            kind: "open",
            id: "o1",
            prompt:
              'Write a 1–3 sentence introduction for: "Some people think remote work is better than working in an office." Remember to state your position.',
            task: 'Write an introduction (1-3 sentences) for the IELTS Task 2 question: "Some people think remote work is better than working in an office. To what extent do you agree or disagree?" A good answer paraphrases the topic (does not copy it) and states a clear position.',
            hint: 'Try starting with "It is often argued that…" and then add "I strongly agree/disagree because…".',
          },
        ],
      },
    ],
  },
  {
    code: "w2-coherence",
    tab: "w2",
    title: "Coherence in Task 2",
    description: "Link ideas between sentences and paragraphs with linkers that match the relationship.",
    level: "advanced",
    minutes: 20,
    criteria: ["coherence"],
    goals: ["Choose linkers by the relationship between ideas", "Keep one main idea per body paragraph", "Avoid mechanical linkers"],
    sections: [
      {
        id: "relations",
        title: "Linkers by relationship",
        steps: [
          {
            kind: "teach",
            id: "t1",
            text: 'Coherence & Cohesion marks are often lost for two reasons: paragraphs with several ideas, and mechanical linkers ("Firstly, Secondly" in every paragraph).\n\nChoose linkers by the **relationship between two ideas**:\n\n**1.** Contrast: However, In contrast, Nevertheless\n**2.** Result: As a result, Therefore, Consequently\n**3.** Addition: Moreover, In addition, Furthermore\n**4.** Example: For instance, For example',
            more: [
              'Punctuation: "However" at the start of a sentence is followed by a comma. To join two clauses in one sentence, use a semicolon: "…; however, …".',
              'Example: "Remote work saves commuting time. As a result, employees can focus on their tasks."',
            ],
          },
          {
            kind: "choice",
            id: "c1",
            prompt: '"Cars are convenient. ___, they cause serious air pollution." Choose the right linker.',
            options: ["As a result", "However", "For instance"],
            answer: 1,
            hint: "The two ideas are opposite: convenient and polluting.",
            why: '"However" shows contrast. "As a result" shows a result, "For instance" introduces an example.',
          },
          {
            kind: "choice",
            id: "c2",
            prompt: '"Many people now work from home. ___, city centres have fewer commuters." Choose the right linker.',
            options: ["In contrast", "Nevertheless", "As a result"],
            answer: 2,
            hint: "The second idea is a result of the first.",
            why: '"As a result" links a cause to its result.',
          },
          {
            kind: "short",
            id: "s1",
            prompt: 'Type a linker that adds an idea (one word, starting with "m"): "Exercise improves health. ___, it reduces stress."',
            accepted: ["moreover"],
            hint: "The word has 8 letters: m-o-r-e-o-v-e-r.",
            why: "Answer: Moreover (or In addition, Furthermore when there is no letter limit).",
          },
        ],
      },
      {
        id: "paragraph",
        title: "One paragraph, one idea",
        steps: [
          {
            kind: "teach",
            id: "t2",
            text: 'Each body paragraph follows the frame: **topic sentence → explanation → example → closing sentence**.\n\nCheck: underline the first sentence of each paragraph. Put together, do they make an outline? If not, that paragraph holds several ideas.\n\nExample of a good topic sentence: "One major benefit of remote work is the time employees save on commuting."',
          },
          {
            kind: "choice",
            id: "c3",
            prompt: "Which is a good topic sentence for a paragraph about the benefits of public transport?",
            options: [
              "Public transport has many advantages and disadvantages.",
              "Public transport reduces traffic congestion in large cities.",
              "For example, buses are cheaper than taxis.",
            ],
            answer: 1,
            hint: "A topic sentence states exactly one main idea; it is not an example and not too general.",
            why: "Sentence B states one clear idea. Sentence A mentions both advantages and disadvantages, so the paragraph will wander. Sentence C is an example, not a main idea.",
          },
          {
            kind: "dictation",
            id: "d1",
            prompt: "Listen to the sentence and type it word for word.",
            sentence: "One major benefit of remote work is the time employees save on commuting.",
            hint: 'Listen for "the time employees save".',
            why: 'Correct sentence: "One major benefit of remote work is the time employees save on commuting."',
          },
          {
            kind: "open",
            id: "o1",
            prompt: "Write 2 sentences about online learning joined by a contrast linker (However or In contrast).",
            task: 'The learner writes two connected English sentences about online learning, joined by a contrast linker such as "However" or "In contrast". Check that the linker matches a real contrast between the two ideas, is punctuated correctly, and that the two sentences are on one clear topic.',
            hint: 'Example frame: "Online learning is flexible. However, …"',
          },
        ],
      },
    ],
  },
];
