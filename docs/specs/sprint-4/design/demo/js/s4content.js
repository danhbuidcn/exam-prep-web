/* Dữ liệu mẫu Viết (tự viết cho demo). AI chấm là kết quả cố định. */
(function () {
  'use strict';
  var T = window.DATA.S4;

  // Đề Viết: mỗi đề 2 task. kind = Academic | General.
  T.W_TYPES1 = ['Line', 'Bar', 'Pie', 'Table', 'Map', 'Process', 'Mixed'];
  T.W_TYPES1_GT = ['Thư'];
  T.W_TYPES2 = ['Opinion', 'Discussion', 'Problem–solution', 'Two-part', 'Advantages–disadvantages'];
  T.W_TYPE_DESC = {
    Line: 'Mô tả xu hướng theo thời gian', Bar: 'So sánh số liệu giữa các nhóm', Pie: 'Mô tả tỉ lệ phần trăm', Table: 'Chọn số liệu nổi bật từ bảng',
    Map: 'Mô tả thay đổi của một khu vực', Process: 'Mô tả các bước của quy trình', Mixed: 'Kết hợp hai biểu đồ',
    'Thư': 'Formal · Semi-formal · Informal', Opinion: 'Đồng ý hay không đồng ý', Discussion: 'Thảo luận hai quan điểm',
    'Problem–solution': 'Nêu vấn đề và giải pháp', 'Two-part': 'Trả lời hai câu hỏi', 'Advantages–disadvantages': 'Lợi ích và hạn chế'
  };
  T.W_TESTS = [
    { id: 'w1', name: 'Writing Test 1', kind: 'Academic', t1: 'Line', t2: 'Opinion', topic: 'Giáo dục', isNew: true, done: false },
    { id: 'w2', name: 'Writing Test 2', kind: 'Academic', t1: 'Map', t2: 'Discussion', topic: 'Đô thị', isNew: true, done: false },
    { id: 'w3', name: 'Writing Test 3', kind: 'General', t1: 'Thư', t1sub: 'Formal', t2: 'Problem–solution', topic: 'Công việc', isNew: true, done: false },
    { id: 'w4', name: 'Writing Test 4', kind: 'Academic', t1: 'Bar', t2: 'Advantages–disadvantages', topic: 'Công nghệ', isNew: false, done: true },
    { id: 'w5', name: 'Writing Test 5', kind: 'Academic', t1: 'Process', t2: 'Two-part', topic: 'Môi trường', isNew: false, done: false },
    { id: 'w6', name: 'Writing Test 6', kind: 'General', t1: 'Thư', t1sub: 'Informal', t2: 'Opinion', topic: 'Đời sống', isNew: false, done: false },
    { id: 'w7', name: 'Writing Test 7', kind: 'Academic', t1: 'Table', t2: 'Opinion', topic: 'Sức khoẻ', isNew: false, done: false },
    { id: 'w9', name: 'Writing Test 9', kind: 'Academic', t1: 'Mixed', t2: 'Problem–solution', topic: 'Môi trường', isNew: false, done: false },
    { id: 'w8', name: 'Writing Test 8', kind: 'Academic', t1: 'Pie', t2: 'Discussion', topic: 'Công nghệ', isNew: false, done: true }
  ];
  T.W_TOPICS = ['Giáo dục', 'Đô thị', 'Công việc', 'Công nghệ', 'Môi trường', 'Đời sống', 'Sức khoẻ'];

  // Đề chi tiết (chỉ w1, w2, w3 có nội dung đầy đủ; đề khác dùng w1)
  T.W_PROMPT = {
    w1: {
      t1: { text: 'The graph below shows the percentage of households with internet access in three countries between 2000 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.',
        chart: { type: 'line', title: 'Households with internet access (%)', unit: '%', x_label: 'Year', y_label: 'Percentage',
          categories: ['2000', '2005', '2010', '2015', '2020'],
          series: [{ name: 'Country A', values: [10, 25, 45, 65, 80] }, { name: 'Country B', values: [5, 15, 30, 55, 75] }, { name: 'Country C', values: [20, 35, 50, 60, 68] }] } },
      t2: 'Some people think that university education should be free for all students. Others think that students should pay for it.\n\nTo what extent do you agree or disagree? Give reasons for your answer and include any relevant examples from your own knowledge or experience.'
    },
    w2: {
      t1: { text: 'The maps below show the centre of a town in 1995 and today.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.', map: true,
        chart_text: 'In 1995 the town centre had a market square in the middle, a small library to the north, and a car park to the east. Today the market square is a pedestrian zone with a fountain, the library is replaced by a shopping centre, and the car park has become a bus station.' },
      t2: 'In many cities, people live in the centre. Others prefer living in the suburbs.\n\nDiscuss both views and give your own opinion.'
    },
    w3: {
      t1: { text: 'You recently bought a laptop from an online shop, but it stopped working after one week.\n\nWrite a letter to the manager of the shop. In your letter:\n• explain what the problem is\n• describe what happened when you contacted the shop\n• say what you would like the shop to do', letter: true },
      t2: 'Many people find it hard to balance work and family life.\n\nWhat are the causes of this problem? What can be done to solve it?'
    }
  };
  T.pr = function (id) { return T.W_PROMPT[id] || T.W_PROMPT.w1; };

  // Bài chấm mẫu (Task 2, đề w1). Câu đánh số từ 0.
  var SENT = [
    'Nowadays, many people believe that the government should pay for university education.',
    'I partly agree with this view, because free education help poor students but it also have some problems.',
    'Firstly, a lot of talented students from low-income families can not afford the tuition fees.',
    'If university is free, they will have chance to study and get good job in the future.',
    'However, the government have to spend a huge amount of money for this.',
    'As a result, there might be less money for hospitals and roads, which is also important.',
    'In my opinion, students should pay a small part of the fee, so they will study more seriously.',
    'In conclusion, free university is good idea but it must have a limit.'
  ];
  T.RESULT = {
    task: 2, kind: 'Task 2', scope: 'Task 2 · luyện (không tính band)', words: 138, cefr: 'B2',
    sentences: SENT,
    bands: { task: 6.5, coherence: 6.5, lexical: 6, grammar: 6, overall: 6.5 },
    sub: {
      task: [['Trả lời đúng đề', 7], ['Phát triển ý', 6], ['Nêu quan điểm', 7], ['Hình thức', 6]],
      coherence: [['Tổ chức bài', 7], ['Chia đoạn', 6], ['Từ nối', 6]],
      lexical: [['Vốn từ đa dạng', 6], ['Dùng từ chính xác', 6], ['Collocation', 5]],
      grammar: [['Đa dạng cấu trúc', 6], ['Chính xác', 5], ['Dấu câu', 7]]
    },
    comments: {
      task: 'Bạn trả lời đúng đề và nêu rõ quan điểm "đồng ý một phần". Ý chính hợp lý, nhưng chưa có ví dụ cụ thể để làm rõ.',
      coherence: 'Bài có mở bài, thân bài, kết bài rõ ràng. Từ nối đơn giản (Firstly, However, As a result); chưa chia thành 4 đoạn.',
      lexical: 'Từ vựng đủ dùng nhưng lặp "good", "a lot of". Có lỗi collocation: "spend money for".',
      grammar: 'Câu đơn và câu ghép tương đối đều. Lỗi chính: thiếu mạo từ (a/an) và chia động từ sai với chủ ngữ số ít.'
    },
    strengths: ['Nêu quan điểm rõ ngay mở bài', 'Có kết bài tóm lại ý'],
    focus: { crit: 'grammar', comment: 'Chia động từ theo chủ ngữ và thêm mạo từ a/an. Sửa hai lỗi này là tăng band nhanh nhất.' },
    improvement: [
      { title: 'Sửa lỗi mạo từ và chia động từ', detail: 'Đọc lại từng câu, kiểm tra chủ ngữ số ít/số nhiều và a/an trước danh từ đếm được.', priority: true },
      { title: 'Thêm một ví dụ cụ thể', detail: 'Ở thân bài 1, thêm ví dụ về một nước miễn học phí (vd Germany).', priority: false },
      { title: 'Thay "a lot of" và "good"', detail: 'Dùng "a significant number of", "beneficial", "advantageous".', priority: false }
    ],
    issues: [
      { id: 'i1', crit: 'grammar', type: 'Subject–verb agreement', s: 1, quote: 'free education help', fix: 'free education helps', why: '"Free education" là chủ ngữ số ít, động từ cần thêm -s.' },
      { id: 'i2', crit: 'grammar', type: 'Subject–verb agreement', s: 1, quote: 'it also have', fix: 'it also has', why: 'Chủ ngữ "it" số ít → "has".' },
      { id: 'i3', crit: 'lexical', type: 'Word choice', s: 2, quote: 'a lot of', fix: 'a significant number of', why: '"a lot of" quá thân mật cho bài học thuật.' },
      { id: 'i4', crit: 'grammar', type: 'Spelling / Form', s: 2, quote: 'can not', fix: 'cannot', why: 'Viết liền: "cannot".' },
      { id: 'i5', crit: 'grammar', type: 'Article', s: 3, quote: 'have chance', fix: 'have a chance', why: '"chance" đếm được, cần mạo từ a.' },
      { id: 'i6', crit: 'grammar', type: 'Article', s: 3, quote: 'get good job', fix: 'get a good job', why: '"job" đếm được số ít, cần mạo từ a.' },
      { id: 'i7', crit: 'grammar', type: 'Subject–verb agreement', s: 4, quote: 'the government have', fix: 'the government has', why: '"government" là danh từ số ít trong bài này.' },
      { id: 'i8', crit: 'lexical', type: 'Collocation', s: 4, quote: 'money for this', fix: 'money on this', why: 'Collocation đúng: "spend money on".' },
      { id: 'i9', crit: 'grammar', type: 'Article', s: 7, quote: 'is good idea', fix: 'is a good idea', why: 'Cần mạo từ a trước "good idea".' },
      { id: 'i10', crit: 'coherence', type: 'Paragraphing', s: 4, quote: 'However, the government', fix: 'Tách thành đoạn mới ở đây', why: 'Bài chỉ có 1 đoạn thân; chia 2 đoạn (ủng hộ / hạn chế) sẽ rõ ý hơn.' },
      { id: 'i11', crit: 'task', type: 'Development', s: 3, quote: 'they will have chance to study', fix: 'Thêm ví dụ: In Germany, public universities charge almost no tuition…', why: 'Ý chính chưa có ví dụ minh hoạ.' }
    ],
    vocab: { A1: 20, A2: 30, B1: 30, B2: 15, C1: 5, C2: 0 },
    rephrase: [{ phrase: 'a lot of', count: 2, alt: ['a significant number of', 'plenty of'] }, { phrase: 'good', count: 3, alt: ['beneficial', 'advantageous'] }],
    outline: [
      { idea: 'Mở bài: nêu quan điểm đồng ý một phần', up: 'While free tuition widens access to higher education, it should not be applied without limits.' },
      { idea: 'Thân bài 1: học phí cao khiến học sinh nghèo bỏ học', up: 'High fees prevent talented students from low-income families from enrolling.' },
      { idea: 'Thân bài 2: ngân sách nhà nước có hạn', up: 'Public funds are limited and must also cover healthcare and infrastructure.' }
    ],
    improved: 'Nowadays, many people believe that the government should pay for university education. I partly agree with this view, because free education helps poor students but it also brings some problems.\n\nFirstly, a significant number of talented students from low-income families cannot afford tuition fees. If university is free, they will have a chance to study and secure a good job in the future. In Germany, for example, public universities charge almost no tuition, and enrolment among poorer families has risen.\n\nHowever, the government has to spend a huge amount of money on this. As a result, there might be less funding for hospitals and roads, which are equally important. In my opinion, students should pay a small part of the fee, so they will study more seriously.\n\nIn conclusion, free university is a good idea, but it must have a limit.',
    rewrite: ['Chia thành 4 đoạn', 'Thêm ví dụ Germany', 'Sửa 9 lỗi ngữ pháp / từ vựng'],
    tip: 'Grammar'
  };

  // ═════════ Nói ═════════
  T.S_P1 = ['Bản thân & nơi ở', 'Học tập & công việc', 'Truyền thông & công nghệ', 'Thời gian rảnh', 'Mua sắm & tiền', 'Con người & dịp lễ', 'Thiên nhiên & thời tiết', 'Du lịch', 'Ăn uống', 'Thể thao & sức khoẻ', 'Đời sống hằng ngày'];
  T.S_P2 = ['Sự kiện', 'Đồ vật', 'Địa điểm', 'Người', 'Hoạt động'];
  T.S_P3 = [['Quan điểm', 'In my opinion… because… For example…'], ['Nguyên nhân', 'One main reason is… This is because…'], ['Tác động', 'This can lead to… As a result…'],
    ['Ưu–nhược', 'On the one hand… On the other hand…'], ['So sánh', 'Back then… whereas nowadays…'], ['Thay đổi', 'It has changed a lot. In the past… now…'],
    ['Dự đoán', 'I think it will… in the future, because…'], ['Giải pháp', 'One possible solution is… which would…']];
  T.S_TESTS = [
    { id: 's1', name: 'Speaking Test 1', p1: 'Bản thân & nơi ở', p2: 'Địa điểm', p3: 'So sánh', isNew: true, done: false },
    { id: 's2', name: 'Speaking Test 2', p1: 'Học tập & công việc', p2: 'Người', p3: 'Nguyên nhân', isNew: true, done: false },
    { id: 's3', name: 'Speaking Test 3', p1: 'Du lịch', p2: 'Sự kiện', p3: 'Dự đoán', isNew: false, done: true },
    { id: 's4', name: 'Speaking Test 4', p1: 'Thời gian rảnh', p2: 'Hoạt động', p3: 'Ưu–nhược', isNew: false, done: false },
    { id: 's5', name: 'Speaking Test 5', p1: 'Ăn uống', p2: 'Đồ vật', p3: 'Giải pháp', isNew: false, done: false },
    { id: 's6', name: 'Speaking Test 6', p1: 'Truyền thông & công nghệ', p2: 'Sự kiện', p3: 'Tác động', isNew: false, done: false }
  ];
  T.S_EX = {
    judge: { 1: 'Now I’d like to ask you some questions about yourself.', 2: 'Now I’m going to give you a topic. You have one minute to prepare.', 3: 'We’ve been talking about a place you know. Now let’s talk about it in a more general way.' },
    p1: [
      { topic: 'Hometown', qs: ['Where is your hometown?', 'What do you like most about your hometown?', 'Is it a good place for young people?'] },
      { topic: 'Studies', qs: ['Do you work or are you a student?', 'Why did you choose that subject?', 'What do you hope to do in the future?'] }
    ],
    p2: { title: 'Describe a place you visited that you really liked.', say: ['where it is', 'when you went there', 'what you did there', 'and explain why you liked it'], words: ['crowded', 'scenery', 'relaxing', 'memorable', 'local food', 'worth visiting'] },
    p3: ['Why do people like to travel to other countries?', 'How has tourism changed in your country in the last 20 years?', 'What are the advantages and disadvantages of mass tourism?', 'Do you think people will travel more or less in the future?']
  };
  // thời gian ghi tối đa (giây), chuẩn bị P2
  T.S_MAX = { 1: 30, 2: 120, 3: 60 };

  // Kết quả Nói mẫu: câu trả lời đã chấm (đánh số từ 1)
  T.S_RES = {
    cefr: 'B2', basis: 'transcript', parts: '3/3',
    bands: { fluency: 6.5, lexical: 6, grammar: 6, pronunciation: 6, overall: 6 },
    sub: {
      fluency: [['Trôi chảy', 7], ['Liên kết ý', 6], ['Phát triển ý', 6]],
      lexical: [['Vốn từ đa dạng', 6], ['Dùng từ chính xác', 6], ['Collocation', 6]],
      grammar: [['Đa dạng cấu trúc', 6], ['Chính xác', 6]],
      pronunciation: [['Âm', 6], ['Trọng âm, nhịp', 6], ['Ngữ điệu', 6]]
    },
    comments: {
      fluency: 'Bạn nói khá đều, ít ngắt quãng dài. Câu 3 hơi nhanh và có vài từ đệm "uh", "um".',
      lexical: 'Từ vựng đủ cho chủ đề quen thuộc. Lặp "very good", "a lot of". Thử dùng từ cụ thể hơn.',
      grammar: 'Câu đơn rõ ràng; câu phức còn ít. Lỗi chính: thì quá khứ và mạo từ.',
      pronunciation: 'Ước lượng từ transcript (chưa gửi audio). Chú ý trọng âm của vài từ 3 âm tiết.'
    },
    strengths: ['Trả lời đúng ý câu hỏi', 'Tốc độ nói ổn định ở Part 1'],
    focus: { crit: 'grammar', comment: 'Ở câu 3, dùng thì quá khứ đơn khi kể về chuyến đi.' },
    improvement: [
      { title: 'Chia thì quá khứ khi kể', detail: 'Ở câu 3 bạn nói "I go there last year". Sửa thành "I went there last year".', priority: true },
      { title: 'Giảm từ đệm', detail: 'Ở câu 1 và 3, thay "uh" bằng một khoảng lặng ngắn.', priority: false },
      { title: 'Mở rộng ý ở Part 3', detail: 'Ở câu 4, thêm 1 ví dụ sau lý do (vd "For example, …").', priority: false }
    ],
    answers: [
      { n: 1, part: 1, q: 'Do you work or are you a student?', status: 'ok', sec: 14, wpm: 128, pauses: 2, fillers: { uh: 2, um: 1 }, conn: { and: 3, because: 1, but: 1 }, conf: 0.91,
        text: 'I am a student. Uh, I study business at a university in Hanoi. I like it because the teachers are very good and I can learn a lot of things.',
        better: 'I’m currently a business student at a university in Hanoi. I enjoy it because the lecturers are supportive and I’m picking up practical skills.' },
      { n: 2, part: 1, q: 'What do you like most about your hometown?', status: 'ok', sec: 18, wpm: 118, pauses: 1, fillers: { uh: 0, um: 1 }, conn: { and: 4, because: 1 }, conf: 0.88,
        text: 'I like my hometown because it is quiet and the food is very good. People are friendly and I can relax there on weekends.',
        better: 'What I love most is its peaceful atmosphere. The local food is delicious and people are really welcoming, so it’s perfect for unwinding at the weekend.' },
      { n: 3, part: 2, q: 'Describe a place you visited that you really liked.', status: 'ok', sec: 96, wpm: 152, pauses: 3, fillers: { uh: 3, um: 2 }, conn: { and: 9, but: 2, because: 2, so: 2 }, conf: 0.82,
        text: 'I want to talk about Da Lat. I go there last year with my family. Uh, the weather was very cool and the scenery is beautiful. We visited a flower garden and ate local food. I like it because I can relax and forget about work.',
        better: 'I’d like to talk about Da Lat, which I visited last year with my family. The weather was pleasantly cool and the scenery was breathtaking. We toured a flower garden and tried the local food. It was memorable because I could completely unwind.' },
      { n: 4, part: 3, q: 'Why do people like to travel to other countries?', status: 'ok', sec: 34, wpm: 158, pauses: 1, fillers: { uh: 1, um: 0 }, conn: { and: 3, because: 1 }, conf: 0.55,
        text: 'I think people travel because they want to see new things and meet new people. It is a good experience.',
        better: 'I think people travel to broaden their horizons. Meeting different cultures lets them see the world differently. For example, trying unfamiliar food can change how you think about your own habits.' },
      { n: 5, part: 3, q: 'How has tourism changed in your country?', status: 'skipped', sec: 0 }
    ],
    issues: [
      { id: 'si1', crit: 'grammar', type: 'Past tense', a: 3, quote: 'I go there last year', fix: 'I went there last year', why: '"last year" → quá khứ đơn.' },
      { id: 'si2', crit: 'grammar', type: 'Present vs past', a: 3, quote: 'the scenery is beautiful', fix: 'the scenery was beautiful', why: 'Đang kể chuyện đã qua, giữ thì quá khứ.' },
      { id: 'si4', crit: 'pronunciation', type: 'Word stress', a: 1, quote: 'university', fix: 'u-ni-VER-si-ty', why: 'Nhấn âm thứ 3.', ipa: '/ˌjuːnɪˈvɜːsəti/' },
      { id: 'si5', crit: 'pronunciation', type: 'Missing ending sound', a: 2, quote: 'friendly', fix: 'Đọc rõ âm /d/ trước "ly"', why: 'Bạn bỏ âm cuối của "friend".', ipa: '/ˈfrendli/' },
      { id: 'si6', crit: 'pronunciation', type: 'Sound substitution', a: 3, quote: 'the weather', fix: 'đưa đầu lưỡi giữa răng cho /ð/', why: 'Bạn đọc /ð/ như /d/.', ipa: '/ðə ˈweðə/' },
      { id: 'si7', crit: 'pronunciation', type: 'Intonation', a: 4, quote: 'new people', fix: 'xuống giọng ở cuối câu trần thuật', why: 'Giọng lên ở cuối câu, nghe như câu hỏi.', ipa: '' }
    ],
    vocab: { A1: 25, A2: 35, B1: 25, B2: 12, C1: 3, C2: 0 },
    rephrase: [{ phrase: 'very good', count: 3, alt: ['excellent', 'outstanding'] }, { phrase: 'a lot of', count: 2, alt: ['plenty of', 'a great deal of'] }],
    tip: 'Grammar'
  };
})();
