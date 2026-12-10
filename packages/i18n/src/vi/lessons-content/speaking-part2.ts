import type { Lesson } from "../../lesson-types";

export const speakingPart2LessonVi: Lesson = {
  code: "sp-p2",
  tab: "speaking",
  title: "Part 2: khung nói 1–2 phút",
  description: "Mở, giữa, kết — đủ ý mà không cần học thuộc.",
  level: "foundation",
  minutes: 15,
  criteria: ["fluency"],
  goals: ["Dùng khung mở, giữa, kết", "Tận dụng 1 phút chuẩn bị", "Nói liền mạch, không học thuộc"],
  sections: [
    {
      id: "frame",
      title: "Khung ba bước",
      steps: [
        {
          kind: "teach",
          id: "t1",
          text: 'Part 2 cho bạn 1 phút chuẩn bị và nói 1–2 phút. Dùng khung **ba bước**:\n\n**1. Mở:** nêu bạn sẽ nói về gì. "I\'d like to talk about a book that I read last year."\n**2. Giữa:** trả lời các gợi ý trên thẻ (who, what, when, why), mỗi ý 1–2 câu.\n**3. Kết:** một câu chốt. "All in all, it was an experience I will never forget."',
          more: [
            "Trong 1 phút chuẩn bị, chỉ ghi từ khoá cho mỗi gợi ý, không viết cả câu.",
            'Nếu hết ý, dùng "What I remember most is…" hoặc "The reason it matters to me is…" để nói tiếp.',
          ],
        },
        {
          kind: "choice",
          id: "c1",
          prompt: "Trong 1 phút chuẩn bị, bạn nên làm gì?",
          options: ["Viết cả bài nói thành câu hoàn chỉnh", "Ghi từ khoá cho từng gợi ý", "Ngồi im suy nghĩ, không ghi gì"],
          answer: 1,
          hint: "Một phút quá ngắn để viết cả câu.",
          why: "Từ khoá giúp bạn nói tự nhiên và không bị mất ý. Viết cả câu tốn thời gian và dễ dẫn tới đọc thuộc.",
        },
        {
          kind: "short",
          id: "s1",
          prompt: 'Điền từ vào câu kết: "All in all, it was a ___ experience." (một tính từ tích cực, ví dụ rewarding, memorable)',
          accepted: ["memorable", "rewarding", "great", "valuable", "unforgettable", "wonderful", "positive", "amazing"],
          hint: 'Một tính từ tích cực như "memorable".',
          why: "Gợi ý: memorable, rewarding, valuable, unforgettable.",
        },
      ],
    },
    {
      id: "practice",
      title: "Luyện câu mở và nối ý",
      steps: [
        {
          kind: "teach",
          id: "t2",
          text: 'Cụm nối giúp bạn không ngắt quãng:\n\n**Thêm ý:** "On top of that, …"\n**Giải thích:** "The reason is that …"\n**Chuyển ý:** "Speaking of which, …" / "As for …"\n\nNói chậm, rõ, và chấp nhận sửa lời ("I mean, …") thay vì dừng lại.',
        },
        {
          kind: "dictation",
          id: "d1",
          prompt: "Nghe câu rồi gõ lại đúng từng từ.",
          sentence: "I would like to talk about a book that I read last year.",
          hint: 'Chú ý "I would like to talk about".',
          why: 'Câu đúng: "I would like to talk about a book that I read last year."',
        },
        {
          kind: "open",
          id: "o1",
          prompt: 'Viết 2–3 câu mở đầu cho đề Part 2: "Describe a place you enjoy visiting."',
          task: 'The learner writes a 2-3 sentence spoken-style opening for the IELTS Speaking Part 2 prompt "Describe a place you enjoy visiting." Check that it names the place, says why it is worth talking about, sounds natural for speech, and is grammatically correct.',
          hint: 'Mở bằng "I\'d like to talk about…" rồi nói vì sao bạn thích nơi đó.',
        },
      ],
    },
  ],
};
