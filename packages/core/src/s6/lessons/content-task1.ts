// Academic Task 1 and General Task 1 lessons.
import type { Lesson } from "./types";

export const TASK1_LESSONS: Lesson[] = [
  {
    code: "a1-trend",
    tab: "a1",
    title: "Mô tả xu hướng biểu đồ đường",
    description: "Dùng động từ và trạng từ chỉ tăng, giảm, giữ nguyên.",
    level: "foundation",
    minutes: 16,
    criteria: ["task", "lexical"],
    goals: ["Dùng động từ chỉ xu hướng đúng thì", "Kết hợp trạng từ mức độ", "Mô tả số liệu chính xác"],
    sections: [
      {
        id: "verbs",
        title: "Động từ chỉ xu hướng",
        steps: [
          {
            kind: "teach",
            id: "t1",
            text: "Biểu đồ đường cần từ vựng cho ba loại xu hướng:\n\n**1.** Tăng: rise, increase, grow, climb\n**2.** Giảm: fall, decrease, decline, drop\n**3.** Giữ nguyên: remain stable, stay constant, level off\n\nVí dụ: \"The number of visitors rose from 200 to 500 between 2010 and 2020.\"",
            more: [
              'Thì: số liệu trong quá khứ dùng quá khứ đơn ("rose"). Mốc tương lai dùng "is predicted to / is expected to".',
              'Danh từ cũng dùng được: "There was a sharp rise in visitor numbers."',
            ],
          },
          {
            kind: "choice",
            id: "c1",
            prompt: 'Chọn dạng đúng: "Sales ___ sharply in 2015."',
            options: ["fall", "fell", "falling"],
            answer: 1,
            hint: "Mốc 2015 đã qua, cần thì quá khứ đơn.",
            why: '"Fell" là quá khứ của "fall". Với mốc thời gian trong quá khứ ta dùng quá khứ đơn.',
          },
          {
            kind: "short",
            id: "s1",
            prompt: 'Gõ một động từ đồng nghĩa với "increase" (ví dụ bắt đầu bằng "r" hoặc "g").',
            accepted: ["rise", "grow", "climb", "rose", "grew", "climbed", "increase", "go up", "went up"],
            hint: 'Từ ngắn, 4 chữ cái, bắt đầu bằng "r".',
            why: "Đáp án gợi ý: rise (cũng nhận grow, climb).",
          },
        ],
      },
      {
        id: "adverbs",
        title: "Trạng từ mức độ",
        steps: [
          {
            kind: "teach",
            id: "t2",
            text: "Thêm trạng từ cho biết xu hướng nhanh hay chậm:\n\n**Nhanh:** sharply, dramatically, rapidly\n**Vừa:** significantly, considerably\n**Chậm:** gradually, slightly, steadily\n\nCông thức: **chủ ngữ + động từ + trạng từ + from … to …**\nVí dụ: \"Prices rose gradually from $10 to $14.\"",
          },
          {
            kind: "choice",
            id: "c2",
            prompt: 'Đâu là mô tả đúng cho một mức giảm rất nhỏ, từ 50% xuống 49%?',
            options: ["fell dramatically", "fell slightly", "fell sharply"],
            answer: 1,
            hint: "Thay đổi chỉ 1 điểm phần trăm.",
            why: '"Slightly" diễn tả thay đổi nhỏ. "Dramatically" và "sharply" dành cho thay đổi lớn.',
          },
          {
            kind: "dictation",
            id: "d1",
            prompt: "Nghe câu rồi gõ lại đúng từng từ.",
            sentence: "The number of visitors rose gradually from two hundred to five hundred.",
            hint: 'Chú ý trạng từ "gradually".',
            why: 'Câu đúng: "The number of visitors rose gradually from two hundred to five hundred."',
          },
          {
            kind: "open",
            id: "o1",
            prompt: "Viết 1–2 câu mô tả: doanh số bán sách tăng từ 100 lên 300 giữa năm 2018 và 2022.",
            task: 'The learner describes a line-graph trend in 1-2 English sentences: book sales rose from 100 to 300 between 2018 and 2022. Check the verb tense (past simple), correct trend verb or noun, the figures and dates, and a suitable adverb. Do not require a specific adverb.',
            hint: 'Khung: "Book sales … from 100 to 300 between 2018 and 2022."',
          },
        ],
      },
    ],
  },
  {
    code: "g1-tone",
    tab: "g1",
    title: "Giọng văn thư trang trọng và thân mật",
    description: "Chọn giọng văn đúng người nhận, đủ 3 ý của đề.",
    level: "foundation",
    minutes: 15,
    criteria: ["task"],
    goals: ["Chọn giọng văn theo người nhận", "Mở và kết thư đúng cách", "Đủ 3 ý của đề"],
    sections: [
      {
        id: "tone",
        title: "Chọn giọng văn",
        steps: [
          {
            kind: "teach",
            id: "t1",
            text: "General Task 1 là một lá thư. Trước khi viết, xác định **người nhận**:\n\n**Trang trọng** (người lạ, cấp trên, công ty): Dear Sir or Madam, … Yours faithfully,\n**Bán trang trọng** (biết tên): Dear Mr Brown, … Yours sincerely,\n**Thân mật** (bạn bè): Dear Anna, … Best wishes,\n\nGiọng trang trọng tránh viết tắt (I'm, don't) và từ lóng.",
            more: [
              'Quy tắc nhớ: "Dear Sir or Madam" đi với "Yours faithfully"; "Dear + tên" đi với "Yours sincerely".',
              'Câu mở trang trọng: "I am writing to complain about…". Câu mở thân mật: "I hope you are well. I am writing to tell you about…".',
            ],
          },
          {
            kind: "choice",
            id: "c1",
            prompt: 'Bạn viết thư cho quản lý khách sạn mà không biết tên. Kết thư nào đúng?',
            options: ["Best wishes,", "Yours faithfully,", "See you soon,"],
            answer: 1,
            hint: 'Mở thư bằng "Dear Sir or Madam".',
            why: '"Dear Sir or Madam" đi với "Yours faithfully". Hai cách kia quá thân mật.',
          },
          {
            kind: "short",
            id: "s1",
            prompt: 'Điền từ còn thiếu: "Dear Mr Brown, … Yours ___" (kết thư khi biết tên người nhận).',
            accepted: ["sincerely"],
            hint: "Bắt đầu bằng chữ s.",
            why: 'Biết tên người nhận thì kết thư bằng "Yours sincerely".',
          },
        ],
      },
      {
        id: "points",
        title: "Đủ ba ý của đề",
        steps: [
          {
            kind: "teach",
            id: "t2",
            text: "Đề General Task 1 luôn có **3 ý (bullet points)**. Viết mỗi ý một đoạn ngắn, theo đúng thứ tự đề. Thiếu một ý sẽ mất điểm Task Achievement.\n\nCâu mở trang trọng ví dụ: \"I am writing to complain about the poor service I received at your restaurant last Friday.\"",
          },
          {
            kind: "dictation",
            id: "d1",
            prompt: "Nghe câu rồi gõ lại đúng từng từ.",
            sentence: "I am writing to complain about the poor service I received last Friday.",
            hint: 'Chú ý cụm "the poor service I received".',
            why: 'Câu đúng: "I am writing to complain about the poor service I received last Friday."',
          },
          {
            kind: "open",
            id: "o1",
            prompt: "Viết 1–2 câu mở đầu thư trang trọng gửi quản lý một cửa hàng, báo rằng bạn nhận được sản phẩm bị hỏng.",
            task: 'The learner writes the 1-2 sentence opening of a formal letter to a shop manager saying a product arrived damaged. Check that the register is formal (no contractions or slang), the purpose is clear, and the grammar is correct.',
            hint: 'Dùng "I am writing to…" và tránh viết tắt như "I\'m".',
          },
        ],
      },
    ],
  },
];
