import type { Lesson } from "../../lesson-types";

export const task1LessonsEn: Lesson[] = [
  {
    code: "a1-trend",
    tab: "a1",
    title: "Describing trends in a line graph",
    description: "Use verbs and adverbs for going up, going down and staying the same.",
    level: "foundation",
    minutes: 16,
    criteria: ["task", "lexical"],
    goals: ["Use trend verbs in the right tense", "Add adverbs of degree", "Describe figures accurately"],
    sections: [
      {
        id: "verbs",
        title: "Trend verbs",
        steps: [
          {
            kind: "teach",
            id: "t1",
            text: 'A line graph needs words for three kinds of trend:\n\n**1.** Up: rise, increase, grow, climb\n**2.** Down: fall, decrease, decline, drop\n**3.** Same: remain stable, stay constant, level off\n\nExample: "The number of visitors rose from 200 to 500 between 2010 and 2020."',
            more: [
              'Tense: past figures use the past simple ("rose"). Future points use "is predicted to / is expected to".',
              'Nouns work too: "There was a sharp rise in visitor numbers."',
            ],
          },
          {
            kind: "choice",
            id: "c1",
            prompt: 'Choose the correct form: "Sales ___ sharply in 2015."',
            options: ["fall", "fell", "falling"],
            answer: 1,
            hint: "2015 is in the past, so you need the past simple.",
            why: '"Fell" is the past of "fall". With a time in the past we use the past simple.',
          },
          {
            kind: "short",
            id: "s1",
            prompt: 'Type a verb that means the same as "increase" (for example one starting with "r" or "g").',
            accepted: ["rise", "grow", "climb", "rose", "grew", "climbed", "increase", "go up", "went up"],
            hint: 'A short word of 4 letters starting with "r".',
            why: "Suggested answer: rise (grow and climb are accepted too).",
          },
        ],
      },
      {
        id: "adverbs",
        title: "Adverbs of degree",
        steps: [
          {
            kind: "teach",
            id: "t2",
            text: 'Add an adverb to show whether a trend is fast or slow:\n\n**Fast:** sharply, dramatically, rapidly\n**Medium:** significantly, considerably\n**Slow:** gradually, slightly, steadily\n\nPattern: **subject + verb + adverb + from … to …**\nExample: "Prices rose gradually from $10 to $14."',
          },
          {
            kind: "choice",
            id: "c2",
            prompt: "Which describes a very small fall, from 50% to 49%?",
            options: ["fell dramatically", "fell slightly", "fell sharply"],
            answer: 1,
            hint: "The change is only 1 percentage point.",
            why: '"Slightly" describes a small change. "Dramatically" and "sharply" are for big changes.',
          },
          {
            kind: "dictation",
            id: "d1",
            prompt: "Listen to the sentence and type it word for word.",
            sentence: "The number of visitors rose gradually from two hundred to five hundred.",
            hint: 'Listen for the adverb "gradually".',
            why: 'Correct sentence: "The number of visitors rose gradually from two hundred to five hundred."',
          },
          {
            kind: "open",
            id: "o1",
            prompt: "Write 1–2 sentences: book sales rose from 100 to 300 between 2018 and 2022.",
            task: "The learner describes a line-graph trend in 1-2 English sentences: book sales rose from 100 to 300 between 2018 and 2022. Check the verb tense (past simple), correct trend verb or noun, the figures and dates, and a suitable adverb. Do not require a specific adverb.",
            hint: 'Frame: "Book sales … from 100 to 300 between 2018 and 2022."',
          },
        ],
      },
    ],
  },
  {
    code: "g1-tone",
    tab: "g1",
    title: "Formal and informal letter tone",
    description: "Pick the right tone for the reader and cover all 3 points of the task.",
    level: "foundation",
    minutes: 15,
    criteria: ["task"],
    goals: ["Choose the tone for the reader", "Open and close the letter correctly", "Cover all 3 points of the task"],
    sections: [
      {
        id: "tone",
        title: "Choosing the tone",
        steps: [
          {
            kind: "teach",
            id: "t1",
            text: "General Task 1 is a letter. Before writing, decide who the **reader** is:\n\n**Formal** (a stranger, a manager, a company): Dear Sir or Madam, … Yours faithfully,\n**Semi-formal** (you know the name): Dear Mr Brown, … Yours sincerely,\n**Informal** (a friend): Dear Anna, … Best wishes,\n\nA formal tone avoids contractions (I'm, don't) and slang.",
            more: [
              'Rule to remember: "Dear Sir or Madam" goes with "Yours faithfully"; "Dear + name" goes with "Yours sincerely".',
              'Formal opening: "I am writing to complain about…". Informal opening: "I hope you are well. I am writing to tell you about…".',
            ],
          },
          {
            kind: "choice",
            id: "c1",
            prompt: "You are writing to a hotel manager whose name you do not know. Which ending is correct?",
            options: ["Best wishes,", "Yours faithfully,", "See you soon,"],
            answer: 1,
            hint: 'The letter opens with "Dear Sir or Madam".',
            why: '"Dear Sir or Madam" goes with "Yours faithfully". The other two are too informal.',
          },
          {
            kind: "short",
            id: "s1",
            prompt: 'Fill in the missing word: "Dear Mr Brown, … Yours ___" (the ending when you know the reader\'s name).',
            accepted: ["sincerely"],
            hint: "It starts with s.",
            why: 'When you know the reader\'s name, end with "Yours sincerely".',
          },
        ],
      },
      {
        id: "points",
        title: "Covering all three points",
        steps: [
          {
            kind: "teach",
            id: "t2",
            text: 'A General Task 1 question always has **3 bullet points**. Write a short paragraph for each, in the order of the task. Missing one point loses Task Achievement marks.\n\nExample formal opening: "I am writing to complain about the poor service I received at your restaurant last Friday."',
          },
          {
            kind: "dictation",
            id: "d1",
            prompt: "Listen to the sentence and type it word for word.",
            sentence: "I am writing to complain about the poor service I received last Friday.",
            hint: 'Listen for "the poor service I received".',
            why: 'Correct sentence: "I am writing to complain about the poor service I received last Friday."',
          },
          {
            kind: "open",
            id: "o1",
            prompt: "Write the 1–2 sentence opening of a formal letter to a shop manager saying that a product arrived damaged.",
            task: "The learner writes the 1-2 sentence opening of a formal letter to a shop manager saying a product arrived damaged. Check that the register is formal (no contractions or slang), the purpose is clear, and the grammar is correct.",
            hint: 'Use "I am writing to…" and avoid contractions such as "I\'m".',
          },
        ],
      },
    ],
  },
];
