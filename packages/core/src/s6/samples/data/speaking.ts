import type { SpeakingSample } from "../types";

export const hometown: SpeakingSample = {
  kind: "speaking",
  part: 1,
  slug: "part-1-your-hometown",
  title: "Part 1 · Your hometown",
  keywords: ["quê hương", "đời sống", "hometown"],
  items: [
    {
      question: "Where is your hometown?",
      answer:
        "I come from Hue, a quiet city in central Vietnam that is best known for its old imperial citadel. It's about an hour's flight from Hanoi, so it's easy to reach.",
      strategy: "Trả lời ngay, rồi bổ sung một chi tiết",
    },
    {
      question: "What do you like most about it?",
      answer:
        "What I like most is the relaxed pace of life. People rarely seem to rush, and in the evenings whole families sit by the river and chat, which makes the city feel very friendly.",
      strategy: "Nêu điều thích, mở rộng bằng cảnh cụ thể",
    },
    {
      question: "Has your hometown changed much since you were a child?",
      answer:
        "Quite a lot, actually. New cafés and wider roads have appeared over the past decade, although the old streets in the centre are still protected, so the city hasn't lost its character.",
      strategy: "Trả lời, rồi so sánh trước và sau",
    },
    {
      question: "Would you like to live there in the future?",
      answer:
        "Probably, yes. I'd like to raise a family there one day, as it feels safe and is close to nature. That said, I'd want to work in a bigger city for a few years first.",
      strategy: "Nêu dự định kèm lý do, thêm một điều kiện",
    },
    {
      question: "Is it a good place for tourists?",
      answer:
        "Definitely. Visitors can explore the citadel, try local dishes such as bun bo Hue, and take a boat trip along the Perfume River, so there's plenty to do in two or three days.",
      strategy: "Liệt kê 2 – 3 ví dụ cụ thể",
    },
  ],
  analysis: [
    {
      criterion: "fluency",
      vi: "Mỗi câu trả lời dài 2 câu: câu đầu trả lời thẳng, câu sau thêm chi tiết. Không ngập ngừng, dùng từ nối tự nhiên (actually, That said).",
      quote: "Quite a lot, actually.",
    },
    {
      criterion: "lexical",
      vi: 'Dùng từ cụ thể thay cho "good", "nice": relaxed pace of life, lost its character, plenty to do.',
      quote: "What I like most is the relaxed pace of life.",
    },
    {
      criterion: "grammar",
      vi: 'Trộn câu đơn và câu phức: mệnh đề quan hệ, "although", "as" chỉ lý do; dùng đúng thì hiện tại hoàn thành khi nói về thay đổi.',
      quote: "New cafés and wider roads have appeared over the past decade",
    },
    {
      criterion: "pronunciation",
      vi: "Nhấn từ khoá trong câu (most, definitely), ngắt hơi sau mỗi cụm ý, ngữ điệu xuống ở cuối câu trả lời. Hãy nghe và nhại lại bằng Shadowing.",
      quote: "Definitely.",
    },
  ],
  phrases: [
    { en: "is best known for", vi: "nổi tiếng nhất vì", example: "Hue is best known for its citadel." },
    { en: "the pace of life", vi: "nhịp sống", example: "I enjoy the slow pace of life here." },
    { en: "Quite a lot, actually.", vi: "Thật ra là khá nhiều.", example: "— Has it changed? — Quite a lot, actually." },
    { en: "That said,", vi: "dẫu vậy,", example: "I love my city. That said, I want to see more of the world." },
    { en: "there's plenty to do", vi: "có rất nhiều thứ để làm", example: "There's plenty to do for families." },
    { en: "close to nature", vi: "gần thiên nhiên", example: "I want to live somewhere close to nature." },
  ],
  faq: [
    {
      q: "Câu trả lời Part 1 nên dài bao nhiêu?",
      a: "Khoảng 2 – 3 câu (15 – 30 từ): trả lời thẳng rồi thêm lý do hoặc ví dụ. Trả lời một từ sẽ bị đánh giá thiếu phát triển ý.",
    },
    {
      q: "Có nên học thuộc câu trả lời mẫu không?",
      a: "Không. Hãy học cách mở rộng ý và các cụm từ, rồi nói bằng thông tin thật của bạn. Giám khảo nhận ra câu trả lời học thuộc.",
    },
    {
      q: "Quê tôi không có gì đặc biệt thì sao?",
      a: 'Không sao. Điểm được tính theo cách bạn diễn đạt, không theo độ "đặc biệt" của nội dung. Chỉ cần nói thật và cụ thể.',
    },
  ],
};

export const bookPart2: SpeakingSample = {
  kind: "speaking",
  part: 2,
  slug: "part-2-describe-a-book",
  title: "Part 2 · Describe a book you enjoyed",
  keywords: ["sách", "cảm nhận", "book", "describe"],
  items: [
    {
      question: "Describe a book you enjoyed reading.",
      cue: ["what the book was", "when you read it", "what it was about", "and explain why you enjoyed it"],
      answer:
        "I'd like to talk about a book called The Alchemist by Paulo Coelho, which I read about three years ago, during a rather uncertain period of my life. I had just finished university and had no clear idea of what to do next, so a friend lent me her copy and said it might help. " +
        "The story follows a young shepherd from Spain who has a recurring dream about treasure hidden near the Egyptian pyramids. He decides to leave his flock and travel across the desert to find it, and along the way he meets a series of people who teach him something about listening to his heart and recognising opportunities. It sounds simple, but the book is full of small, memorable lessons. " +
        "What I enjoyed most was the tone. It's gentle and encouraging without being preachy, and the language is so clear that I finished it in two evenings. I also loved how it made me think. There's a line about how, when you really want something, the whole universe helps you to achieve it, and honestly, I'm not sure I believe that literally, but it stayed with me for weeks and pushed me to apply for a job I'd otherwise have ignored. " +
        "So, in short, it's a quick read that gave me confidence at exactly the right moment, and I'd recommend it to anyone who feels a bit lost.",
      strategy: "Mở – giữa – kết theo từng gợi ý trên thẻ",
    },
  ],
  analysis: [
    {
      criterion: "fluency",
      vi: "Nói liền mạch hơn một phút, đi lần lượt qua đủ 4 gợi ý trên thẻ. Dùng cụm nối để chuyển ý (What I enjoyed most was…, So, in short,) thay vì dừng lại nghĩ.",
      quote: "What I enjoyed most was the tone.",
    },
    {
      criterion: "lexical",
      vi: 'Từ cụ thể và tự nhiên: recurring dream, preachy, uncertain period, lent me her copy. Có diễn đạt cá nhân ("honestly, I\'m not sure I believe that literally") nghe như người thật nói.',
      quote: "gentle and encouraging without being preachy",
    },
    {
      criterion: "grammar",
      vi: 'Dùng đúng nhiều thì (quá khứ đơn, quá khứ hoàn thành, hiện tại đơn khi kể cốt truyện), mệnh đề quan hệ và "I\'d otherwise have ignored" (điều kiện hỗn hợp).',
      quote: "pushed me to apply for a job I'd otherwise have ignored",
    },
    {
      criterion: "pronunciation",
      vi: "Câu dài được chia thành cụm 4 – 6 từ, nhấn tên sách và từ khoá, giảm âm các từ chức năng (to, a, of). Hãy dùng Shadowing để tập nhịp này.",
      quote: "I'd like to talk about a book called The Alchemist",
    },
  ],
  phrases: [
    { en: "I'd like to talk about", vi: "mình muốn nói về", example: "I'd like to talk about a film I saw last year." },
    { en: "a recurring dream", vi: "giấc mơ lặp đi lặp lại", example: "He has a recurring dream about flying." },
    { en: "without being preachy", vi: "mà không giảng đạo", example: "It teaches a lesson without being preachy." },
    { en: "stayed with me for weeks", vi: "đọng lại trong mình nhiều tuần", example: "The ending stayed with me for weeks." },
    { en: "at exactly the right moment", vi: "đúng lúc cần nhất", example: "The advice came at exactly the right moment." },
    { en: "I'd recommend it to anyone who…", vi: "mình khuyên ai … nên đọc", example: "I'd recommend it to anyone who loves travel." },
  ],
  faq: [
    { q: "Part 2 nên nói bao lâu?", a: "1 – 2 phút. Bài mẫu dài khoảng 250 từ, tức khoảng 1 phút 45 giây ở tốc độ tự nhiên." },
    {
      q: "Có cần đúng thứ tự các gợi ý không?",
      a: "Nên đi theo thứ tự để không sót ý. Dùng 1 phút chuẩn bị để ghi từ khoá cho từng gợi ý.",
    },
    {
      q: "Nếu chưa đọc cuốn sách nào thì sao?",
      a: "Bạn được phép chọn một cuốn khác, một bộ phim hay một câu chuyện bạn biết. Giám khảo chấm ngôn ngữ, không kiểm tra sự thật.",
    },
  ],
};

export const readingPart3: SpeakingSample = {
  kind: "speaking",
  part: 3,
  slug: "part-3-reading-today",
  title: "Part 3 · The role of books today",
  keywords: ["xã hội", "công nghệ", "reading", "discussion"],
  items: [
    {
      question: "How have people's reading habits changed in your country?",
      answer:
        "Fewer people buy printed books than before. Many now read on their phones or listen to audiobooks during their commute, mainly because it fits more easily into a busy day.",
      strategy: "Trả lời rồi nêu nguyên nhân",
    },
    {
      question: "Do you think paper books will disappear?",
      answer:
        "I doubt it. Many readers value the feel of paper, and books are still popular as gifts, so I expect both formats to coexist for a long time.",
      strategy: "Nêu quan điểm, rồi phản biện nhẹ",
    },
    {
      question: "Why is reading important for children?",
      answer:
        "For one thing, it builds vocabulary and imagination. Children who read regularly also tend to concentrate better at school, which helps them in every other subject.",
      strategy: "Nêu 1 – 2 lý do kèm hệ quả",
    },
    {
      question: "Should schools give students more time to read?",
      answer:
        "Yes, to a degree. A short daily reading period would help, provided it doesn't replace other subjects, because students already have a very full timetable.",
      strategy: "Đồng ý có điều kiện",
    },
    {
      question: "Can technology make reading more enjoyable?",
      answer:
        "In some ways, yes. E-readers let you adjust the text size and carry hundreds of books, which is a real advantage for travellers. On the other hand, notifications on a phone can easily distract you from the story.",
      strategy: "Nêu mặt lợi, rồi mặt hại (On the other hand)",
    },
  ],
  analysis: [
    {
      criterion: "fluency",
      vi: "Mỗi câu trả lời có cấu trúc: quan điểm, lý do, hệ quả hoặc điều kiện. Nói ý trừu tượng mà vẫn trôi chảy nhờ cụm nối (For one thing, On the other hand, to a degree).",
      quote: "Yes, to a degree.",
    },
    {
      criterion: "lexical",
      vi: "Từ vựng chủ đề chính xác (printed books, audiobooks, commute, coexist, concentrate) và cụm so sánh để thể hiện quan điểm (I doubt it, I expect…).",
      quote: "I expect both formats to coexist for a long time.",
    },
    {
      criterion: "grammar",
      vi: 'Dùng "provided", "which" nói thêm về cả mệnh đề trước, câu so sánh, và các cấu trúc dự đoán (I expect… to coexist) đúng và tự nhiên.',
      quote: "which helps them in every other subject",
    },
    {
      criterion: "pronunciation",
      vi: "Ngữ điệu lên xuống rõ khi đối chiếu hai vế (On the other hand,), nhấn từ đối lập. Nghe và nhại lại bằng Shadowing để quen nhịp.",
      quote: "On the other hand, notifications on a phone can easily distract you from the story.",
    },
  ],
  phrases: [
    { en: "fits into a busy day", vi: "vừa vặn với một ngày bận rộn", example: "Audiobooks fit into a busy day." },
    { en: "coexist", vi: "cùng tồn tại", example: "Both formats can coexist." },
    { en: "For one thing,", vi: "Trước hết,", example: "For one thing, it builds vocabulary." },
    { en: "to a degree", vi: "ở một mức độ nào đó", example: "I agree, but only to a degree." },
    { en: "On the other hand,", vi: "mặt khác,", example: "On the other hand, it can be distracting." },
    { en: "provided it doesn't …", vi: "miễn là nó không …", example: "It's fine, provided it doesn't take too long." },
  ],
  faq: [
    {
      q: "Part 3 khác Part 2 thế nào?",
      a: "Part 3 là thảo luận ý trừu tượng, xã hội. Câu trả lời cần có quan điểm và lý do, dài 3 – 4 câu, không chỉ kể chuyện cá nhân.",
    },
    {
      q: "Nếu không biết câu trả lời thì sao?",
      a: 'Nói "That\'s an interesting question" rồi dựa vào kinh nghiệm bản thân hoặc nêu hai mặt của vấn đề. Im lặng lâu sẽ mất điểm trôi chảy.',
    },
    {
      q: "Có nên nói ngược quan điểm của giám khảo?",
      a: "Giám khảo không chấm quan điểm của bạn đúng hay sai, chỉ chấm ngôn ngữ. Cứ nêu ý bạn thật sự nghĩ.",
    },
  ],
};

export const SPEAKING_SAMPLES: SpeakingSample[] = [hometown, bookPart2, readingPart3];
