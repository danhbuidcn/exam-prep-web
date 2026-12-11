import type { Messages } from "../messages";
import type { writingTestVi } from "../vi/writing-test";

export const writingTestEn = {
  writingSpeaking: {
    resumeCount: "Continue · {n} answers recorded",
    submit: "Submit",
    minLine: "At least {n} words · {m} min",
    wordsOf: "{n} / {m} words",
    underMin: "Under the minimum length loses marks",
    tooShort: "Too short to grade (needs at least {n} words)",
    savedAt: "Saved {t}",
    saving: "Saving…",
    offline: "Not saved — retrying · kept on this device",
    timeOver: "Time is up — you can keep writing. The clock counts below zero.",
    timeLeft: "Time left",
    placeholder: "Start writing…",
    tip1: "Plan 3' · write 15' · check 2'",
    tip2: "Plan 5' · write 30' · check 5'",
    writeAtLeast: "Write at least {n} words.",
    emptyTask: "Task {n} is empty — submit anyway?",
    backToWriting: "Back to writing",
    submitAnyway: "Submit anyway",
    exitTitle: "Leave",
    exitBody: "Save draft and leave?",
    exitHint: "Next time your text and remaining time come back.",
    stay: "Stay",
    saveExit: "Save and leave",
    submitFailed: "Could not submit — your text is kept on this device. Try again.",
    timesUp: "Time is up — submitting",
    resizePanes: "Drag to resize",
  },
} satisfies Messages<typeof writingTestVi>;
