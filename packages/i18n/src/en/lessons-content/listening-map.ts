import type { Lesson } from "../../lesson-types";

export const listeningMapLessonEn: Lesson = {
  code: "ls-map",
  tab: "listening",
  title: "Map questions in Listening",
  description: "Follow the route and positions through direction words.",
  level: "advanced",
  minutes: 17,
  criteria: ["listening"],
  goals: ["Recognise direction words", "Follow positions while listening", "Find the starting point"],
  sections: [
    {
      id: "directions",
      title: "Direction words",
      steps: [
        {
          kind: "teach",
          id: "t1",
          text: "Map questions ask you to follow the speaker past several places. Learn the position words first:\n\n**opposite** · **next to** · **between** · **behind** · **on your left/right** · **straight ahead**\n\nBefore you listen, look at the map and find the **starting point** (entrance) and north.",
          more: [
            'Speakers often use "turn left/right", "go past" and "at the end of" to give directions.',
            'Note that "on your left" is from the walker\'s point of view: imagine you are standing at the entrance.',
          ],
        },
        {
          kind: "choice",
          id: "c1",
          prompt: '"The café is opposite the library." Where is the café?',
          options: ["Next to the library", "Opposite the library", "Behind the library"],
          answer: 1,
          hint: '"Opposite" means on the other side.',
          why: '"Opposite" means facing it, on the other side.',
        },
        {
          kind: "short",
          id: "s1",
          prompt: 'Fill in the word: "The gift shop is ___ the bank and the post office." (in the middle of the two places)',
          accepted: ["between"],
          hint: "It starts with b.",
          why: "Answer: between (in the middle of two places).",
        },
      ],
    },
    {
      id: "follow",
      title: "Following while you listen",
      steps: [
        {
          kind: "teach",
          id: "t2",
          text: 'While listening:\n\n**1.** Put your finger (or pen) on the starting point.\n**2.** Each time you hear a movement verb (turn, go past), move with it.\n**3.** The answer is usually a place on the map with a letter label; wait until the speaker confirms the position before you choose.\n\nWatch out for self-corrections: "…on the left, sorry, on the right."',
        },
        {
          kind: "dictation",
          id: "d1",
          prompt: "Listen to the sentence and type it word for word.",
          sentence: "Turn left at the end of the corridor and the gym is on your right.",
          hint: 'Listen for "at the end of the corridor".',
          why: 'Correct sentence: "Turn left at the end of the corridor and the gym is on your right."',
        },
        {
          kind: "choice",
          id: "c2",
          prompt: 'Speaker: "The museum is on the left, sorry, on the right of the park." Final answer?',
          options: ["On the left of the park", "On the right of the park", "Opposite the park"],
          answer: 1,
          hint: "The speaker corrected themselves.",
          why: "The speaker corrected it to the right, so take the last piece of information.",
        },
      ],
    },
  ],
};
