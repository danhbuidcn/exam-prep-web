// Q39e texts: practice groups, shared empty/error states. Keys start with "practice.group." or "state.".
export const q39eMessages = {
  vi: {
    "practice.group.l": "Nghe",
    "practice.group.s": "Nói",
    "practice.group.w": "Đọc · Viết",
    "practice.group.r": "Thi và rà lỗi",
    "state.errorTitle": "Không tải được",
    "state.errorBody": "Kiểm tra mạng rồi thử lại.",
    "state.retry": "Thử lại",
  },
  en: {
    "practice.group.l": "Listening",
    "practice.group.s": "Speaking",
    "practice.group.w": "Reading · Writing",
    "practice.group.r": "Exams and mistakes",
    "state.errorTitle": "Couldn't load this",
    "state.errorBody": "Check your connection and try again.",
    "state.retry": "Try again",
  },
} as const;
