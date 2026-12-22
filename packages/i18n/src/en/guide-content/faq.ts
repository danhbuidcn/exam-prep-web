import type { FaqGroup } from "../../guide-types";

export const guideFaqEn: FaqGroup[] = [
  {
    id: "account",
    title: "Account and sign-in",
    items: [
      {
        q: "How do I sign up?",
        a: "Go to the Sign up page, enter your email and a password, tick the agreement to the Terms and Privacy Policy, and press Sign up. Then answer a short survey to begin.",
      },
      {
        q: "I forgot my password.",
        a: 'On the Sign in page press "Forgot password" and enter your email. The app emails you a link to set a new password.',
      },
      {
        q: "Where do I change my password?",
        a: "Open the user menu (bottom of the sidebar, or the More button on a phone), choose Account, and change it under Email and password.",
      },
      {
        q: "I want to delete my account.",
        a: "Open Account and press Delete account. Deleting is permanent: all your learning data is lost and cannot be restored, so the app asks you to confirm.",
      },
      {
        q: "How do I change the language or light/dark mode?",
        a: "Open Settings, Learning tab. Choose Tiếng Việt or English, and light, dark or follow-device colours.",
      },
      {
        q: "Can I use it on my phone?",
        a: "Yes. The app runs in the browser on phones, tablets and computers, and the layout adapts to the screen size.",
      },
    ],
  },
  {
    id: "learning",
    title: "Learning and progress",
    items: [
      {
        q: "What should I study every day?",
        a: "Open Today. The app has already picked a few short tasks. When you finish them you have reached that day.",
      },
      {
        q: "What is the 0 → 7.0 road?",
        a: "It is a 364-day plan that takes you from zero to band 7.0. Each day has vocabulary, pronunciation and the skills, ordered from easy to hard.",
      },
      {
        q: "What if I miss a day?",
        a: "There is no penalty. You continue from where you stopped. Only your streak of consecutive days is broken.",
      },
      {
        q: "Why is the next step on the road locked?",
        a: "Finish the required tasks of the previous step and the next one opens at once, no need to wait for a new day. To go faster, pick the 9- or 6-month pace, or take the unit exam.",
      },
      {
        q: "What if I do not pass the Stage check?",
        a: "Review and take it again, as many times as you like. The next stage opens once you pass.",
      },
      {
        q: "Can I change my target band or daily minutes?",
        a: "Yes. Open Settings, Learning tab, edit and press Save. You do not need to redo the survey. Today's goal ring updates right away.",
      },
      {
        q: "What are XP and levels for?",
        a: "XP are points you earn for finishing tasks; enough XP raises your level. They only show your progress and do not affect your band.",
      },
      {
        q: "Do I lose my work if I leave halfway?",
        a: "For Writing and Speaking, the text and answers you already made are kept and you continue next time. Dictation also remembers the sentence you stopped at.",
      },
    ],
  },
  {
    id: "ai",
    title: "AI grading and limits",
    items: [
      {
        q: "How many AI turns do I get each day?",
        a: "80 per person per day by default. You can see how many you used in Settings, AI tab.",
      },
      {
        q: "What happens when I run out?",
        a: "Wait until tomorrow. Parts that do not need AI (vocabulary, grammar, Reading, Listening) keep working.",
      },
      {
        q: "Is the AI score the same as a real exam score?",
        a: "No. The AI feedback is a hint to improve your work. Real exam scores are decided by examiners.",
      },
      {
        q: "I submitted Writing but see no result yet.",
        a: "The grading page refreshes every 15 seconds, so wait a moment. Your submission is saved and you can view it again.",
      },
      {
        q: "The app says I need to add an API key.",
        a: "Go to Settings → Manage API keys and add your own key (Gemini, OpenAI, Claude or another service). Submitted work is still saved and will be graded once you add a key.",
      },
      {
        q: "Does a failed grading use up a turn?",
        a: "If grading did not finish because of an error, the AI turn is not deducted. Try again.",
      },
      {
        q: "What if I say nothing or skip a question?",
        a: "Silent, too short or skipped answers are not graded, so they do not count toward your score.",
      },
    ],
  },
  {
    id: "audio",
    title: "Audio and microphone",
    items: [
      {
        q: "Speaking says it needs the microphone.",
        a: "Click the lock icon next to the page address in Chrome, choose Microphone → Allow, then reload the page and press Try again.",
      },
      {
        q: "My browser cannot record.",
        a: "Use an up-to-date Chrome. Some older browsers, or browsers inside other apps, do not allow recording.",
      },
      {
        q: "Why is pronunciation not graded by voice?",
        a: "Voice grading sends audio to an AI service, so it only runs after you agree. Turn it on in Settings, AI tab.",
      },
      {
        q: "Can I withdraw my voice consent?",
        a: "Yes, at any time, in Settings, AI tab. Parts that do not need your voice keep working.",
      },
      {
        q: "I hear no sound in a Listening task.",
        a: "Check the volume and your headphones, then reload the page. If the browser tab is muted, unmute it.",
      },
      {
        q: "Can I add my own audio to Shadowing?",
        a: "Yes. Choose an mp3, m4a, wav, ogg or webm file of up to 15 MB and 10 minutes, then paste its transcript.",
      },
    ],
  },
  {
    id: "issues",
    title: "Common problems",
    items: [
      { q: "A page is slow or does not load.", a: "Check your connection and reload. If it still fails, sign out and sign in again." },
      { q: "I was sent back to the Sign in page.", a: "Your session expired. Sign in again and you return to the page you had open." },
      {
        q: "My mock test has no band and no XP.",
        a: "If you submit the same test again within 24 hours, you only get a raw score, with no band and no XP.",
      },
      { q: "What if I looked at the answer?", a: "That card no longer earns XP. You can still read the explanation to learn from it." },
      { q: "I cannot find TOEIC in the app.", a: "This version has IELTS only. TOEIC will come once its pages are complete." },
      {
        q: "I changed Settings but nothing changed.",
        a: "Remember to press Save at the end of that section. If it still does not change, reload the page.",
      },
    ],
  },
  {
    id: "privacy",
    title: "Privacy",
    items: [
      {
        q: "What does the app store about me?",
        a: "Your email, learning profile, task results, and the writing and speaking you submit. Read the Privacy Policy for the full list.",
      },
      {
        q: "How is my voice used?",
        a: "Only to recognise and grade your speech, and only after you gave separate consent in Settings, AI tab.",
      },
      { q: "Who can see my work?", a: "Only you can see your learning data. Audio you add to Shadowing is private to you as well." },
      {
        q: "I want my data deleted.",
        a: "Deleting your account on the Account page permanently removes all your learning data. AI Tutor messages can also be cleared from your device with the clear button.",
      },
    ],
  },
];
