import type { WritingSample } from "../types";

export const remoteWork: WritingSample = {
  kind: "writing",
  type: "t2",
  slug: "remote-work-employees-employers",
  title: "Remote work: employees and employers",
  keywords: ["work", "technology", "làm việc từ xa", "agree disagree"],
  prompt: "Some people think that remote work is better for both employees and employers. To what extent do you agree or disagree?",
  paragraphs: [
    "Remote working has moved from a pandemic stopgap to a permanent feature of modern employment, and I largely agree that it benefits both workers and their employers, although the arrangement is not without drawbacks.",
    "For employees, the most obvious gain is time. Eliminating a daily commute can free up several hours each week, which many people reinvest in exercise, family or further study. This, in turn, tends to improve wellbeing and reduce burnout. Moreover, working from home allows people to live outside expensive city centres, so their salaries stretch considerably further.",
    "Employers benefit in less visible but equally important ways. Without the need to house every worker in one building, companies can cut spending on office space, and they can recruit from a much wider talent pool rather than being limited to those who live nearby. Several large firms have also reported that staff who control their own schedules are more productive, as they face fewer interruptions during focused tasks.",
    "Nevertheless, remote work has limits. Newer employees may struggle to learn informally from colleagues, and teams can lose the spontaneous exchange of ideas that happens in a shared office. Yet these problems can be mitigated through regular video meetings and occasional in-person days, provided that managers plan them deliberately rather than leaving collaboration to chance.",
    "In conclusion, the advantages of working remotely, namely saved time, lower costs and better access to talent, outweigh its weaknesses, so long as organisations support communication. I therefore agree with the statement to a large extent.",
  ],
  analysis: [
    {
      criterion: "task",
      vi: 'Nêu rõ quan điểm ngay ở mở bài ("largely agree") và giữ nguyên đến kết bài. Mỗi đoạn thân bài chỉ có một ý chính, có giải thích và ví dụ cụ thể. Đoạn 4 thừa nhận mặt hạn chế rồi trả lời luôn, nên quan điểm vẫn nhất quán.',
      quote: "I largely agree that it benefits both workers and their employers, although the arrangement is not without drawbacks.",
    },
    {
      criterion: "coherence",
      vi: 'Câu đầu mỗi đoạn là câu chủ đề, đọc riêng các câu này đã ra dàn ý. Từ nối chọn theo quan hệ ý (This, in turn · Moreover · Nevertheless · Yet), không dùng "Firstly, Secondly" máy móc.',
      quote: "Employers benefit in less visible but equally important ways.",
    },
    {
      criterion: "lexical",
      vi: 'Dùng cụm kết hợp tự nhiên của người bản xứ (talent pool, burnout, stretch further) và ít lặp từ: cùng một ý "lợi ích" được diễn đạt bằng gain, benefit, advantage.',
      quote: "their salaries stretch considerably further",
    },
    {
      criterion: "grammar",
      vi: 'Trộn nhiều cấu trúc phức mà vẫn đúng: cụm giới từ mở đầu câu, mệnh đề quan hệ, "rather than" + V-ing, "provided that". Câu dài xen câu ngắn nên dễ đọc.',
      quote: "Without the need to house every worker in one building, companies can cut spending on office space",
    },
  ],
  phrases: [
    { en: "a permanent feature of", vi: "một phần cố định của…", example: "Remote work is now a permanent feature of many industries." },
    { en: "reinvest … in", vi: "dành lại (thời gian, tiền) cho…", example: "She reinvests the saved hours in her studies." },
    { en: "a wider talent pool", vi: "nguồn nhân lực rộng hơn để tuyển dụng", example: "Firms can reach a much wider talent pool online." },
    { en: "outweigh", vi: "lớn hơn, vượt trội hơn", example: "For most people, the benefits outweigh the costs." },
    { en: "mitigate", vi: "giảm nhẹ", example: "Regular meetings can mitigate this problem." },
    { en: "provided that", vi: "với điều kiện là", example: "It works well, provided that staff stay in touch." },
  ],
  faq: [
    {
      q: "Có nên học thuộc bài mẫu không?",
      a: "Không. Hãy học cách tổ chức ý và cách dùng từ, rồi viết bằng ý của riêng bạn. Giám khảo nhận ra bài học thuộc và có thể trừ điểm.",
    },
    {
      q: "Bài mẫu này có đạt đúng band 9 không?",
      a: "Đây là bài viết để học, không phải điểm chính xác. Giám khảo thật còn xét ý tưởng và độ phù hợp với đề.",
    },
    { q: "Task 2 cần viết bao nhiêu từ?", a: "Tối thiểu 250 từ. Bài mẫu dài khoảng 270 từ: đủ để triển khai ý mà không bị lan man." },
    { q: "Nên đọc bài mẫu lúc nào?", a: "Sau khi tự viết và nhận chấm, để so sánh cách bạn triển khai ý với bài mẫu." },
  ],
};

export const exerciseByAge: WritingSample = {
  kind: "writing",
  type: "a1",
  slug: "bar-chart-exercise-by-age",
  title: "Bar chart: regular exercise by age group",
  keywords: ["xu hướng", "so sánh", "số liệu", "bar chart"],
  prompt:
    "The bar chart below shows the percentage of adults in one country who exercised at least three times a week in 2010 and 2020, by age group. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
  chart: {
    type: "bar",
    title: "Adults who exercised at least three times a week, by age group",
    unit: "%",
    x_label: "Age group",
    y_label: "Share of adults",
    categories: ["18–29", "30–44", "45–59", "60+"],
    series: [
      { name: "2010", values: [38, 31, 24, 17] },
      { name: "2020", values: [52, 44, 33, 29] },
    ],
  },
  paragraphs: [
    "The bar chart compares the percentage of adults who exercised at least three times a week in four age groups in 2010 and 2020.",
    "Overall, regular exercise became more common in every age group over the decade. Younger adults were consistently the most active, while those aged 60 and over remained the least active.",
    "In 2010, 38% of 18-to-29-year-olds exercised regularly, compared with 31% of people aged 30 to 44 and 24% of those aged 45 to 59. Only 17% of the oldest group did so. By 2020, the youngest group had risen by 14 percentage points to 52%, making it the only group in which a majority exercised regularly.",
    "The 30-to-44 and 45-to-59 groups also grew, reaching 44% and 33% respectively, which represents increases of 13 and 9 points. Although the 60-plus group started from the lowest base, it showed the sharpest relative growth, climbing from 17% to 29%. As a result, the gap between this group and the 45-to-59 group narrowed to just four points.",
  ],
  analysis: [
    {
      criterion: "task",
      vi: "Có đoạn tổng quan rõ ràng (xu hướng chung và nhóm cao nhất, thấp nhất), chọn số liệu tiêu biểu thay vì kể hết, số liệu chính xác và có đơn vị. Không đưa ý kiến cá nhân.",
      quote: "Overall, regular exercise became more common in every age group over the decade.",
    },
    {
      criterion: "coherence",
      vi: "Thứ tự rõ: mở bài, tổng quan, chi tiết 2010 rồi 2020, sau đó nhóm còn lại. Từ nối thể hiện quan hệ so sánh và kết quả (while, compared with, respectively, As a result).",
      quote: "The 30-to-44 and 45-to-59 groups also grew, reaching 44% and 33% respectively",
    },
    {
      criterion: "lexical",
      vi: 'Động từ chỉ xu hướng đa dạng (rise, grow, climb, narrow) và dùng "percentage points" đúng chỗ để phân biệt với phần trăm. Có diễn đạt "sharpest relative growth" để so sánh mức tăng tương đối.',
      quote: "the youngest group had risen by 14 percentage points to 52%",
    },
    {
      criterion: "grammar",
      vi: "Dùng đúng thì quá khứ và quá khứ hoàn thành, mệnh đề phân từ (making it…), mệnh đề nhượng bộ (Although…) và cấu trúc so sánh nhất. Không lỗi mạo từ hay số ít, số nhiều.",
      quote: "making it the only group in which a majority exercised regularly",
    },
  ],
  phrases: [
    { en: "compared with", vi: "so với", example: "Sales rose to 40%, compared with 25% in 2010." },
    { en: "respectively", vi: "lần lượt", example: "Rates reached 44% and 33% respectively." },
    { en: "a rise of … percentage points", vi: "tăng … điểm phần trăm", example: "There was a rise of 14 percentage points." },
    { en: "consistently the most …", vi: "luôn là … nhất", example: "Young adults were consistently the most active." },
    { en: "narrow the gap with", vi: "thu hẹp khoảng cách với", example: "The older group narrowed the gap with the middle group." },
    { en: "from the lowest base", vi: "từ mức xuất phát thấp nhất", example: "It grew fastest, though from the lowest base." },
  ],
  faq: [
    { q: "Task 1 cần viết bao nhiêu từ?", a: "Tối thiểu 150 từ. Bài mẫu khoảng 190 từ vì có nhiều nhóm số liệu cần so sánh." },
    {
      q: "Đoạn tổng quan (overview) quan trọng thế nào?",
      a: "Rất quan trọng: thiếu overview thì điểm Task Achievement bị giới hạn. Overview nêu xu hướng chung và điểm nổi bật, không có số liệu chi tiết.",
    },
    {
      q: "Có cần nêu mọi con số không?",
      a: "Không. Chọn số liệu tiêu biểu (cao nhất, thấp nhất, thay đổi lớn) và gom nhóm các số liệu giống nhau.",
    },
  ],
};

export const lateOrderLetter: WritingSample = {
  kind: "writing",
  type: "g1",
  slug: "letter-late-delivery-complaint",
  title: "Letter: complaint about a late order",
  keywords: ["thư trang trọng", "khiếu nại", "formal letter", "complaint"],
  prompt:
    "You recently ordered a laptop online, but it arrived two weeks late. Write a letter to the company. In your letter, explain what happened, say how this affected you, and say what you want the company to do.",
  paragraphs: [
    "Dear Sir or Madam,",
    "I am writing to complain about the late delivery of a laptop that I ordered from your website on 3 March (order number 48215).",
    'The website promised delivery by 10 March, and I paid an extra fee for express shipping. In fact, the laptop only arrived on 24 March, two weeks after the promised date. I contacted your customer service team twice, but on both occasions I was told that the parcel was "on its way", without any explanation for the delay.',
    "This has caused me considerable inconvenience. I bought the laptop for a university project that was due on 12 March, so I had to borrow a friend's computer and work late into the night to meet the deadline. I was also unable to attend a study group because I did not have a device of my own.",
    "I would therefore be grateful if you could refund the express shipping fee of £15 and explain why the order was delayed. In addition, I would appreciate a small discount on my next purchase as a gesture of goodwill. I look forward to hearing from you within seven days.",
    "Yours faithfully,",
    "Mai Tran",
  ],
  analysis: [
    {
      criterion: "task",
      vi: "Nêu mục đích ngay câu đầu, trả lời đủ cả ba ý của đề (chuyện gì xảy ra, ảnh hưởng thế nào, muốn công ty làm gì). Chi tiết cụ thể (ngày, mã đơn, phí) làm thư đáng tin. Giọng lịch sự, đúng tình huống trang trọng.",
      quote: "I am writing to complain about the late delivery of a laptop that I ordered from your website on 3 March",
    },
    {
      criterion: "coherence",
      vi: "Mỗi ý của đề là một đoạn riêng, có lời chào và lời kết đúng mẫu. Từ nối nhẹ nhàng, đúng giọng thư (therefore, In addition, also).",
      quote: "I would therefore be grateful if you could refund the express shipping fee",
    },
    {
      criterion: "lexical",
      vi: 'Từ vựng trang trọng, không dùng dạng viết tắt: considerable inconvenience, on both occasions, as a gesture of goodwill. Không lặp từ "late" hay "problem".',
      quote: "This has caused me considerable inconvenience.",
    },
    {
      criterion: "grammar",
      vi: "Dùng câu điều kiện lịch sự (I would be grateful if you could…), bị động (was told), quá khứ hoàn thành khi cần, và câu có mệnh đề quan hệ. Dấu câu chuẩn.",
      quote: "I would therefore be grateful if you could refund the express shipping fee of £15",
    },
  ],
  phrases: [
    {
      en: "I am writing to complain about",
      vi: "tôi viết thư này để phàn nàn về",
      example: "I am writing to complain about the quality of my meal.",
    },
    {
      en: "I would be grateful if you could",
      vi: "tôi sẽ rất biết ơn nếu ông/bà có thể",
      example: "I would be grateful if you could reply soon.",
    },
    { en: "considerable inconvenience", vi: "sự bất tiện đáng kể", example: "The delay caused considerable inconvenience." },
    { en: "on both occasions", vi: "cả hai lần", example: "On both occasions I received no explanation." },
    { en: "as a gesture of goodwill", vi: "như một cử chỉ thiện chí", example: "Please offer a discount as a gesture of goodwill." },
    {
      en: "I look forward to hearing from you",
      vi: "tôi mong sớm nhận được hồi âm",
      example: "I look forward to hearing from you within a week.",
    },
  ],
  faq: [
    {
      q: 'Khi nào kết thư bằng "Yours faithfully"?',
      a: 'Khi mở thư bằng "Dear Sir or Madam" (không biết tên người nhận). Nếu biết tên (Dear Mr Brown) thì kết bằng "Yours sincerely".',
    },
    {
      q: "Bài viết thư General cần giọng văn thế nào?",
      a: "Đề nêu người nhận là ai thì chọn giọng tương ứng: trang trọng với công ty hay cơ quan, thân mật với bạn bè. Không trộn hai giọng.",
    },
    {
      q: "Có cần bám sát đúng 3 ý trong đề không?",
      a: "Có. Mỗi ý nên có ít nhất 2 câu cụ thể. Bỏ sót một ý sẽ bị trừ điểm Task Achievement.",
    },
  ],
};

export const WRITING_SAMPLES: WritingSample[] = [remoteWork, exerciseByAge, lateOrderLetter];
