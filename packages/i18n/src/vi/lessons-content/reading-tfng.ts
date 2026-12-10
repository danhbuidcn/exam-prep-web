import type { Lesson } from "../../lesson-types";

export const readingTfngLessonVi: Lesson = {
  code: "rd-tfng",
  tab: "reading",
  title: "True / False / Not Given",
  description: "Phân biệt False và Not Given bằng 3 bước.",
  level: "foundation",
  minutes: 18,
  criteria: ["reading"],
  goals: ["Phân biệt False và Not Given", "Tìm câu liên quan trong bài", "Tránh dùng kiến thức bên ngoài"],
  sections: [
    {
      id: "definitions",
      title: "Ba đáp án nghĩa là gì",
      steps: [
        {
          kind: "teach",
          id: "t1",
          text: "Ba đáp án:\n\n**True:** bài viết nói đúng như câu hỏi.\n**False:** bài viết nói **ngược lại** với câu hỏi.\n**Not Given:** bài viết **không nói** về ý đó, bạn không kiểm chứng được.\n\nQuy trình 3 bước: **1.** gạch từ khoá trong câu hỏi; **2.** tìm câu tương ứng trong bài; **3.** so sánh nghĩa, chỉ dựa vào bài, không dùng kiến thức của bạn.",
          more: [
            'Ví dụ: Bài: "The museum opens at 9 a.m." Câu hỏi "The museum opens at 10 a.m." → False (có nói và khác). "The museum is free on Sundays." → Not Given (bài không nhắc).',
          ],
        },
        {
          kind: "choice",
          id: "c1",
          prompt: 'Bài: "Most students walk to school." Câu hỏi: "Most students travel to school by bus." Đáp án?',
          options: ["True", "False", "Not Given"],
          answer: 1,
          hint: "Bài nói rõ cách đi học, và khác với câu hỏi.",
          why: "Bài nói đi bộ, câu hỏi nói đi xe buýt: hai điều mâu thuẫn nên là False.",
        },
        {
          kind: "choice",
          id: "c2",
          prompt: 'Bài: "The library has 5,000 books." Câu hỏi: "The library was built in 1990." Đáp án?',
          options: ["True", "False", "Not Given"],
          answer: 2,
          hint: "Bài có nhắc đến năm xây thư viện không?",
          why: "Bài không nói gì về năm xây dựng, nên là Not Given (không phải False).",
        },
        {
          kind: "short",
          id: "s1",
          prompt: "Gõ đáp án khi bài viết nói ngược với câu hỏi (viết đúng một chữ: True, False hay Not Given).",
          accepted: ["false"],
          hint: "Có thông tin trong bài, nhưng mâu thuẫn.",
          why: "Đáp án: False.",
        },
      ],
    },
    {
      id: "traps",
      title: "Những bẫy thường gặp",
      steps: [
        {
          kind: "teach",
          id: "t2",
          text: 'Bẫy phổ biến:\n\n**1.** Từ tuyệt đối: "all", "never", "only" trong câu hỏi, trong khi bài viết dùng "most", "rarely".\n**2.** Bài viết trả lời một nửa câu hỏi → thường là Not Given.\n**3.** Bạn "biết" điều đó là đúng ngoài đời, nhưng bài không nói → vẫn là Not Given.',
        },
        {
          kind: "choice",
          id: "c3",
          prompt: 'Bài: "Most visitors arrive by train." Câu hỏi: "All visitors arrive by train." Đáp án?',
          options: ["True", "False", "Not Given"],
          answer: 1,
          hint: 'So "most" với "all".',
          why: '"Most" nghĩa là không phải tất cả, nên "All visitors" mâu thuẫn với bài: False.',
        },
        {
          kind: "dictation",
          id: "d1",
          prompt: "Nghe câu rồi gõ lại đúng từng từ.",
          sentence: "If the passage does not mention it, the answer is Not Given.",
          hint: 'Chú ý cuối câu: "the answer is Not Given".',
          why: 'Câu đúng: "If the passage does not mention it, the answer is Not Given."',
        },
      ],
    },
  ],
};
