// Writing Task 2 lessons. Teaching text is Vietnamese with English examples.
import type { Lesson } from "./types";

export const W2_LESSONS: Lesson[] = [
  {
    code: "w2-intro",
    tab: "w2",
    title: "Mở bài Task 2: paraphrase đề",
    description: "Biến đề bài thành câu mở bài rõ quan điểm, không chép lại đề.",
    level: "foundation",
    minutes: 15,
    criteria: ["task"],
    goals: ["Nhận ra 2 phần của đề Task 2", "Paraphrase đề thành câu mở bài", "Nêu quan điểm rõ ràng"],
    sections: [
      {
        id: "understand",
        title: "Hiểu đề",
        steps: [
          {
            kind: "teach",
            id: "t1",
            text: 'Một đề Task 2 thường có hai phần: **chủ đề** và **câu hỏi**. Câu mở bài tốt là paraphrase chủ đề rồi trả lời câu hỏi.\n\nVí dụ đề: "Many people think homework should be banned." → "It is argued by many that students should no longer be given homework."',
            more: [
              "Paraphrase nghĩa là diễn đạt lại cùng một ý bằng từ và cấu trúc khác, không thêm hay bớt ý.",
              'Ví dụ khác: "Public transport should be free." → "It has been suggested that buses and trains ought to cost nothing."',
            ],
          },
          {
            kind: "choice",
            id: "c1",
            prompt: 'Câu nào paraphrase tốt nhất cho: "Many people believe that cities are too crowded"?',
            options: [
              "Many people believe cities are too crowded.",
              "A large number of individuals feel that urban areas are overpopulated.",
              "Cities are crowded.",
            ],
            answer: 1,
            hint: "Đáp án đúng đổi từ chính và cấu trúc nhưng vẫn giữ nguyên nghĩa.",
            why: 'Đáp án B đổi "many people → a large number of individuals", "cities → urban areas", "crowded → overpopulated". Đáp án A chép lại đề, đáp án C làm mất ý "many people believe".',
          },
        ],
      },
      {
        id: "opening",
        title: "Viết câu mở bài",
        steps: [
          {
            kind: "teach",
            id: "t2",
            text: "Câu mở bài = paraphrase + quan điểm.\n\nCông thức: **It is argued that … ; I strongly agree/disagree because …**\n\nBạn làm vài bài tập nhỏ để quen từ ngữ học thuật.",
          },
          {
            kind: "short",
            id: "s1",
            prompt: 'Gõ một từ đồng nghĩa học thuật của "important".',
            accepted: ["significant", "essential", "vital", "crucial", "key", "major"],
            hint: 'Bắt đầu bằng chữ "s" hoặc "c".',
            why: "Đáp án gợi ý: significant (cũng nhận essential, vital, crucial, key, major).",
          },
          {
            kind: "dictation",
            id: "d1",
            prompt: "Nghe câu rồi gõ lại đúng từng từ.",
            sentence: "Many people believe that cities are too crowded.",
            hint: 'Nghe lại chậm hơn, chú ý "too crowded".',
            why: 'Câu đúng: "Many people believe that cities are too crowded."',
          },
        ],
      },
      {
        id: "check",
        title: "Kiểm tra nhanh",
        steps: [
          {
            kind: "open",
            id: "o1",
            prompt: 'Viết 1–3 câu mở bài cho đề: "Some people think remote work is better than working in an office." Nhớ nêu quan điểm.',
            task: 'Write an introduction (1-3 sentences) for the IELTS Task 2 question: "Some people think remote work is better than working in an office. To what extent do you agree or disagree?" A good answer paraphrases the topic (does not copy it) and states a clear position.',
            hint: 'Thử mở đầu bằng "It is often argued that…" rồi thêm "I strongly agree/disagree because…".',
          },
        ],
      },
    ],
  },
  {
    code: "w2-coherence",
    tab: "w2",
    title: "Mạch lạc trong Task 2",
    description: "Nối ý giữa các câu và các đoạn bằng liên từ đúng quan hệ.",
    level: "advanced",
    minutes: 20,
    criteria: ["coherence"],
    goals: ["Chọn liên từ theo quan hệ ý", "Mỗi đoạn thân bài chỉ một ý chính", "Tránh dùng liên từ máy móc"],
    sections: [
      {
        id: "relations",
        title: "Liên từ theo quan hệ",
        steps: [
          {
            kind: "teach",
            id: "t1",
            text: 'Coherence & Cohesion thường mất điểm vì hai lý do: mỗi đoạn có nhiều ý, và liên từ dùng máy móc ("Firstly, Secondly" ở mọi đoạn).\n\nHãy chọn liên từ theo **quan hệ giữa hai ý**:\n\n**1.** Tương phản: However, In contrast, Nevertheless\n**2.** Kết quả: As a result, Therefore, Consequently\n**3.** Bổ sung: Moreover, In addition, Furthermore\n**4.** Ví dụ: For instance, For example',
            more: [
              'Lưu ý dấu câu: "However" đứng đầu câu có dấu phẩy sau nó. Để nối hai mệnh đề trong một câu, dùng dấu chấm phẩy: "…; however, …".',
              'Ví dụ: "Remote work saves commuting time. As a result, employees can focus on their tasks."',
            ],
          },
          {
            kind: "choice",
            id: "c1",
            prompt: '"Cars are convenient. ___, they cause serious air pollution." Điền liên từ phù hợp.',
            options: ["As a result", "However", "For instance"],
            answer: 1,
            hint: "Hai ý đối lập nhau: tiện lợi và gây ô nhiễm.",
            why: '"However" diễn tả sự tương phản. "As a result" chỉ kết quả, "For instance" dẫn ví dụ.',
          },
          {
            kind: "choice",
            id: "c2",
            prompt: '"Many people now work from home. ___, city centres have fewer commuters." Điền liên từ phù hợp.',
            options: ["In contrast", "Nevertheless", "As a result"],
            answer: 2,
            hint: "Ý thứ hai là hệ quả của ý thứ nhất.",
            why: '"As a result" nối nguyên nhân với kết quả.',
          },
          {
            kind: "short",
            id: "s1",
            prompt: 'Gõ một liên từ chỉ bổ sung ý (một từ, bắt đầu bằng "m"): "Exercise improves health. ___, it reduces stress."',
            accepted: ["moreover"],
            hint: 'Từ này gồm 8 chữ cái: m-o-r-e-o-v-e-r.',
            why: 'Đáp án: Moreover (hoặc In addition, Furthermore khi không giới hạn chữ cái).',
          },
        ],
      },
      {
        id: "paragraph",
        title: "Một đoạn, một ý",
        steps: [
          {
            kind: "teach",
            id: "t2",
            text: "Mỗi đoạn thân bài theo khung: **câu chủ đề → giải thích → ví dụ → câu chốt**.\n\nMẹo kiểm tra: gạch dưới câu đầu của mỗi đoạn. Nối lại, chúng có thành một dàn ý không? Nếu không, đoạn đó đang chứa nhiều ý.\n\nVí dụ câu chủ đề tốt: \"One major benefit of remote work is the time employees save on commuting.\"",
          },
          {
            kind: "choice",
            id: "c3",
            prompt: "Câu nào là câu chủ đề tốt cho một đoạn về lợi ích của giao thông công cộng?",
            options: [
              "Public transport has many advantages and disadvantages.",
              "Public transport reduces traffic congestion in large cities.",
              "For example, buses are cheaper than taxis.",
            ],
            answer: 1,
            hint: "Câu chủ đề nêu đúng một ý chính, không phải ví dụ và không nói chung chung.",
            why: "Câu B nêu một ý rõ ràng. Câu A nhắc cả ưu lẫn nhược nên đoạn sẽ lan man. Câu C là ví dụ, chưa phải ý chính.",
          },
          {
            kind: "dictation",
            id: "d1",
            prompt: "Nghe câu rồi gõ lại đúng từng từ.",
            sentence: "One major benefit of remote work is the time employees save on commuting.",
            hint: 'Chú ý cụm "the time employees save".',
            why: 'Câu đúng: "One major benefit of remote work is the time employees save on commuting."',
          },
          {
            kind: "open",
            id: "o1",
            prompt: 'Viết 2 câu nối với nhau bằng một liên từ tương phản (However hoặc In contrast) về chủ đề: online learning.',
            task: 'The learner writes two connected English sentences about online learning, joined by a contrast linker such as "However" or "In contrast". Check that the linker matches a real contrast between the two ideas, is punctuated correctly, and that the two sentences are on one clear topic.',
            hint: 'Ví dụ khung: "Online learning is flexible. However, …"',
          },
        ],
      },
    ],
  },
];
