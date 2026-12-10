import type { GuideSection } from "../../guide-types";

export const guideSectionsEn: GuideSection[] = [
  {
    id: "start",
    title: "Getting started",
    lead: "On your first visit you answer a short survey so the app can set lessons at your level.",
    steps: [
      "The survey asks your name, your goal, IELTS type (Academic or General), current band and target band.",
      'You pick how many minutes you study each day (15 to 240). This sets the goal of the "today" ring.',
      "The more honest your current band, the better the app picks your starting point. If you do not know it, the app starts at the first stage.",
      'After the survey, the "Road is ready" screen shows your target band and you can start straight away.',
    ],
    tip: "To change band, minutes or exam date later, open Settings. You do not need to redo the survey.",
    links: [
      {
        label: "Open Settings",
        href: "/settings",
      },
    ],
  },
  {
    id: "today",
    title: "Today and the 0 → 7.0 road",
    lead: 'Each day just open "Today": the app has already chosen what to do.',
    steps: [
      "The road goes from zero to band 7.0 across 364 days. Each day has a few short items: vocabulary, pronunciation and the 4 skills.",
      "Finishing 1 item counts the day as done and adds 1 to your day streak.",
      "The ring at the top shows how many XP points you have earned against today's goal.",
      "If you finish early you can keep going with other items. If you miss a day, you continue from where you stopped, with no penalty.",
    ],
    tip: "A little every day beats a long session at the weekend.",
    links: [
      {
        label: "Open Today",
        href: "/ielts/plan",
      },
    ],
  },
  {
    id: "road",
    title: "The tiered road",
    lead: "The road shows where you are and what comes next.",
    steps: [
      "The road has many stages. Each stage has one topic and 10 steps: 8 learning steps, 1 Review step and 1 Stage check.",
      "Tap the lit button to go straight to the right lesson. When you finish, the app takes you back to the road.",
      "You must finish all items of a step before the next step opens.",
      "Early stages (Pre-IELTS, Foundation) have no IELTS test formats: you start with words, grammar, pronunciation, dictation and sentence writing. Later stages practise each test format.",
      "The Stage check opens the next stage. Its score counts each skill and how many words you know.",
    ],
    tip: "If you do not pass a Stage check, review and try again as many times as you like.",
    links: [
      {
        label: "Open the road",
        href: "/ielts/plan",
      },
    ],
  },
  {
    id: "vocab",
    title: "Vocabulary by group and word root",
    lead: "You learn words in groups of 6 to 8 related words, not one by one.",
    steps: [
      "Each group has a short passage that uses all its words, so you see how they work in a sentence.",
      'Many groups are built around a word root (for example the root "pend"). Knowing the root, prefix and ending lets you guess new words.',
      "Each word has a Vietnamese meaning, pronunciation, examples, common collocations and synonyms.",
      "Review uses sentences with context. Words you often forget come back sooner; words you know well come back later.",
      "Save good words to review them separately.",
    ],
    tip: "Say words aloud as you learn. Reading aloud helps you remember longer than just looking.",
    links: [
      {
        label: "Open Vocabulary",
        href: "/ielts/vocab",
      },
    ],
  },
  {
    id: "pron",
    title: "Pronunciation: sound chart and 8 stages",
    lead: "Pronunciation goes from basic sounds to whole sentences in 8 stages.",
    steps: [
      "The first stage shows that letters and sounds are different things, then teaches the chart of 44 British English sounds (IPA).",
      "Later stages practise easily confused pairs, -s and -ed endings, one word read several ways (read / read), several words read the same way, word stress and sounds in sentences.",
      "Listen to the model, read along, then compare. Voice scoring only runs after you agree in Settings, AI tab.",
    ],
    tip: "10 minutes every day works better than one long session.",
    links: [
      {
        label: "Open Pronunciation",
        href: "/ielts/pronunciation",
      },
    ],
  },
  {
    id: "skills",
    title: "Reading, Listening, Writing, Speaking and AI scoring",
    lead: "All four skills have practice and feedback after you finish.",
    steps: [
      "Reading and Listening: do the test, submit, see the answers and where you went wrong. Mistakes go to the Error log so you can review them.",
      "Writing and Speaking: you submit, the AI scores by IELTS criteria and comments on each part. Speaking needs you to allow voice use.",
      "Each person has a daily number of AI scorings (80 by default). When it runs out, wait until tomorrow.",
      "AI feedback is a hint for improving your work, not a real exam score.",
      "Dictation and Shadowing (listen then speak right behind) are under Listening & Speaking.",
    ],
    tip: "After writing, read the feedback and rewrite once. You will improve much faster.",
    links: [
      {
        label: "Feedback",
        href: "/ielts/feedback",
      },
      {
        label: "Error log",
        href: "/ielts/error-log",
      },
    ],
  },
  {
    id: "mock",
    title: "Mock tests",
    lead: "Mock tests tell you which band you are at.",
    steps: [
      "Choose a full 4-skill test or a single skill. The clock runs like a real exam.",
      "After you submit, the app converts your score to a band and shows which skill is weakest.",
      "Take a mock test after passing a Stage check so the result reflects your real level.",
    ],
    tip: "Sit the mock test in a quiet place without stopping, like the real exam.",
    links: [
      {
        label: "Open Mock tests",
        href: "/ielts/mock-tests",
      },
    ],
  },
  {
    id: "account",
    title: "Settings and Account",
    lead: "These two places hold everything personal to you.",
    steps: [
      "Settings, Learning tab: target band, exam date, minutes per day, reminder time, light or dark colour, language and retaking the entry test.",
      "Settings, AI tab: see how many AI scorings you used and turn the permission to send your voice for scoring on or off.",
      "Account: change password, read the Terms and Privacy Policy, delete your account.",
      "Deleting your account permanently removes all your learning data and cannot be undone.",
    ],
    tip: "Change your daily minutes and press Save: today's goal ring updates right away.",
    links: [
      {
        label: "Open Settings",
        href: "/settings",
      },
      {
        label: "Open Account",
        href: "/account",
      },
    ],
  },
  {
    id: "tips",
    title: "Tips for effective study",
    lead: "A few small habits help you improve steadily.",
    steps: [
      "Study every day, even for 15 minutes. Keeping your streak matters more than one long session.",
      "Review old words before learning new ones. Words you often forget come back early by themselves.",
      "After each mistake, open the Error log and look at the cause instead of only the answer.",
      "Practise Speaking aloud. Do not just read silently.",
      "At the end of each stage, take the Stage check before moving on.",
    ],
    tip: "",
    links: [],
  },
];
