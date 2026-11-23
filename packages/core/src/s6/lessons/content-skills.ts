// Speaking, Reading and Listening lessons.
import type { Lesson } from "./types";

export const SKILL_LESSONS: Lesson[] = [
  {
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
  },
  {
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
  },
  {
    code: "ls-map",
    tab: "listening",
    title: "Dạng bản đồ trong Listening",
    description: "Theo dõi hướng đi và vị trí qua từ chỉ phương hướng.",
    level: "advanced",
    minutes: 17,
    criteria: ["listening"],
    goals: ["Nhận biết từ chỉ phương hướng", "Theo dõi vị trí khi nghe", "Xác định điểm xuất phát"],
    sections: [
      {
        id: "directions",
        title: "Từ chỉ phương hướng",
        steps: [
          {
            kind: "teach",
            id: "t1",
            text: "Dạng bản đồ nhờ bạn theo dõi người nói đi qua các địa điểm. Hãy nắm trước các từ chỉ vị trí:\n\n**opposite** (đối diện) · **next to** (bên cạnh) · **between** (ở giữa) · **behind** (phía sau) · **on your left/right** (bên trái/phải bạn) · **straight ahead** (thẳng phía trước)\n\nTrước khi nghe, nhìn bản đồ và xác định **điểm xuất phát** (entrance) và hướng bắc.",
            more: [
              'Người nói thường dùng "turn left/right", "go past", "at the end of" để dẫn đường.',
              'Chú ý "on your left" tính theo người đang đi, hãy tưởng tượng bạn đứng ở cổng vào.',
            ],
          },
          {
            kind: "choice",
            id: "c1",
            prompt: '"The café is opposite the library." Quán cà phê nằm ở đâu?',
            options: ["Cạnh thư viện", "Đối diện thư viện", "Phía sau thư viện"],
            answer: 1,
            hint: '"Opposite" là ở phía bên kia.',
            why: '"Opposite" nghĩa là đối diện.',
          },
          {
            kind: "short",
            id: "s1",
            prompt: 'Điền từ: "The gift shop is ___ the bank and the post office." (ở giữa hai nơi)',
            accepted: ["between"],
            hint: "Bắt đầu bằng chữ b.",
            why: 'Đáp án: between (ở giữa hai địa điểm).',
          },
        ],
      },
      {
        id: "follow",
        title: "Theo dõi khi nghe",
        steps: [
          {
            kind: "teach",
            id: "t2",
            text: "Khi nghe:\n\n**1.** Đặt ngón tay (hoặc bút) ở điểm xuất phát.\n**2.** Mỗi khi nghe động từ chuyển động (turn, go past), di chuyển theo.\n**3.** Đáp án thường là một địa điểm trên bản đồ có nhãn chữ cái; chờ người nói chốt vị trí rồi mới chọn.\n\nCẩn thận với bẫy tự sửa: \"…on the left, sorry, on the right.\"",
          },
          {
            kind: "dictation",
            id: "d1",
            prompt: "Nghe câu rồi gõ lại đúng từng từ.",
            sentence: "Turn left at the end of the corridor and the gym is on your right.",
            hint: 'Chú ý "at the end of the corridor".',
            why: 'Câu đúng: "Turn left at the end of the corridor and the gym is on your right."',
          },
          {
            kind: "choice",
            id: "c2",
            prompt: 'Người nói: "The museum is on the left, sorry, on the right of the park." Đáp án cuối cùng?',
            options: ["Bên trái công viên", "Bên phải công viên", "Đối diện công viên"],
            answer: 1,
            hint: "Người nói đã tự sửa.",
            why: "Người nói tự sửa thành bên phải, nên lấy thông tin sau cùng.",
          },
        ],
      },
    ],
  },
];
