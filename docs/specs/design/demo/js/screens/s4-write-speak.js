/* Phân hệ S4 · Viết & Nói (docs/specs/sprint-4, F1–F8). Chuyển từ demo sprint-4 sang demo chung.
   AI chấm, ghi âm và nhận giọng đều là mô phỏng (kết quả mẫu cố định). Mọi class CSS riêng: ".s4-…" (css/s4-write-speak.css).
   Route (tất cả dưới /ielts):
     writing                       chọn đề Viết (tab Viết của Đề thi thử)   ?by=type · ?pick=<id> · ?quota=0 · ?empty=1 · ?gt=1
     writing/<id>                  màn Viết (toàn màn)                       ?task=1|2 · ?time=low|over · ?short=1 · ?submit=1 · ?exit=1 · ?offline=1
     speaking                      chọn đề Nói                               ?pick=<id>
     speaking/<id>                 màn Nói (toàn màn)                        ?parts=1,2,3 · ?mic=ask|denied · ?rec=1|done · ?silent=1 · ?upload=err · ?tts=err · ?exit=1
     feedback                      danh sách Nhận xét                        ?empty=1
     feedback/writing/<id>         kết quả Viết (f1 xong · f2 chờ · f3 hết lượt · f4 chưa có khoá · f5 lỗi · f6 quá ngắn · f7 cả đề)
                                                                             ?tab=task|coherence|lexical|grammar · ?view=model · ?card=1|v1 · ?checked=1 · ?answer=1 · ?quota=0
     feedback/speaking/<id>        kết quả Nói (g1 xong · g2 có câu không chấm · g3 chờ nhận giọng · g4 không câu nào · g5 chờ · g6 hết lượt · g7 lỗi)
                                                                             ?tab=fluency|vocab|pron|grammar · ?clean=1 · ?card=1&say=1
     impromptu · impromptu/run · impromptu/history   Impromptu            ?spin=done · ?set=1 · ?part=1|2|3 · ?empty=1
     mistakes                      Lỗi lặp Viết & Nói (tab của Nhật ký lỗi; S2 có thể nhúng bằng EP.s4Mistakes(A, q))
   Link tới màn của phân hệ khác: #/ielts/exam (Chế độ thi), #/ielts/grammar, #/ielts/plan, #/ielts/mock-tests?tab=reading|listening. */
(function () {
  'use strict';
  var ID = 's4-write-speak', UI = EP.ui, esc = UI.esc, ic = UI.ic;
  var A;                                   // API của khung, cập nhật ở mỗi lần được gọi
  var FRAME_Q = ['d', 't', 'shot', 'check', 'full'];

  // ─────────────────────────── Trạng thái giao diện (chỉ trong bộ nhớ; nháp bài viết lưu bằng A.store) ───────────────────────────
  var u = fresh();
  function fresh() {
    return { gt: false, topic: 'all', scope: null, sscope: null, p3: null,
      wsig: null, wtask: 1, wdlg: null,
      sp: null, micOk: false, prog: {},
      crit: 'task', mode: 'mark', open: { task: true }, rpart: 1, rcrit: 'fluency', rmode: 'orig', gtab: 'err',
      cards: {}, rwSig: null, rwAll: false, xp: {}, scrolled: null,
      imp: { part: 1, cat: 'all', topic: null, last: [], i: 0, st: 'ready', t: 0, notes: '', opener: false, spin: false, hint: false, runSig: null, tools: false },
      fb: 'all', timer: null };
  }
  function store() { return A.store(ID); }
  function sig(p, q) { return p.join('/') + '?' + Object.keys(q).filter(function (k) { return FRAME_Q.indexOf(k) < 0; }).sort().map(function (k) { return k + '=' + q[k]; }).join('&'); }
  function mmss(s) { s = Math.max(0, s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function band(b) { return Number(b).toFixed(1); }
  function wc(s) { return (String(s || '').match(/\S+/g) || []).filter(function (w) { return /[A-Za-z0-9À-ɏ]/.test(w); }).length; }
  function nowHM() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function norm(s) { return String(s).toLowerCase().replace(/\s+/g, ' '); }
  function page(title, right, body, cls) { return '<div class="page s4-page' + (cls ? ' ' + cls : '') + '">' + UI.pageTitle(title, right) + body + '</div>'; }
  function card(body, title, cls) { return UI.card(body, { title: title, cls: 's4-card' + (cls ? ' ' + cls : '') }); }
  // đường dẫn hiện tại (không kèm query), dùng để đổi tham số mà giữ chỗ
  function here(p, extra) { var s = '/' + p.join('/'); return s + (extra ? '?' + extra : ''); }
  function skillTabs(on) { return UI.skillTabs(on); }
  function sheet(title, body, o) {   // hộp thoại theo deep-link (không qua A.openDialog để mở thẳng bằng link)
    o = o || {};
    return '<div class="scrim" data-act="s4:' + (o.close || 'dlgclose') + '"></div><div class="bsheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
      '<div class="bshead">' + (o.closeLabel === null ? '<span class="lnkbtn ghost"></span>' : '<button type="button" class="lnkbtn" data-act="s4:' + (o.close || 'dlgclose') + '">' + (o.closeLabel || 'Đóng') + '</button>') +
      '<b>' + esc(title) + '</b><span class="lnkbtn ghost"></span></div><div class="bsbody">' + body + '</div></div>';
  }
  function tick(label, sub, on, act, data) {
    return '<button type="button" role="checkbox" aria-checked="' + !!on + '" class="s4-tick' + (on ? ' on' : '') + '" data-act="' + act + '"' + (data ? ' data-k="' + data + '"' : '') + '>' +
      '<span class="s4-box">' + (on ? ic('check', 14) : '') + '</span><span class="s4-tl"><b>' + label + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span></button>';
  }
  function pill(label, on, act, v) { return '<button type="button" class="s4-pill' + (on ? ' on' : '') + '" aria-pressed="' + !!on + '" data-act="' + act + '" data-v="' + esc(v) + '">' + label + '</button>'; }
  function pillLink(label, href) { return '<a class="s4-pill" href="' + href + '">' + label + '</a>'; }
  function infoBar(text, kind, icon) { return '<div class="s4-info ' + (kind || '') + '" role="' + (kind === 'bad' ? 'alert' : 'status') + '">' + (icon ? ic(icon, 16) : '') + '<span>' + text + '</span></div>'; }

  // ─────────────────────────── Dữ liệu mẫu: Viết ───────────────────────────
  var W_T1 = ['Line', 'Bar', 'Pie', 'Table', 'Map', 'Process', 'Mixed'], W_T1_GT = ['Thư'];
  var W_T2 = ['Opinion', 'Discussion', 'Problem–solution', 'Two-part', 'Advantages–disadvantages'];
  var W_DESC = {
    Line: 'Mô tả xu hướng theo thời gian', Bar: 'So sánh số liệu giữa các nhóm', Pie: 'Mô tả tỉ lệ phần trăm', Table: 'Chọn số liệu nổi bật từ bảng',
    Map: 'Mô tả thay đổi của một khu vực', Process: 'Mô tả các bước của quy trình', Mixed: 'Kết hợp hai biểu đồ', 'Thư': 'Formal · Semi-formal · Informal',
    Opinion: 'Đồng ý hay không đồng ý', Discussion: 'Thảo luận hai quan điểm', 'Problem–solution': 'Nêu vấn đề và giải pháp',
    'Two-part': 'Trả lời hai câu hỏi', 'Advantages–disadvantages': 'Lợi ích và hạn chế'
  };
  var W_TESTS = [
    { id: 'w1', name: 'Writing Test 1', kind: 'Academic', t1: 'Line', t2: 'Opinion', topic: 'Giáo dục', isNew: true },
    { id: 'w2', name: 'Writing Test 2', kind: 'Academic', t1: 'Map', t2: 'Discussion', topic: 'Đô thị', isNew: true },
    { id: 'w3', name: 'Writing Test 3', kind: 'General', t1: 'Thư', t1sub: 'Formal', t2: 'Problem–solution', topic: 'Công việc', isNew: true },
    { id: 'w4', name: 'Writing Test 4', kind: 'Academic', t1: 'Bar', t2: 'Advantages–disadvantages', topic: 'Công nghệ', done: true },
    { id: 'w5', name: 'Writing Test 5', kind: 'Academic', t1: 'Process', t2: 'Two-part', topic: 'Môi trường' },
    { id: 'w6', name: 'Writing Test 6', kind: 'General', t1: 'Thư', t1sub: 'Informal', t2: 'Opinion', topic: 'Đời sống' },
    { id: 'w7', name: 'Writing Test 7', kind: 'Academic', t1: 'Table', t2: 'Opinion', topic: 'Sức khoẻ' },
    { id: 'w9', name: 'Writing Test 9', kind: 'Academic', t1: 'Mixed', t2: 'Problem–solution', topic: 'Môi trường' },
    { id: 'w8', name: 'Writing Test 8', kind: 'Academic', t1: 'Pie', t2: 'Discussion', topic: 'Công nghệ', done: true }
  ];
  var W_TOPICS = ['Giáo dục', 'Đô thị', 'Công việc', 'Công nghệ', 'Môi trường', 'Đời sống', 'Sức khoẻ'];
  var W_PROMPT = {
    w1: {
      t1: { text: 'The graph below shows the percentage of households with internet access in three countries between 2000 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.',
        chart: { title: 'Households with internet access (%)', categories: ['2000', '2005', '2010', '2015', '2020'],
          series: [{ name: 'Country A', values: [10, 25, 45, 65, 80] }, { name: 'Country B', values: [5, 15, 30, 55, 75] }, { name: 'Country C', values: [20, 35, 50, 60, 68] }] } },
      t2: 'Some people think that university education should be free for all students. Others think that students should pay for it.\n\nTo what extent do you agree or disagree? Give reasons for your answer and include any relevant examples from your own knowledge or experience.'
    },
    w2: {
      t1: { text: 'The maps below show the centre of a town in 1995 and today.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.', map: true },
      t2: 'In many cities, people live in the centre. Others prefer living in the suburbs.\n\nDiscuss both views and give your own opinion.'
    },
    w3: {
      t1: { text: 'You recently bought a laptop from an online shop, but it stopped working after one week.\n\nWrite a letter to the manager of the shop. In your letter:\n• explain what the problem is\n• describe what happened when you contacted the shop\n• say what you would like the shop to do', letter: true },
      t2: 'Many people find it hard to balance work and family life.\n\nWhat are the causes of this problem? What can be done to solve it?'
    }
  };
  function prompt(id) { return W_PROMPT[id] || W_PROMPT.w1; }
  function wtest(id) { return W_TESTS.filter(function (x) { return x.id === id; })[0] || W_TESTS[0]; }
  var MIN = { 1: 150, 2: 250 }, FLOOR = { 1: 75, 2: 125 };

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
  var RW_MOCK, SENT_MOCK, SR_MOCK;
  var RW = {
    kind: 'Task 2', scope: 'Task 2 · luyện, không tính band', words: 138, cefr: 'B2',
    bands: { task: 6.5, coherence: 6.5, lexical: 6, grammar: 6, overall: 6.5 },
    sub: {
      task: [['Trả lời đúng đề', 7], ['Phát triển ý', 6], ['Nêu quan điểm', 7], ['Hình thức', 6]],
      coherence: [['Tổ chức bài', 7], ['Chia đoạn', 6], ['Từ nối', 6]],
      lexical: [['Vốn từ đa dạng', 6], ['Dùng từ chính xác', 6], ['Collocation', 5]],
      grammar: [['Đa dạng cấu trúc', 6], ['Chính xác', 5], ['Dấu câu', 7]]
    },
    comments: {
      task: 'Bạn trả lời đúng đề và nêu rõ quan điểm "đồng ý một phần". Ý chính hợp lý, nhưng chưa có ví dụ cụ thể để làm rõ.',
      coherence: 'Bài có mở bài, thân bài, kết bài rõ ràng. Từ nối còn đơn giản (Firstly, However, As a result); chưa chia thành 4 đoạn.',
      lexical: 'Từ vựng đủ dùng nhưng lặp "good", "a lot of". Có lỗi collocation: "spend money for".',
      grammar: 'Câu đơn và câu ghép khá đều. Lỗi chính: thiếu mạo từ (a/an) và chia động từ sai với chủ ngữ số ít.'
    },
    strengths: ['Nêu quan điểm rõ ngay mở bài', 'Có kết bài tóm lại ý'],
    focus: { crit: 'grammar', comment: 'Chia động từ theo chủ ngữ và thêm mạo từ a/an. Sửa hai lỗi này là tăng band nhanh nhất.' },
    improvement: [
      { title: 'Sửa lỗi mạo từ và chia động từ', detail: 'Đọc lại từng câu, kiểm tra chủ ngữ số ít/số nhiều và a/an trước danh từ đếm được.', priority: true },
      { title: 'Thêm một ví dụ cụ thể', detail: 'Ở thân bài 1, thêm ví dụ về một nước miễn học phí (vd Germany).' },
      { title: 'Thay "a lot of" và "good"', detail: 'Dùng "a significant number of", "beneficial", "advantageous".' }
    ],
    issues: [
      { crit: 'grammar', type: 'Subject–verb agreement', s: 1, quote: 'free education help', fix: 'free education helps', why: '"Free education" là chủ ngữ số ít, động từ cần thêm -s.' },
      { crit: 'grammar', type: 'Subject–verb agreement', s: 1, quote: 'it also have', fix: 'it also has', why: 'Chủ ngữ "it" số ít → "has".' },
      { crit: 'lexical', type: 'Word choice', s: 2, quote: 'a lot of', fix: 'a significant number of', why: '"a lot of" quá thân mật cho bài học thuật.' },
      { crit: 'grammar', type: 'Spelling / Form', s: 2, quote: 'can not', fix: 'cannot', why: 'Viết liền: "cannot".' },
      { crit: 'grammar', type: 'Article', s: 3, quote: 'have chance', fix: 'have a chance', why: '"chance" đếm được, cần mạo từ a.' },
      { crit: 'grammar', type: 'Article', s: 3, quote: 'get good job', fix: 'get a good job', why: '"job" đếm được số ít, cần mạo từ a.' },
      { crit: 'grammar', type: 'Subject–verb agreement', s: 4, quote: 'the government have', fix: 'the government has', why: '"government" là danh từ số ít trong bài này.' },
      { crit: 'lexical', type: 'Collocation', s: 4, quote: 'money for this', fix: 'money on this', why: 'Collocation đúng: "spend money on".' },
      { crit: 'grammar', type: 'Article', s: 7, quote: 'is good idea', fix: 'is a good idea', why: 'Cần mạo từ a trước "good idea".' },
      { crit: 'coherence', type: 'Paragraphing', s: 4, quote: 'However, the government', fix: 'Tách thành đoạn mới ở đây', why: 'Bài chỉ có 1 đoạn thân; chia 2 đoạn (ủng hộ / hạn chế) sẽ rõ ý hơn.' },
      { crit: 'task', type: 'Development', s: 3, quote: 'they will have chance to study', fix: 'Thêm ví dụ: In Germany, public universities charge almost no tuition…', why: 'Ý chính chưa có ví dụ minh hoạ.' }
    ],
    vocab: { A1: 20, A2: 30, B1: 30, B2: 15, C1: 5, C2: 0 },
    rephrase: [{ phrase: 'a lot of', count: 2, alt: ['a significant number of', 'plenty of'] }, { phrase: 'good', count: 3, alt: ['beneficial', 'advantageous'] }],
    outline: [
      { idea: 'Mở bài: nêu quan điểm đồng ý một phần', up: 'While free tuition widens access to higher education, it should not be applied without limits.' },
      { idea: 'Thân bài 1: học phí cao khiến học sinh nghèo bỏ học', up: 'High fees prevent talented students from low-income families from enrolling.' },
      { idea: 'Thân bài 2: ngân sách nhà nước có hạn', up: 'Public funds are limited and must also cover healthcare and infrastructure.' }
    ],
    improved: 'Nowadays, many people believe that the government should pay for university education. I partly agree with this view, because free education helps poor students but it also brings some problems.\n\nFirstly, a significant number of talented students from low-income families cannot afford tuition fees. If university is free, they will have a chance to study and secure a good job in the future. In Germany, for example, public universities charge almost no tuition, and enrolment among poorer families has risen.\n\nHowever, the government has to spend a huge amount of money on this. As a result, there might be less funding for hospitals and roads, which are equally important. In my opinion, students should pay a small part of the fee, so they will study more seriously.\n\nIn conclusion, free university is a good idea, but it must have a limit.',
    tip: 'Grammar'
  };
  RW_MOCK = RW; SENT_MOCK = SENT;
  var GRAMMAR_MAP = { 'Subject–verb agreement': 'Present simple', Article: 'Articles (a, an, the)' };
  var W_CRIT = [['task', 'Task'], ['coherence', 'Coherence'], ['lexical', 'Vocabulary'], ['grammar', 'Grammar']];
  var W_CRIT_L = { task: 'Task Achievement', coherence: 'Coherence & Cohesion', lexical: 'Lexical Resource', grammar: 'Grammar Range & Accuracy' };

  // ─────────────────────────── Dữ liệu mẫu: Nói ───────────────────────────
  var S_P1 = ['Bản thân & nơi ở', 'Học tập & công việc', 'Truyền thông & công nghệ', 'Thời gian rảnh', 'Mua sắm & tiền', 'Con người & dịp lễ', 'Thiên nhiên & thời tiết', 'Du lịch', 'Ăn uống', 'Thể thao & sức khoẻ', 'Đời sống hằng ngày'];
  var S_P2 = ['Sự kiện', 'Đồ vật', 'Địa điểm', 'Người', 'Hoạt động'];
  var S_P3 = [['Quan điểm', 'In my opinion… because… For example…'], ['Nguyên nhân', 'One main reason is… This is because…'], ['Tác động', 'This can lead to… As a result…'],
    ['Ưu–nhược', 'On the one hand… On the other hand…'], ['So sánh', 'Back then… whereas nowadays…'], ['Thay đổi', 'It has changed a lot. In the past… now…'],
    ['Dự đoán', 'I think it will… in the future, because…'], ['Giải pháp', 'One possible solution is… which would…']];
  var S_TESTS = [
    { id: 's1', name: 'Speaking Test 1', p1: 'Bản thân & nơi ở', p2: 'Địa điểm', p3: 'So sánh', isNew: true },
    { id: 's2', name: 'Speaking Test 2', p1: 'Học tập & công việc', p2: 'Người', p3: 'Nguyên nhân', isNew: true },
    { id: 's3', name: 'Speaking Test 3', p1: 'Du lịch', p2: 'Sự kiện', p3: 'Dự đoán', done: true },
    { id: 's4', name: 'Speaking Test 4', p1: 'Thời gian rảnh', p2: 'Hoạt động', p3: 'Ưu–nhược' },
    { id: 's5', name: 'Speaking Test 5', p1: 'Ăn uống', p2: 'Đồ vật', p3: 'Giải pháp' },
    { id: 's6', name: 'Speaking Test 6', p1: 'Truyền thông & công nghệ', p2: 'Sự kiện', p3: 'Tác động' }
  ];
  var S_EX = {
    judge: { 1: 'Now I’d like to ask you some questions about yourself.', 2: 'Now I’m going to give you a topic. You have one minute to prepare.', 3: 'We’ve been talking about a place you know. Now let’s talk about it in a more general way.' },
    p1: [{ topic: 'Hometown', qs: ['Where is your hometown?', 'What do you like most about your hometown?', 'Is it a good place for young people?'] },
      { topic: 'Studies', qs: ['Do you work or are you a student?', 'Why did you choose that subject?', 'What do you hope to do in the future?'] }],
    p2: { title: 'Describe a place you visited that you really liked.', say: ['where it is', 'when you went there', 'what you did there', 'and explain why you liked it'] },
    p3: ['Why do people like to travel to other countries?', 'How has tourism changed in your country in the last 20 years?', 'What are the advantages and disadvantages of mass tourism?', 'Do you think people will travel more or less in the future?']
  };
  var S_MAX = { 1: 30, 2: 120, 3: 60 };
  var SR = {
    cefr: 'B2', parts: '3/3',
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
      pronunciation: 'Ước lượng từ lời bạn nói (chưa dùng âm thanh). Chú ý trọng âm của vài từ 3 âm tiết.'
    },
    strengths: ['Trả lời đúng ý câu hỏi', 'Tốc độ nói ổn định ở Part 1'],
    focus: { crit: 'grammar', comment: 'Ở câu 3, dùng thì quá khứ đơn khi kể về chuyến đi.' },
    improvement: [
      { title: 'Chia thì quá khứ khi kể', detail: 'Ở câu 3 bạn nói "I go there last year". Sửa thành "I went there last year".', priority: true },
      { title: 'Giảm từ đệm', detail: 'Ở câu 1 và 3, thay "uh" bằng một khoảng lặng ngắn.' },
      { title: 'Mở rộng ý ở Part 3', detail: 'Ở câu 4, thêm 1 ví dụ sau lý do (vd "For example, …").' }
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
      { crit: 'grammar', type: 'Past tense', a: 3, quote: 'I go there last year', fix: 'I went there last year', why: '"last year" → quá khứ đơn.' },
      { crit: 'grammar', type: 'Present vs past', a: 3, quote: 'the scenery is beautiful', fix: 'the scenery was beautiful', why: 'Đang kể chuyện đã qua, giữ thì quá khứ.' },
      { crit: 'pronunciation', type: 'Word stress', a: 1, quote: 'university', fix: 'u-ni-VER-si-ty', why: 'Nhấn âm thứ 3.', ipa: '/ˌjuːnɪˈvɜːsəti/' },
      { crit: 'pronunciation', type: 'Missing ending sound', a: 2, quote: 'friendly', fix: 'Đọc rõ âm /d/ trước "ly"', why: 'Bạn bỏ âm cuối của "friend".', ipa: '/ˈfrendli/' },
      { crit: 'pronunciation', type: 'Sound substitution', a: 3, quote: 'the weather', fix: 'Đưa đầu lưỡi giữa răng cho /ð/', why: 'Bạn đọc /ð/ như /d/.', ipa: '/ðə ˈweðə/' },
      { crit: 'pronunciation', type: 'Intonation', a: 4, quote: 'new people', fix: 'Xuống giọng ở cuối câu trần thuật', why: 'Giọng lên ở cuối câu, nghe như câu hỏi.' }
    ],
    vocab: { A1: 25, A2: 35, B1: 25, B2: 12, C1: 3, C2: 0 },
    rephrase: [{ phrase: 'very good', count: 3, alt: ['excellent', 'outstanding'] }, { phrase: 'a lot of', count: 2, alt: ['plenty of', 'a great deal of'] }],
    tip: 'Grammar'
  };
  SR_MOCK = SR;
  var S_CRIT = [['fluency', 'Fluency'], ['lexical', 'Vocabulary'], ['pronunciation', 'Pronunciation'], ['grammar', 'Grammar']];
  var S_CRIT_L = { fluency: 'Fluency & Coherence', lexical: 'Lexical Resource', grammar: 'Grammar Range & Accuracy', pronunciation: 'Pronunciation' };

  // ═══════════════════════════ F1 · Chọn đề Viết ═══════════════════════════
  function randomWriting(kind) { var l = W_TESTS.filter(function (t) { return t.kind === kind && !t.done; }); return (l[0] || W_TESTS[0]).id; }
  function testCard(t, href, kindIcon, sub1, sub2, prog) {
    return '<a class="card s4-test" href="' + href + '"><span class="s4-tk ' + (kindIcon === 'mic' ? 'sk-s' : 'sk-w') + '">' + ic(kindIcon, 20) + '</span><span class="s4-tb"><b>' + t.name + '</b>' +
      '<span class="hint">' + sub1 + '</span><span class="hint">' + sub2 + '</span>' +
      '<span class="s4-tags">' + (t.isNew ? UI.chip('Mới') : '') + (t.done ? UI.chip('Đã làm', 'ok') : '') + (prog || '') + '</span></span></a>';
  }
  function writeList(q) {
    if (q.gt) u.gt = q.gt === '1';
    var kind = u.gt ? 'General' : 'Academic', by = q.by === 'type', qa = q.quota ? '&quota=' + q.quota : '';
    var body = '<div class="s4-bar">' + skillTabs('writing') + UI.seg([['Academic', 'Academic'], ['General', 'General']], kind, 's4:kind') + '</div>';
    if (q.quota === '0') body += UI.note('Hết lượt AI hôm nay — bài sẽ được chấm vào ngày mai. Bạn vẫn làm và nộp được.', 'warn');
    body += '<div class="s4-bar"><span class="seg" role="radiogroup" aria-label="Cách chọn">' +
      '<a role="radio" aria-checked="' + !by + '" class="segb' + (!by ? ' on' : '') + '" href="#/ielts/writing' + (qa ? '?' + qa.slice(1) : '') + '">Theo chủ đề</a>' +
      '<a role="radio" aria-checked="' + by + '" class="segb' + (by ? ' on' : '') + '" href="#/ielts/writing?by=type' + qa + '">Theo dạng</a></span>' +
      UI.btn('Đề ngẫu nhiên', { kind: 'out', icon: 'redo', href: '#/ielts/writing?pick=' + randomWriting(kind) + qa }) + '</div>';
    body += by ? writeByType(kind, qa) : writeByTopic(kind, q, qa);
    return page('Đề thi thử', UI.btn('Chế độ thi', { kind: 'pri', sm: true, href: '#/ielts/exam' }), body);
  }
  function writeByTopic(kind, q, qa) {
    var list = W_TESTS.filter(function (t) { return t.kind === kind && (u.topic === 'all' || t.topic === u.topic); });
    if (q.empty === '1') list = [];
    var chips = '<div class="s4-pills" role="group" aria-label="Chủ đề">' + [['all', 'Tất cả']].concat(W_TOPICS.map(function (x) { return [x, x]; })).map(function (i) { return pill(i[1], u.topic === i[0], 's4:topic', i[0]); }).join('') + '</div>';
    if (!list.length) return chips + UI.card(UI.empty({ icon: 'book', title: 'Chưa có đề cho bộ lọc này', action: UI.btn('Xoá bộ lọc', { kind: 'out', act: 's4:topic', data: { v: 'all' } }) }), { cls: 's4-card' });
    return chips + '<div class="s4-grid">' + list.map(function (t) {
      return testCard(t, '#/ielts/writing?pick=' + t.id + qa, 'note', '2 task · 60 phút', t.t1 + (t.t1sub ? ' (' + t.t1sub + ')' : '') + ' · ' + t.t2);
    }).join('') + '</div>';
  }
  function writeByType(kind, qa) {
    var t1 = W_T1.concat(kind === 'General' ? W_T1_GT : []);
    function group(title, types, which) {
      return card(types.map(function (ty) {
        var all = W_TESTS.filter(function (t) { return t.kind === kind && t[which] === ty; });
        var done = all.filter(function (t) { return t.done; }).length, next = all.filter(function (t) { return !t.done; })[0] || all[0];
        if (!next) return '';
        return '<div class="s4-trow"><div><b>' + ty + '</b><span class="hint">' + W_DESC[ty] + ' · đã làm ' + done + ' / ' + all.length + '</span></div>' +
          UI.btn('Luyện một đề mới', { kind: 'out', sm: true, href: '#/ielts/writing?pick=' + next.id + qa }) + '</div>';
      }).join(''), title);
    }
    return '<div class="s4-cols">' + group('Task 1', t1, 't1') + group('Task 2', W_T2, 't2') + '</div>';
  }
  function writePick(id) {
    var t = wtest(id);
    if (u.pickId !== 'w:' + id) { u.pickId = 'w:' + id; u.scope = null; }
    var sel = u.scope || { 1: true, 2: true }, full = sel[1] && sel[2], any = sel[1] || sel[2];
    var info = full ? infoBar('Đề đầy đủ — 2 task · 60 phút · tính vào band', 'ok') : any ? infoBar('Luyện 1 phần. Lưu dưới dạng bài luyện (không tính band).') : infoBar('Chọn ít nhất 1 task', 'bad');
    var go = '#/ielts/writing/' + id + (full ? '' : '?task=' + (sel[1] ? 1 : 2));
    return sheet(t.name, '<p class="hint">' + t.kind + ' · ' + t.t1 + ' + ' + t.t2 + '</p>' +
      tick('Task 1', 'Tối thiểu 150 từ · 20 phút', sel[1], 's4:scope', '1') + tick('Task 2', 'Tối thiểu 250 từ · 40 phút', sel[2], 's4:scope', '2') + info +
      '<div class="s4-dact">' + UI.btn('Huỷ', { kind: 'out', act: 's4:closepick' }) + (any ? UI.btn(full ? 'Bắt đầu' : 'Luyện 1 phần', { kind: 'pri', href: go }) : UI.btn('Bắt đầu', { kind: 'pri', disabled: true })) + '</div>', { close: 'closepick' });
  }

  // ═══════════════════════════ F2 · Màn Viết ═══════════════════════════
  function chartSvg(c) {
    var W = 460, H = 240, L = 44, B = 36, Tp = 16, R = 24, pw = W - L - R, ph = H - B - Tp, max = 0;
    c.series.forEach(function (s) { s.values.forEach(function (v) { max = Math.max(max, v); }); });
    max = Math.ceil(max / 20) * 20;
    var n = c.categories.length, x = function (i) { return L + pw * i / (n - 1); }, y = function (v) { return Tp + ph - ph * v / max; }, g = '';
    for (var k = 0; k <= max; k += max / 4) g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(k) + '" y2="' + y(k) + '" class="s4-gl"/><text x="' + (L - 6) + '" y="' + (y(k) + 4) + '" text-anchor="end" class="s4-tx">' + k + '</text>';
    c.categories.forEach(function (t, i) { g += '<text x="' + x(i) + '" y="' + (H - B + 16) + '" text-anchor="middle" class="s4-tx">' + t + '</text>'; });
    var s = '';
    c.series.forEach(function (se, si) {
      s += '<polyline points="' + se.values.map(function (v, i) { return x(i) + ',' + y(v); }).join(' ') + '" class="s4-ln s4-c' + si + '"/>' +
        se.values.map(function (v, i) { return '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="3" class="s4-pt s4-c' + si + '"/>'; }).join('');
    });
    var lg = c.series.map(function (se, si) { return '<span class="s4-lg"><i class="s4-c' + si + '"></i>' + se.name + '</span>'; }).join('');
    return '<figure class="s4-chart"><figcaption>' + c.title + '</figcaption><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(c.title) + '">' + g + s + '</svg><div class="s4-legend">' + lg + '</div></figure>';
  }
  function mapSvg() {
    function panel(x, title, items) { return '<g transform="translate(' + x + ',0)"><rect x="0" y="22" width="200" height="150" rx="8" class="s4-mbox"/><text x="100" y="16" text-anchor="middle" class="s4-tx">' + title + '</text>' + items + '</g>'; }
    var a = '<rect x="70" y="70" width="60" height="50" class="s4-m1"/><text x="100" y="100" text-anchor="middle" class="s4-tx">Market</text><rect x="70" y="30" width="60" height="28" class="s4-m2"/><text x="100" y="48" text-anchor="middle" class="s4-tx">Library</text><rect x="140" y="80" width="50" height="40" class="s4-m3"/><text x="165" y="104" text-anchor="middle" class="s4-tx">Car park</text>';
    var b = '<circle cx="100" cy="95" r="26" class="s4-m1"/><text x="100" y="99" text-anchor="middle" class="s4-tx">Fountain</text><rect x="60" y="30" width="80" height="28" class="s4-m2"/><text x="100" y="48" text-anchor="middle" class="s4-tx">Shopping centre</text><rect x="140" y="125" width="50" height="35" class="s4-m3"/><text x="165" y="147" text-anchor="middle" class="s4-tx">Bus station</text>';
    return '<figure class="s4-chart"><figcaption>Town centre: 1995 and today</figcaption><svg viewBox="0 0 440 180" role="img" aria-label="Maps of a town centre in 1995 and today">' + panel(0, '1995', a) + panel(230, 'Today', b) + '</svg></figure>';
  }
  function promptHtml(id, task) {
    var p = prompt(id), meta = '<p class="s4-tmeta">Tối thiểu ' + MIN[task] + ' từ · ' + (task === 1 ? 20 : 40) + ' phút</p>';
    if (task === 2) return '<h2>Writing Task 2</h2>' + meta + p.t2.split('\n\n').map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '<p class="hint">Write at least 250 words.</p>';
    var fig = p.t1.chart ? chartFig(p.t1.chart) : p.t1.map ? mapSvg() : '';
    return '<h2>Writing Task 1</h2>' + meta + p.t1.text.split('\n\n').map(function (x) { return '<p class="s4-pre">' + esc(x) + '</p>'; }).join('') + fig + '<p class="hint">Write at least 150 words.</p>';
  }
  function draftGet() { return store().get('draft', {}); }
  function wRemain(id, task, whole) {
    u.wstart = u.wstart || {}; var key = id + (whole ? 'W' : task), t0 = u.wstart[key] || (u.wstart[key] = Date.now());
    return (whole ? 3600 : task === 1 ? 1200 : 2400) - Math.floor((Date.now() - t0) / 1000);
  }
  function timerHtml(sec) { return sec >= 0 ? UI.timer(sec) : '<span class="timer dng">' + ic('clock', 16) + '−' + mmss(-sec) + '</span>'; }
  function writeScreen(id, q, p) {
    var whole = !q.task, base = id + '|' + (q.task || '') + '|' + (q.time || '') + '|' + (q.short || '') + '|' + (q.offline || ''), s = sig(p, q);
    if (u.wbase !== base) { u.wbase = base; u.wtask = 1; }
    if (u.wsig !== s) { u.wsig = s; u.wdlg = q.submit === '1' ? 'submit' : q.exit === '1' ? 'exit' : null; }
    var task = whole ? u.wtask : +q.task, text = draftGet()[id + ':' + task] || '';
    if (q.short === '1' && !text) text = 'Some people think free university is good. I agree with this because many students are poor and cannot pay. The government should help them study.';
    var n = wc(text), over = q.time === 'over', low = q.time === 'low', realT = RL.ok && W_TESTS.some(function (t) { return t.id === id; }), neg = 0;
    var sec = low ? 278 : whole ? 3492 : task === 1 ? 1160 : 2350;
    if (realT && !q.time) { sec = wRemain(id, task, whole); if (sec < 0) { neg = -sec; over = true; sec = 0; } }
    var tip = task === 1 ? 'Lập dàn ý 3\' · viết 15\' · soát 2\'' : 'Lập dàn ý 5\' · viết 30\' · soát 5\'';
    var warn = n < MIN[task] ? '<span class="s4-warn">Dưới số từ tối thiểu sẽ bị trừ điểm</span>' : '';
    var short = n > 0 && n < FLOOR[task] ? infoBar('Bài quá ngắn để chấm (cần ít nhất ' + FLOOR[task] + ' từ)', 'bad', 'alert') : '';
    var status = q.offline === '1' ? '<span class="s4-save bad">' + ic('wifioff', 14) + 'Chưa lưu — đang thử lại · giữ bản trên máy</span>' : '<span class="s4-save" id="s4-save">Đã tự lưu 09:41</span>';
    var body = '<div class="s4-split"><section class="s4-left" aria-label="Đề bài">' + promptHtml(id, task) + '<p class="s4-tip">' + tip + '</p></section>' +
      '<section class="s4-right" aria-label="Bài viết"><textarea id="s4-ta" class="s4-ta" data-id="' + id + '" data-task="' + task + '" placeholder="Bắt đầu viết bài của bạn…" aria-label="Bài viết Task ' + task + '">' + esc(text) + '</textarea>' +
      short + (over ? infoBar('Hết giờ — bạn vẫn viết tiếp được. Đồng hồ đếm âm.', 'warn', 'clock') : '') +
      '<div class="s4-foot"><span id="s4-wc" class="s4-wc">' + n + ' / ' + MIN[task] + ' từ</span>' + warn + status + UI.btn('Cần trợ giúp?', { kind: 'ghost', sm: true, icon: 'sparkles', act: 's4:tutor', data: { v: 'write' } }) + '</div></section></div>';
    var html = UI.examFrame({ back: q.from === 'road' ? { label: 'Lộ trình', href: '#/ielts/plan', act: 'r:exit' } : { label: 'Danh sách', href: '#/ielts/writing', act: 's4:wexit' }, title: whole ? 'Viết' : 'Viết · Task ' + task,
      seg: whole ? { items: [['1', 'Task 1'], ['2', 'Task 2']], on: String(task), act: 's4:wtask' } : null, timer: over ? 0 : sec,
      primary: { label: 'Nộp bài', act: 's4:wsubmit', data: { id: id } }, body: body });
    if (over) html = html.replace(/<span class="timer[^"]*">.*?<\/span>/, '<span class="timer dng">' + ic('clock', 16) + '−' + (neg ? mmss(neg) : '0:42') + '</span>');
    return html;
  }
  function writeDialog(p) {
    var id = p[2];
    if (u.wdlg === 'submit') return sheet('Nộp bài', '<p>Task 2 còn trống — vẫn nộp?</p><div class="s4-dact">' + UI.btn('Quay lại viết', { kind: 'out', act: 's4:dlgclose' }) + UI.btn('Vẫn nộp', { kind: 'pri', act: 's4:wforce' }) + '</div>', { closeLabel: null });
    if (u.wdlg === 'exit') return sheet('Thoát', '<p>Lưu nháp và thoát?</p><p class="hint">Lần sau mở lại, chữ và giờ còn lại được khôi phục.</p><div class="s4-dact">' + UI.btn('Ở lại', { kind: 'out', act: 's4:dlgclose' }) + UI.btn('Lưu và thoát', { kind: 'pri', href: '#/ielts/writing' }) + '</div>', { closeLabel: null });
    return '';
  }

  // ═══════════════════════════ F3 · Kết quả Viết ═══════════════════════════
  var W_JOBS = { f2: 'wait', f3: 'quota', f4: 'nokey', f5: 'err', f6: 'short', f7: 'whole' };
  function backLink() { return '<a class="s4-back" href="#/ielts/feedback">' + ic('chevl', 16) + 'Nhận xét</a>'; }
  function state(icon, h, hint, extra, cls) {
    return '<div class="card s4-state ' + (cls || '') + '" role="' + (cls === 'err' ? 'alert' : 'status') + '">' + ic(icon, 40) + '<h2>' + h + '</h2>' + (hint ? '<p class="desc">' + hint + '</p>' : '') + (extra || '') + '</div>';
  }
  function mySubmission() { return card('<p class="s4-essay">' + esc(SENT.join(' ')) + '</p>', 'Bài của bạn'); }
  function writeResult(id, q, p) {
    if (/^r-/.test(id)) return realWriteResult(id, q, p);
    RW = RW_MOCK; SENT = SENT_MOCK;
    var s = sig(p, q);
    if (u.rsig !== s) {
      u.rsig = s;
      var tb = q.tab === 'vocab' ? 'lexical' : q.tab; if (tb && W_CRIT_L[tb]) u.crit = tb;
      if (q.view) u.mode = q.view;
    }
    var job = W_JOBS[id] || 'done', top = backLink();
    if (job === 'wait') return page('Kết quả Viết', '', top + state('clock', 'Đang chấm…', 'Trang tự cập nhật mỗi 15 giây. Bạn có thể xem bài đã nộp bên dưới.', UI.loading()) + mySubmission());
    if (job === 'quota') return page('Kết quả Viết', '', top + state('alert', 'Hết lượt AI hôm nay — bài sẽ được chấm vào ngày mai', 'Bài đã lưu. Bạn vẫn xem được bài.') + mySubmission());
    if (job === 'nokey') return page('Kết quả Viết', '', top + state('alert', 'Chưa cấu hình AI', 'Thêm khoá AI ở Cài đặt → Quản trị để chấm bài. Bài đã lưu.', UI.btn('Mở Cài đặt', { kind: 'out', href: '#/settings' })) + mySubmission());
    if (job === 'err') return page('Kết quả Viết', '', top + state('alert', 'Chấm lỗi: AI trả kết quả sai định dạng', '', UI.btn('Chấm lại', { kind: 'pri', icon: 'redo', act: 's4:regrade', data: { to: 'f2' } }), 'err') + mySubmission());
    if (job === 'short') return page('Kết quả Viết', '', top + state('alert', 'Bài quá ngắn để chấm', 'Task 2 cần ít nhất 125 từ. Bài của bạn có 96 từ.', UI.btn('Làm lại', { kind: 'out', href: '#/ielts/writing' })));
    var whole = job === 'whole';
    return page('Kết quả Viết', '', top + bandCardW(whole) + twoCols(RW) + criteriaCard(RW, W_CRIT, W_CRIT_L, 'w') + targetCard(RW) + detailW() + rewrite('w', q) + tipCard(RW.tip, 'write'));
  }

  // ── Kết quả thật ──
  function roadBtn(q) { return q.from === 'road' ? '<div class="s4-dact">' + UI.btn('Về Lộ trình', { kind: 'pri', icon: 'check', act: 'r:finish' }) + '</div>' : ''; }
  function notFound() { return page('Kết quả', '', backLink() + state('search', 'Không tìm thấy bài', 'Bài này không còn hoặc không phải của bạn.', UI.btn('Về danh sách', { kind: 'pri', href: '#/ielts/feedback' }))); }
  function realWriteResult(sid, q, p) {
    var sub = subById(sid.slice(2)), top = backLink();
    if (!sub) return notFound();
    var tasks = sub.tasks, mt = tasks[tasks.length - 1], text = sub.texts[mt];
    RW = RW_MOCK; SENT = sentencesOf(text);
    if (sub.state === 'wait') return page('Kết quả Viết', '', top + state('clock', 'Đang chấm…', 'AI đang đọc bài của bạn, vài giây nữa là xong.', UI.loading()) + mySubmission());
    var sg = sig(p, q); if (u.rsig !== sg) { u.rsig = sg; u.cards = {}; u.rwSig = null; var tb = q.tab === 'vocab' ? 'lexical' : q.tab; if (tb && W_CRIT_L[tb]) u.crit = tb; if (q.view) u.mode = q.view; }
    RW = genRW(sub, text, mt, sub.fb[mt]);
    var whole = tasks.length === 2;
    if (whole) RW.whole = { t1: sub.fb[1].band, t2: sub.fb[2].band, band: sub.band };
    RW.scope = whole ? 'Đề đầy đủ · tính band' : RW.scope;
    var test = W_TESTS.filter(function (t) { return t.id === sub.test; })[0];
    return page('Kết quả Viết', '', top + '<p class="hint">' + esc(test ? test.name : sub.test) + ' · ' + (whole ? 'Task 1 + 2' : 'Task ' + mt) + ' · ' + sub.date + (sub.xp ? ' · +' + sub.xp + ' XP' : '') + '</p>' +
      bandCardW(whole) + twoCols(RW) + criteriaCard(RW, W_CRIT, W_CRIT_L, 'w') + targetCard(RW) + detailW() + rewrite('w', q) + tipCard(RW.tip, 'write') + roadBtn(q));
  }
  function realSpeakResult(sid, q, p) {
    var sub = subById(sid.slice(3)), top = backLink();
    if (!sub) return notFound();
    SR = SR_MOCK;
    if (sub.state === 'wait') return page('Kết quả Nói', '', top + state('clock', 'Đang chấm…', 'AI đang nghe lại câu trả lời của bạn.', UI.loading()));
    if (sub.state === 'none') return page('Kết quả Nói', '', top + state('alert', 'Không có câu nào đủ để chấm', 'Các câu đều im lặng hoặc bị bỏ qua. Hãy làm lại bài.', UI.btn('Làm một đề', { kind: 'pri', href: '#/ielts/speaking' })));
    var sg = sig(p, q); if (u.ssig !== sg) { u.ssig = sg; u.cards = {}; u.rwSig = null; var m = { fluency: 'fluency', vocab: 'lexical', pron: 'pronunciation', grammar: 'grammar' }[q.tab]; if (m) u.rcrit = m; }
    SR = genSR(sub, sub.fb);
    var test = S_TESTS.filter(function (t) { return t.id === sub.test; })[0];
    return page('Kết quả Nói', '', top + '<p class="hint">' + esc(test ? test.name : sub.test === 'impromptu' ? 'Nói ngay' : sub.test) + ' · ' + sub.date + (sub.xp ? ' · +' + sub.xp + ' XP' : '') + '</p>' +
      bandCardS(SR.parts) + twoCols(SR, S_CRIT_L) + criteriaCard(SR, S_CRIT, S_CRIT_L, 's') + targetCard(SR) + detailS(SR.answers, q) + rewrite('s', q) + tipCard(SR.tip, 'speak') + roadBtn(q));
  }
  function bandCardW(whole) {
    var b = RW.bands, cells = W_CRIT.map(function (c) { return '<div class="s4-cell"><small>' + c[1] + '</small><b>' + band(b[c[0]]) + '</b></div>'; }).join('');
    var wi = RW.whole || { t1: 6.0, t2: 6.5, band: 6.5 };
    var wholeRow = whole ? '<div class="s4-wb"><span>Task 1 <b>' + band(wi.t1) + '</b></span><span>Task 2 <b>' + band(wi.t2) + '</b></span><span class="hint">Band Viết = làm tròn (Task 1 + 2 × Task 2) / 3</span></div>' : '';
    return '<section class="card s4-band"><div class="s4-bnum"><small>' + (whole ? 'VIẾT · CẢ ĐỀ' : 'TASK 2') + '</small><b>' + (whole ? band(wi.band) : band(b.overall)) + '</b></div>' +
      '<div class="s4-bmeta"><div class="s4-tags">' + UI.chip('CEFR ' + RW.cefr) + UI.chip(RW.words + ' từ', 'mut') + UI.chip(whole ? 'Đề đầy đủ · tính band' : RW.scope, 'mut') + '</div><div class="s4-cells">' + cells + '</div>' + wholeRow + '</div></section>';
  }
  function twoCols(R, labels) {
    return '<div class="s4-two">' + card('<ul class="s4-ul">' + R.strengths.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>', 'Mạnh nhất') +
      card('<p><b>' + (labels || W_CRIT_L)[R.focus.crit] + '.</b> ' + R.focus.comment + '</p>', 'Tập trung tiếp theo') + '</div>';
  }
  function criteriaCard(R, crits, labels, pre) {
    return card(crits.map(function (c) {
      var k = c[0], o = u.open[pre + k];
      return '<div class="s4-crit"><button type="button" class="s4-ch" aria-expanded="' + !!o + '" data-act="s4:open" data-v="' + pre + k + '"><span>' + labels[k] + '</span><b>' + band(R.bands[k]) + '</b>' + ic('chevd', 16) + '</button>' +
        (o ? '<div class="s4-cb"><p>' + R.comments[k] + '</p><ul class="s4-subs">' + R.sub[k].map(function (x) { return '<li><span>' + x[0] + '</span><b>' + x[1] + '</b></li>'; }).join('') + '</ul><p class="hint">Điểm thành phần chỉ để tham khảo.</p></div>' : '') + '</div>';
    }).join(''), '4 tiêu chí');
  }
  function targetCard(R) {
    var items = R.improvement.slice().sort(function (a, b) { return (b.priority ? 1 : 0) - (a.priority ? 1 : 0); });
    return card('<ol class="s4-todo">' + items.map(function (i) { return '<li' + (i.priority ? ' class="pri"' : '') + '><b>' + i.title + '</b>' + (i.priority ? UI.chip('Ưu tiên', 'warn') : '') + '<span class="hint">' + i.detail + '</span></li>'; }).join('') + '</ol>', 'Hướng tới Band ' + band(R.bands.overall + 0.5));
  }
  function tipCard(tip, kind) {
    return '<section class="card s4-tipcard"><p>Tiêu chí kéo band xuống nhiều nhất: <b>' + tip + '</b></p><span class="s4-tipb">' + UI.btn('Hỏi gia sư', { kind: 'out', icon: 'sparkles', act: 's4:tutor', data: { v: kind } }) + UI.btn('Đến đường học', { kind: 'pri', href: '#/ielts/plan' }) + '</span></section>';
  }
  function detailW() {
    var R = RW, crit = u.crit, modes = [['orig', 'Bản gốc'], ['mark', 'Nhận xét'], ['up', 'Viết lại band +1'], ['out', 'Dàn ý của tôi'], ['model', 'Bài mẫu band 9']];
    var issues = R.issues.filter(function (i) { return i.crit === crit; }), left;
    if (u.mode === 'orig') left = '<p class="s4-essay">' + esc(SENT.join(' ')) + '</p>';
    else if (u.mode === 'mark') {
      left = '<p class="s4-essay">' + SENT.map(function (s, si) {
        var out = esc(s);
        issues.filter(function (i) { return i.s === si; }).forEach(function (i) { out = out.replace(esc(i.quote), '<mark class="s4-mk">' + esc(i.quote) + '<sup>' + (issues.indexOf(i) + 1) + '</sup></mark>'); });
        return out;
      }).join(' ') + '</p>';
    } else if (u.mode === 'up') left = R.improved.split('\n\n').map(function (x) { return '<p class="s4-essay">' + esc(x) + '</p>'; }).join('');
    else if (u.mode === 'out') left = '<ol class="s4-outline">' + R.outline.map(function (o) { return '<li><b>' + o.idea + '</b><span class="hint">Nâng cấp</span>' + esc(o.up) + '</li>'; }).join('') + '</ol>';
    else left = UI.empty({ icon: 'book', title: 'Đề này chưa có bài mẫu' });
    var right = '<div class="s4-rhead"><b>' + band(R.bands[crit]) + '</b><p>' + R.comments[crit] + '</p></div>';
    if (crit === 'lexical') right += vocabBlock(R);
    right += '<h3>Lỗi (' + issues.length + ')</h3>' + (issues.length ? issues.map(function (i, k) {
      var g = GRAMMAR_MAP[i.type];
      return '<div class="s4-issue"><span class="s4-n">' + (k + 1) + '</span><div><div><del>' + esc(i.quote) + '</del> → <ins>' + esc(i.fix) + '</ins></div><span class="hint">' + i.type + ' · ' + i.why + '</span>' +
        (g && crit === 'grammar' ? '<a class="chip ok" href="#/ielts/grammar">Bài ngữ pháp: ' + g + '</a>' : '') + '</div></div>';
    }).join('') : '<p class="desc">Không có lỗi ở tiêu chí này.</p>');
    return card('<div class="s4-tabs" role="tablist">' + W_CRIT.map(function (c) { return '<button type="button" role="tab" class="s4-tab' + (crit === c[0] ? ' on' : '') + '" aria-selected="' + (crit === c[0]) + '" data-act="s4:crit" data-v="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      '<div class="s4-scrollx">' + UI.seg(modes, u.mode, 's4:mode') + '</div><div class="s4-dgrid"><div class="s4-dl">' + left + '</div><div class="s4-dr">' + right + '</div></div>', 'Phản hồi chi tiết');
  }
  function vocabBlock(R) {
    return '<h3>Phân bố từ A1–C2</h3><div class="s4-dist">' + Object.keys(R.vocab).map(function (k) { return '<span class="s4-d"><i style="height:' + (R.vocab[k] * 2 + 2) + 'px"></i><small>' + k + '</small><b>' + R.vocab[k] + '%</b></span>'; }).join('') + '</div>' +
      '<h3>Cụm dùng lặp</h3>' + R.rephrase.map(function (r) { return '<div class="s4-rep"><b>' + r.phrase + '</b> × ' + r.count + '<div class="s4-pills">' + r.alt.map(function (a) { return '<button type="button" class="s4-pill" data-act="s4:savewords" data-v="' + esc(a) + '">+ ' + a + '</button>'; }).join('') + '</div></div>'; }).join('');
  }

  // ═══════════════════════════ F1 · Chọn đề Nói ═══════════════════════════
  function speakLink(key, v) { var t = S_TESTS.filter(function (x) { return x[key] === v; })[0] || S_TESTS[0]; return '#/ielts/speaking?pick=' + t.id; }
  function speakList() {
    var rnd = S_TESTS.filter(function (t) { return !t.done; })[0];
    var body = '<div class="s4-bar">' + skillTabs('speaking') + UI.btn('Đề ngẫu nhiên', { kind: 'out', icon: 'redo', href: '#/ielts/speaking?pick=' + rnd.id }) + '</div>';
    body += '<div class="s4-grid">' + S_TESTS.map(function (t) {
      return testCard(t, '#/ielts/speaking?pick=' + t.id, 'mic', '3 part · khoảng 14 phút', 'P1 ' + t.p1 + ' · P2 ' + t.p2 + ' · P3 ' + t.p3,
        u.prog[t.id] ? UI.chip('Tiếp tục · ' + u.prog[t.id] + ' câu đã ghi', 'warn') : '');
    }).join('') + '</div>';
    body += '<div class="s4-cols">' +
      card('<div class="s4-pills">' + S_P1.map(function (x) { return pillLink(x, speakLink('p1', x)); }).join('') + '</div>', 'Part 1 · 11 chủ đề') +
      card('<div class="s4-pills">' + S_P2.map(function (x) { return pillLink(x, speakLink('p2', x)); }).join('') + '</div>', 'Part 2 · 5 loại cue card') + '</div>';
    var sel = S_P3.filter(function (x) { return x[0] === u.p3; })[0];
    body += card('<div class="s4-pills" role="group" aria-label="Dạng câu Part 3">' + S_P3.map(function (x) { return pill(x[0], u.p3 === x[0], 's4:sp-p3', x[0]); }).join('') + '</div>' +
      (sel ? infoBar('<b>' + sel[0] + ':</b> ' + sel[1] + ' <a class="lnk" href="' + speakLink('p3', sel[0]) + '">Luyện dạng này</a>', 'ok') : '<p class="hint">Chọn một dạng để xem khung trả lời gợi ý.</p>'), 'Part 3 · 8 dạng câu');
    return page('Đề thi thử', UI.btn('Chế độ thi', { kind: 'pri', sm: true, href: '#/ielts/exam' }), body);
  }
  function speakPick(id) {
    var t = S_TESTS.filter(function (x) { return x.id === id; })[0]; if (!t) return '';
    if (u.pickId !== 's:' + id) { u.pickId = 's:' + id; u.sscope = null; }
    var sel = u.sscope || { 1: true, 2: true, 3: true }, n = [1, 2, 3].filter(function (k) { return sel[k]; }), full = n.length === 3;
    var info = full ? infoBar('Đề đầy đủ — 3 part · khoảng 14 phút', 'ok') : n.length ? infoBar('Luyện từng part. Lưu dưới dạng bài luyện (không tính band).') : infoBar('Chọn ít nhất 1 part', 'bad');
    var go = '#/ielts/speaking/' + id + '?parts=' + n.join(',') + (u.micOk ? '&live=1' : '&mic=ask');
    var cont = u.prog[id] ? UI.btn('Tiếp tục', { kind: 'out', href: '#/ielts/speaking/' + id + '?parts=' + n.join(',') + '&live=1' }) : '';
    return sheet(t.name, '<p class="hint">P1 ' + t.p1 + ' · P2 ' + t.p2 + ' · P3 ' + t.p3 + '</p>' +
      tick('Part 1', '4–5 phút', sel[1], 's4:sp-scope', '1') + tick('Part 2', '3–4 phút', sel[2], 's4:sp-scope', '2') + tick('Part 3', '4–5 phút', sel[3], 's4:sp-scope', '3') + info +
      '<div class="s4-dact">' + UI.btn('Huỷ', { kind: 'out', act: 's4:closepick' }) + cont + (n.length ? UI.btn(full ? 'Bắt đầu' : 'Luyện ' + n.length + ' part', { kind: 'pri', href: go }) : UI.btn('Bắt đầu', { kind: 'pri', disabled: true })) + '</div>', { close: 'closepick' });
  }

  // ═══════════════════════════ F4 · Màn Nói (ghi âm mô phỏng) ═══════════════════════════
  function flat(parts) {
    var out = [];
    parts.forEach(function (pt) {
      if (pt === 1) S_EX.p1.forEach(function (g) { g.qs.forEach(function (x) { out.push({ part: 1, text: x, topic: g.topic }); }); });
      if (pt === 2) out.push({ part: 2, text: S_EX.p2.title, cue: true });
      if (pt === 3) S_EX.p3.forEach(function (x) { out.push({ part: 3, text: x }); });
    });
    return out;
  }
  function spInit(id, q, p) {
    var s = sig(p, q);
    if (u.sp && u.sp.sig === s) return u.sp;
    var parts = (q.parts || '1,2,3').split(',').map(Number).filter(Boolean);
    if (q.rec) parts = [2];
    var o = { sig: s, id: id, parts: parts, qs: flat(parts), ans: [], real: RL.ok && !!SP_RAW[id], i: 0, st: 'ready', t: 0, stat: !!q.shotstat, done: 0, dlg: q.exit === '1' ? 'exit' : null, upload: q.upload === 'err', tts: q.tts === 'err', live: q.live === '1' };
    if (q.rec === '1') { o.st = 'rec'; o.t = 21; o.stat = true; }
    else if (q.rec === 'done') { o.st = 'done'; o.t = 43; o.stat = true; }
    else if (parts[0] === 2) { o.st = 'prep'; o.t = o.live ? 0 : 18; o.stat = !o.live; }
    if (q.silent === '1') { o.st = 'silent'; o.t = 1; o.stat = true; }
    u.sp = o; return o;
  }
  function micScreen(id, q) {
    var denied = q.mic === 'denied';
    var steps = '<ol class="s4-steps"><li>Bấm biểu tượng ổ khoá cạnh địa chỉ trang trong Chrome.</li><li>Chọn <b>Micro</b> → <b>Cho phép</b>.</li><li>Tải lại trang rồi bấm <b>Thử lại</b>.</li></ol>';
    var body = '<div class="card s4-center">' + ic('mic', 40) + (denied
      ? '<h2>Micro đang bị chặn</h2><p class="desc">Cần micro để ghi âm câu trả lời của bạn.</p>' + steps + UI.btn('Thử lại', { kind: 'pri', href: '#/ielts/speaking/' + id + '?mic=ask' })
      : '<h2>Cho phép dùng micro</h2><p class="desc">Giọng của bạn chỉ dùng để nhận lời và chấm bài.</p>' + UI.btn('Cho phép micro', { kind: 'pri', act: 's4:sp-allow', data: { id: id } })) + '</div>';
    return UI.examFrame({ back: { label: 'Danh sách', href: '#/ielts/speaking' }, title: 'Nói', body: body });
  }
  function speakScreen(id, q, p) {
    if (q.mic) return micScreen(id, q);
    if (RL.ok && SP_RAW[id]) useSpeakTest(id);
    var s = spInit(id, q, p), cur = s.qs[s.i] || s.qs[0], part = cur.part;
    var inPart = s.qs.filter(function (x) { return x.part === part; }), idx = inPart.indexOf(cur) + 1;
    var segItems = [1, 2, 3].map(function (k) {
      var on = s.parts.indexOf(k) >= 0, fin = on && s.qs.filter(function (x) { return x.part === k; }).every(function (x) { return s.qs.indexOf(x) < s.i; });
      return [String(k), 'Part ' + k + (fin ? ' ' + ic('check', 14) : '')];
    });
    var max = S_MAX[part], judge = idx === 1 ? S_EX.judge[part] : '';
    var left = '<section class="s4-left s4-sleft" aria-label="Giám khảo"><div class="s4-judge"><span class="s4-jav">' + ic('user', 18) + '</span><div><small class="hint">Giám khảo</small><p>' + (judge || '…') + '</p></div></div>' +
      (s.tts ? infoBar('Không phát được giọng giám khảo — đọc câu hỏi bên dưới.', 'warn', 'alert') : '') +
      (cur.cue ? '<div class="card s4-cue"><b>' + S_EX.p2.title + '</b><p class="hint">You should say:</p><ul>' + S_EX.p2.say.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>'
        : (cur.topic ? '<span class="chip">' + cur.topic + '</span>' : '') + '<p class="s4-q">' + cur.text + '</p>') +
      UI.btn('Nghe lại', { kind: 'out', icon: 'play', act: 's4:sp-replay' }) + '</section>';
    var hint = part === 1 ? '2–3 câu: trả lời, lý do, 1 chi tiết' : part === 3 ? '3–5 câu: quan điểm, lý do, ví dụ' : 'Nói liên tục 1–2 phút, đủ 4 ý trên thẻ';
    var tm, main;
    if (s.st === 'prep') {
      tm = '<span class="s4-tm" id="s4-t">Chuẩn bị ' + mmss(60 - s.t) + '</span>';
      main = UI.btn('Bắt đầu nói · tối đa 2:00', { kind: 'pri', icon: 'mic', act: 's4:sp-start' }) + '<p class="hint">Hết 1:00 chuẩn bị, máy không tự ghi. Bấm nút để bắt đầu nói.</p>';
    } else if (s.st === 'rec') {
      tm = '<span class="s4-tm rec">' + ic('mic', 18) + '<span id="s4-t">' + mmss(s.t) + ' / ' + mmss(max) + '</span></span>';
      var bars = ''; for (var k = 0; k < 27; k++) bars += '<i style="animation-delay:-' + (k * 0.07).toFixed(2) + 's"></i>';
      main = '<div class="s4-wave" aria-hidden="true">' + bars + '</div>' + '<button type="button" class="btn pri s4-stop" data-act="s4:sp-stop">Dừng</button>';
    } else if (s.st === 'done') {
      tm = '<span class="s4-tm">Đã ghi ' + mmss(s.t) + '</span>';
      main = '<div class="s4-acts">' + UI.btn('Ghi lại', { kind: 'out', act: 's4:sp-redo' }) + UI.btn(s.i >= s.qs.length - 1 ? 'Nộp bài' : 'Phần tiếp theo', { kind: 'pri', act: 's4:sp-next' }) + '</div>';
    } else if (s.st === 'silent') {
      tm = '<span class="s4-tm">Đã ghi 0:01</span>';
      main = '<p class="hint">Không nghe thấy giọng. Ghi lại để tiếp tục.</p>';
    } else {
      tm = '<span class="s4-tm">0:00 / ' + mmss(max) + '</span>';
      main = UI.btn('Bắt đầu ghi', { kind: 'pri', icon: 'mic', act: 's4:sp-start' }) + '<p class="hint">Tự dừng sau 5 giây im lặng hoặc khi hết ' + max + ' giây.</p>';
    }
    var up = s.upload ? infoBar('Tải lên lỗi. Bản ghi vẫn được giữ. ' + UI.btn('Thử tải lại', { kind: 'out', sm: true, act: 's4:sp-retry' }), 'bad', 'alert') : '';
    var right = '<section class="s4-right s4-sright" aria-label="Ghi âm"><div class="s4-sbar"><span class="hint">Part ' + part + '</span>' + tm + '</div><div class="s4-rmain">' + main + '</div>' + up +
      '<p class="s4-tip">' + hint + '</p>' + ((s.st === 'ready' || s.st === 'prep') ? UI.btn('Bỏ qua câu', { kind: 'ghost', act: 's4:sp-skip' }) : '') + '</section>';
    var inRow = part === 2 ? null : { total: inPart.length, cur: idx, done: inPart.map(function (x, k) { return k + 1; }).filter(function (n) { return n < idx; }), nav: false };
    return UI.examFrame({ back: { label: 'Danh sách', href: '#/ielts/speaking', act: 's4:spexit' }, title: 'Nói', seg: { items: segItems, on: String(part), act: 'app:noop' },
      primary: { label: 'Hoàn thành', act: 's4:sp-finish' }, q: inRow, body: '<div class="s4-split">' + left + right + '</div>' });
  }
  function speakDialog(p) {
    var s = u.sp; if (!s) return '';
    if (s.st === 'silent') return sheet('Không nghe thấy giọng', '<p>Không nghe thấy giọng — Ghi lại?</p><p class="hint">Âm lượng quá nhỏ. Kiểm tra micro rồi ghi lại.</p><div class="s4-dact">' + UI.btn('Bỏ qua câu', { kind: 'out', act: 's4:sp-skip' }) + UI.btn('Ghi lại', { kind: 'pri', act: 's4:sp-redo' }) + '</div>', { closeLabel: null });
    if (s.dlg === 'exit') return sheet('Thoát giữa chừng?', '<p>Câu đã ghi được giữ lại. Lần sau bấm <b>Tiếp tục</b> để làm tiếp.</p><div class="s4-dact">' + UI.btn('Ở lại', { kind: 'out', act: 's4:dlgclose' }) + UI.btn('Thoát', { kind: 'pri', href: '#/ielts/speaking', act: 's4:sp-leave' }) + '</div>', { closeLabel: null });
    return '';
  }
  function spStop() {
    var s = u.sp; if (!s) return;
    if (s.t < 2) { s.st = 'silent'; s.stat = true; return A.render(); }
    if (s.qs[s.i].part === 2) { s.st = 'done'; return A.render(); }
    spAdvance();
  }
  function spRecord(s, skipped) {
    if (!s.real) return;
    var cur = s.qs[s.i], st = skipped ? 'skipped' : s.t < 2 ? 'silent' : 'ok', txt = cur.cue ? SP_RAW[s.id].part2.title : cur.text;
    s.ans[s.i] = { part: cur.part, q: txt, status: st, sec: st === 'ok' ? s.t : 0, text: st === 'ok' ? fakeSpeech(txt, cur.part, s.t) : '' };
  }
  function spFinish(s) {
    var rq = roadQuery(A.parse().q), answers = s.ans.filter(Boolean), sid = submitSpeaking(s.id, answers, rq);
    delete u.prog[s.id]; u.sp = null;
    return A.go('/ielts/feedback/speaking/rs-' + sid + (rq ? '?' + rq : ''));
  }
  function spAdvance(skipped) {
    var s = u.sp; if (!s) return;
    spRecord(s, skipped === true);
    s.done++; u.prog[s.id] = s.done;
    if (s.i >= s.qs.length - 1) { if (s.real) return spFinish(s); delete u.prog[s.id]; u.sp = null; return A.go('/ielts/feedback/speaking/g1'); }
    s.i++; s.t = 0; s.stat = false; s.upload = false; s.st = s.qs[s.i].part === 2 ? 'prep' : 'ready';
    A.render();
  }

  // ═══════════════════════════ F5 · Kết quả Nói ═══════════════════════════
  var S_JOBS = { g2: 'mixed', g3: 'whisper', g4: 'none', g5: 'wait', g6: 'quota', g7: 'err' };
  var S_STAT = { skipped: 'Bỏ qua câu', silent: 'Không nghe thấy giọng', too_short: 'Câu trả lời quá ngắn để chấm', waiting_whisper: 'Chờ nhận giọng' };
  function answersFor(job) {
    var ans = JSON.parse(JSON.stringify(SR.answers));
    if (job === 'mixed') { ans[1].status = 'silent'; ans[3].status = 'too_short'; }
    if (job === 'whisper') ans.forEach(function (a) { if (a.status === 'ok') a.status = 'waiting_whisper'; });
    if (job === 'none') ans.forEach(function (a) { if (a.status === 'ok') a.status = 'silent'; });
    return ans;
  }
  function speakResult(id, q, p) {
    if (/^rs-/.test(id)) return realSpeakResult(id, q, p);
    SR = SR_MOCK;
    var s = sig(p, q);
    if (u.ssig !== s) { u.ssig = s; var m = { fluency: 'fluency', vocab: 'lexical', pron: 'pronunciation', grammar: 'grammar' }[q.tab]; if (m) u.rcrit = m; }
    var job = S_JOBS[id] || 'done', top = backLink(), ans = answersFor(job);
    var st = function (icon, h, hint, extra, cls) { return page('Kết quả Nói', '', top + state(icon, h, hint, extra, cls) + answersCard(ans)); };
    if (job === 'wait') return st('clock', 'Đang chấm…', 'Trang tự cập nhật mỗi 15 giây.', UI.loading());
    if (job === 'quota') return st('alert', 'Hết lượt AI hôm nay — bài sẽ được chấm vào ngày mai', 'Bản ghi đã lưu. Bạn vẫn xem được bài.');
    if (job === 'err') return st('alert', 'Chấm lỗi: AI trả kết quả sai định dạng', '', UI.btn('Chấm lại', { kind: 'pri', icon: 'redo', act: 's4:regrade', data: { to: 'g5' } }), 'err');
    if (job === 'whisper') return st('clock', 'Chờ nhận giọng', 'Bài đã lưu. Máy sẽ tự nhận giọng rồi chấm; bạn quay lại xem sau.');
    if (job === 'none') return st('alert', 'Không có câu nào đủ để chấm', 'Các câu đều im lặng hoặc quá ngắn. Hãy làm lại bài.', UI.btn('Làm một đề', { kind: 'pri', href: '#/ielts/speaking' }));
    var graded = job === 'mixed' ? '2/3' : SR.parts;
    return page('Kết quả Nói', '', top + bandCardS(graded) + twoCols(SR, S_CRIT_L) + criteriaCard(SR, S_CRIT, S_CRIT_L, 's') + targetCard(SR) + detailS(ans, q) + rewrite('s', q) + tipCard(SR.tip, 'speak'));
  }
  function bandCardS(graded) {
    var b = SR.bands, cells = S_CRIT.map(function (c) { return '<div class="s4-cell"><small>' + c[1] + '</small><b>' + band(b[c[0]]) + '</b></div>'; }).join('');
    return '<section class="card s4-band"><div class="s4-bnum"><small>NÓI · BAND</small><b>' + band(b.overall) + '</b></div><div class="s4-bmeta"><div class="s4-tags">' +
      UI.chip('CEFR ' + SR.cefr) + UI.chip('Đề đầy đủ · tính band', 'mut') + UI.chip('Đã chấm ' + graded + ' part', 'mut') + UI.chip('Ước lượng từ lời bạn nói', 'warn') + '</div><div class="s4-cells">' + cells + '</div></div></section>';
  }
  function answersCard(ans) { return card(ans.map(function (a) { return ansView(a, 'orig', null); }).join(''), 'Câu trả lời của bạn'); }
  function ansView(a, mode, crit) {
    var head = '<div class="s4-ah"><span class="s4-n s4-nn">' + a.n + '</span><b>' + a.q + '</b></div>';
    if (a.status !== 'ok') {
      var redo = (a.part === 2 && (a.status === 'silent' || a.status === 'too_short')) ? UI.btn('Ghi lại', { kind: 'out', sm: true, act: 's4:sp-rerec' }) : '';
      return '<div class="s4-ans s4-off">' + head + '<div class="s4-tags">' + UI.chip('Không chấm', 'mut') + '<span class="hint">' + (S_STAT[a.status] || '') + '</span></div>' + redo + '</div>';
    }
    var body;
    if (mode === 'better') body = '<p class="s4-essay">' + esc(a.better) + '</p>';
    else if (mode === 'mark') {
      var is = SR.issues.filter(function (i) { return i.a === a.n && i.crit === crit; });
      var pats = is.map(function (i, k) { return { re: new RegExp(i.quote.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), n: k + 1 }; });
      if (crit === 'fluency') pats = [{ re: /\b(uh|um)\b/gi }];
      if (crit === 'lexical') pats = SR.rephrase.map(function (r) { return { re: new RegExp(r.phrase, 'gi') }; });
      var out = esc(a.text); pats.forEach(function (pt) { out = out.replace(pt.re, function (m) { return '<mark class="s4-mk">' + m + (pt.n ? '<sup>' + pt.n + '</sup>' : '') + '</mark>'; }); });
      body = '<p class="s4-essay">' + out + '</p>';
    } else body = '<p class="s4-essay' + (a.conf < 0.6 ? ' s4-low' : '') + '">' + esc(a.text) + '</p>';
    return '<div class="s4-ans">' + head + body + '<div class="s4-tags">' + (a.conf < 0.6 ? UI.chip('Máy nghe không rõ', 'warn') : '') + UI.btn('Nghe lại · ' + a.sec + ' giây', { kind: 'ghost', sm: true, icon: 'play', act: 's4:sp-listen' }) + '</div></div>';
  }
  function detailS(ans, q) {
    var part = u.rpart, crit = u.rcrit, modes = [['orig', 'Bản gốc'], ['mark', 'Nhận xét'], ['better', 'Câu trả lời band +1']];
    var pt = '<div class="s4-tabs" role="tablist">' + [1, 2, 3].map(function (k) { return '<button type="button" role="tab" class="s4-tab' + (part === k ? ' on' : '') + '" aria-selected="' + (part === k) + '" data-act="s4:sp-rpart" data-v="' + k + '">Part ' + k + '</button>'; }).join('') + '</div>';
    var ct = '<div class="s4-scrollx">' + UI.seg(S_CRIT, crit, 's4:sp-rcrit') + '</div>';
    var pa = ans.filter(function (a) { return a.part === part; }), okA = pa.filter(function (a) { return a.status === 'ok'; });
    var left = pa.length ? pa.map(function (a) { return ansView(a, u.rmode, crit); }).join('') : '<p class="desc">Không có câu nào ở Part này.</p>';
    var right = '<div class="s4-rhead"><b>' + band(SR.bands[crit]) + '</b><p>' + SR.comments[crit] + '</p></div>';
    if (crit === 'fluency') {
      if (!okA.length) right += '<p class="desc">Không có câu nào được chấm ở Part này.</p>';
      else {
        var wpm = Math.round(okA.reduce(function (t, a) { return t + a.wpm; }, 0) / okA.length), pos = Math.max(0, Math.min(100, (wpm - 60) / 140 * 100)), lab = wpm < 120 ? 'Chậm' : wpm <= 150 ? 'Lý tưởng' : 'Nhanh';
        var conn = {}, pauses = 0, fill = 0; okA.forEach(function (a) { Object.keys(a.conn).forEach(function (k) { conn[k] = (conn[k] || 0) + a.conn[k]; }); pauses += a.pauses; fill += (a.fillers.uh || 0) + (a.fillers.um || 0); });
        right += '<h3>Tốc độ nói</h3><div class="s4-gauge"><div class="s4-gbar"><span class="s4-g1"></span><span class="s4-g2"></span><span class="s4-g3"></span><i style="left:' + pos + '%"></i></div><div class="s4-gl2"><small>60</small><small>120</small><small>150</small><small>200</small></div></div>' +
          '<p><b>' + wpm + ' từ/phút</b> ' + UI.chip(lab, lab === 'Lý tưởng' ? 'ok' : 'warn') + '</p><h3>Từ nối</h3><div class="s4-tags">' + Object.keys(conn).map(function (k) { return UI.chip(k + ' × ' + conn[k]); }).join('') + '</div>' +
          '<h3>Ngập ngừng</h3><p>' + pauses + ' lần lặng ≥ 0,6 giây · ' + fill + ' từ đệm (uh/um)</p>';
      }
    } else if (crit === 'lexical') right += vocabBlock(SR);
    else {
      var isu = SR.issues.filter(function (i) { return i.crit === crit && pa.some(function (a) { return a.n === i.a && a.status === 'ok'; }); });
      if (q.clean === '1' && crit === 'grammar') isu = [];
      if (crit === 'grammar') {
        right += '<div class="s4-tabs"><button type="button" class="s4-tab' + (u.gtab === 'err' ? ' on' : '') + '" data-act="s4:sp-gtab" data-v="err">Lỗi (' + isu.length + ')</button><button type="button" class="s4-tab' + (u.gtab === 'fixed' ? ' on' : '') + '" data-act="s4:sp-gtab" data-v="fixed">Đã sửa (0)</button></div>';
        if (u.gtab === 'fixed') isu = null;
      } else right += '<h3>Lỗi phát âm (' + isu.length + ')</h3>';
      if (isu === null) right += '<p class="desc">Chưa có câu nào được sửa.</p>';
      else if (!isu.length) right += UI.empty({ icon: 'check', title: crit === 'grammar' ? 'Không có lỗi Grammar nào — làm tốt lắm.' : 'Không có lỗi phát âm ở Part này.' });
      else right += isu.map(function (i, k) {
        return '<div class="s4-issue"><span class="s4-n">' + (k + 1) + '</span><div><div>Câu ' + i.a + ' · ' + (crit === 'grammar' ? '<del>' + esc(i.quote) + '</del> → <ins>' + esc(i.fix) + '</ins>' : '<b>' + esc(i.quote) + '</b> ' + (i.ipa ? '<span class="s4-ipa">' + i.ipa + '</span>' : '')) + '</div><span class="hint">' + i.type + ' · ' + (crit === 'grammar' ? i.why : i.fix + ' · ' + i.why) + '</span></div></div>';
      }).join('');
      if (crit === 'pronunciation') right += '<p class="hint">Câu máy nghe không chắc được tô vàng "Máy nghe không rõ".</p>';
    }
    return card(pt + ct + '<div class="s4-scrollx">' + UI.seg(modes, u.rmode, 's4:sp-rmode') + '</div><div class="s4-dgrid"><div class="s4-dl">' + left + '</div><div class="s4-dr">' + right + '</div></div>', 'Phản hồi chi tiết');
  }

  // ═══════════════════════════ F6 · Nâng cấp cách diễn đạt ═══════════════════════════
  function model(sentence, issues) { var out = sentence; issues.forEach(function (i) { if (out.indexOf(i.quote) >= 0) out = out.replace(i.quote, i.fix); }); return out; }
  function rwCards(kind) {
    if (kind === 's' && SR.real) {
      var bs = {}; SR.issues.filter(function (i) { return i.crit === 'grammar' || i.crit === 'lexical'; }).forEach(function (i) { var sn = SR.answers[i.a - 1] ? sentencesOf(SR.answers[i.a - 1].text).filter(function (x) { return x.indexOf(i.quote) >= 0; })[0] : null; if (sn) (bs[sn] = bs[sn] || []).push(i); });
      return Object.keys(bs).map(function (sn, k) { return { key: 'sc' + k, crit: bs[sn].some(function (i) { return i.crit === 'grammar'; }) ? 'Grammar' : 'Lexical', sentence: sn, issues: bs[sn] }; });
    }
    if (kind === 's') return [
      { key: 'sc1', crit: 'Grammar', sentence: 'I go there last year with my family.', issues: [SR.issues[0]] },
      { key: 'sc2', crit: 'Grammar', sentence: 'The weather was very cool and the scenery is beautiful.', issues: [SR.issues[1]] }
    ];
    var by = {};
    RW.issues.filter(function (i) { return i.crit === 'grammar' || i.crit === 'lexical'; }).forEach(function (i) { (by[i.s] = by[i.s] || []).push(i); });
    return Object.keys(by).map(Number).sort(function (a, b) { return a - b; }).map(function (s) {
      return { key: 'w' + s, crit: by[s].some(function (i) { return i.crit === 'grammar'; }) ? 'Grammar' : 'Lexical', sentence: SENT[s], issues: by[s] };
    });
  }
  function rwState(c) { return u.cards[c.key] || (u.cards[c.key] = { val: c.sentence, res: null, ans: false }); }
  function rwCheck(c, val) { return { fixed: c.issues.filter(function (i) { return norm(val).indexOf(norm(i.fix)) >= 0; }).length, total: c.issues.length }; }
  function rwApply(kind, q) {
    var s = sig(A.parse().parts, q);
    if (u.rwSig === s) return;
    u.rwSig = s; u.cards = {}; u.rwAll = false; u.scrolled = null;
    var c = rwCards(kind)[0]; if (!c) return;
    var st = rwState(c);
    if (q.checked === '1') { st.val = c.sentence.replace(c.issues[0].quote, c.issues[0].fix); st.res = rwCheck(c, st.val); }
    if (q.answer === '1') st.ans = true;
    if (q.say === '1') st.val = model(c.sentence, c.issues);
  }
  function modelBox(c) {
    return '<div class="s4-model"><small class="hint">Bản nâng cấp mẫu</small><p>' + esc(model(c.sentence, c.issues)) + '</p><small class="hint">Cụm nên giữ</small><div class="s4-pills">' +
      c.issues.map(function (i) { return '<button type="button" class="s4-pill" data-act="s4:savewords" data-v="' + esc(i.fix) + '">+ ' + esc(i.fix) + '</button>'; }).join('') + '</div></div>';
  }
  function rwCard(c, kind, best, quota) {
    var st = rwState(c), r = st.res, lab = r ? (r.fixed === r.total ? ['ok', 'Đã sửa'] : r.fixed ? ['warn', 'Một phần'] : ['err', 'Chưa sửa']) : null;
    var rem = r ? c.issues.filter(function (i) { return norm(st.val).indexOf(norm(i.fix)) < 0; }) : [];
    var resH = r ? '<div class="s4-rwr" role="status"><div class="s4-tags"><b>Đã sửa ' + r.fixed + '/' + r.total + '</b>' + UI.chip(lab[1], lab[0]) + '</div><p>' + (r.fixed === r.total ? 'Tốt lắm, câu đã đúng.' : 'Còn ' + rem.length + ' lỗi: ' + rem.map(function (i) { return i.why; }).join(' ')) + '</p>' + modelBox(c) +
      '<div class="s4-rwa">' + UI.btn('Thử lại', { kind: 'out', act: 's4:rw-retry', data: { v: c.key } }) + '</div></div>' : '';
    var ansH = st.ans ? '<div class="s4-rwr">' + modelBox(c) + '<ul class="s4-fixes">' + c.issues.map(function (i) { return '<li><span><del>' + esc(i.quote) + '</del> → <ins>' + esc(i.fix) + '</ins></span><span class="hint">' + i.why + '</span></li>'; }).join('') + '</ul><p class="hint">Xem đáp án không dùng lượt AI và không có XP.</p></div>' : '';
    return '<div class="s4-rwc" id="s4-c-' + c.key + '"><div class="s4-tags">' + UI.chip(c.crit) + '<b>Bạn đã ' + (kind === 's' ? 'nói' : 'viết') + '</b>' + (best ? UI.chip('Bắt đầu từ đây', 'warn') : '') + '</div>' +
      '<p class="s4-orig">' + esc(c.sentence) + '</p><p class="hint">' + c.issues.length + ' lỗi trong câu này</p>' +
      '<textarea class="s4-rwt" data-rw="' + c.key + '" rows="2" aria-label="Viết lại câu">' + esc(st.val) + '</textarea>' +
      '<div class="s4-rwa">' + UI.btn('Kiểm tra câu của tôi', { kind: 'pri', act: 's4:rw-check', data: { v: c.key }, disabled: quota }) +
      (kind === 's' ? UI.btn('Nói lại cả câu', { kind: 'out', icon: 'mic', act: 's4:rw-say', data: { v: c.key } }) : '') +
      UI.btn(st.ans ? 'Ẩn đáp án' : 'Xem đáp án', { kind: 'ghost', act: 's4:rw-ans', data: { v: c.key } }) + '</div>' +
      (quota ? '<p class="s4-warn">Hết lượt AI hôm nay — Kiểm tra bị khoá. Xem đáp án vẫn dùng được.</p>' : '') + resH + ansH + '</div>';
  }
  function rwVocab(kind) {
    var rp0 = (kind === 's' ? SR : RW).rephrase[0]; if (!rp0) return '';
    var rp = rp0, alt = rp.alt[0], st = u.cards.v1 = u.cards.v1 || { val: '', res: null };
    var res = st.res === null ? '' : '<div class="s4-rwr" role="status">' + (st.res ? '<b class="s4-ok">✓ Đã dùng "' + alt + '" đúng chỗ.</b>' : '<b class="s4-bad">Chưa thấy cụm "' + alt + '" trong câu của bạn.</b>') + '</div>';
    return '<div class="s4-rwc" id="s4-c-v1"><div class="s4-tags">' + UI.chip('Từ vựng') + '<b>Cụm yếu: ' + rp.phrase + ' × ' + rp.count + '</b></div>' +
      '<p>Bản nâng cấp: <b>' + alt + '</b> <button type="button" class="s4-pill" data-act="s4:savewords" data-v="' + alt + '">+ Lưu</button></p>' +
      '<p>Biến nó thành của bạn — viết 1 câu dùng <b>' + alt + '</b></p><textarea class="s4-rwt" data-rw="v1" rows="2" aria-label="Viết câu">' + esc(st.val) + '</textarea>' +
      '<div class="s4-rwa">' + UI.btn('Kiểm tra', { kind: 'pri', act: 's4:rw-vcheck' }) + UI.btn('Bỏ qua', { kind: 'ghost', act: 's4:rw-vskip' }) + '</div>' + res + '</div>';
  }
  function rewrite(kind, q) {
    rwApply(kind, q);
    var cs = rwCards(kind), quota = q.quota === '0', best = cs.slice().sort(function (a, b) { return b.issues.length - a.issues.length; })[0];
    var shown = (u.rwAll || q.card === 'v1') ? cs : cs.slice(0, 3);
    return card('<p class="desc">Tự sửa từng câu có lỗi, AI kiểm tra bạn đã sửa đúng chưa. Sửa đúng hết lần đầu: +' + (kind === 's' ? 20 : 10) + ' XP.</p>' +
      shown.map(function (c) { return rwCard(c, kind, c === best, quota); }).join('') +
      (cs.length > shown.length ? UI.btn('Hiện hết (' + cs.length + ' câu)', { kind: 'out', act: 's4:rw-all' }) : '') + rwVocab(kind), 'Nâng cấp cách diễn đạt', 's4-rw');
  }
  function markFixed(issues) {
    var st = A.store('real-errors'), all = st.get('list', []), ch = false;
    issues.forEach(function (i) { all.forEach(function (e) { if ((e.src === 'writing' || e.src === 'speaking') && e.quote === i.quote && e.fix === i.fix && !e.fixed) { e.fixed = true; ch = true; } }); });
    if (ch) st.set('list', all);
  }
  function rwAct(a, el) {
    var kind = A.parse().parts[2] === 'speaking' ? 's' : 'w', key = el && el.dataset.v, c = rwCards(kind).filter(function (x) { return x.key === key; })[0];
    if (a === 'rw-all') { u.rwAll = true; return A.render(); }
    if (a === 'rw-check') {
      if (A.parse().q.quota === '0') return;
      var st = rwState(c); st.res = rwCheck(c, st.val);
      if (st.res.fixed === st.res.total && !u.xp[key]) {
        u.xp[key] = 1; var n = kind === 's' ? 20 : 10;
        if (RW.real || SR.real) { var rs = A.engine.progress.done('rewrite', A.parse().parts[3] + ':' + key, { xp: n }); if (rs.fresh) A.toast('+' + n + ' XP', 'Tự sửa câu'); markFixed(c.issues); }
        else { A.S.xp += n; A.save(); A.toast('+' + n + ' XP', 'Tự sửa câu'); }
      } else if (RW.real || SR.real) { var okIs = c.issues.filter(function (i) { return norm(st.val).indexOf(norm(i.fix)) >= 0; }); markFixed(okIs); }
      return A.render();
    }
    if (a === 'rw-retry') { var s0 = rwState(c); s0.res = null; s0.ans = false; return A.render(); }
    if (a === 'rw-ans') { var s1 = rwState(c); s1.ans = !s1.ans; return A.render(); }
    if (a === 'rw-say') { A.toast('Đang nhận giọng…', 'Câu bạn nói được điền vào ô'); rwState(c).val = model(c.sentence, c.issues); return setTimeout(function () { A.render(); }, 400); }
    if (a === 'rw-vcheck') { var v = u.cards.v1, alt = (kind === 's' ? SR : RW).rephrase[0].alt[0]; v.res = norm(v.val).indexOf(norm(alt)) >= 0; return A.render(); }
    if (a === 'rw-vskip') { u.cards.v1 = { val: '', res: null }; return A.render(); }
  }

  // ═══════════════════════════ F7 · Impromptu ═══════════════════════════
  var IM = {
    p13: [
      { cat: 'Đời sống hằng ngày', topic: 'Daily routine', p1: ['Do you have a daily routine?', 'What time do you usually get up?', 'Do you prefer mornings or evenings?', 'Has your routine changed recently?'], p3: ['Why do some people follow strict routines?', 'Is a routine good for children?', 'How might daily routines change in the future?'] },
      { cat: 'Con người', topic: 'Friends', p1: ['Do you have many friends?', 'How do you usually meet new people?', 'Do you prefer one close friend or many friends?', 'How often do you see your friends?'], p3: ['What makes a good friend?', 'Are friendships different today from the past?', 'Can online friends be real friends?'] },
      { cat: 'Du lịch & địa điểm', topic: 'Travel', p1: ['Do you like travelling?', 'Where would you like to go next?', 'Do you prefer travelling alone or with others?', 'What do you usually pack?'], p3: ['Why do people travel abroad?', 'How has tourism changed recently?', 'Is travel good for the environment?'] },
      { cat: 'Công nghệ & truyền thông', topic: 'Social media', p1: ['Do you use social media?', 'Which app do you use most?', 'Do you post photos online?', 'Would you like to use it less?'], p3: ['How does social media affect young people?', 'Should children have accounts?', 'Will social media change in the future?'] },
      { cat: 'Công việc & tiền bạc', topic: 'Saving money', p1: ['Do you save money?', 'What do you spend most money on?', 'Did you get pocket money as a child?', 'Do you prefer cash or cards?'], p3: ['Why do some people find it hard to save?', 'Should schools teach money skills?', 'How will payments change in the future?'] },
      { cat: 'Học tập', topic: 'Learning languages', p1: ['Which languages do you speak?', 'Why are you learning English?', 'What is hard about English for you?', 'How do you practise?'], p3: ['Why is it easier for children to learn languages?', 'Should everyone learn a second language?', 'Will translation apps replace learning?'] }
    ],
    p2: [
      { cat: 'Một người', title: 'Describe a person who helped you learn something.', say: ['who the person is', 'what they taught you', 'how they taught you', 'and explain why it was helpful'], words: ['patient', 'encourage', 'step by step', 'role model', 'be grateful', 'make progress'], conn: ['At first', 'Then', 'Since then', 'In the end'] },
      { cat: 'Một địa điểm', title: 'Describe a place where you like to relax.', say: ['where it is', 'what it looks like', 'what you do there', 'and explain why you like it'], words: ['peaceful', 'escape', 'surroundings', 'unwind', 'fresh air', 'cosy'], conn: ['To begin with', 'What I like is', 'Besides', 'All in all'] },
      { cat: 'Một đồ vật', title: 'Describe an object you use every day.', say: ['what it is', 'how long you have had it', 'how you use it', 'and explain why it is important'], words: ['handy', 'reliable', 'depend on', 'convenient', 'wear out', 'cannot live without'], conn: ['Basically', 'Over time', 'Also', 'That is why'] },
      { cat: 'Một sự kiện', title: 'Describe a celebration you enjoyed.', say: ['what it was', 'who was there', 'what happened', 'and explain why you enjoyed it'], words: ['gather', 'festive', 'tradition', 'atmosphere', 'memorable', 'bring together'], conn: ['It all started', 'After that', 'The highlight was', 'Looking back'] },
      { cat: 'Một hoạt động', title: 'Describe a hobby you would like to try.', say: ['what it is', 'why it interests you', 'what you need', 'and explain how it could help you'], words: ['take up', 'give it a go', 'skill', 'challenge', 'passionate', 'long-term'], conn: ['Firstly', 'I would need', 'Once I start', 'Eventually'] }
    ]
  };
  var CAT13 = ['Ngẫu nhiên', 'Đời sống hằng ngày', 'Con người', 'Du lịch & địa điểm', 'Công việc & tiền bạc', 'Công nghệ & truyền thông', 'Học tập'];
  var CAT2 = ['Ngẫu nhiên', 'Một người', 'Một địa điểm', 'Một đồ vật', 'Một sự kiện', 'Một hoạt động'];
  var FRAMES = { 1: ['ARE', ['Trả lời', 'Lý do', 'Ví dụ']], 2: ['PPF', ['Quá khứ', 'Hiện tại', 'Tương lai']], 3: ['PEEL', ['Ý chính', 'Giải thích', 'Ví dụ', 'Liên kết']] };
  var CHIPS = { 1: ['I’d say…', 'The main reason is…', 'For example,…'], 3: ['From my perspective…', 'This is mainly because…', 'Take … for instance'] };
  var HIST = [{ d: '09/11/2026', p: 'Part 2', t: 'A place where you like to relax', s: 'Band 6.0', id: 'g1' }, { d: '08/11/2026', p: 'Part 1', t: 'Daily routine', s: 'Đang chấm', id: 'g5' }, { d: '06/11/2026', p: 'Part 3', t: 'Social media', s: 'Chờ nhận giọng', id: 'g3' }];
  function impSets() { return Object.assign({ sound: true, prep: 60, vi: true, hint: false }, store().get('imp', {})); }
  function impSave(o) { store().set('imp', o); }
  function impPool(part) { var p = u.imp, a = part === 2 ? IM.p2 : IM.p13, cats = part === 2 ? CAT2 : CAT13; return a.filter(function (x) { return p.cat === 'all' || x.cat === cats[+p.cat]; }); }
  function impTopic(part) { var p = u.imp, all = part === 2 ? IM.p2 : IM.p13; return all.filter(function (x) { return x.topic === p.topic || x.title === p.topic; })[0] || impPool(part)[0] || all[0]; }
  function impSwitch(on, act, label) { return '<button type="button" role="switch" aria-label="' + label + '" aria-checked="' + !!on + '" class="sw' + (on ? ' on' : '') + '" data-act="' + act + '"><i></i></button>'; }
  function impTools(S) {
    var row = function (label, ctl) { return '<div class="s4-set"><span>' + label + '</span>' + ctl + '</div>'; };
    return '<b>Cài đặt Impromptu</b>' + row('Âm thanh khi quay', impSwitch(S.sound, 's4:imp-sound', 'Âm thanh khi quay')) +
      '<div class="s4-set col"><span>Chuẩn bị Part 2</span>' + UI.seg([['0', 'Tắt'], ['30', '30 giây'], ['60', '1 phút']], String(S.prep), 's4:imp-prep') + '</div>' +
      row('Nhận xét tiếng Việt', impSwitch(S.vi, 's4:imp-vi', 'Nhận xét tiếng Việt')) + row('Hiện gợi ý ngay', impSwitch(S.hint, 's4:imp-shint', 'Hiện gợi ý ngay')) + '<p class="hint">Lưu trên máy này.</p>';
  }
  function impFrame(o, q) {
    var S = impSets();
    return UI.examFrame(Object.assign({ title: 'Nói ngay', tools: impTools(S), toolsOpen: u.imp.tools || q.set === '1', toolsAct: 's4:imp-tools' }, o));
  }
  function impReady(q) {
    var p = u.imp, part = p.part, cats = part === 2 ? CAT2 : CAT13, done = q.spin === 'done';
    if (done && !p.topic) { var f = impPool(part)[0] || IM.p13[0]; p.topic = f.topic || f.title; }
    var tp = impTopic(part), title = part === 2 ? tp.title : tp.topic;
    var chips = '<div class="s4-pills" role="group" aria-label="Danh mục">' + cats.map(function (c, k) { var key = k === 0 ? 'all' : String(k); return pill(c, p.cat === key, 's4:imp-cat', key); }).join('') + '</div>';
    var mid = p.spin ? '<div class="s4-spin" id="s4-spin" aria-live="polite">…</div>'
      : done ? '<div class="s4-topic"><small class="hint">Chủ đề của bạn</small><h2>' + esc(title) + '</h2>' + UI.chip(tp.cat) + '<div class="s4-rwa">' + UI.btn('Bắt đầu', { kind: 'pri', href: '#/ielts/impromptu/run?part=' + part }) + UI.btn('Quay chủ đề khác', { kind: 'out', act: 's4:imp-spin' }) + '</div></div>'
      : '<div class="s4-topic"><p class="s4-big">Nhấn Quay để nhận chủ đề</p>' + UI.btn('Quay', { kind: 'pri', icon: 'redo', act: 's4:imp-spin' }) + '</div>';
    var body = '<div class="s4-wide">' + UI.seg([['1', 'Part 1'], ['2', 'Part 2'], ['3', 'Part 3']], String(part), 's4:imp-part') + chips + '<div class="card s4-stage">' + mid + '</div></div>';
    return impFrame({ back: { label: 'Danh sách', href: '#/ielts/dashboard' }, seg: { items: [['now', 'Luyện'], ['hist', 'Lịch sử']], on: 'now', act: 's4:imp-nav' }, body: body }, q);
  }
  function impRun(q, p) {
    var im = u.imp; if (q.part) im.part = +q.part;
    var s = sig(p, q), S = impSets();
    if (im.runSig !== s) { im.runSig = s; im.ans = []; im.i = 0; im.t = 0; im.notes = ''; im.opener = false; im.st = im.part === 2 && S.prep > 0 ? 'prep' : 'ready'; im.hint = S.hint; if (q.hint) im.hint = q.hint === '1'; }
    var part = im.part, tp = impTopic(part), qs = part === 1 ? tp.p1 : part === 3 ? tp.p3 : [tp.title], n = qs.length, fr = FRAMES[part];
    var lenHint = part === 1 ? '2–3 câu: trả lời, lý do, 1 chi tiết' : part === 3 ? '3–5 câu: quan điểm, lý do, ví dụ' : 'Nói liên tục 1–2 phút, đủ 4 ý trên thẻ';
    var frame = '<div class="s4-frame"><b>' + fr[0] + ':</b> ' + fr[1].map(function (x, k) { return UI.chip((k + 1) + '. ' + x); }).join('<span aria-hidden="true">→</span>') + '</div>';
    var main, hint;
    if (part === 2) {
      main = '<div class="card s4-cue"><b>' + esc(tp.title) + '</b><p class="hint">You should say:</p><ul>' + tp.say.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>';
      hint = '<p class="hint">' + lenHint + '</p>' + frame + '<p class="hint">Cụm từ gợi ý</p><div class="s4-tags">' + tp.words.map(function (w) { return UI.chip(w, 'mut'); }).join('') + '</div><p class="hint">Từ nối</p><div class="s4-pills">' + tp.conn.map(function (w) { return '<button type="button" class="s4-pill" data-act="s4:imp-chip" data-v="' + esc(w) + '">Thử dùng: ' + w + '</button>'; }).join('') + '</div>';
    } else {
      main = '<p class="s4-q">' + esc(qs[im.i]) + '</p>';
      hint = '<p class="hint">' + lenHint + '</p>' + frame + '<div class="s4-pills">' + CHIPS[part].map(function (w) { return '<button type="button" class="s4-pill" data-act="s4:imp-chip" data-v="' + esc(w) + '">Thử dùng: ' + esc(w) + '</button>'; }).join('') + '</div>' +
        (part === 1 ? '<button type="button" class="s4-lnk" data-act="s4:imp-opener">Xem một hướng mở đầu</button>' + (im.opener ? infoBar('“It’s a place I really enjoy.” · “I’d say it depends, but mostly yes.”<br><b>Đừng học thuộc — nói theo cách của bạn.</b>', 'ok') : '') : '');
    }
    main += UI.btn(im.hint ? 'Ẩn gợi ý' : 'Gợi ý', { kind: 'out', sm: true, icon: 'sparkles', act: 's4:imp-hint' }) + (im.hint ? '<div class="card s4-hint">' + hint + '</div>' : '');
    var max = S_MAX[part], tm;
    if (im.st === 'prep') tm = '<span class="s4-tm" id="s4-t">Chuẩn bị ' + mmss(S.prep - im.t) + '</span>';
    else if (im.st === 'rec') tm = '<span class="s4-tm rec">' + ic('mic', 18) + '<span id="s4-t">' + mmss(im.t) + ' / ' + mmss(max) + '</span></span>';
    else tm = '<span class="s4-tm">0:00 / ' + mmss(max) + '</span>';
    var btn = im.st === 'rec' ? '<button type="button" class="btn pri s4-stop" data-act="s4:imp-stop">Dừng</button>' : UI.btn(im.st === 'prep' ? 'Bắt đầu nói · tối đa 2:00' : 'Bắt đầu ghi', { kind: 'pri', icon: 'mic', act: 's4:imp-start' });
    var body = '<div class="s4-split"><section class="s4-left s4-sleft">' + UI.chip(part === 2 ? tp.cat : tp.topic) + main + '</section>' +
      '<section class="s4-right s4-sright"><div class="s4-sbar"><span class="hint">Part ' + part + '</span>' + tm + '</div><div class="s4-rmain">' + btn + '</div>' +
      (im.hint ? '<label class="hint" for="s4-notes">Ghi chú</label><textarea id="s4-notes" class="s4-rwt s4-notes" rows="5" placeholder="Ghi nhanh ý của bạn…">' + esc(im.notes) + '</textarea>' : '') + '</section></div>';
    return impFrame({ back: { label: 'Danh sách', href: '#/ielts/impromptu' }, q: part === 2 ? null : { total: n, cur: im.i + 1, nav: false, done: qs.map(function (x, k) { return k + 1; }).filter(function (k) { return k <= im.i; }) }, body: body }, q);
  }
  function impHistory(q) {
    var rows = q.empty === '1' ? [] : HIST;
    var body = '<div class="s4-wide"><h1 class="s4-h1">Lịch sử Impromptu</h1>' + (rows.length
      ? '<div class="card s4-hist">' + rows.map(function (r) { return '<a class="s4-hrow" href="#/ielts/feedback/speaking/' + r.id + '"><span class="hint">' + r.d + '</span><b>' + r.p + '</b><span class="s4-ht">' + esc(r.t) + '</span>' + UI.chip(r.s, /Band/.test(r.s) ? 'ok' : 'warn') + '</a>'; }).join('') + '</div>'
      : UI.card(UI.empty({ icon: 'mic', title: 'Chưa có lượt nào', desc: 'Quay một chủ đề và ghi âm để bắt đầu.', action: UI.btn('Quay chủ đề', { kind: 'pri', href: '#/ielts/impromptu' }) }), { cls: 's4-card' })) + '</div>';
    return impFrame({ back: { label: 'Danh sách', href: '#/ielts/impromptu' }, seg: { items: [['now', 'Luyện'], ['hist', 'Lịch sử']], on: 'hist', act: 's4:imp-nav' }, body: body }, q);
  }
  function impAct(a, el) {
    var im = u.imp, S = impSets();
    if (a === 'imp-nav') return A.go(el.dataset.v === 'hist' ? '/ielts/impromptu/history' : '/ielts/impromptu');
    if (a === 'imp-tools') { im.tools = !im.tools; return A.render(); }
    if (a === 'imp-part') { im.part = +el.dataset.v; im.cat = 'all'; im.topic = null; return A.go('/ielts/impromptu'); }
    if (a === 'imp-cat') { im.cat = el.dataset.v; im.topic = null; return A.go('/ielts/impromptu'); }
    if (a === 'imp-spin') {
      if (im.spin) return; im.spin = true; A.go('/ielts/impromptu');
      var names = impPool(im.part).map(function (x) { return x.topic || x.title; }), k = 0, fresh2 = names.filter(function (x) { return im.last.indexOf(x) < 0; }), from = fresh2.length ? fresh2 : names;
      var iv = setInterval(function () { var e = A.frame.querySelector('#s4-spin'); if (e) e.textContent = names[k++ % names.length]; }, 90);
      return setTimeout(function () { clearInterval(iv); var t = from[Math.floor(Math.random() * from.length)]; im.topic = t; im.last = [t].concat(im.last).slice(0, 5); im.spin = false; A.go('/ielts/impromptu?spin=done'); }, 1000);
    }
    if (a === 'imp-chip') { im.notes += (im.notes ? ' ' : '') + el.dataset.v; return A.render(); }
    if (a === 'imp-hint') { im.hint = !im.hint; return A.render(); }
    if (a === 'imp-opener') { im.opener = !im.opener; return A.render(); }
    if (a === 'imp-start') { im.st = 'rec'; im.t = 0; return A.render(); }
    if (a === 'imp-stop') {
      var tp = impTopic(im.part), n = im.part === 1 ? tp.p1.length : im.part === 3 ? tp.p3.length : 1;
      var qsI = im.part === 1 ? tp.p1 : im.part === 3 ? tp.p3 : [tp.title];
      if (RL.ok) { im.ans = im.ans || []; var okI = im.t >= 2; im.ans[im.i] = { part: im.part, q: qsI[im.i], status: okI ? 'ok' : 'silent', sec: okI ? im.t : 0, text: okI ? fakeSpeech(qsI[im.i], im.part, im.t) : '' }; }
      if (im.i >= n - 1) {
        im.runSig = null;
        if (RL.ok) { var sidI = submitSpeaking('impromptu', im.ans.filter(Boolean), ''); im.ans = []; return A.go('/ielts/feedback/speaking/rs-' + sidI); }
        A.S.xp += 20; A.save(); A.toast('+20 XP', 'Nói ngay'); return A.go('/ielts/feedback/speaking/g1');
      }
      im.i++; im.st = 'ready'; im.t = 0; return A.render();
    }
    if (a === 'imp-sound') { S.sound = !S.sound; impSave(S); return A.render(); }
    if (a === 'imp-shint') { S.hint = !S.hint; impSave(S); return A.render(); }
    if (a === 'imp-vi') { S.vi = !S.vi; impSave(S); return A.render(); }
    if (a === 'imp-prep') { S.prep = +el.dataset.v; impSave(S); return A.render(); }
  }

  // ═══════════════════════════ F8 · Nhận xét + lỗi lặp ═══════════════════════════
  var FB = [
    { k: 'Viết', t: 'Writing Test 1', s: 'Task 2 · luyện', d: '10/11/2026', st: 'band', b: 6.5, h: 'writing/f1' },
    { k: 'Viết', t: 'Writing Test 2', s: 'Cả đề · tính band', d: '09/11/2026', st: 'band', b: 6.5, h: 'writing/f7' },
    { k: 'Nói', t: 'Speaking Test 1', s: 'Đề đầy đủ · tính band', d: '09/11/2026', st: 'band', b: 6.0, h: 'speaking/g1' },
    { k: 'Viết', t: 'Writing Test 3', s: 'Task 1 · luyện', d: '08/11/2026', st: 'Đang chấm', h: 'writing/f2' },
    { k: 'Viết', t: 'Writing Test 4', s: 'Task 2 · luyện', d: '07/11/2026', st: 'Chờ lượt AI', h: 'writing/f3' },
    { k: 'Nói', t: 'Speaking Test 2', s: 'Part 2 · luyện', d: '06/11/2026', st: 'Chờ nhận giọng', h: 'speaking/g3' },
    { k: 'Nói', t: 'Speaking Test 3', s: 'Part 1, 3 · luyện', d: '05/11/2026', st: 'Lỗi — Chấm lại', h: 'speaking/g7' }
  ];
  var FB_SAMPLES = [{ k: 'Viết', t: 'Bài Viết mẫu', s: 'Task 2 · Opinion', d: '', st: 'band', b: 6.5, h: 'writing/f1' }, { k: 'Nói', t: 'Bài Nói mẫu', s: 'Part 1–3', d: '', st: 'band', b: 6.0, h: 'speaking/g1' }];
  function fbCard(x, sample) {
    var chip = x.st === 'band' ? '<span class="s4-bchip">' + band(x.b) + '</span>' : UI.chip(x.st, /Lỗi/.test(x.st) ? 'err' : 'warn');
    return '<a class="card s4-test s4-fb" href="#/ielts/feedback/' + x.h + '"><span class="s4-tk ' + (x.k === 'Viết' ? 'sk-w' : 'sk-s') + '">' + ic(x.k === 'Viết' ? 'note' : 'mic', 20) + '</span><span class="s4-tb"><b>' + x.t + (sample ? ' ' + UI.chip('Mẫu') : '') + '</b>' +
      '<span class="hint">' + x.k + ' · ' + x.s + (x.d ? ' · ' + x.d : '') + '</span></span>' + chip + '</a>';
  }
  function feedbackList(q) {
    var mine = subs().slice().reverse().map(function (sb) {
      var w = sb.kind === 'writing', tname = w ? (W_TESTS.filter(function (t) { return t.id === sb.test; })[0] || { name: sb.test }).name : sb.test === 'impromptu' ? 'Nói ngay' : (S_TESTS.filter(function (t) { return t.id === sb.test; })[0] || { name: sb.test }).name;
      return { k: w ? 'Viết' : 'Nói', t: tname, s: w ? (sb.tasks.length === 2 ? 'Cả đề · tính band' : 'Task ' + sb.tasks[0] + ' · luyện') : 'Đã nộp', d: sb.date.split('-').reverse().join('/'), st: sb.state === 'done' ? 'band' : sb.state === 'none' ? 'Không chấm được' : 'Đang chấm', b: sb.band, h: (w ? 'writing/r-' : 'speaking/rs-') + sb.id };
    });
    var empty = q.empty === '1', f = u.fb, list = (empty ? FB_SAMPLES : mine.concat(FB)).filter(function (x) { return f === 'all' || x.k === f; });
    var body = '<div class="s4-bar">' + UI.seg([['all', 'Tất cả'], ['Viết', 'Viết'], ['Nói', 'Nói']], f, 's4:fb-f') + '</div>' +
      (empty ? UI.note('Bạn chưa có bài nào. Đây là 2 bài mẫu, chỉ để đọc.', 'info') : '') +
      '<div class="s4-list">' + list.map(function (x) { return fbCard(x, empty); }).join('') + '</div>' +
      (empty ? '<div>' + UI.btn('Làm một đề', { kind: 'pri', href: '#/ielts/writing' }) + '</div>' : '');
    return page('Nhận xét', '', body);
  }
  var ML = [
    { k: 'Viết', t: 'Article', n: 5, d: '10/11/2026', a: 'have chance', b: 'have a chance', g: 'Articles (a, an, the)' },
    { k: 'Viết', t: 'Subject–verb agreement', n: 4, d: '10/11/2026', a: 'free education help', b: 'free education helps', g: 'Present simple' },
    { k: 'Nói', t: 'Past tense', n: 2, d: '09/11/2026', a: 'I go there last year', b: 'I went there last year', g: 'Past simple' },
    { k: 'Viết', t: 'Collocation', n: 2, d: '10/11/2026', a: 'money for this', b: 'money on this', g: '' },
    { k: 'Nói', t: 'Word stress', n: 1, d: '09/11/2026', a: 'university', b: 'u-ni-VER-si-ty', g: '' }
  ];
  // Nhật ký lỗi Viết & Nói (dữ liệu thật): lỗi từ bài Viết, Nói, Chính tả, Shadowing nằm ở store dùng chung 'real-errors'.
  // Luyện lại: gõ đúng cụm/từ → lỗi được đánh dấu "Đã sửa" (+5 XP lần đầu).
  var SRC = { writing: ['Viết', 'sk-w'], speaking: ['Nói', 'sk-s'], dictation: ['Chính tả', 'mut'], shadow: ['Shadowing', 'mut'] };
  function errGroups() {
    var by = {}, order = [];
    A.store('real-errors').get('list', []).forEach(function (e) {
      var core = e.quote || e.word, k = e.src + '|' + String(core).toLowerCase() + '|' + (e.fix || '');
      var g = by[k]; if (!g) { g = by[k] = { key: k, src: e.src, type: e.type || 'Từ nghe sai', a: core, b: e.fix || '', text: e.text || '', vi: e.vi || '', lesson: e.lesson, n: 0, last: e.date, fixed: true, ids: [] }; order.push(k); }
      g.n++; if (e.date > g.last) g.last = e.date; if (!e.fixed) g.fixed = false; g.ids.push(e.key);
    });
    return order.map(function (k) { return by[k]; }).sort(function (a, b) { return (a.fixed ? 1 : 0) - (b.fixed ? 1 : 0) || b.n - a.n || (a.key < b.key ? -1 : 1); });
  }
  function errLink(g) {
    if (g.src === 'writing') return '#/ielts/feedback/writing/r-' + String(g.lesson).split(':')[0];
    if (g.src === 'speaking') return '#/ielts/feedback/speaking/rs-' + String(g.lesson).split(':')[0];
    if (g.src === 'dictation') return '#/ielts/dictation/' + g.lesson;
    return '#/ielts/shadowing/' + String(g.lesson).split(':')[0];
  }
  function typeable(g) { return g.src === 'dictation' || g.src === 'shadow' || (g.b && !/^(Thêm|Tách|Đọc|Đưa|Xuống|Nhấn)/.test(g.b) && g.b.indexOf('-VER-') < 0 && !/[A-Z]{2,}/.test(g.b)); }
  function mistakesBody(q) {
    var rows = q.empty === '1' ? [] : errGroups(), open = rows.filter(function (r) { return !r.fixed; }).length, total = rows.reduce(function (s, r) { return s + r.n; }, 0);
    var tabs = '<div class="s4-bar"><span class="seg" role="tablist"><a role="tab" class="segb" href="#/ielts/error-log">Nghe</a><a role="tab" class="segb" href="#/ielts/error-log">Đọc</a><a role="tab" class="segb on" aria-selected="true" href="#/ielts/mistakes">Viết & Nói</a></span></div>';
    rows.forEach(function (r, i) { r.i = i; });
    function rowHtml(r) {
      var i = r.i;
      var sr = SRC[r.src] || ['Khác', 'mut'], body = r.b ? '<div><del>' + esc(r.a) + '</del> → <ins>' + esc(r.b) + '</ins></div>' : '<div>Từ: <b>' + esc(r.a) + '</b></div>';
      if (r.text) body += '<p class="hint">' + esc(r.text) + (r.vi ? ' · ' + esc(r.vi) : '') + '</p>';
      var expect = r.src === 'dictation' || r.src === 'shadow' ? r.a : r.b;
      var prac = r.fixed ? '' : (typeable(r) ? '<div class="s4-mx"><input class="inp" data-mx="' + i + '" placeholder="' + (r.src === 'dictation' || r.src === 'shadow' ? 'Gõ lại từ đúng' : 'Viết lại cụm đúng') + '" aria-label="Luyện lại" autocomplete="off" autocapitalize="off" spellcheck="false">' + UI.btn('Kiểm tra', { kind: 'pri', sm: true, act: 's4:mx-check', data: { v: i } }) + '</div>' : UI.btn('Đánh dấu đã sửa', { kind: 'out', sm: true, act: 's4:mx-mark', data: { v: i } }));
      return '<div class="card s4-mrow' + (r.fixed ? ' s4-fixed' : '') + '"><div class="s4-tags">' + UI.chip(sr[0], sr[1]) + '<b>' + esc(r.type) + '</b>' + UI.chip(r.n + ' lần', 'mut') + (r.fixed ? UI.chip('Đã sửa', 'ok') : '') + '<span class="hint">lần gần nhất ' + r.last.split('-').reverse().join('/') + '</span></div>' +
        body + prac + '<div><a class="lnk" href="' + errLink(r) + '">Mở bài gốc</a></div></div>';
    }
    var list = rows.length ? EP.list.view(A, q, { id: 'wsmistakes', items: rows, kind: 'page', size: 10, layout: 'rows', placeholder: 'Tìm loại lỗi',
      text: function (r) { return r.type + ' ' + r.a + ' ' + r.b; },
      filters: [{ key: 'skill', label: 'Kỹ năng', options: [['all', 'Tất cả'], ['writing', 'Viết'], ['speaking', 'Nói'], ['dictation', 'Chính tả'], ['shadow', 'Shadowing']], test: function (r, v) { return r.src === v; } }],
      row: rowHtml, empty: { title: 'Chưa có lỗi nào' } }) : '';
    return tabs + (rows.length ? '<p><b>' + open + ' lỗi chưa sửa</b> · ' + (rows.length - open) + ' đã sửa · ' + total + ' chỗ ghi nhận</p>' + list : UI.card(UI.empty({ icon: 'check', title: 'Chưa có lỗi Viết/Nói nào được ghi', desc: 'Làm một bài Viết, Nói, Chính tả hoặc Shadowing: lỗi sẽ hiện ở đây để luyện lại.', action: UI.btn('Làm bài Viết', { kind: 'pri', href: '#/ielts/writing' }) }), { cls: 's4-card' }));
  }
  function fixGroup(g) {
    var st = A.store('real-errors'), all = st.get('list', []);
    all.forEach(function (e) { if (g.ids.indexOf(e.key) >= 0) e.fixed = true; });
    st.set('list', all);
    var r = A.engine.progress.done('errfix', g.key, { xp: 5 }); A.toast(r.fresh ? '+5 XP' : 'Đã sửa', 'Lỗi đã được đánh dấu đã sửa'); A.render();
  }
  EP.s4Mistakes = function (api, q) { A = api; return mistakesBody(q || {}); };

  // ═══════════════════════════ Định tuyến + sự kiện ═══════════════════════════
  // ═══════════════════════════ Đề thật + chấm thật ═══════════════════════════
  // Đề: data/writing.js (9 đề) + data/speaking.js (6 đề). Nộp bài → A.engine.ai.feedback (xác định theo bài, trễ 1,5 s) → kết quả r-<mã> / rs-<mã>,
  // lưu ở store 'subs'; điểm vào A.engine.progress; lỗi vào store dùng chung 'real-errors' (Nhật ký lỗi của S6). Không gọi mạng, không dùng micro.
  var RL = { ok: false, err: false, loading: false };
  var T1_VI = { line: 'Line', bar: 'Bar', pie: 'Pie', table: 'Table', map: 'Map', process: 'Process', mixed: 'Mixed', letter: 'Thư' };
  var T2_EN = { opinion: 'Opinion', discussion: 'Discussion', problem_solution: 'Problem–solution', two_part: 'Two-part', advantages_disadvantages: 'Advantages–disadvantages' };
  var TOPIC_VI = { education: 'Giáo dục', city: 'Đô thị', work: 'Công việc', technology: 'Công nghệ', environment: 'Môi trường', daily_life: 'Đời sống', health: 'Sức khoẻ' };
  var P2_VI = { place: 'Địa điểm', person: 'Người', event: 'Sự kiện', object: 'Đồ vật', activity: 'Hoạt động' };
  var P3_VI = { compare: 'So sánh', cause: 'Nguyên nhân', predict: 'Dự đoán', pros_cons: 'Ưu–nhược', solution: 'Giải pháp', effect: 'Tác động', opinion: 'Quan điểm', change: 'Thay đổi' };
  var P1_VI = { self_home: 'Bản thân & nơi ở', study_work: 'Học tập & công việc', media_tech: 'Truyền thông & công nghệ', free_time: 'Thời gian rảnh', food: 'Ăn uống', shopping_money: 'Mua sắm & tiền', people_occasions: 'Con người & dịp lễ', weather: 'Thiên nhiên & thời tiết', travel: 'Du lịch', daily_life: 'Đời sống hằng ngày' };
  var SP_RAW = {};
  function rlLoad() {
    if (RL.ok || RL.loading) return;
    RL.loading = true; RL.err = false;
    Promise.all([A.loadData('writing'), A.loadData('speaking')]).then(function (r) {
      var done = {}; (store().get('subs', [])).forEach(function (s) { if (s.state === 'done') done[s.test] = 1; });
      W_TESTS = r[0].tests.map(function (t) {
        var o = { id: t.id, name: t.name, kind: t.variant === 'general' ? 'General' : 'Academic', t1: T1_VI[t.task1.type] || t.task1.type, t2: T2_EN[t.task2.type] || t.task2.type, topic: TOPIC_VI[t.topic] || t.topic, isNew: !done[t.id], done: !!done[t.id] };
        if (t.task1.type === 'letter') o.t1sub = /manager|company|council|shop|landlord/i.test(t.task1.prompt) ? 'Formal' : 'Informal';
        W_PROMPT[t.id] = { t1: { text: t.task1.prompt, chart: ['line', 'bar', 'pie', 'table', 'mixed'].indexOf(t.task1.type) >= 0 ? t.task1.chart : null, map: t.task1.type === 'map' }, t2: t.task2.prompt };
        return o;
      });
      W_TOPICS = W_TESTS.map(function (t) { return t.topic; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
      S_TESTS = r[1].tests.map(function (t) {
        SP_RAW[t.id] = t;
        return { id: t.id, name: t.name, p1: P1_VI[t.part1[0].category] || t.part1[0].topic, p2: P2_VI[t.part2.category] || t.part2.category, p3: P3_VI[t.part3.category] || t.part3.category, isNew: !done[t.id], done: !!done[t.id] };
      });
      SP_IMP = (r[1].impromptu && r[1].impromptu.topics) || [];
      RL.ok = true; RL.loading = false; A.render();
    }, function () { RL.err = true; RL.loading = false; A.render(); });
  }
  function rlWait(full, title, back) {
    rlLoad();
    var b = RL.err ? UI.error({ act: 's4:rlretry' }) : UI.loading();
    return full ? { full: true, html: UI.examFrame({ back: { label: 'Danh sách', href: back || '#/ielts/writing' }, title: title, body: b }) } : { active: 'feedback', html: page(title, '', b) };
  }
  function useSpeakTest(id) {
    var t = SP_RAW[id]; if (!t) return;
    S_EX.p1 = t.part1.map(function (g) { return { topic: g.topic, qs: g.questions }; });
    S_EX.p2 = { title: t.part2.title, say: t.part2.bullets };
    S_EX.p3 = t.part3.questions;
  }
  // Biểu đồ Task 1: line (có sẵn) · bar · pie · table · mixed
  var BAR_C = ['s4-bf0', 's4-bf1', 's4-bf2', 's4-bf3'];
  function chartFig(c) {
    if (c.type === 'bar') {
      var W = 460, H = 240, L = 44, B = 36, Tp = 16, R = 16, pw = W - L - R, ph = H - B - Tp, max = 0, n = c.categories.length, k = c.series.length;
      c.series.forEach(function (s) { s.values.forEach(function (v) { max = Math.max(max, v); }); });
      max = Math.ceil(max / 10) * 10 || 10;
      var y = function (v) { return Tp + ph - ph * v / max; }, g = '', gw = pw / n, bw = gw * 0.8 / k;
      for (var t = 0; t <= max; t += max / 4) g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(t) + '" y2="' + y(t) + '" class="s4-gl"/><text x="' + (L - 6) + '" y="' + (y(t) + 4) + '" text-anchor="end" class="s4-tx">' + t + '</text>';
      c.categories.forEach(function (cat, i) {
        g += '<text x="' + (L + gw * i + gw / 2) + '" y="' + (H - B + 16) + '" text-anchor="middle" class="s4-tx">' + esc(cat) + '</text>';
        c.series.forEach(function (s, si) { g += '<rect x="' + (L + gw * i + gw * 0.1 + bw * si) + '" y="' + y(s.values[i]) + '" width="' + (bw - 2) + '" height="' + (Tp + ph - y(s.values[i])) + '" class="' + BAR_C[si % 4] + '"/>'; });
      });
      var lg = c.series.map(function (se, si) { return '<span class="s4-lg"><i class="' + BAR_C[si % 4] + '"></i>' + esc(se.name) + '</span>'; }).join('');
      return '<figure class="s4-chart"><figcaption>' + esc(c.title) + '</figcaption><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(c.title) + '">' + g + '</svg><div class="s4-legend">' + lg + '</div></figure>';
    }
    if (c.type === 'pie') {
      var pies = c.series.map(function (s) {
        var tot = s.values.reduce(function (a, b) { return a + b; }, 0), a0 = -Math.PI / 2, sl = '';
        s.values.forEach(function (v, i) {
          var a1 = a0 + v / tot * Math.PI * 2, x0 = 70 + 54 * Math.cos(a0), y0 = 70 + 54 * Math.sin(a0), x1 = 70 + 54 * Math.cos(a1), y1 = 70 + 54 * Math.sin(a1);
          sl += '<path d="M70 70 L' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A54 54 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Z" class="' + BAR_C[i % 4] + ' s4-slice"/>'; a0 = a1;
        });
        return '<svg viewBox="0 0 140 150" role="img" aria-label="' + esc(c.title + ' ' + s.name) + '" class="s4-pie">' + sl + '<text x="70" y="146" text-anchor="middle" class="s4-tx">' + esc(s.name) + '</text></svg>';
      }).join('');
      var lg2 = c.categories.map(function (cat, i) { return '<span class="s4-lg"><i class="' + BAR_C[i % 4] + '"></i>' + esc(cat) + '</span>'; }).join('');
      return '<figure class="s4-chart"><figcaption>' + esc(c.title) + '</figcaption><div class="s4-pies">' + pies + '</div><div class="s4-legend">' + lg2 + '</div></figure>';
    }
    if (c.type === 'table' || c.type === 'mixed') {
      return '<figure class="s4-chart"><figcaption>' + esc(c.title) + '</figcaption><div class="s4-scrollx"><table class="s4-tbl"><thead><tr><th></th>' + c.series.map(function (s) { return '<th>' + esc(s.name) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        c.categories.map(function (cat, i) { return '<tr><th>' + esc(cat) + '</th>' + c.series.map(function (s) { return '<td>' + s.values[i] + esc(c.unit || '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></figure>';
    }
    return chartSvg(c);
  }
  // ── Chấm bài Viết/Nói: tìm lỗi bằng luật đơn giản trên chính chữ của người học ──
  function sentencesOf(text) { return String(text || '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+/).filter(Boolean); }
  var ART = /\b(is|are|have|has|get|got|take|make|be|was|had)\s+(good|great|important|big|serious|huge|new|bad|useful|difficult|easy|long)\s+(idea|job|chance|problem|reason|way|example|difference|effect|opportunity|decision)\b/i;
  var SVA = /\b(he|she|it|government|education|everyone|everybody|technology|society|school|people who)\s+(have|do|are|help|make|cause|need|lead|give|allow)\b/i;
  var SVA_FIX = { have: 'has', do: 'does', are: 'is', help: 'helps', make: 'makes', cause: 'causes', need: 'needs', lead: 'leads', give: 'gives', allow: 'allows' };
  function findIssues(sents, kind, min, words) {
    var out = [], seen = {};
    function add(o) { var k = o.s + o.quote; if (seen[k] || out.length >= 14) return; seen[k] = 1; out.push(o); }
    sents.forEach(function (s, si) {
      var m;
      if (/\bcan not\b/i.test(s)) add({ crit: 'grammar', type: 'Spelling / Form', s: si, quote: s.match(/\bcan not\b/i)[0], fix: 'cannot', why: 'Viết liền: "cannot".' });
      if ((m = s.match(SVA)) && !/^people who$/i.test(m[1])) add({ crit: 'grammar', type: 'Subject–verb agreement', s: si, quote: m[0], fix: m[1] + ' ' + SVA_FIX[m[2].toLowerCase()], why: '"' + m[1] + '" là chủ ngữ số ít, động từ cần chia số ít.' });
      if ((m = s.match(ART))) { var an = /^(important|easy|useful|new)/i.test(m[2]) && /^[aeiou]/i.test(m[2]) ? 'an' : 'a'; add({ crit: 'grammar', type: 'Article', s: si, quote: m[2] + ' ' + m[3], fix: an + ' ' + m[2] + ' ' + m[3], why: '"' + m[3] + '" đếm được số ít, cần mạo từ ' + an + '.' }); }
      if ((m = s.match(/\ba lot of\b/i))) add({ crit: 'lexical', type: 'Word choice', s: si, quote: m[0], fix: 'a significant number of', why: '"a lot of" quá thân mật cho bài học thuật.' });
      if ((m = s.match(/\bvery (good|bad|big|important)\b/i))) add({ crit: 'lexical', type: 'Word choice', s: si, quote: m[0], fix: { good: 'excellent', bad: 'terrible', big: 'enormous', important: 'crucial' }[m[1].toLowerCase()], why: 'Dùng một tính từ mạnh thay cho "very + tính từ".' });
      if (/\bspend (\w+ )?money for\b/i.test(s)) add({ crit: 'lexical', type: 'Collocation', s: si, quote: s.match(/money for/i)[0], fix: 'money on', why: 'Collocation đúng: "spend money on".' });
      if (s.split(/\s+/).length > 35) add({ crit: 'coherence', type: 'Long sentence', s: si, quote: s.split(/\s+/).slice(0, 5).join(' '), fix: 'Tách thành hai câu ngắn', why: 'Câu trên 35 từ khó theo dõi; tách ở từ nối.' });
    });
    if (words < min && sents.length) add({ crit: 'task', type: 'Development', s: sents.length - 1, quote: sents[sents.length - 1].split(/\s+/).slice(0, 4).join(' '), fix: 'Thêm một ví dụ cụ thể để đủ ' + min + ' từ', why: 'Bài ngắn hơn ' + min + ' từ nên ý chưa được phát triển đủ.' });
    return out;
  }
  function applyFixes(sents, issues) {
    return sents.map(function (s, si) { var o = s; issues.filter(function (i) { return i.s === si && (i.crit === 'grammar' || i.crit === 'lexical') && i.type !== 'Long sentence'; }).forEach(function (i) { o = o.replace(i.quote, i.fix); }); return o; });
  }
  function vocabDist(text) {
    var ws = String(text).toLowerCase().match(/[a-z']+/g) || [], b = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 };
    ws.forEach(function (w) { var l = w.length; b[l <= 3 ? 'A1' : l === 4 ? 'A2' : l <= 6 ? 'B1' : l <= 8 ? 'B2' : l <= 10 ? 'C1' : 'C2']++; });
    var n = ws.length || 1; Object.keys(b).forEach(function (k) { b[k] = Math.round(b[k] / n * 100); }); return b;
  }
  var ALTS = { good: ['beneficial', 'advantageous'], important: ['crucial', 'essential'], many: ['numerous', 'a great number of'], big: ['significant', 'considerable'], think: ['believe', 'would argue'], people: ['individuals', 'members of the public'], thing: ['aspect', 'factor'], very: ['highly', 'particularly'], 'a lot of': ['plenty of', 'a significant number of'] };
  function rephraseOf(text) {
    var out = []; Object.keys(ALTS).forEach(function (k) { var m = String(text).match(new RegExp('\\b' + k + '\\b', 'gi')); if (m && m.length >= (k === 'a lot of' ? 1 : 3)) out.push({ phrase: k, count: m.length, alt: ALTS[k] }); });
    return out.sort(function (a, b) { return b.count - a.count; }).slice(0, 2);
  }
  var CEFR_OF = function (b) { return b >= 8.5 ? 'C2' : b >= 7 ? 'C1' : b >= 5.5 ? 'B2' : b >= 4 ? 'B1' : 'A2'; };
  var WK = ['task', 'coherence', 'lexical', 'grammar'], SK4 = ['fluency', 'lexical', 'grammar', 'pronunciation'];
  function subScores(b, labels) { return labels.map(function (l, i) { return [l, Math.max(4, Math.min(8, b + (i % 3 === 1 ? -0.5 : i % 3 === 2 ? 0.5 : 0)))]; }); }
  function genRW(sub, taskText, task, fb) {
    var sents = sentencesOf(taskText), words = wc(taskText), min = MIN[task], issues = findIssues(sents, 'w', min, words);
    var bands = {}; WK.forEach(function (k, i) { bands[k] = fb.criteria[i]; }); bands.overall = fb.band;
    var worst = WK.slice().sort(function (a, b) { return bands[a] - bands[b]; })[0], names = { task: 'Task', coherence: 'Coherence', lexical: 'Vocabulary', grammar: 'Grammar' };
    var cnt = {}; issues.forEach(function (i) { cnt[i.crit] = (cnt[i.crit] || 0) + 1; });
    var cm = function (k, ok, bad) { return cnt[k] ? bad + ' Tìm thấy ' + cnt[k] + ' chỗ cần sửa (xem tab ' + names[k] + ').' : ok; };
    var imp = [];
    issues.slice(0, 3).forEach(function (i, k) { imp.push({ title: i.type + ': “' + i.quote + '”', detail: i.why + ' Gợi ý: ' + i.fix + '.', priority: k === 0 }); });
    fb.fixes.forEach(function (f) { if (imp.length < 4) imp.push({ title: f.replace(/[;.].*$/, ''), detail: f }); });
    var paras = String(taskText).split(/\n+/).filter(function (x) { return x.trim(); });
    return { real: true, kind: 'Task ' + task, scope: 'Task ' + task + ' · luyện, không tính band', words: words, cefr: CEFR_OF(fb.band), bands: bands,
      sub: { task: subScores(bands.task, ['Trả lời đúng đề', 'Phát triển ý', 'Nêu quan điểm', 'Hình thức']), coherence: subScores(bands.coherence, ['Tổ chức bài', 'Chia đoạn', 'Từ nối']), lexical: subScores(bands.lexical, ['Vốn từ đa dạng', 'Dùng từ chính xác', 'Collocation']), grammar: subScores(bands.grammar, ['Đa dạng cấu trúc', 'Chính xác', 'Dấu câu']) },
      comments: { task: cm('task', fb.strengths[0], fb.fixes[0] || 'Bài cần phát triển ý rõ hơn.'), coherence: cm('coherence', fb.strengths[1] || fb.strengths[0], 'Câu dài làm ý khó theo dõi.'), lexical: cm('lexical', fb.tips[0] || 'Từ vựng đủ dùng.', 'Còn cách dùng từ chưa tự nhiên.'), grammar: cm('grammar', 'Không phát hiện lỗi ngữ pháp rõ ràng theo các luật kiểm tra.', 'Có lỗi ngữ pháp lặp lại.') },
      strengths: fb.strengths, focus: { crit: worst, comment: fb.fixes[0] || 'Tập trung tiêu chí điểm thấp nhất.' },
      improvement: imp.length ? imp : [{ title: 'Giữ phong độ', detail: fb.tips[0], priority: true }], issues: issues, vocab: vocabDist(taskText), rephrase: rephraseOf(taskText),
      outline: paras.slice(0, 3).map(function (p, i) { return { idea: (i === 0 ? 'Mở bài: ' : i === paras.length - 1 ? 'Kết bài: ' : 'Thân bài: ') + sentencesOf(p)[0].slice(0, 90), up: 'Thêm một ví dụ hoặc số liệu cụ thể ở đoạn này.' }; }),
      improved: applyFixes(sents, issues).join(' '), tip: names[worst], sents: sents };
  }
  // ── Nói: lời nói giả lập (không micro) từ kho câu trả lời mẫu + gợi ý mở đầu thật ──
  var SAYBANK = ['I would say that it depends on the situation, but in general I feel quite positive about it.', 'For example, last year I had a similar experience and it taught me a lot.', 'Uh, another reason is that it is a good way to relax and meet new people.', 'To be honest, I do not do it very often, but I would like to do it more in the future.', 'In my country, many people think that this is very important for young people.', 'Um, I think the main advantage is that it saves time and money.', 'On the other hand, there are some problems because it can be expensive.', 'Overall, I believe it has changed a lot in the last twenty years.'];
  var STRESS = [['university', 'u-ni-VER-si-ty', '/ˌjuːnɪˈvɜːsəti/', 'Nhấn âm thứ 3.'], ['important', 'im-POR-tant', '/ɪmˈpɔːtənt/', 'Nhấn âm thứ 2.'], ['experience', 'ex-PE-ri-ence', '/ɪkˈspɪəriəns/', 'Nhấn âm thứ 2.'], ['advantage', 'ad-VAN-tage', '/ədˈvɑːntɪdʒ/', 'Nhấn âm thứ 2.'], ['situation', 'si-tu-A-tion', '/ˌsɪtʃuˈeɪʃn/', 'Nhấn âm thứ 3.'], ['particular', 'par-TI-cu-lar', '/pəˈtɪkjələ/', 'Nhấn âm thứ 2.']];
  function fakeSpeech(qText, part, sec) {
    var h = hashS(qText), n = Math.max(2, Math.min(part === 2 ? 9 : 5, Math.round(sec / (part === 2 ? 11 : 6)))), out = [], i;
    var openers = [];
    var imp = SP_IMP || []; imp.forEach(function (t) { if (t.part === part && t.openers) t.openers.forEach(function (o) { openers.push(o); }); });
    out.push(openers.length ? openers[h % openers.length] : 'Well, I think this is an interesting question.');
    for (i = 1; i < n; i++) out.push(SAYBANK[(h + i * 3) % SAYBANK.length]);
    return out.join(' ');
  }
  var SP_IMP = null;
  function hashS(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
  function genSR(sub, fb) {
    var ans = sub.answers.map(function (a, k) {
      if (a.status !== 'ok') return { n: k + 1, part: a.part, q: a.q, status: a.status, sec: a.sec };
      var h = hashS(a.q + a.text), words = wc(a.text), uh = (a.text.match(/\b(uh|um)\b/gi) || []).length, sents = sentencesOf(a.text), iss = findIssues(sents, 's', 0, 99);
      var better = applyFixes(sents, iss).join(' ').replace(/\b(Uh|Um|uh|um),?\s*/g, '');
      return { n: k + 1, part: a.part, q: a.q, status: 'ok', sec: a.sec, wpm: Math.round(words / Math.max(a.sec, 6) * 60), pauses: h % 4, fillers: { uh: (a.text.match(/\buh\b/gi) || []).length, um: (a.text.match(/\bum\b/gi) || []).length }, conn: connOf(a.text), conf: 0.7 + (h % 25) / 100, text: a.text, better: better + (iss.length ? '' : ' (Câu trả lời đã khá tự nhiên; thử thêm một ví dụ cá nhân.)') };
    });
    var ok = ans.filter(function (a) { return a.status === 'ok'; }), issues = [];
    ok.forEach(function (a) {
      findIssues(sentencesOf(a.text), 's', 0, 99).forEach(function (i) { if (i.crit === 'grammar' || i.crit === 'lexical') issues.push({ crit: i.crit, type: i.type, a: a.n, quote: i.quote, fix: i.fix, why: i.why }); });
      STRESS.some(function (st) { if (new RegExp('\\b' + st[0] + '\\b', 'i').test(a.text)) { issues.push({ crit: 'pronunciation', type: 'Word stress', a: a.n, quote: st[0], fix: st[1], why: st[3], ipa: st[2] }); return true; } return false; });
    });
    var bands = {}; SK4.forEach(function (k, i) { bands[k] = fb.criteria[i]; }); bands.overall = fb.band;
    var worst = SK4.slice().sort(function (a, b) { return bands[a] - bands[b]; })[0], names = { fluency: 'Fluency', lexical: 'Vocabulary', grammar: 'Grammar', pronunciation: 'Pronunciation' };
    var all = ok.map(function (a) { return a.text; }).join(' ');
    return { real: true, cefr: CEFR_OF(fb.band), parts: ok.length + '/' + ans.length, bands: bands,
      sub: { fluency: subScores(bands.fluency, ['Trôi chảy', 'Liên kết ý', 'Phát triển ý']), lexical: subScores(bands.lexical, ['Vốn từ đa dạng', 'Dùng từ chính xác', 'Collocation']), grammar: subScores(bands.grammar, ['Đa dạng cấu trúc', 'Chính xác']), pronunciation: subScores(bands.pronunciation, ['Âm', 'Trọng âm, nhịp', 'Ngữ điệu']) },
      comments: { fluency: fb.strengths[0] + ' ' + (fb.fixes[0] || ''), lexical: fb.tips[0] || 'Từ vựng đủ dùng.', grammar: issues.filter(function (i) { return i.crit === 'grammar'; }).length ? 'Có ' + issues.filter(function (i) { return i.crit === 'grammar'; }).length + ' lỗi ngữ pháp trong lời bạn nói.' : 'Không phát hiện lỗi ngữ pháp rõ ràng.', pronunciation: 'Ước lượng từ lời bạn nói (chưa dùng âm thanh thật). ' + (fb.fixes[1] || '') },
      strengths: fb.strengths, focus: { crit: worst, comment: fb.fixes[0] || 'Tập trung tiêu chí điểm thấp nhất.' },
      improvement: fb.fixes.map(function (f, i) { return { title: f.replace(/[;.].*$/, ''), detail: f, priority: i === 0 }; }).concat([{ title: 'Luyện thêm', detail: fb.tips[0] }]), answers: ans, issues: issues, vocab: vocabDist(all), rephrase: rephraseOf(all), tip: names[worst] };
  }
  function connOf(t) { var o = {}; ['and', 'because', 'but', 'so', 'however', 'for example'].forEach(function (w) { var m = String(t).match(new RegExp('\\b' + w + '\\b', 'gi')); if (m) o[w] = m.length; }); return o; }
  EP.s4Real = { sentencesOf: sentencesOf, findIssues: findIssues, applyFixes: applyFixes,
    // Cho Công cụ (S6): chấm bài dán vào / ghi âm giả lập bằng cùng bộ chấm; trả mã bài để mở /ielts/feedback/…
    gradeWriting: function (label, task, text, rq) { A = EP.api(); var t = {}; t[task] = text; return submitWriting(label, [task], t, rq || ''); },
    gradeSpeaking: function (label, part, question, sec, rq) { A = EP.api(); return submitSpeaking(label, [{ part: part, q: question, status: 'ok', sec: sec, text: fakeSpeech(question, part, sec) }], rq || ''); } };
  // ── Lưu bài + chấm ──
  function subs() { return store().get('subs', []); }
  function saveSubs(l) { store().set('subs', l); }
  function subById(id) { return subs().filter(function (s) { return s.id === id; })[0]; }
  function logErrors(src, sub, issues, texts) {
    var st = A.store('real-errors'), all = st.get('list', []), d = A.engine.today();
    issues.forEach(function (i) {
      var key = sub.id + ':' + (i.s != null ? i.s : i.a) + ':' + i.quote;
      if (all.some(function (e) { return e.key === key; })) return;
      all.push({ src: src, key: key, type: i.type, crit: i.crit, quote: i.quote, fix: i.fix, why: i.why, text: texts && (i.s != null ? texts[i.s] : '') || '', lesson: sub.id, date: d, fixed: false });
    });
    st.set('list', all);
  }
  function submitWriting(testId, tasks, texts, fromQ) {
    var id = 'w' + Date.now().toString(36), sub = { id: id, kind: 'writing', test: testId, tasks: tasks, texts: texts, date: A.engine.today(), time: nowHM(), state: 'wait', from: fromQ };
    var l = subs(); l.push(sub); saveSubs(l);
    var whole = tasks.length === 2, mainTask = tasks[tasks.length - 1], text = texts[mainTask];
    var jobs = tasks.map(function (t) { return A.engine.ai.feedback('writing', texts[t]); });
    Promise.all(jobs).then(function (fbs) {
      var cur = subs(), s = cur.filter(function (x) { return x.id === id; })[0]; if (!s) return;
      s.fb = {}; tasks.forEach(function (t, i) { s.fb[t] = fbs[i]; });
      s.band = whole ? A.engine.score.writingTest(fbs[0].band, fbs[1].band) : fbs[0].band;
      s.state = 'done'; saveSubs(cur);
      var res = A.engine.progress.done('writing', testId + ':' + tasks.join(''), { score: s.band, xp: whole ? 30 : 20 });
      s.xp = res.xp; saveSubs(cur);
      logErrors('writing', s, genRW(s, text, mainTask, fbs[fbs.length - 1]).issues, sentencesOf(text));
      if (A.parse().parts[1] === 'feedback') A.render();
    });
    return id;
  }
  function roadQuery(q) { return ['from', 'node', 's', 'rm'].filter(function (k) { return q[k]; }).map(function (k) { return k + '=' + encodeURIComponent(q[k]); }).join('&'); }
  function doSubmitW(id, whole, tk, q, force) {
    var d = draftGet(), tasks = whole ? [1, 2] : [tk], texts = {};
    if (force) tasks = [1];
    tasks.forEach(function (t) { texts[t] = d[id + ':' + t] || ''; });
    if (whole && !wc(texts[2])) { tasks = [1]; }
    var sid = submitWriting(id, tasks, texts, roadQuery(q)), rq = roadQuery(q);
    tasks.forEach(function (t) { d[id + ':' + t] = ''; }); store().set('draft', d); u.wstart = {};
    return A.go('/ielts/feedback/writing/r-' + sid + (rq ? '?' + rq : ''));
  }
  function submitSpeaking(testId, answers, fromQ) {
    var id = 's' + Date.now().toString(36), sub = { id: id, kind: 'speaking', test: testId, answers: answers, date: A.engine.today(), time: nowHM(), state: 'wait', from: fromQ };
    var l = subs(); l.push(sub); saveSubs(l);
    var text = answers.filter(function (a) { return a.status === 'ok'; }).map(function (a) { return a.text; }).join(' ');
    A.engine.ai.feedback('speaking', text).then(function (fb) {
      var cur = subs(), s = cur.filter(function (x) { return x.id === id; })[0]; if (!s) return;
      s.fb = fb; s.band = fb.band; s.state = text ? 'done' : 'none'; saveSubs(cur);
      if (text) { var res = A.engine.progress.done('speaking', testId + ':' + answers.map(function (a) { return a.part; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(''), { score: fb.band, xp: 30 }); s.xp = res.xp; saveSubs(cur); var sr = genSR(s, fb); logErrors('speaking', s, sr.issues, null); }
      if (A.parse().parts[1] === 'feedback') A.render();
    });
    return id;
  }

  function route(p, q, api) {
    A = api;
    if (p[0] !== 'ielts') return null;
    var a = p[1], b = p[2], c = p[3];
    if (a === 'mock-tests' && (q.tab === 'writing' || q.tab === 'speaking')) {
      var keep = FRAME_Q.filter(function (k) { return q[k]; }).map(function (k) { return k + '=' + q[k]; });
      return { redirect: '/ielts/' + q.tab + (keep.length ? '?' + keep.join('&') : '') };
    }
    var needReal = !RL.ok && !q.state && (a === 'writing' || a === 'speaking' || (a === 'feedback' && c && /^r[sw]?-/.test(c)) || (a === 'impromptu' && b === 'run'));
    if (needReal) return a === 'feedback' ? rlWait(false, 'Kết quả') : rlWait(!!b || a === 'impromptu', a === 'speaking' ? 'Nói' : a === 'impromptu' ? 'Nói ngay' : 'Viết', a === 'speaking' ? '#/ielts/speaking' : '#/ielts/writing');
    if (a === 'writing') return b ? { full: true, html: writeScreen(b, q, p) } : { active: 'writing', html: writeList(q) };
    if (a === 'speaking') return b ? { full: true, html: speakScreen(b, q, p) } : { active: 'speaking', html: speakList() };
    if (a === 'feedback') {
      if (b === 'writing' && c) return { active: 'feedback', html: writeResult(c, q, p) };
      if (b === 'speaking' && c) return { active: 'feedback', html: speakResult(c, q, p) };
      if (!b) return { active: 'feedback', html: feedbackList(q) };
    }
    if (a === 'impromptu') {
      if (b === 'run') return { full: true, html: impRun(q, p) };
      if (b === 'history') return { full: true, html: impHistory(q) };
      return { full: true, html: impReady(q) };
    }
    if (a === 'mistakes') return { active: 'mistakes', html: page('Nhật ký lỗi', '', mistakesBody(q)) };
    return null;
  }
  function overlay(api) {
    A = api; var r = A.parse(), p = r.parts, q = r.q;
    if (p[0] !== 'ielts') return '';
    if (p[1] === 'writing') return p[2] ? writeDialog(p) : (q.pick ? writePick(q.pick) : '');
    if (p[1] === 'speaking') return p[2] ? (q.mic ? '' : speakDialog(p)) : (q.pick ? speakPick(q.pick) : '');
    return '';
  }
  function act(a, el, api) {
    A = api; var r = A.parse(), p = r.parts, q = r.q;
    if (a.indexOf('rw-') === 0) return rwAct(a, el);
    if (a.indexOf('imp-') === 0) return impAct(a, el);
    if (a === 'rlretry') { RL.err = false; return A.render(); }
    if (a === 'mx-check' || a === 'mx-mark') {
      var gs = errGroups(), gg = gs[+el.dataset.v]; if (!gg) return;
      if (a === 'mx-mark') return fixGroup(gg);
      var inp = el.closest('.s4-mrow').querySelector('input'), val = norm(inp ? inp.value : ''), want = norm(gg.src === 'dictation' || gg.src === 'shadow' ? gg.a : gg.b);
      if (val && (gg.src === 'dictation' || gg.src === 'shadow' ? val === want : val.indexOf(want) >= 0)) return fixGroup(gg);
      return A.toast('Chưa đúng', 'Thử lại, hoặc mở bài gốc để xem lại câu', 'err');
    }
    if (a === 'kind') { u.gt = el.dataset.v === 'General'; return A.render(); }
    if (a === 'topic') { u.topic = el.dataset.v; return A.render(); }
    if (a === 'scope') { u.scope = u.scope || { 1: true, 2: true }; u.scope[el.dataset.k] = !u.scope[el.dataset.k]; return A.render(); }
    if (a === 'sp-scope') { u.sscope = u.sscope || { 1: true, 2: true, 3: true }; u.sscope[el.dataset.k] = !u.sscope[el.dataset.k]; return A.render(); }
    if (a === 'closepick') return A.go('/ielts/' + (p[1] === 'speaking' ? 'speaking' : 'writing'));
    if (a === 'dlgclose') { if (p[1] === 'writing') u.wdlg = null; else if (u.sp) { if (u.sp.st === 'silent') return; u.sp.dlg = null; } return A.render(); }
    if (a === 'wexit') { u.wdlg = 'exit'; return A.render(); }
    if (a === 'wtask') { u.wtask = +el.dataset.v; return A.render(); }
    if (a === 'wsubmit') {
      var id = el.dataset.id || p[2], d = draftGet(), whole = !q.task, tk = whole ? u.wtask : +q.task, n = wc(d[id + ':' + tk]);
      if (whole && !wc(d[id + ':2'])) { u.wdlg = 'submit'; return A.render(); }
      if (n < FLOOR[tk]) return A.toast('Bài quá ngắn để chấm', 'Cần ít nhất ' + FLOOR[tk] + ' từ', 'err');
      if (RL.ok && W_TESTS.some(function (t) { return t.id === id; })) return doSubmitW(id, whole, tk, q);
      return A.go('/ielts/feedback/writing/' + (whole ? 'f7' : 'f1'));
    }
    if (a === 'wforce') { var id2 = p[2], d2 = draftGet(), q2 = q; return doSubmitW(id2, false, 1, q2, true); }
    if (a === 'open') { u.open[el.dataset.v] = !u.open[el.dataset.v]; return A.render(); }
    if (a === 'crit') { u.crit = el.dataset.v; return A.render(); }
    if (a === 'mode') { u.mode = el.dataset.v; return A.render(); }
    if (a === 'savewords') return A.toast('Đã lưu vào Từ của tôi', el.dataset.v);
    if (a === 'regrade') { A.toast('Đã gửi chấm lại'); return A.go('/ielts/feedback/' + (p[2] === 'speaking' ? 'speaking' : 'writing') + '/' + el.dataset.to); }
    if (a === 'fb-f') { u.fb = el.dataset.v; return A.render(); }
    // Nói
    if (a === 'tutor') { return EP.tutorOpen ? EP.tutorOpen(el.dataset.v) : A.toast('Gia sư AI sẽ trả lời ở đây'); }
    if (a === 'sp-p3') { u.p3 = u.p3 === el.dataset.v ? null : el.dataset.v; return A.render(); }
    if (a === 'sp-allow') { u.micOk = true; return A.go('/ielts/speaking/' + el.dataset.id + '?parts=1,2,3&live=1'); }
    if (a === 'spexit') { if (u.sp) u.sp.dlg = 'exit'; return A.render(); }
    if (a === 'sp-leave') { u.sp = null; return A.go('/ielts/speaking'); }
    if (a === 'sp-start') { if (!u.sp) return; u.sp.st = 'rec'; u.sp.t = 0; u.sp.stat = false; return A.render(); }
    if (a === 'sp-stop') return spStop();
    if (a === 'sp-redo') { if (!u.sp) return; u.sp.st = u.sp.qs[u.sp.i].part === 2 ? 'prep' : 'ready'; u.sp.t = 0; u.sp.stat = false; return A.render(); }
    if (a === 'sp-next' || a === 'sp-retry' || a === 'sp-skip') return spAdvance(a === 'sp-skip');
    if (a === 'sp-replay') return A.toast('Đang phát giọng giám khảo');
    if (a === 'sp-finish') { var sf = u.sp; if (sf && sf.real) { if (sf.ans.filter(Boolean).length < 1 && sf.st !== 'ready') spRecord(sf, false); return spFinish(sf); } u.sp = null; return A.go('/ielts/feedback/speaking/g1'); }
    if (a === 'sp-rpart') { u.rpart = +el.dataset.v; return A.render(); }
    if (a === 'sp-rcrit') { u.rcrit = el.dataset.v; return A.render(); }
    if (a === 'sp-rmode') { u.rmode = el.dataset.v; return A.render(); }
    if (a === 'sp-gtab') { u.gtab = el.dataset.v; return A.render(); }
    if (a === 'sp-listen') return A.toast('Đang phát bản ghi của bạn');
    if (a === 'sp-rerec') return A.go('/ielts/speaking/s1?parts=2&live=1');
  }
  // Sau mỗi lần vẽ: đồng hồ, gõ bài, cuộn tới thẻ, dọn trạng thái khi rời màn
  function after(api) {
    A = api; var r = A.parse(), p = r.parts, q = r.q, fr = A.frame;
    if (u.timer) { clearInterval(u.timer); u.timer = null; }
    var onWrite = p[0] === 'ielts' && p[1] === 'writing' && p[2], onSpeak = p[0] === 'ielts' && p[1] === 'speaking' && p[2] && !q.mic, onRun = p[0] === 'ielts' && p[1] === 'impromptu' && p[2] === 'run';
    if (!onWrite) { u.wsig = null; u.wbase = null; }
    if (onWrite && !q.time && RL.ok && W_TESTS.some(function (t) { return t.id === p[2]; })) {
      u.timer = setInterval(function () {
        var el = fr.querySelector('.timer'); if (!el || !u.wstart) { clearInterval(u.timer); u.timer = null; return; }
        var whole = !q.task, task = whole ? u.wtask : +q.task; el.outerHTML = timerHtml(wRemain(p[2], task, whole));
      }, 1000);
    }
    if (!onSpeak) u.sp = null;
    if (!onRun) u.imp.runSig = null;
    if (onSpeak && u.sp && !u.sp.stat && (u.sp.st === 'rec' || u.sp.st === 'prep') && !u.sp.dlg) {
      u.timer = setInterval(function () {
        var s = u.sp, el = fr.querySelector('#s4-t'); if (!s || !el || (s.st !== 'rec' && s.st !== 'prep')) { clearInterval(u.timer); u.timer = null; return; }
        s.t++;
        if (s.st === 'prep') { if (s.t >= 60) { s.t = 60; clearInterval(u.timer); u.timer = null; } el.textContent = 'Chuẩn bị ' + mmss(60 - s.t); }
        else { el.textContent = mmss(s.t) + ' / ' + mmss(S_MAX[s.qs[s.i].part]); if (s.t >= S_MAX[s.qs[s.i].part]) spStop(); }
      }, 1000);
    }
    if (onRun && (u.imp.st === 'rec' || u.imp.st === 'prep')) {
      u.timer = setInterval(function () {
        var im = u.imp, el = fr.querySelector('#s4-t'); if (!el || (im.st !== 'rec' && im.st !== 'prep')) { clearInterval(u.timer); u.timer = null; return; }
        im.t++; var S = impSets();
        if (im.st === 'prep') { if (im.t >= S.prep) { clearInterval(u.timer); u.timer = null; } el.textContent = 'Chuẩn bị ' + mmss(S.prep - im.t); }
        else { el.textContent = mmss(im.t) + ' / ' + mmss(S_MAX[im.part]); if (im.t >= S_MAX[im.part]) impAct('imp-stop', null); }
      }, 1000);
    }
    if (!fr.dataset.s4in) {
      fr.dataset.s4in = '1';
      fr.addEventListener('input', function (ev) {
        var e = ev.target;
        if (e.id === 's4-ta') {
          var task = +e.dataset.task, d = draftGet(); d[e.dataset.id + ':' + task] = e.value; store().set('draft', d);
          var c = fr.querySelector('#s4-wc'); if (c) c.textContent = wc(e.value) + ' / ' + MIN[task] + ' từ';
          var s = fr.querySelector('#s4-save'); if (s) s.textContent = 'Đã tự lưu ' + nowHM();
        } else if (e.dataset && e.dataset.rw) { (u.cards[e.dataset.rw] = u.cards[e.dataset.rw] || { val: '', res: null, ans: false }).val = e.value; }
        else if (e.id === 's4-notes') u.imp.notes = e.value;
      });
      fr.addEventListener('keydown', function (ev) {
        var e = ev.target;
        if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey) && e.dataset && e.dataset.rw && e.dataset.rw !== 'v1') {
          ev.preventDefault(); var b = fr.querySelector('[data-act="s4:rw-check"][data-v="' + e.dataset.rw + '"]'); if (b && !b.disabled) b.click();
        }
      });
    }
    if (q.card && u.scrolled !== location.hash) { u.scrolled = location.hash; var t = fr.querySelector(q.card === 'v1' ? '#s4-c-v1' : '.s4-rwc'); if (t && t.scrollIntoView) t.scrollIntoView(); }
  }
  function reset() { if (u.timer) clearInterval(u.timer); var api = EP.api && EP.api(); u = fresh(); if (api) api.store(ID).clear(); }

  EP.register({
    id: ID, prefix: 's4', sprint: 'S4', title: 'Viết & Nói',
    screens: [
      ['#/ielts/writing', '1. Viết · danh sách'], ['#/ielts/writing?pick=w1', '2. Viết · hộp phạm vi'], ['#/ielts/writing?by=type', '3. Viết · theo dạng'],
      ['#/ielts/speaking', '4. Nói · danh sách'], ['#/ielts/speaking?pick=s1', '5. Nói · hộp phạm vi'], ['#/ielts/writing?empty=1', '6. Danh sách · rỗng'], ['#/ielts/writing?quota=0', '7. Danh sách · hết lượt AI'],
      ['#/ielts/writing/w1?task=1', '8. Task 1 · biểu đồ'], ['#/ielts/writing/w2?task=1', '9. Task 1 · Map'], ['#/ielts/writing/w3?task=1', '10. Task 1 · Thư (General)'], ['#/ielts/writing/w1?task=2', '11. Task 2'],
      ['#/ielts/writing/w1', '12. Cả đề · 2 tab'], ['#/ielts/writing/w1?time=low', '13. Còn 5 phút'], ['#/ielts/writing/w1?task=1&time=over', '14. Luyện · hết giờ'], ['#/ielts/writing/w1?task=2&short=1', '15. Dưới số từ tối thiểu'],
      ['#/ielts/writing/w1?submit=1', '16. Nộp · task còn trống'], ['#/ielts/writing/w1?exit=1', '17. Thoát · lưu nháp'], ['#/ielts/writing/w1?offline=1', '18. Mất mạng'],
      ['#/ielts/feedback/writing/f1', '19. Kết quả Viết · xong'], ['#/ielts/feedback/writing/f1?tab=grammar', '20. Phản hồi chi tiết'], ['#/ielts/feedback/writing/f1?view=model', '21. Bài mẫu band 9'],
      ['#/ielts/feedback/writing/f2', '22. Đang chấm'], ['#/ielts/feedback/writing/f3', '23. Hết lượt AI'], ['#/ielts/feedback/writing/f4', '24. Chưa có khoá AI'], ['#/ielts/feedback/writing/f5', '25. Chấm lỗi'],
      ['#/ielts/feedback/writing/f6', '26. Quá ngắn'], ['#/ielts/feedback/writing/f7', '27. Cả đề · band chung'],
      ['#/ielts/speaking/s1?mic=ask', '28. Xin quyền micro'], ['#/ielts/speaking/s1?mic=denied', '29. Micro bị chặn'], ['#/ielts/speaking/s1?parts=1', '30. Part 1'], ['#/ielts/speaking/s1?parts=2', '31. Part 2 · chuẩn bị'],
      ['#/ielts/speaking/s1?parts=2&rec=1', '32. Part 2 · đang nói'], ['#/ielts/speaking/s1?parts=2&rec=done', '33. Part 2 · đã ghi'], ['#/ielts/speaking/s1?parts=3', '34. Part 3'],
      ['#/ielts/speaking/s1?parts=1&silent=1', '35. Không nghe thấy giọng'], ['#/ielts/speaking/s1?parts=1&upload=err', '36. Tải lên lỗi'], ['#/ielts/speaking/s1?parts=1&tts=err', '37. Giọng giám khảo lỗi'], ['#/ielts/speaking/s1?exit=1', '38. Thoát · Tiếp tục'],
      ['#/ielts/feedback/speaking/g1', '39. Kết quả Nói · xong'], ['#/ielts/feedback/speaking/g1?tab=fluency', '40. Fluency'], ['#/ielts/feedback/speaking/g1?tab=pron', '41. Pronunciation'],
      ['#/ielts/feedback/speaking/g1?tab=grammar', '42. Grammar'], ['#/ielts/feedback/speaking/g1?tab=grammar&clean=1', '43. Grammar · không lỗi'], ['#/ielts/feedback/speaking/g2', '44. Câu không chấm'],
      ['#/ielts/feedback/speaking/g3', '45. Chờ nhận giọng'], ['#/ielts/feedback/speaking/g4', '46. Không câu nào đủ chấm'], ['#/ielts/feedback/speaking/g5', '47. Đang chấm'], ['#/ielts/feedback/speaking/g6', '48. Hết lượt AI'], ['#/ielts/feedback/speaking/g7', '49. Chấm lỗi'],
      ['#/ielts/feedback/writing/f1?card=1', '50. Thẻ lỗi câu'], ['#/ielts/feedback/writing/f1?card=1&checked=1', '51. Kết quả kiểm tra'], ['#/ielts/feedback/writing/f1?card=1&answer=1', '52. Xem đáp án'],
      ['#/ielts/feedback/speaking/g1?card=1&say=1', '53. Nói lại cả câu'], ['#/ielts/feedback/writing/f1?card=v1', '54. Thẻ từ vựng'], ['#/ielts/feedback/writing/f1?card=1&quota=0', '55. Viết lại · hết lượt AI'],
      ['#/ielts/impromptu', '56. Impromptu · sẵn sàng'], ['#/ielts/impromptu?spin=done', '57. Đã quay'], ['#/ielts/impromptu/run?part=1&hint=1', '58. Part 1 · gợi ý'], ['#/ielts/impromptu/run?part=2&hint=1', '59. Part 2'],
      ['#/ielts/impromptu/run?part=3', '60. Part 3'], ['#/ielts/impromptu?set=1', '61. Cài đặt'], ['#/ielts/impromptu/history', '62. Lịch sử'], ['#/ielts/impromptu/history?empty=1', '63. Lịch sử · rỗng'],
      ['#/ielts/feedback', '64. Nhận xét · danh sách'], ['#/ielts/feedback?empty=1', '65. Nhận xét · rỗng, bài mẫu'], ['#/ielts/mistakes', '66. Lỗi lặp Viết & Nói'], ['#/ielts/mistakes?empty=1', '67. Lỗi lặp · rỗng']
    ],
    route: route, overlay: overlay, act: act, after: after, reset: reset
  });
})();
