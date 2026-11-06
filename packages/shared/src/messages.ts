/** Validation error codes (the `message` of a zod issue) and their texts. Web and mobile show these under the field. */
export const validationMessages = {
  vi: {
    errBandStep: "Band phải theo bước 0.5",
    errBandRange: "Band ngoài khoảng cho phép",
    errExamDatePast: "Ngày thi phải ở tương lai",
    errMinutesRange: "Thời gian học mỗi ngày phải từ 15 đến 240 phút",
    errDaysRange: "Số ngày học mỗi tuần phải từ 3 đến 7",
    errReminderRange: "Giờ nhắc phải từ 08:00 đến 22:00",
    errToeicRange: "Điểm TOEIC phải từ 10 đến 990",
    errNameRequired: "Hãy nhập tên gọi",
    errChoiceRequired: "Hãy chọn một đáp án",
  },
  en: {
    errBandStep: "Band must be in steps of 0.5",
    errBandRange: "Band is outside the allowed range",
    errExamDatePast: "The exam date must be in the future",
    errMinutesRange: "Daily study time must be 15 to 240 minutes",
    errDaysRange: "Study days per week must be 3 to 7",
    errReminderRange: "The reminder time must be between 08:00 and 22:00",
    errToeicRange: "The TOEIC score must be 10 to 990",
    errNameRequired: "Enter a name",
    errChoiceRequired: "Choose an answer",
  },
} as const;

export type ValidationCode = keyof (typeof validationMessages)["vi"];
