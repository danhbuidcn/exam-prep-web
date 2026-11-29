// Texts shared by S3 screens: the 12 topics and CEFR level labels.
export const s3SharedMessages = {
  vi: {
    "topic.family": "Gia đình",
    "topic.education": "Giáo dục",
    "topic.work": "Công việc",
    "topic.health": "Sức khoẻ",
    "topic.environment": "Môi trường",
    "topic.technology": "Công nghệ",
    "topic.travel": "Du lịch",
    "topic.food": "Thực phẩm",
    "topic.shopping": "Mua sắm",
    "topic.sports": "Thể thao",
    "topic.home": "Nhà cửa",
    "topic.society": "Xã hội",
    "step.back": "Quay lại",
    "step.moved": "Đã sang bước {n}",
    "step.goTo": "Về bước {n}",
  },
  en: {
    "topic.family": "Family",
    "topic.education": "Education",
    "topic.work": "Work",
    "topic.health": "Health",
    "topic.environment": "Environment",
    "topic.technology": "Technology",
    "topic.travel": "Travel",
    "topic.food": "Food",
    "topic.shopping": "Shopping",
    "topic.sports": "Sports",
    "topic.home": "Home",
    "topic.society": "Society",
    "step.back": "Back",
    "step.moved": "Moved to step {n}",
    "step.goTo": "Go to step {n}",
  },
} as const;

export const TOPICS = ["family", "education", "work", "health", "environment", "technology", "travel", "food", "shopping", "sports", "home", "society"] as const;
