import type { Messages } from "../messages";
import type { validationVi } from "../vi/validation";

export const validationEn = {
    errBandStep: "Band must be in steps of 0.5",
    errBandRange: "Band is outside the allowed range",
    errExamDatePast: "The exam date must be in the future",
    errMinutesRange: "Daily study time must be 15 to 240 minutes",
    errDaysRange: "Study days per week must be 3 to 7",
    errReminderRange: "The reminder time must be between 08:00 and 22:00",
    errToeicRange: "The TOEIC score must be 10 to 990",
    errNameRequired: "Enter a name",
    errChoiceRequired: "Choose an answer",
} satisfies Messages<typeof validationVi>;
