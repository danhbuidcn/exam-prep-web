import type { Lesson } from "../../lesson-types";

export const speakingPart2LessonEn: Lesson = {
  code: "sp-p2",
  tab: "speaking",
  title: "Part 2: a frame for 1–2 minutes",
  description: "Opening, middle, ending — enough ideas without memorising.",
  level: "foundation",
  minutes: 15,
  criteria: ["fluency"],
  goals: ["Use an opening, middle and ending", "Make the most of the 1-minute preparation", "Speak smoothly without memorising"],
  sections: [
    {
      id: "frame",
      title: "The three-step frame",
      steps: [
        {
          kind: "teach",
          id: "t1",
          text: 'Part 2 gives you 1 minute to prepare and 1–2 minutes to speak. Use a **three-step** frame:\n\n**1. Opening:** say what you will talk about. "I\'d like to talk about a book that I read last year."\n**2. Middle:** answer the prompts on the card (who, what, when, why), 1–2 sentences each.\n**3. Ending:** one closing sentence. "All in all, it was an experience I will never forget."',
          more: [
            "During the 1-minute preparation, note only keywords for each prompt, not full sentences.",
            'If you run out of ideas, use "What I remember most is…" or "The reason it matters to me is…" to keep going.',
          ],
        },
        {
          kind: "choice",
          id: "c1",
          prompt: "What should you do during the 1-minute preparation?",
          options: ["Write the whole talk in full sentences", "Note keywords for each prompt", "Sit and think without writing anything"],
          answer: 1,
          hint: "One minute is too short to write full sentences.",
          why: "Keywords help you speak naturally without losing ideas. Full sentences take time and lead to reading aloud.",
        },
        {
          kind: "short",
          id: "s1",
          prompt:
            'Fill in the closing sentence: "All in all, it was a ___ experience." (a positive adjective, for example rewarding, memorable)',
          accepted: ["memorable", "rewarding", "great", "valuable", "unforgettable", "wonderful", "positive", "amazing"],
          hint: 'A positive adjective such as "memorable".',
          why: "Suggestions: memorable, rewarding, valuable, unforgettable.",
        },
      ],
    },
    {
      id: "practice",
      title: "Practise openings and linking",
      steps: [
        {
          kind: "teach",
          id: "t2",
          text: 'Linking phrases keep you from stopping:\n\n**Adding:** "On top of that, …"\n**Explaining:** "The reason is that …"\n**Changing topic:** "Speaking of which, …" / "As for …"\n\nSpeak slowly and clearly, and correct yourself ("I mean, …") instead of stopping.',
        },
        {
          kind: "dictation",
          id: "d1",
          prompt: "Listen to the sentence and type it word for word.",
          sentence: "I would like to talk about a book that I read last year.",
          hint: 'Listen for "I would like to talk about".',
          why: 'Correct sentence: "I would like to talk about a book that I read last year."',
        },
        {
          kind: "open",
          id: "o1",
          prompt: 'Write a 2–3 sentence opening for the Part 2 prompt: "Describe a place you enjoy visiting."',
          task: 'The learner writes a 2-3 sentence spoken-style opening for the IELTS Speaking Part 2 prompt "Describe a place you enjoy visiting." Check that it names the place, says why it is worth talking about, sounds natural for speech, and is grammatically correct.',
          hint: 'Start with "I\'d like to talk about…" and then say why you like the place.',
        },
      ],
    },
  ],
};
