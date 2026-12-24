/* Phân hệ S3 · Ngữ pháp + Chính tả (docs/specs/sprint-3: F4 Ngữ pháp, F5 Tìm lỗ hổng, F6 Lỗi sai, F7 Chính tả). Từ vựng ở s3-vocab.js.
   Route: /ielts/grammar[/check[/run|result]|/mistakes[/practice]|/<chủ đề>[/<bài>[/practice]]] · /ielts/dictation[/<id>].
   Tham số xem trước (chụp ảnh): s=new (người mới) · state=loading|error · at=<câu> · r=ok|bad|typo · done=1 · tierdone=1 · empty=1 · many=1 ·
   mode=full|blanks · g=ok|bad (đã chấm) · audio=err · dd=speed|replay|topic · lv=A1|A2|B1.
   ?node=… (từ Đường học) → trả null để Đường học tự vẽ màn làm bài rút gọn. Class CSS bắt đầu bằng "s3g-". */
(function () {
  'use strict';
  var ID = 's3-grammar';
  var ui = { rq: '', rsk: 'all', rt: null, hash: null, tier: null, filter: false, skill: 'all', gp: null, chk: null, dt: null, dd: null, open: {}, sent: '', sentFb: null, more: false, lv: 'all', tp: 'all', dpage: 0 };
  var store = function () { return EP.api().store(ID); };

  // ═══ Dữ liệu mẫu (tự viết, không chép nội dung có bản quyền) ═══
  function tp(id, en, vi, lessons, done, mastered) { return { id: id, en: en, vi: vi, lessons: lessons, done: done || 0, mastered: !!mastered }; }
  var TIERS = [
    { id: 'a', name: 'A1–A2', band: '< 4.0', sets: 4, topics: [
      tp('to-be', 'To be & There is/are', 'Động từ to be', 3, 3, true), tp('present-simple', 'Present Simple', 'Hiện tại đơn', 3, 1), tp('present-continuous', 'Present Continuous', 'Hiện tại tiếp diễn', 3), tp('past-simple', 'Past Simple', 'Quá khứ đơn', 3),
      tp('nouns', 'Nouns & Plurals', 'Danh từ số nhiều', 2), tp('articles-basic', 'Articles', 'Mạo từ', 2), tp('pronouns', 'Pronouns & Possessives', 'Đại từ, sở hữu', 2), tp('can', "Can/Can't", "Can / Can't", 2),
      tp('prep-time-place', 'Prepositions of Time & Place', 'Giới từ thời gian, nơi chốn', 2), tp('questions', 'Question Forms', 'Câu hỏi', 2), tp('comparatives', 'Comparatives & Superlatives', 'So sánh', 2), tp('going-to-will', 'Going to & Will', 'Going to và Will', 2)] },
    { id: 'b', name: 'Nền tảng', band: '4.0–6.0', sets: 7, topics: [
      tp('present-tenses', 'Present Tenses', 'Các thì hiện tại', 3), tp('past-tenses', 'Past Tenses', 'Các thì quá khứ', 3), tp('present-perfect', 'Present Perfect', 'Hiện tại hoàn thành', 3), tp('countable', 'Countable & Uncountable', 'Đếm được, không đếm được', 2),
      tp('articles', 'Articles & Determiners', 'Mạo từ, từ hạn định', 3), tp('adj-adv', 'Adjectives & Adverbs', 'Tính từ, trạng từ', 2), tp('sva', 'Subject–Verb Agreement', 'Hoà hợp chủ ngữ – động từ', 2), tp('passive', 'Passive Voice', 'Câu bị động', 3),
      tp('sentence-types', 'Sentence Types & Punctuation', 'Loại câu, dấu câu', 2), tp('verb-forms', 'Verb Forms', 'Dạng động từ', 2)] },
    { id: 'c', name: 'Phát triển', band: '6.5–7', sets: 5, topics: [
      tp('future', 'Future Tenses', 'Các thì tương lai', 0), tp('past-perfect', 'Past Perfect', 'Quá khứ hoàn thành', 0), tp('modal-ability', 'Modals: Ability', 'Động từ khuyết thiếu: khả năng', 0), tp('modal-obligation', 'Modals: Obligation', 'Động từ khuyết thiếu: bắt buộc', 0),
      tp('conditionals', 'Conditionals', 'Câu điều kiện', 1), tp('verb-patterns', 'Verb Patterns', 'Mẫu động từ', 0), tp('relative', 'Relative Clauses', 'Mệnh đề quan hệ', 0), tp('comparing', 'Comparing & Contrasting', 'So sánh, đối chiếu', 0),
      tp('prepositions', 'Prepositions', 'Giới từ', 0), tp('complex', 'Complex Sentences', 'Câu phức', 0), tp('academic-passive', 'Academic Passive', 'Bị động học thuật', 0), tp('cohesion', 'Cohesion & Reference', 'Liên kết, quy chiếu', 0)] },
    { id: 'd', name: 'Nâng cao', band: '7.5+', sets: 2, topics: [
      tp('cond-adv', 'Conditionals Advanced', 'Câu điều kiện nâng cao', 0), tp('nominalization', 'Nominalization', 'Danh từ hoá', 1), tp('reported', 'Reported Speech', 'Câu tường thuật', 0),
      tp('inversion', 'Inversion & Fronting', 'Đảo ngữ', 0), tp('cleft', 'Cleft & Emphatic', 'Câu chẻ, nhấn mạnh', 0), tp('hedging', 'Hedging', 'Nói giảm, rào đón', 0)] }
  ];
  // Chủ đề dùng được cho Writing Task 1 / Speaking (còn lại coi là Task 2): chỉ để lọc
  var SK = {
    t1: ['present-simple', 'past-simple', 'comparatives', 'prep-time-place', 'present-tenses', 'past-tenses', 'passive', 'comparing', 'prepositions'],
    sp: ['present-simple', 'present-continuous', 'past-simple', 'going-to-will', 'questions', 'can', 'present-perfect', 'conditionals', 'future', 'past-tenses']
  };
  // Skill filter for the real grammar topics (matched by slug fragment; mockup-only mapping)
  var RG_SKILL = { t1: ['present-simple', 'past', 'compar', 'preposition', 'passive', 'number'], t2: ['conditional', 'passive', 'relative', 'modal', 'perfect', 'article', 'compar', 'noun'], sp: ['present', 'past', 'going', 'question', 'can', 'perfect', 'be'] };
  function skillOk(x, sk) { return sk === 'all' || (sk === 't1' ? SK.t1.indexOf(x.id) >= 0 : sk === 'sp' ? SK.sp.indexOf(x.id) >= 0 : SK.t1.indexOf(x.id) < 0 && x.lessons > 0); }
  var LESSONS = { 'present-simple': [
    { n: 1, en: 'Habits and facts', vi: 'Thói quen và sự thật', focus: 'Dùng Present Simple cho thói quen, lịch trình và sự thật chung.', state: 'done' },
    { n: 2, en: 'Negatives and questions', vi: 'Phủ định và câu hỏi', focus: 'do/does + not, Do/Does … ?', state: 'doing', at: 7 },
    { n: 3, en: 'Third person -s', vi: 'Thêm -s ngôi thứ ba', focus: 'he/she/it + V-s/es', state: 'soon' }
  ] };
  // Nội dung bài (mỗi mục: vi/en). Bài chưa có nội dung riêng dùng mục chung.
  var BODY = {
    'present-simple/1': [
      { t: ['Thói quen hằng ngày', 'Daily habits'], ex: 'I usually walk to work, but on rainy days I take the bus.', rows: [['I / you / we / they', 'work'], ['he / she / it', 'works']], no: ['She work in a bank.', 'She works in a bank.'], why: ['Ngôi thứ ba số ít cần đuôi -s.', 'Third person singular needs -s.'] },
      { t: ['Sự thật chung', 'General facts'], ex: 'Most people in my country eat rice every day.', tip: ['Writing Task 2: dùng Present Simple cho nhận định chung, tránh lạm dụng thì tiếp diễn.', 'Task 2: use Present Simple for general claims.'] },
      { t: ['Lịch trình', 'Timetables'], ex: 'The library opens at 8 a.m. and closes at 9 p.m.' }
    ],
    'present-simple/2': [
      { t: ['Câu phủ định', 'Negatives'], ex: "My brother doesn't eat meat, but he loves fish.", rows: [['I / you / we / they', "don't + V"], ['he / she / it', "doesn't + V"]], no: ["She doesn't works here.", "She doesn't work here."], why: ['Đã có doesn\'t thì động từ về nguyên mẫu.', 'After doesn\'t the verb stays in base form.'] },
      { t: ['Câu hỏi Yes/No', 'Yes/No questions'], ex: 'Do you live near the city centre?', rows: [['I / you / we / they', 'Do … + V ?'], ['he / she / it', 'Does … + V ?']], tip: ['Speaking Part 1: trả lời "Yes, I do." trước rồi nói thêm 1 câu.', 'Speaking Part 1: answer "Yes, I do." then add one sentence.'] },
      { t: ['Câu hỏi với từ để hỏi', 'Wh- questions'], ex: 'What time does the museum open on Sundays?' }
    ]
  };
  var HIGH = ['Many young people rely on social media for news.', 'Public transport reduces traffic in large cities.', 'This chart shows how much water each country uses.', 'In my hometown, people usually celebrate Tet with family.'];

  // Bài luyện mẫu: 20 câu (5 mỗi dạng). k: pick (Nhận diện) · fill (Điền từ) · fix (Sửa lỗi) · trans (Biến đổi câu)
  function G(k, q, a, opts, ex) { return { k: k, q: q, a: a, opts: opts, ex: ex }; }
  var PRACTICE = [
    G('pick', 'My sister ___ in a bank.', 'B', ['work', 'works', 'is work', 'working'], 'Chủ ngữ ngôi thứ ba số ít (my sister) → động từ thêm -s.'),
    G('pick', 'Water ___ at 100°C.', 'A', ['boils', 'boil', 'is boiling', 'boiled'], 'Sự thật chung → Present Simple.'),
    G('pick', 'They ___ to school by bus every day.', 'C', ['goes', 'is going', 'go', 'gone'], '"every day" = thói quen; chủ ngữ số nhiều → động từ nguyên mẫu.'),
    G('pick', 'The train ___ at 7 a.m. tomorrow.', 'D', ['leave', 'is leave', 'leaving', 'leaves'], 'Lịch trình cố định → Present Simple dù nói về tương lai.'),
    G('pick', 'He usually ___ coffee in the morning.', 'A', ['drinks', 'drink', 'drinking', 'is drink'], 'usually + Present Simple; he → drinks.'),
    G('fill', 'She ___ (watch) TV every evening.', ['watches'], null, 'Động từ tận cùng -ch → thêm -es.'),
    G('fill', 'My parents ___ (live) in Hue.', ['live'], null, 'Chủ ngữ số nhiều → không thêm -s.'),
    G('fill', 'The shop ___ (open) at 9 a.m.', ['opens'], null, 'Lịch cố định, ngôi thứ ba số ít → opens.'),
    G('fill', 'He ___ (study) English on Mondays.', ['studies'], null, 'Phụ âm + y → bỏ y thêm -ies.'),
    G('fill', 'We ___ (not / like) spicy food.', ["don't like", 'do not like'], null, 'Phủ định với We → do not + động từ nguyên mẫu.'),
    G('fix', 'She go to work by bike.', ['She goes to work by bike.'], null, 'She → goes.'),
    G('fix', "My brother don't eat meat.", ["My brother doesn't eat meat.", 'My brother does not eat meat.'], null, "Ngôi thứ ba số ít → doesn't."),
    G('fix', 'The sun rises in the east.', ['__ok__'], null, 'Câu đã đúng: sự thật chung, rises.'),
    G('fix', 'Does he works here?', ['Does he work here?'], null, 'Sau Does dùng động từ nguyên mẫu.'),
    G('fix', 'Cats likes fish.', ['Cats like fish.'], null, 'Cats số nhiều → like.'),
    G('trans', 'He plays tennis. (→ phủ định)', ["He doesn't play tennis.", 'He does not play tennis.'], null, "doesn't + động từ nguyên mẫu."),
    G('trans', 'They live near the sea. (→ câu hỏi)', ['Do they live near the sea?'], null, 'Do + chủ ngữ + động từ?'),
    G('trans', 'I am always late. (→ dùng "never" thay "always")', ['I am never late.'], null, 'never đứng sau to be.'),
    G('trans', 'She has breakfast at 7. (→ hỏi "What time")', ['What time does she have breakfast?'], null, 'What time + does + chủ ngữ + động từ?'),
    G('trans', 'The museum opens on Sundays. (→ phủ định)', ["The museum doesn't open on Sundays.", 'The museum does not open on Sundays.'], null, "doesn't open.")
  ];
  var KIND = { pick: 'Nhận diện', fill: 'Điền từ', fix: 'Sửa lỗi', trans: 'Biến đổi câu' };

  // Tìm lỗ hổng: tầng A1–A2, mỗi bài 1 câu (mẫu 10 câu): [bài, câu, 4 phương án, chỉ số đúng]
  var CHECK = [
    ['To be', 'There ___ two books on the table.', ['is', 'are', 'be', 'am'], 1],
    ['Present Simple', 'He ___ football on Sundays.', ['play', 'playing', 'plays', 'is play'], 2],
    ['Present Continuous', 'Look! It ___ .', ['rains', 'is raining', 'rain', 'rained'], 1],
    ['Past Simple', 'We ___ to Hanoi last year.', ['go', 'goes', 'gone', 'went'], 3],
    ['Nouns & Plurals', 'I bought three ___ .', ['box', 'boxs', 'boxes', 'boxies'], 2],
    ['Articles', 'She is ___ engineer.', ['a', 'an', 'the', '—'], 1],
    ['Pronouns', 'This bag is ___ .', ['my', 'me', 'mine', 'I'], 2],
    ["Can/Can't", 'She ___ swim very well.', ['can', 'cans', 'can to', 'is can'], 0],
    ['Prepositions', 'The meeting is ___ Monday.', ['in', 'at', 'on', 'by'], 2],
    ['Comparatives', 'This road is ___ than that one.', ['long', 'longer', 'more long', 'longest'], 1]
  ];
  var CHECK_RESULT = { tier: 'A1–A2 → Nền tảng', right: 17, total: 22, fix: 5, mastered: 7, start: ['Present Simple', 'Bài 2 · Phủ định và câu hỏi', 'present-simple/2'],
    rows: [['To be & There is/are', [1, 1, 1]], ['Present Simple', [1, 0, 1]], ['Present Continuous', [1, 1, 1]], ['Past Simple', [1, 1, 0]], ['Articles', [1, 1]], ['Pronouns & Possessives', [1, 1]], ['Present Perfect', [0, 1, 0]], ['Passive Voice', [1, 1, -1]], ['Countable & Uncountable', [1, 0]], ['Articles & Determiners', [-1, -1, -1]]] };

  // Lỗi sai: it = câu như ở bài luyện
  var MISTAKES = [
    { tp: 'Present Simple', lesson: 'Bài 1 · Thói quen và sự thật', you: 'studys', times: 2, it: PRACTICE[8] },
    { tp: 'Present Simple', lesson: 'Bài 1 · Thói quen và sự thật', you: "My brother don't eats meat.", times: 1, it: PRACTICE[11] },
    { tp: 'Present Simple', lesson: 'Bài 1 · Thói quen và sự thật', you: 'B. is leave', times: 1, it: PRACTICE[3] },
    { tp: 'To be & There is/are', lesson: 'Bài 2 · There is / There are', you: 'A. is', times: 1, it: G('pick', 'There ___ a lot of people here.', 'B', ['is', 'are', 'be', 'been'], 'people là số nhiều → are.') },
    { tp: 'Luyện tập tổng hợp', lesson: 'A1–A2 · Bộ 1', you: 'What time she has breakfast?', times: 1, it: PRACTICE[18] }
  ];

  // Chính tả: 3 cấp × 10 bài
  var TOPICS = ['Ở chợ', 'Gia đình tôi', 'Đi làm', 'Thời tiết', 'Kỳ nghỉ', 'Trường học', 'Nấu ăn', 'Thể thao', 'Thành phố', 'Sức khoẻ'];
  var DICT = [];
  ['A1', 'A2', 'B1'].forEach(function (lv, li) {
    TOPICS.forEach(function (n, i) { DICT.push({ id: 'd' + (li * 10 + i + 1), name: n, lv: lv, tp: n, n: 8, dur: (li + 1) * 40 + i * 3, done: li === 0 && i === 0 ? 3 : li === 0 && i === 1 ? 8 : 0, last: li === 0 && i === 1 ? 92 : null }); });
  });
  var SENT = [
    { s: 'I go to the market every Saturday.', k: [1, 4], vi: 'Tôi đi chợ mỗi thứ Bảy.' },
    { s: 'The fruit here is fresh and cheap.', k: [1, 5, 7], vi: 'Trái cây ở đây tươi và rẻ.' },
    { s: 'A kilo of mangoes costs ten dollars.', k: [3, 4, 5], vi: 'Một ký xoài giá mười đô la.' },
    { s: 'Can I pay by card, please?', k: [2, 4], vi: 'Tôi trả bằng thẻ được không?' },
    { s: 'The seller gives me a small discount.', k: [1, 6], vi: 'Người bán giảm giá cho tôi một chút.' },
    { s: 'I need some ingredients for dinner.', k: [3, 5], vi: 'Tôi cần vài nguyên liệu cho bữa tối.' },
    { s: 'The market closes at noon on Sundays.', k: [2, 4, 6], vi: 'Chợ đóng cửa lúc trưa vào Chủ nhật.' },
    { s: 'We carry everything home in a basket.', k: [1, 6], vi: 'Chúng tôi mang mọi thứ về nhà trong giỏ.' }
  ];
  // Chính tả thật: 30 bài (data/dictation.js, có audio mp3). Nạp lười khi mở /ielts/dictation; DICT/SENT chuyển sang dữ liệu thật.
  var RD = { ok: false, err: false, loading: false };
  function rdLoad(A) {
    if (RD.ok || RD.loading) return;
    RD.loading = true; RD.err = false;
    A.loadData('dictation').then(function (list) {
      DICT = list.map(function (l) {
        return { id: l.id, name: l.titleVi || l.title, lv: l.cefr, tp: l.topic, n: l.sentences.length, dur: Math.round(l.sentences.reduce(function (a, x) { return a + (x.seconds || 3); }, 0) * 2), done: 0, last: null, real: l };
      });
      TOPICS = DICT.map(function (d) { return d.tp; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
      RD.ok = true; RD.loading = false; A.render();
    }, function () { RD.err = true; RD.loading = false; A.render(); });
  }
  function rdSent(d) { return d.real ? d.real.sentences.map(function (x) { return { s: x.text, k: x.blanks, vi: x.vi, audio: x.audio }; }) : null; }
  function rdWrong(t, S, words) {   // từ gõ sai → Nhật ký lỗi (S6) dùng chung
    var A = EP.api(), st = A.store('real-errors'), all = st.get('list', []), d = A.engine.today();
    words.forEach(function (w) { if (!all.some(function (e) { return e.src === 'dictation' && e.key === t.id + ':' + w; })) all.push({ src: 'dictation', key: t.id + ':' + w, word: w, text: S.s, vi: S.vi, lesson: t.id, date: d, fixed: false }); });
    st.set('list', all);
  }
  function rdFix(lesson, word) {   // làm lại bài và gõ đúng từ từng sai → lỗi đó thành "Đã sửa"
    var st = EP.api().store('real-errors'), all = st.get('list', []), ch = false;
    all.forEach(function (e) { if (e.src === 'dictation' && e.key === lesson + ':' + word && !e.fixed) { e.fixed = true; ch = true; } });
    if (ch) st.set('list', all);
  }
  var NUM = { ten: '10', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9' };
  var SPEEDS = ['0.5', '0.75', '1', '1.25', '1.5'];
  var REPLAYS = [['0', 'Không'], ['1', '1 lần'], ['2', '2 lần'], ['3', '3 lần'], ['inf', 'Liên tục']];
  var GAPS = [['0.5', '0.5 giây'], ['1', '1 giây'], ['2', '2 giây'], ['3', '3 giây']];
  Object.assign(window.DATA.EN, { 'Chép câu': 'Copy sentence', 'Điền từ': 'Fill blanks', 'Danh sách': 'List' });

  // ═══ Tiện ích ═══
  function esc(s) { return EP.ui.esc(s); }
  function ic(n, z) { return EP.ui.ic(n, z); }
  function allTopics() { var a = []; TIERS.forEach(function (t) { t.topics.forEach(function (x) { a.push(x); }); }); return a; }
  function topicById(id) { return allTopics().filter(function (x) { return x.id === id; })[0]; }
  function tierOf(id) { return TIERS.filter(function (t) { return t.topics.some(function (x) { return x.id === id; }); })[0]; }
  function isNew(q) { return q.s === 'new'; }
  function done(x, q) { return isNew(q) ? 0 : x.done; }
  function mastered(x, q) { return !isNew(q) && x.mastered; }
  function mistakeList(q) {
    var fixed = store().get('fixed', {}), list = MISTAKES.map(function (m, i) { return Object.assign({ i: i }, m); }).filter(function (m) { return !fixed[m.i]; });
    if (q && q.empty) return [];
    if (q && q.many) { var big = []; for (var r = 0; r < 8; r++) list.forEach(function (m, j) { big.push(Object.assign({}, m, { i: m.i + 10 * r + j * 100 })); }); return big.slice(0, 36); }
    return list;
  }
  function page(cls, title, right, body) { return '<div class="page s3g ' + cls + '">' + EP.ui.pageTitle(title, right) + body + '</div>'; }
  // Từ Đường học (?from=road&node=…): thoát = r:exit, xong = r:finish (Đường học đánh dấu mục xong rồi quay về)
  function roadBack(q, href, label) { return q.from === 'road' ? { label: 'Lộ trình', href: '#/ielts/plan', act: 'r:exit' } : { label: label || 'Danh sách', href: href }; }
  function roadQ(q, first) { var o = []; ['from', 'node', 's', 'rm'].forEach(function (k) { if (q[k]) o.push(k + '=' + encodeURIComponent(q[k])); }); return o.length ? (first ? '?' : '&') + o.join('&') : ''; }
  function back(href, label) { return '<a class="s3g-back" href="' + href + '">' + ic('chevl', 16) + '<span>' + esc(label) + '</span></a>'; }
  // Trạng thái tải / lỗi dùng chung cho màn có dữ liệu tải
  function stateView(q, cls, title, A) {
    if (q.state === 'loading') return page(cls, title, '', A.ui.loading());
    if (q.state === 'error') return page(cls, title, '', A.ui.error({ act: 's3g:retry' }));
    return null;
  }
  function sync(q) {
    var h = location.hash;
    if (h === ui.hash) return;
    stopPlay(); ui.hash = h; ui.gp = null; ui.chk = null; ui.dt = null; ui.sentFb = null; ui.more = false; ui.dd = q.dd || null; ui.filter = false;
    if (q.lv) ui.lv = q.lv;
  }

  // ═══ F4 · Ngữ pháp: trang chính ═══
  function home(q, A) {
    var st = stateView(q, 's3g-home', 'Ngữ pháp', A); if (st) return st;
    var tps = allTopics(), total = tps.reduce(function (s, x) { return s + x.lessons; }, 0), nDone = tps.reduce(function (s, x) { return s + done(x, q); }, 0);
    var nMist = mistakeList(q).length;
    var nextT = tps.filter(function (x) { return x.lessons && done(x, q) < x.lessons && !mastered(x, q); })[0];
    var next = isNew(q) || !nextT
      ? '<a class="card s3g-next" href="#/ielts/grammar/check"><span class="s3g-nic">' + ic('target', 22) + '</span><span class="s3g-nt"><small>Tiếp theo</small><b>Tìm lỗ hổng</b><span class="hint">Mỗi bài 1 câu hỏi, biết ngay cần học bài nào</span></span>' + ic('chev', 18) + '</a>'
      : '<a class="card s3g-next" href="#/ielts/grammar/' + nextT.id + '/' + (done(nextT, q) + 1) + '"><span class="s3g-nic">' + ic('play', 22) + '</span><span class="s3g-nt"><small>Tiếp theo</small><b>' + esc(nextT.en) + ' · bài ' + (done(nextT, q) + 1) + '</b><span class="hint">' + esc(nextT.vi) + ' · ' + done(nextT, q) + '/' + nextT.lessons + ' bài đã xong</span></span>' + ic('chev', 18) + '</a>';
    var links = '<div class="s3g-links"><a class="lnk" href="#/ielts/grammar/mistakes">Lỗi sai của tôi · ' + nMist + '</a>' + (isNew(q) ? '' : '<a class="lnk" href="#/ielts/grammar/check">Tìm lỗ hổng</a>') +
      '<button type="button" class="lnk" data-act="s3g:filter" aria-expanded="' + !!ui.filter + '">' + ic('sliders', 14) + 'Lọc' + (ui.skill !== 'all' ? ' · 1' : '') + '</button></div>';
    var filt = ui.filter || ui.skill !== 'all' ? '<div class="s3g-filt">' + A.ui.seg([['all', 'Tất cả'], ['t1', 'Writing Task 1'], ['t2', 'Writing Task 2'], ['sp', 'Speaking']], ui.skill, 's3g:skill') + '</div>' : '';
    var cur = Math.max(0, TIERS.findIndex(function (t) { return t.topics.some(function (x) { return x.lessons && done(x, q) < x.lessons; }); }));
    var tiers = TIERS.map(function (t, ti) {
      var open = ui.tier == null ? ti === cur : ui.tier === ti;
      var list = t.topics.filter(function (x) { return skillOk(x, ui.skill); });
      var nOk = t.topics.filter(function (x) { return mastered(x, q); }).length;
      var head = '<button type="button" class="s3g-thead" data-act="s3g:tier" data-v="' + ti + '" aria-expanded="' + open + '"><span class="s3g-tn"><b>' + t.name + '</b><span class="hint">band ' + t.band + '</span></span><span class="hint s3g-tc">' + t.topics.length + ' chủ đề · ' + nOk + ' ✓</span>' + ic(open ? 'chevu' : 'chevd', 18) + '</button>';
      if (!open) return '<section class="s3g-tier">' + head + '</section>';
      var cards = list.map(function (x) {
        if (!x.lessons) return '<div class="card s3g-topic soon" aria-disabled="true"><b>' + esc(x.en) + '</b><span class="hint">' + esc(x.vi) + '</span><span class="chip mut">Sắp có</span></div>';
        return '<a class="card s3g-topic" href="#/ielts/grammar/' + x.id + '"><b>' + esc(x.en) + '</b><span class="hint">' + esc(x.vi) + '</span>' + A.ui.bar(done(x, q) / x.lessons * 100) + '<span class="s3g-tf"><span class="hint">' + done(x, q) + '/' + x.lessons + ' bài</span>' + (mastered(x, q) ? '<span class="chip ok">✓ Đã nắm</span>' : '') + '</span></a>';
      }).join('');
      var sets = '<div class="card s3g-sets"><b>Luyện tập tổng hợp</b><span class="hint">' + t.sets + ' bộ · mỗi bộ 12 câu trộn 3–4 bài · mở khi xong hết bài nguồn</span><div class="s3g-chips">' +
        Array.apply(null, Array(t.sets)).map(function (_, i) { return '<button type="button" class="chip mut s3g-set" data-act="s3g:setlock" data-v="' + (i + 1) + '">' + ic('lock', 12) + 'Bộ ' + (i + 1) + '</button>'; }).join('') + '</div></div>';
      return '<section class="s3g-tier open">' + head + (cards ? '<div class="s3g-grid">' + cards + '</div>' : '<p class="desc s3g-none">Không có chủ đề phù hợp ở tầng này.</p>') + sets + '</section>';
    }).join('');
    return page('s3g-home', 'Ngữ pháp', '<span class="chip ok">' + nDone + '/' + total + ' bài đã xong</span>', next + links + filt + tiers);
  }

  // ═══ F4 · Chủ đề, bài học ═══
  function topicPage(id, q, A) {
    var st = stateView(q, 's3g-topic-page', 'Chủ đề', A); if (st) return st;
    var x = topicById(id);
    if (!x) return page('s3g-topic-page', 'Không tìm thấy chủ đề', '', A.ui.empty({ title: 'Không tìm thấy chủ đề', action: A.ui.btn('Về Ngữ pháp', { kind: 'out', href: '#/ielts/grammar' }) }));
    var ls = LESSONS[x.id] || Array.apply(null, Array(x.lessons || 1)).map(function (_, i) { return { n: i + 1, en: 'Bài ' + (i + 1), vi: x.vi, focus: '', state: !x.lessons ? 'soon' : i < done(x, q) ? 'done' : 'new' }; });
    if (isNew(q)) ls = ls.map(function (l) { return Object.assign({}, l, { state: l.state === 'soon' ? 'soon' : 'new', at: null }); });
    var rows = ls.map(function (l) {
      var s = l.state === 'soon' ? '<span class="chip mut">Sắp có</span>' : l.state === 'doing' ? '<span class="chip warn">Đang học · Câu ' + l.at + '/20</span>' : l.state === 'done' ? '<span class="chip ok">✓ Xong</span>' : '<span class="chip">Mới</span>';
      var inner = '<span class="s3g-num">' + l.n + '</span><span class="s3g-rt"><b>' + esc(l.en) + '</b><span class="hint">' + esc(l.vi) + '</span></span>' + s;
      return l.state === 'soon' ? '<div class="s3g-row soon" aria-disabled="true">' + inner + '</div>' : '<a class="s3g-row" href="#/ielts/grammar/' + x.id + '/' + l.n + '">' + inner + '</a>';
    }).join('');
    return page('s3g-topic-page', x.en, '', back('#/ielts/grammar', 'Ngữ pháp') + '<p class="desc">' + esc(x.vi) + ' · ' + done(x, q) + '/' + x.lessons + ' bài đã xong</p><section class="card s3g-list">' + rows + '</section>');
  }
  function lessonPage(id, n, q, A) {
    var x = topicById(id) || topicById('present-simple'), ls = LESSONS[x.id];
    var l = (ls || [])[n - 1] || { n: n, en: 'Bài ' + n, vi: x.vi, focus: 'Nắm cấu trúc chính của "' + x.en + '" và dùng đúng trong câu.', state: 'new' };
    var vi = store().get('lang', 'vi') === 'vi';
    var secs = BODY[x.id + '/' + n] || [{ t: [x.vi, x.en], ex: HIGH[(n + 1) % 4], rows: [['Chủ ngữ', 'Động từ'], ['I / you / we / they', 'V'], ['he / she / it', 'V-s']], tip: ['Viết câu ngắn, rõ chủ ngữ trước khi mở rộng.', 'Keep sentences short and clear before extending them.'] }];
    var letters = 'ABC';
    var cards = secs.map(function (s, i) {
      var b = '<p class="s3g-ex">' + esc(s.ex) + '</p>';
      if (s.rows) b += '<table class="s3g-tbl"><tr><th>' + (vi ? 'Chủ ngữ' : 'Subject') + '</th><th>' + (vi ? 'Động từ' : 'Verb') + '</th></tr>' + s.rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>';
      if (s.no) b += '<p class="s3g-no"><b>' + (vi ? 'Không nói:' : "Don't say:") + '</b> <span class="s3g-bad">✗ ' + esc(s.no[0]) + '</span> <span class="s3g-good">✓ ' + esc(s.no[1]) + '</span></p>';
      if (s.why) b += '<p><b>' + (vi ? 'Vì sao:' : 'Why:') + '</b> ' + esc(s.why[vi ? 0 : 1]) + '</p>';
      if (s.tip) b += '<p><b>' + (vi ? 'Mẹo lấy band:' : 'Band tip:') + '</b> ' + esc(s.tip[vi ? 0 : 1]) + '</p>';
      return A.ui.card(b, { title: letters[i] + '. ' + s.t[vi ? 0 : 1] });
    }).join('');
    var high = A.ui.card(HIGH.map(function (s) { return '<p class="s3g-ex">' + esc(s) + '</p>'; }).join(''), { title: 'Ví dụ band cao' });
    var path = '#/ielts/grammar/' + x.id + '/' + n + '/practice';
    var btns = l.state === 'doing' ? A.ui.btn('Tiếp tục · Câu ' + l.at + '/20', { kind: 'pri', href: path + '?at=' + l.at }) + A.ui.btn('Bắt đầu lại', { kind: 'out', href: path }) : A.ui.btn('Bắt đầu', { kind: 'pri', href: path });
    var prac = '<section class="card s3g-prac"><div><b>Luyện bài này · 20 câu</b><span class="hint">5 Nhận diện · 5 Điền từ · 5 Sửa lỗi · 5 Biến đổi câu</span></div><div class="s3g-btns">' + btns + (l.state === 'done' || l.state === 'doing' ? A.ui.btn('Xem lại đáp án', { kind: 'ghost', href: path + '?done=1' }) : '') + '</div></section>';
    var fb = ui.sentFb ? '<div class="s3g-fb ' + ui.sentFb.k + '" role="status"><b>' + esc(ui.sentFb.t) + '</b><p>' + esc(ui.sentFb.m) + '</p></div>' : '';
    var mine = A.ui.card(A.ui.field({ label: 'Câu của bạn', name: 'mysent', multiline: true, value: ui.sent, placeholder: 'Viết 1 câu dùng ' + x.en }) + '<div class="s3g-btns">' + A.ui.btn('Chấm bằng AI', { kind: 'pri', icon: 'sparkles', act: 's3g:mysent', sm: true }) + '</div>' + fb, { title: 'Viết câu của bạn', desc: 'Không cộng XP' });
    var langSeg = A.ui.seg([['vi', 'Tiếng Việt'], ['en', 'English']], vi ? 'vi' : 'en', 's3g:lang');
    return '<div class="page s3g s3g-lesson">' + back('#/ielts/grammar/' + x.id, x.en) + '<div class="s3g-lh"><h1>' + esc(l.en) + ' <span class="hint s3g-sub">' + esc(l.vi) + '</span></h1>' + langSeg + '</div>' +
      (l.focus ? '<p class="s3g-focus"><b>Trọng tâm:</b> ' + esc(l.focus) + '</p>' : '') + cards + high + prac + mine + '</div>';
  }

  // ═══ F4 · Màn luyện (dùng chung cho bài học và Lỗi sai) ═══
  var CONTR = { "don't": 'do not', "doesn't": 'does not', "isn't": 'is not', "aren't": 'are not', "can't": 'cannot', "won't": 'will not', "i'm": 'i am', "didn't": 'did not' };
  function norm(s) {
    s = String(s || '').toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '').trim();
    return s.split(' ').map(function (w) { return CONTR[w] || w; }).join(' ');
  }
  function lev(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) d[i] = [i]; for (j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  // Chấm câu tự nhập (F4): chuẩn hoá → khớp → sai đúng 1 từ lệch 1 ký tự (báo chính tả) → sai
  function grade(item, val) {
    if (item.k === 'pick') return { ok: val === item.a };
    var v = norm(val), i;
    if (item.a.indexOf('__ok__') >= 0) return { ok: val === '__ok__' };
    if (val === '__ok__') return { ok: false };
    for (i = 0; i < item.a.length; i++) if (norm(item.a[i]) === v) return { ok: true };
    for (i = 0; i < item.a.length; i++) {
      var a = norm(item.a[i]).split(' '), b = v.split(' ');
      if (a.length !== b.length) continue;
      var diff = a.map(function (w, j) { return w === b[j] ? 0 : lev(w, b[j]); }).filter(Boolean);
      if (diff.length === 1 && diff[0] === 1) return { ok: false, typo: true };
    }
    return { ok: false };
  }
  function ansText(it) { return it.k === 'pick' ? it.a + '. ' + it.opts['ABCD'.indexOf(it.a)] : it.a[0] === '__ok__' ? 'Câu đã đúng' : it.a[0]; }
  function wrongValue(it) { return it.k === 'pick' ? ('ABCD'.charAt(('ABCD'.indexOf(it.a) + 1) % 4)) : it.a[0] === '__ok__' ? 'She go home.' : 'went to school'; }
  function practiceInit(key, q) {
    var items = key === 'mist' ? mistakeList(q).map(function (m) { return Object.assign({ mistake: m.i }, m.it); }) : PRACTICE;
    var g = { key: key, items: items, i: Math.max(0, (+q.at || 1) - 1), val: '', fb: null, typoUsed: false, right: {} };
    if (q.r && g.i < items.length) {
      var it = items[g.i];
      g.val = q.r === 'ok' ? (it.k === 'pick' ? it.a : it.a[0] === '__ok__' ? '__ok__' : it.a[0]) : q.r === 'typo' ? it.a[0].slice(0, -1) : wrongValue(it);
      applyCheck(g);
    }
    return g;
  }
  function applyCheck(g) {
    var it = g.items[g.i], r = grade(it, g.val);
    if (r.typo && !g.typoUsed) { g.typoUsed = true; g.fb = { typo: true }; return; }
    var first = !g.right[g.i];
    g.fb = { ok: !!r.ok, final: true, xp: !!r.ok && first && !g.typoWrong };
    if (r.ok) { g.right[g.i] = 1; if (it.mistake != null) { var f = store().get('fixed', {}); f[it.mistake] = 1; store().set('fixed', f); } }
  }
  function practice(key, x, n, q, A) {
    if (!ui.gp || ui.gp.key !== key) ui.gp = practiceInit(key, q);
    var g = ui.gp, N = g.items.length, isMist = key === 'mist';
    var backHref = isMist ? '#/ielts/grammar/mistakes' : '#/ielts/grammar/' + x.id + '/' + n;
    var title = isMist ? 'Lỗi sai của tôi' : x.en + ' · Bài ' + n;
    var fin = q.done || g.i >= N;
    if (fin) {
      var right = q.done ? N - 4 : Object.keys(g.right).length;
      if (!N) return A.ui.examFrame({ back: { label: 'Danh sách', href: backHref }, title: title, body: A.ui.empty({ icon: 'check', title: 'Chưa có lỗi sai nào', action: A.ui.btn('Về Ngữ pháp', { kind: 'pri', href: '#/ielts/grammar' }) }) });
      var rows = g.items.map(function (it, i) {
        var ok = q.done ? [2, 8, 10, 14].indexOf(i) < 0 : g.right[i];
        return '<div class="s3g-row"><span class="s3g-num ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✓' : '✕') + '</span><span class="s3g-rt"><span>' + esc(it.q) + '</span><span class="hint">Đáp án: ' + esc(ansText(it)) + '</span></span></div>';
      }).join('');
      var fromRoad = q.from === 'road';
      var body = '<section class="card s3g-sum"><h2>Tổng kết</h2><p class="s3g-big">' + right + '/' + N + ' đúng</p>' + (isMist ? '<p class="desc">Câu làm đúng đã được đánh dấu đã sửa.</p>' : '') +
        '<div class="s3g-btns">' + A.ui.btn('Xem lại đáp án', { kind: 'out', act: 's3g:toggle', data: { v: 'review' } }) + (fromRoad ? A.ui.btn('Về Lộ trình', { kind: 'pri', icon: 'check', act: 'r:finish' }) : isMist ? A.ui.btn('Về Lỗi sai', { kind: 'pri', href: '#/ielts/grammar/mistakes' }) : A.ui.btn('Bài tiếp', { kind: 'pri', icon: 'chev', href: '#/ielts/grammar/' + x.id + '/' + (+n + 1) })) + '</div>' +
        (ui.open.review || q.review ? '<div class="s3g-list s3g-rv">' + rows + '</div>' : '') + '</section>';
      return A.ui.examFrame({ back: roadBack(q, backHref), title: title, q: { total: N, cur: N, done: Object.keys(g.right).map(function (k) { return +k + 1; }), nav: false }, body: body });
    }
    var it = g.items[g.i], fb = g.fb, final = fb && fb.final, ans;
    if (it.k === 'pick') {
      ans = '<div class="s3g-opts" role="radiogroup" aria-label="Phương án">' + it.opts.map(function (o, i) {
        var L = 'ABCD'.charAt(i), cls = final ? (L === it.a ? ' ok' : L === g.val ? ' bad' : '') : (L === g.val ? ' sel' : '');
        return '<button type="button" role="radio" aria-checked="' + (L === g.val) + '" class="s3g-opt' + cls + '" data-act="s3g:gpick" data-v="' + L + '"' + (final ? ' disabled' : '') + '><kbd>' + L + '</kbd><span>' + esc(o) + '</span></button>';
      }).join('') + '</div>';
    } else {
      ans = '<input class="inp s3g-type' + (final ? (fb.ok ? ' ok' : ' bad') : '') + '" data-s3g="gp" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Câu trả lời" placeholder="' + (it.k === 'fix' ? 'Gõ lại câu đúng' : 'Gõ câu trả lời') + '" value="' + esc(g.val === '__ok__' ? '' : g.val) + '"' + (final ? ' disabled' : '') + '>' +
        (it.k === 'fix' && !final ? '<button type="button" class="btn out s3g-okbtn" data-act="s3g:gok">' + ic('check', 16) + '<span>Câu đã đúng</span></button>' : '');
    }
    var fbh = '';
    if (fb && fb.typo) fbh = '<div class="s3g-fb warn" role="status"><b>Ngữ pháp đã đúng, có 1 từ sai chính tả.</b><p>Sửa rồi kiểm tra lại.</p></div>';
    else if (fb) fbh = '<div class="s3g-fb ' + (fb.ok ? 'ok' : 'bad') + '" role="status"><b>' + ic(fb.ok ? 'check' : 'x', 16) + (fb.ok ? 'Chính xác' : 'Chưa đúng') + '</b>' + (fb.xp ? '<span class="chip ok">+10 XP</span>' : '') +
      (!fb.ok ? '<p>Đáp án: <b>' + esc(ansText(it)) + '</b></p>' : '') + '<p>' + esc(it.ex) + '</p></div>';
    var act = final ? A.ui.btn(g.i + 1 >= N ? 'Xem tổng kết' : 'Câu tiếp', { kind: 'pri', act: 's3g:gnext', wide: true }) : A.ui.btn('Kiểm tra', { kind: 'pri', act: 's3g:gcheck', disabled: !g.val, wide: true });
    var card = '<section class="card s3g-qcard"><span class="chip">' + KIND[it.k] + '</span><p class="s3g-q">' + esc(it.q) + '</p>' + ans + fbh + act + '</section>';
    return A.ui.examFrame({ back: roadBack(q, backHref), title: isMist ? 'Lỗi sai của tôi' : 'Luyện ngữ pháp', q: { total: N, cur: g.i + 1, done: Object.keys(g.right).map(function (k) { return +k + 1; }), nav: false }, body: card });
  }

  // ═══ F5 · Tìm lỗ hổng ═══
  function checkIntro(q, A) {
    var body = back('#/ielts/grammar', 'Ngữ pháp') + A.ui.card('<p>Mỗi bài học 1 câu hỏi. Không hiện đáp án, chỉ có bản đồ ở cuối.</p><ul class="s3g-ul"><li>Bắt đầu ở tầng <b>Nền tảng</b> theo band hiện tại</li><li>Đúng từ 80% thì mở tầng sau</li><li>Khoảng 20 giây mỗi câu; thoát giữa chừng vẫn làm tiếp được</li><li>Không cộng XP, không đổi tiến độ bài</li></ul><div class="s3g-btns">' +
      A.ui.btn('Bắt đầu', { kind: 'pri', href: '#/ielts/grammar/check/run' }) + (isNew(q) ? '' : A.ui.btn('Xem bản đồ lần trước', { kind: 'out', href: '#/ielts/grammar/check/result' })) + '</div>', { title: 'Cách làm' });
    return page('s3g-check', 'Tìm lỗ hổng ngữ pháp', '', body);
  }
  function tierStrip(on) {
    return '<div class="s3g-tiers" aria-label="Tầng">' + TIERS.map(function (t, i) { return '<span class="' + (i === on ? 'on' : i < on ? 'past' : '') + '">' + t.name + '</span>'; }).join('') + '</div>';
  }
  function checkRun(q, A) {
    if (!ui.chk) ui.chk = { i: Math.max(0, (+q.i || 1) - 1), ans: {} };
    var c = ui.chk, N = CHECK.length, fin = q.tierdone || c.i >= N;
    var o = { back: roadBack(q, '#/ielts/grammar/check'), title: 'Tìm lỗ hổng' };
    if (fin) {
      var right = q.tierdone ? 9 : CHECK.filter(function (x, i) { return c.ans[i] === x[3]; }).length, pct = Math.round(right / N * 100), pass = pct >= 80;
      o.q = { total: N, cur: N, done: CHECK.map(function (_, i) { return i + 1; }), nav: false };
      o.body = tierStrip(0) + '<section class="card s3g-sum"><h2>Xong tầng A1–A2</h2><p class="s3g-big">' + right + '/' + N + ' · ' + pct + '%</p>' +
        (q.from === 'road' ? '<div class="s3g-btns">' + A.ui.btn('Về Lộ trình', { kind: 'pri', icon: 'check', act: 'r:finish' }) + '</div>' : pass ? '<p>Đủ 80% để mở tầng Nền tảng.</p><div class="s3g-btns">' + A.ui.btn('Dừng, xem bản đồ', { kind: 'out', href: '#/ielts/grammar/check/result' }) + A.ui.btn('Tiếp tục tầng Nền tảng', { kind: 'pri', act: 's3g:chknext' }) + '</div>'
          : '<p>Chưa đủ 80%, dừng ở tầng này.</p><div class="s3g-btns">' + A.ui.btn('Xem bản đồ', { kind: 'pri', href: '#/ielts/grammar/check/result' }) + '</div>') + '</section>';
      return A.ui.examFrame(o);
    }
    var x = CHECK[c.i], sel = c.ans[c.i];
    o.q = { total: N, cur: c.i + 1, done: Object.keys(c.ans).map(function (k) { return +k + 1; }), nav: false };
    o.body = tierStrip(0) + '<section class="card s3g-qcard"><span class="chip">' + esc(x[0]) + '</span><p class="s3g-q">' + esc(x[1]) + '</p><div class="s3g-opts" role="radiogroup" aria-label="Phương án">' +
      x[2].map(function (t, i) { return '<button type="button" role="radio" aria-checked="' + (sel === i) + '" class="s3g-opt' + (sel === i ? ' sel' : '') + '" data-act="s3g:chkpick" data-v="' + i + '"><kbd>' + 'ABCD'.charAt(i) + '</kbd><span>' + esc(t) + '</span></button>'; }).join('') +
      '<button type="button" role="radio" aria-checked="' + (sel === -1) + '" class="s3g-opt s3g-idk' + (sel === -1 ? ' sel' : '') + '" data-act="s3g:chkpick" data-v="-1"><span>Tôi không biết</span></button></div>' +
      A.ui.btn(c.i + 1 >= N ? 'Xong tầng' : 'Tiếp', { kind: 'pri', act: 's3g:chknext', disabled: sel === undefined, wide: true }) + '</section>';
    return A.ui.examFrame(o);
  }
  function checkResult(q, A) {
    var st = stateView(q, 's3g-check', 'Bản đồ ngữ pháp', A); if (st) return st;
    var r = CHECK_RESULT;
    var tiles = [['Cấp độ', r.tier], ['Đúng', r.right + '/' + r.total], ['Bài cần sửa', r.fix], ['Chủ đề đã nắm', r.mastered]].map(function (t) { return '<div class="card s3g-tile"><span class="hint">' + t[0] + '</span><b>' + t[1] + '</b></div>'; }).join('');
    var rows = r.rows.map(function (x) {
      return '<div class="s3g-dotrow"><span>' + esc(x[0]) + '</span><span class="s3g-dots">' + x[1].map(function (d) { return '<i class="' + (d === 1 ? 'ok' : d === 0 ? 'bad' : 'na') + '" role="img" aria-label="' + (d === 1 ? 'Đúng' : d === 0 ? 'Sai' : 'Chưa kiểm tra') + '"></i>'; }).join('') + '</span></div>';
    }).join('');
    var ans = CHECK.map(function (x, i) { var ok = i !== 1 && i !== 3; return '<div class="s3g-row"><span class="s3g-num ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✓' : '✕') + '</span><span class="s3g-rt"><span>' + esc(x[1]) + '</span><span class="hint">Đáp án: ' + esc(x[2][x[3]]) + '</span></span></div>'; }).join('');
    var open = !!(ui.open.chkans || q.ans);
    var start = '<section class="card s3g-start"><span class="s3g-nic">' + ic('target', 22) + '</span><div class="s3g-nt"><b>Bắt đầu tại đây</b><span class="hint">' + esc(r.start[0]) + ' · ' + esc(r.start[1]) + '</span></div>' + A.ui.btn('Học bài này', { kind: 'pri', href: '#/ielts/grammar/' + r.start[2] }) + '</section>';
    var legend = '<span class="s3g-leg"><i class="ok"></i>Đúng <i class="bad"></i>Sai <i class="na"></i>Chưa kiểm tra</span>';
    return page('s3g-check', 'Bản đồ ngữ pháp', A.ui.btn('Làm lại', { kind: 'out', sm: true, href: '#/ielts/grammar/check/run' }),
      back('#/ielts/grammar', 'Ngữ pháp') + '<div class="s3g-tiles">' + tiles + '</div>' + start +
      A.ui.card(legend + rows, { title: 'Theo chủ đề' }) +
      '<section class="card"><button type="button" class="s3g-fold" data-act="s3g:toggle" data-v="chkans" aria-expanded="' + open + '"><h2>Xem câu trả lời · ' + CHECK.length + '</h2>' + ic(open ? 'chevu' : 'chevd', 18) + '</button>' + (open ? '<div class="s3g-list s3g-fb-in">' + ans + '</div>' : '') + '</section>');
  }

  // ═══ F6 · Lỗi sai ═══
  function mistakes(q, A) {
    var st = stateView(q, 's3g-mist', 'Lỗi sai của tôi', A); if (st) return st;
    var list = mistakeList(q), bk = back('#/ielts/grammar', 'Ngữ pháp');
    if (!list.length) return page('s3g-mist', 'Lỗi sai của tôi', '', bk + A.ui.empty({ icon: 'check', title: 'Chưa có lỗi sai nào', action: A.ui.btn('Về Ngữ pháp', { kind: 'out', href: '#/ielts/grammar' }) }));
    var shown = (ui.more || q.more) ? list : list.slice(0, 30), groups = {}, order = [];
    shown.forEach(function (m) { var g = m.tp + ' › ' + m.lesson; if (!groups[g]) { groups[g] = []; order.push(g); } groups[g].push(m); });
    var html = order.map(function (g) {
      return '<div class="s3g-gh"><h2>' + esc(g) + '</h2>' + A.ui.btn('Luyện ' + groups[g].length + ' câu', { kind: 'out', sm: true, href: '#/ielts/grammar/mistakes/practice' }) + '</div>' + groups[g].map(function (m) {
        return '<article class="card s3g-mcard"><span class="hint">' + KIND[m.it.k] + (m.times > 1 ? ' · sai ' + m.times + ' lần' : '') + '</span><p class="s3g-q">' + esc(m.it.q) + '</p>' +
          '<p><span class="hint">Bạn trả lời</span><s class="s3g-bad">' + esc(m.you) + '</s></p><p><span class="hint">Đáp án đúng</span><b class="s3g-good">' + esc(ansText(m.it)) + '</b></p><p class="desc">' + esc(m.it.ex) + '</p></article>';
      }).join('');
    }).join('');
    var more = list.length > shown.length ? '<div class="s3g-more">' + A.ui.btn('Xem thêm ' + Math.min(30, list.length - shown.length), { kind: 'out', act: 's3g:more' }) + '</div>' : '';
    return page('s3g-mist', 'Lỗi sai của tôi', '', bk + '<section class="card s3g-prac"><div><b>' + list.length + ' câu vẫn còn sai</b></div>' + A.ui.btn('Luyện các câu này (' + list.length + ')', { kind: 'pri', href: '#/ielts/grammar/mistakes/practice' }) + '</section>' + html + more);
  }

  // ═══ F7 · Chính tả ═══
  function bar3(at, n) { return EP.ui.bar(at / n * 100); }
  function dictList(q, A) {
    var st = stateView(q, 's3g-dict-list', 'Chính tả', A); if (st) return st;
    var prog = store().get('dict', {});
    var lv = q.lv || ui.lv || 'all', tpc = q.tp || ui.tp || 'all';
    var list = DICT.filter(function (d) { return (lv === 'all' || d.lv === lv) && (tpc === 'all' || d.tp === tpc); });
    var tpOpts = [['all', 'Tất cả chủ đề']].concat(TOPICS.map(function (t) { return [t, t]; }));
    var lvOpts = [['all', 'Tất cả · ' + DICT.length], ['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1']];
    tpOpts[0][1] = 'Tất cả · ' + DICT.length;
    var filt = EP.listenTabs('dictation') + '<label class="s3g-dsearch">' + ic('search', 18) + '<input class="inp" type="search" data-s3g="dsearch" placeholder="Tìm tên bài hoặc chủ đề" aria-label="Tìm tên bài hoặc chủ đề"></label>' +
      '<div class="s3g-dfilt"><div class="s3g-dfld"><span class="hint">Cấp</span>' + dropdown('lvl', 'Cấp', lvOpts, lv, A) + '</div><div class="s3g-dfld"><span class="hint">Chủ đề</span>' + dropdown('topic', 'Chủ đề', tpOpts, tpc, A) + '</div></div>' +
      '<p class="hint" id="s3g-dcount">' + list.length + ' kết quả</p>';
    var cards = list.map(function (d) {
      var pg0 = A.engine.progress.get('dictation', d.id), at = prog[d.id] != null ? prog[d.id] : d.done, started = at > 0 && at < d.n; d.last = pg0 ? pg0.score : d.last;
      return '<article class="card s3g-deck" data-name="' + esc((d.name + ' ' + d.tp).toLowerCase()) + '"><div class="s3g-dh"><b>' + esc(d.name) + '</b><span class="chip">' + d.lv + '</span></div><span class="hint">' + d.n + ' câu · ' + Math.floor(d.dur / 60) + ':' + ('0' + d.dur % 60).slice(-2) + ' · ' + esc(d.tp) + '</span>' + bar3(at, d.n) +
        '<span class="hint">' + at + '/' + d.n + ' câu' + (d.last ? ' · lần trước ' + d.last + '%' : '') + '</span><div class="s3g-dact"><span class="seg" role="radiogroup" aria-label="Kiểu bài"><button type="button" role="radio" aria-checked="true" class="on" data-act="s3g:dcm" data-v="full">Chép câu</button><button type="button" role="radio" aria-checked="false" data-act="s3g:dcm" data-v="blanks">Điền từ</button></span>' +
        A.ui.btn(started ? 'Tiếp tục' : 'Bắt đầu', { kind: started ? 'pri' : 'out', sm: true, href: '#/ielts/dictation/' + d.id + '?mode=full' }) + '</div></article>';
    }).join('');
    return page('s3g-dict-list', 'Chính tả', '', filt + (cards ? '<div class="s3g-grid s3g-dgrid">' + cards + '</div>' : A.ui.empty({ icon: 'search', title: 'Không có bài nào khớp', action: A.ui.btn('Xoá bộ lọc', { kind: 'out', act: 's3g:dclear' }) })));
  }
  function words(s) { return s.split(' '); }
  function bare(w) { return w.replace(/[^\w']/g, ''); }
  function dnorm(w) { w = bare(w).toLowerCase(); return NUM[w] || w; }
  function dset() { return store().get('dictSet', { replay: '0', gap: '0.5' }); }
  function dictRun(id, q, A) {
    var d = DICT.filter(function (x) { return x.id === id; })[0] || DICT[0], mode = q.mode === 'blanks' ? 'blanks' : 'full';
    if (rdSent(d)) SENT = rdSent(d);
    var key = d.id + mode + (q.done || '') + (q.at || '') + (q.g || '');
    if (!ui.dt || ui.dt.key !== key) {
      var prog = store().get('dict', {}), start = prog[d.id] != null ? prog[d.id] : d.done;
      ui.dt = { key: key, id: d.id, mode: mode, i: q.at ? Math.max(0, Math.min(SENT.length - 1, +q.at - 1)) : start >= SENT.length ? 0 : Math.min(start, SENT.length - 1), vals: {}, hints: 0, totalHints: 0, graded: null, firstDone: null, xp: 0, right: 0, all: 0, wrong: [], playing: false, speed: '1', retried: false, show: false };
      if (q.g) { var S0 = SENT[ui.dt.i], ws0 = words(S0.s); ws0.forEach(function (w, j) { if (mode === 'full' || S0.k.indexOf(j) >= 0) ui.dt.vals[j] = q.g === 'ok' || j % 3 ? bare(w) : bare(w).slice(0, -1) + 'x'; }); dictGrade(); }
    }
    var t = ui.dt, N = SENT.length;
    var o = { back: roadBack(q, '#/ielts/dictation'), title: d.name, seg: { items: [['full', 'Chép câu'], ['blanks', 'Điền từ']], on: mode, act: 's3g:dmode' } };
    if (q.done || t.i >= N) {
      var r = q.done ? { acc: 88, hints: 2, xp: 66, wrong: ['ingredients', 'discount', 'basket'] } : { acc: t.all ? Math.round(t.right / t.all * 100) : 0, hints: t.totalHints, xp: t.xp, wrong: t.wrong };
      if (!q.done && !t.saved && d.real) { t.saved = A.engine.progress.done('dictation', d.id, { score: r.acc, xp: t.xp }); var st0 = store().get('dict', {}); st0[d.id] = SENT.length; store().set('dict', st0); }
      o.q = { total: N, cur: N, done: SENT.map(function (_, i) { return i + 1; }), nav: false };
      o.body = '<section class="card s3g-sum"><h2>Tổng kết · ' + esc(d.name) + '</h2><div class="s3g-stats"><div><b>' + r.acc + '%</b><span class="hint">Độ chính xác</span></div><div><b>' + r.hints + '</b><span class="hint">Gợi ý đã dùng</span></div><div><b>+' + r.xp + '</b><span class="hint">XP</span></div></div>' +
        (r.wrong.length ? '<div class="s3g-wrong"><b>Từ sai</b><p>' + r.wrong.map(esc).join(', ') + '</p>' + A.ui.btn('Lưu từ sai vào Từ của tôi', { kind: 'out', sm: true, act: 's3g:dsave' }) + '</div>' : '<p>Không sai từ nào.</p>') +
        '<div class="s3g-btns">' + A.ui.btn('Làm lại', { kind: 'out', act: 's3g:dredo' }) + (q.from === 'road' ? A.ui.btn('Về Lộ trình', { kind: 'pri', icon: 'check', act: 'r:finish' }) : A.ui.btn('Bài tiếp', { kind: 'pri', icon: 'chev', href: '#/ielts/dictation/' + (DICT[DICT.indexOf(d) + 1] || DICT[0]).id + '?mode=' + mode })) + '</div></section>';
      return A.ui.examFrame(o);
    }
    var S = SENT[t.i], ws = words(S.s);
    var player = q.audio === 'err' && !t.retried
      ? '<div class="s3g-fb bad" role="alert"><b>' + ic('alert', 16) + 'Không phát được âm thanh</b><div class="s3g-btns">' + A.ui.btn('Thử lại', { kind: 'out', sm: true, icon: 'refresh', act: 's3g:dretry' }) + A.ui.btn('Xem câu', { kind: 'ghost', sm: true, act: 's3g:dshow' }) + '</div>' + (t.show ? '<p>' + esc(S.s) + '</p><p class="hint">Câu này không tính XP</p>' : '') + '</div>'
      : '<div class="s3g-player"><button type="button" class="btn pri s3g-play" id="s3g-play" data-act="s3g:dplay" aria-label="' + (t.playing ? 'Dừng' : 'Phát') + '">' + playLabel(t.playing) + '</button>' +
        A.ui.btn('Nghe lại', { kind: 'out', icon: 'redo', act: 's3g:dreplay' }) + dropdown('replay', 'Tự phát lại', REPLAYS, dset().replay, A) + dropdown('speed', 'Tốc độ', SPEEDS.map(function (v) { return [v, v + '×']; }), t.speed, A) + '</div>';
    var gr = t.graded;
    var boxes = ws.map(function (w, j) {
      var blank = mode === 'full' || S.k.indexOf(j) >= 0, b = bare(w), punct = w.slice(b.length);
      if (!blank) return '<span class="s3g-dw">' + esc(w) + '</span>';
      var cls = gr ? (gr[j] ? ' ok' : ' bad') : '';
      return '<span class="s3g-dbox"><input class="s3g-din' + cls + '" data-s3g="d" data-j="' + j + '" style="width:' + Math.max(3.4, b.length + 1.4) + 'ch" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Từ ' + (j + 1) + '" value="' + esc(t.vals[j] || '') + '"' + (gr ? ' readonly' : '') + '>' + (punct ? '<span class="s3g-dw">' + esc(punct) + '</span>' : '') +
        (gr && !gr[j] ? '<small class="s3g-dans">' + esc(b) + '</small>' : '') + '</span>';
    }).join('');
    var blanks = ws.filter(function (w, j) { return mode === 'full' || S.k.indexOf(j) >= 0; }).length, filled = Object.keys(t.vals).filter(function (k) { return t.vals[k]; }).length;
    var foot;
    if (gr) foot = '<div class="s3g-fb ' + (gr.allOk ? 'ok' : 'bad') + '" role="status"><b>' + esc(S.s) + '</b><p>' + esc(S.vi) + '</p><p class="hint">Đúng ' + gr.right + '/' + gr.n + ' từ · +' + gr.xp + ' XP' + (gr.allOk ? '' : ' · sửa ô đỏ rồi chấm lại được, điểm tính lần đầu') + '</p></div>' +
      '<div class="s3g-btns">' + (gr.allOk ? '' : A.ui.btn('Sửa lại', { kind: 'out', act: 's3g:dfix' })) + A.ui.btn(t.i >= N - 1 ? 'Xem tổng kết' : 'Câu tiếp', { kind: 'pri', act: 's3g:dnext' }) + '</div>';
    else foot = '<div class="s3g-drow"><span class="hint" id="s3g-filled">Đã điền ' + filled + '/' + blanks + ' từ</span><span class="s3g-btns">' + A.ui.btn('Gợi ý', { kind: 'ghost', sm: true, icon: 'info', act: 's3g:dhint' }) + A.ui.btn('Chấm', { kind: 'pri', act: 's3g:dcheck' }) + '</span></div>';
    o.q = { total: N, cur: t.i + 1, done: Array.apply(null, Array(t.i)).map(function (_, i) { return i + 1; }), nav: false };
    o.body = '<section class="card s3g-dcard">' + player + '<div class="s3g-dline">' + boxes + '</div>' + foot + '</section>';
    return A.ui.examFrame(o);
  }
  function dictGrade() {
    var t = ui.dt, S = SENT[t.i], ws = words(S.s), res = {}, right = 0, n = 0;
    ws.forEach(function (w, j) {
      if (t.mode === 'full' || S.k.indexOf(j) >= 0) { n++; var ok = dnorm(t.vals[j] || '') === dnorm(w); res[j] = ok; if (ok) right++; else if (!t.firstDone && t.wrong.indexOf(bare(w).toLowerCase()) < 0) t.wrong.push(bare(w).toLowerCase()); }
    });
    var xp = Math.round(10 * (right / n) * Math.max(0, 1 - 0.15 * t.hints) + 1e-9);
    if (!t.firstDone) { t.xp += xp; t.right += right; t.all += n; t.firstDone = { xp: xp }; }
    if (DICT.some(function (x) { return x.id === t.id && x.real; })) ws.forEach(function (w, j) { if (res[j] === true) rdFix(t.id, bare(w).toLowerCase()); });
    if (!t.firstDone.logged && DICT.some(function (x) { return x.id === t.id && x.real; })) { t.firstDone.logged = 1; var miss = ws.filter(function (w, j) { return res[j] === false; }).map(function (w) { return bare(w).toLowerCase(); }); if (miss.length) rdWrong(t, S, miss); }
    res.right = right; res.n = n; res.allOk = right === n; res.xp = t.firstDone.xp;
    t.graded = res;
  }

  // ── Ô chọn thả xuống (design-system · Ô chọn): máy tính/tablet = danh sách dưới nút; điện thoại = hộp thoại giữa màn ──
  var DD = {};
  function dropdown(key, label, opts, cur, A) {
    DD[key] = { label: label, opts: opts, cur: cur };
    var shown = (opts.filter(function (o) { return o[0] === cur; })[0] || opts[0])[1];
    var open = ui.dd === key;
    return '<span class="s3g-dd s3g-dd-' + key + '"><button type="button" class="s3g-ddb" data-act="s3g:ddopen" data-k="' + key + '" aria-haspopup="listbox" aria-expanded="' + open + '" aria-label="' + esc(label) + ': ' + esc(shown) + '">' +
      (key === 'replay' ? ic('repeat', 16) : '') + '<span>' + esc(key === 'speed' || key === 'topic' ? shown : (cur === '0' ? label + ': ' + shown : shown)) + '</span>' + ic('chevd', 16) + '</button>' + (open && !A.isPhone() ? ddList(key, 'drop') : '') + '</span>';
  }
  function ddList(key, kind) {
    var c = DD[key];
    return '<div class="s3g-ddl ' + kind + '" role="listbox" aria-label="' + esc(c.label) + '">' + c.opts.map(function (o) {
      var on = o[0] === c.cur;
      return '<button type="button" role="option" aria-selected="' + on + '" class="s3g-po' + (on ? ' on' : '') + '" data-act="s3g:ddpick" data-k="' + key + '" data-v="' + esc(o[0]) + '"><span>' + esc(o[1]) + '</span>' + (on ? ic('check', 18) : '') + '</button>';
    }).join('') + (key === 'replay' ? gapRow() : '') + '</div>';
  }
  function gapRow() {
    var c = dset(), off = c.replay === '0';
    return '<div class="s3g-gap' + (off ? ' dis' : '') + '"><span>Nghỉ giữa các lần</span><span class="seg" role="radiogroup">' + GAPS.map(function (g) {
      return '<button type="button" role="radio" aria-checked="' + (c.gap === g[0]) + '" class="' + (c.gap === g[0] ? 'on' : '') + '" data-act="s3g:dgap" data-v="' + g[0] + '"' + (off ? ' disabled' : '') + '>' + g[1].replace(' giây', 's') + '</button>';
    }).join('') + '</span></div>';
  }
  function overlay(A) {
    if (!ui.dd || !A.isPhone() || !DD[ui.dd] || A.parse().parts[1] !== 'dictation') return '';
    var c = DD[ui.dd];
    return '<div class="scrim" data-act="s3g:ddclose"></div><div class="bsheet" role="dialog" aria-modal="true" aria-label="' + esc(c.label) + '"><div class="bshead"><button type="button" class="lnkbtn" data-act="s3g:ddclose">Đóng</button><b>' + esc(c.label) + '</b><span class="lnkbtn ghost"></span></div><div class="bsbody">' + ddList(ui.dd, 'dlg') + '</div></div>';
  }

  // ── Phát âm thanh (trình duyệt đọc câu; bản thật dùng file MP3 từng câu, F7) ──
  function playLabel(on) { return ic(on ? 'pause' : 'play', 18) + '<span>' + (on ? 'Dừng' : 'Phát') + '</span>'; }
  function setPlaying(on) {
    var t = ui.dt; if (!t) return; t.playing = on;
    var b = document.getElementById('s3g-play'); if (b) { b.innerHTML = playLabel(on); b.setAttribute('aria-label', on ? 'Dừng' : 'Phát'); }
  }
  var AUD = null;
  function stopPlay() { var t = ui.dt; if (!t) return; clearTimeout(t.timer); t.left = 0; if (AUD) { AUD.onended = null; try { AUD.pause(); } catch (e) { /* bỏ qua */ } } try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* bỏ qua */ } t.playing = false; }
  function speak(text, rate) { try { var sy = window.speechSynthesis; if (!sy) return; sy.cancel(); var m = new SpeechSynthesisUtterance(text); m.lang = 'en-GB'; m.rate = +rate || 1; sy.speak(m); } catch (e) { /* bỏ qua */ } }
  function playSentence() {
    var t = ui.dt; if (!t || t.i >= SENT.length) return;
    stopPlay();
    var c = dset(); t.left = c.replay === 'inf' ? Infinity : +c.replay;
    var once = function () {
      var text = SENT[t.i].s, rate = +t.speed;
      if (SENT[t.i].audio) {   // audio thật (mp3 trong data/audio/dictation); lỗi tải → đọc bằng giọng trình duyệt
        if (!AUD) AUD = new Audio();
        AUD.onended = null; AUD.src = SENT[t.i].audio; AUD.playbackRate = rate; setPlaying(true);
        AUD.onended = function () { if (t.left > 0) { t.left--; t.timer = setTimeout(once, +c.gap * 1000); } else setPlaying(false); };
        AUD.onerror = function () { AUD.onended = null; speak(text, rate); t.timer = setTimeout(function () { setPlaying(false); }, Math.max(800, words(text).length * 380 / rate)); };
        var pr = AUD.play(); if (pr && pr.catch) pr.catch(function () { /* chặn tự phát: bấm Phát lại */ setPlaying(false); });
        return;
      }
      speak(text, rate); setPlaying(true);
      t.timer = setTimeout(function () {
        if (t.left > 0) { t.left--; t.timer = setTimeout(once, +c.gap * 1000); } else setPlaying(false);
      }, Math.max(800, words(text).length * 380 / rate));
    };
    once();
  }

  // ═══ Bộ định tuyến ═══
  function route(p, q, A) {
    if (p[0] !== 'ielts' || (p[1] !== 'grammar' && p[1] !== 'dictation')) return null;
    sync(q);
    if (p[1] === 'dictation') {
      if (!RD.ok && !q.state) {
        rdLoad(A);
        var wait = RD.err ? A.ui.error({ act: 's3g:rdretry' }) : A.ui.loading();
        return p[2] ? { full: true, active: 'dictation', html: A.ui.examFrame({ back: { label: 'Chính tả', href: '#/ielts/dictation' }, title: 'Chính tả', body: wait }) } : { active: 'dictation', html: page('s3g-dict-list', 'Chính tả', '', wait) };
      }
      if (!p[2]) return { active: 'dictation', html: dictList(q, A) };
      return { full: true, active: 'dictation', html: dictRun(p[2], q, A) };
    }
    if (!p[2]) { var st0 = stateView(q, 's3g-home', 'Ngữ pháp', A); if (st0) return { active: 'grammar', html: st0 }; return rgReady(A) ? { active: 'grammar', html: rgHome(q, A) } : gLoading(A, false); }
    if (p[2] === 'next') { if (!rgReady(A)) return gLoading(A, false); var nl = nextLesson(A); return { redirect: lessonPath(nl, '', q) }; }
    if (p[2] === 'check') {
      if (!rgReady(A)) return gLoading(A, p[3] === 'run', 'Tìm lỗ hổng');
      if (p[3] === 'run') return { full: true, active: 'grammar', html: rgCheckRun(q, A) };
      if (p[3] === 'result') { var cr = rgCheckResult(q, A); return cr ? { active: 'grammar', html: cr } : { redirect: '/ielts/grammar/check' }; }
      return { active: 'grammar', html: rgCheckIntro(q, A) };
    }
    if (TIER_CODES.indexOf(p[2]) >= 0) {
      if (!rgReady(A)) return gLoading(A, p[5] === 'practice');
      var tr = tierOfCode(p[2]), tp = tr && tr.topics.filter(function (z) { return z.slug === p[3]; })[0];
      if (!tp || !tp.lessons.length) return { active: 'grammar', html: page('s3g-topic-page', 'Không tìm thấy chủ điểm', '', A.ui.empty({ title: 'Chủ điểm này sắp có', action: A.ui.btn('Về Ngữ pháp', { kind: 'out', href: '#/ielts/grammar' }) })) };
      if (!p[4]) return { active: 'grammar', html: rgTopic(tr, tp, q, A) };
      var lx = findL(p[2], p[3], p[4]);
      if (!lx) return { active: 'grammar', html: page('s3g-topic-page', 'Không tìm thấy bài', '', A.ui.empty({ title: 'Không tìm thấy bài', action: A.ui.btn('Về chủ điểm', { kind: 'out', href: '#/ielts/grammar/' + p[2] + '/' + p[3] }) })) };
      if (p[5] === 'practice') return { full: true, active: 'grammar', html: rgPractice(lx, q, A) };
      return { active: 'grammar', html: rgLesson(lx, q, A) };
    }
    if (p[2] === 'mistakes') {
      if (p[3] === 'practice') return { full: true, active: 'grammar', html: practice('mist', null, 0, q, A) };
      return { active: 'grammar', html: mistakes(q, A) };
    }
    if (!p[3]) return { active: 'grammar', html: topicPage(p[2], q, A) };
    var x = topicById(p[2]) || topicById('present-simple'), n = +p[3] || 1;
    if (p[4] === 'practice') return { full: true, active: 'grammar', html: practice(x.id + '/' + n, x, n, q, A) };
    return { active: 'grammar', html: lessonPage(x.id, n, q, A) };
  }

  // ═══ Ngữ pháp thật (data/grammar.js): 4 tầng · chủ điểm · bài học · luyện 20–27 câu · tìm lỗ hổng ═══
  // Route: /ielts/grammar (tầng, chủ điểm) · /<tầng>/<chủ điểm> (danh sách bài) · /<tầng>/<chủ điểm>/<bài> (bài học) · …/practice (luyện) · /next (bài kế tiếp, cho Đường học) · /check, /check/run, /check/result
  var TIER_CODES = ['a1a2', 'foundation', 'developing', 'advanced'];
  var RG = { data: null, err: false, busy: false, flat: [] };
  function rgReady(A) {
    if (RG.data) return true;
    if (!RG.busy) {
      RG.busy = true; RG.err = false;
      A.loadData('grammar').then(function (d) {
        RG.data = d; RG.busy = false; RG.flat = [];
        d.forEach(function (t) { t.topics.forEach(function (tp) { tp.lessons.forEach(function (l) { RG.flat.push({ tier: t, topic: tp, lesson: l, id: t.code + '/' + tp.slug + '/' + l.slug }); }); }); });
        A.render();
      }).catch(function () { RG.busy = false; RG.err = true; A.render(); });
    }
    return false;
  }
  function gLoading(A, full, title) {
    var b = RG.err ? A.ui.error({ act: 's3g:rgretry' }) : A.ui.loading();
    return full ? { full: true, active: 'grammar', html: A.ui.examFrame({ back: { label: 'Ngữ pháp', href: '#/ielts/grammar' }, title: title || 'Ngữ pháp', body: b }) } : { active: 'grammar', html: page('s3g-home', 'Ngữ pháp', '', b) };
  }
  function lDone(A, id) { return A.engine.progress.isDone('grammar_lesson', id); }
  function nextLesson(A) { for (var i = 0; i < RG.flat.length; i++) if (!lDone(A, RG.flat[i].id)) return RG.flat[i]; return RG.flat[0] || null; }
  function findL(tier, topic, lesson) { var id = tier + '/' + topic + '/' + lesson, r = null; RG.flat.forEach(function (x) { if (x.id === id) r = x; }); return r; }
  function tierOfCode(c) { return RG.data.filter(function (t) { return t.code === c; })[0] || null; }
  function topicDone(A, t, tp) { return tp.lessons.filter(function (l) { return lDone(A, t.code + '/' + tp.slug + '/' + l.slug); }).length; }
  function lessonPath(x, tail, q) { return '/ielts/grammar/' + x.id + (tail || '') + roadQ(q || {}, true); }
  function inlineMd(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>'); }
  // contentVi: "## A. tiêu đề" · bảng | a | b | · dòng **Không nói:** … · đoạn văn
  function mdHtml(src) {
    var out = [], tbl = [], para = [];
    function flushT() { if (!tbl.length) return; var rows = tbl.filter(function (r) { return !/^\|[\s:|-]+\|?$/.test(r); }); out.push('<table class="s3g-tbl">' + rows.map(function (r, i) { var c = r.replace(/^\||\|$/g, '').split('|'); return '<tr>' + c.map(function (x) { return (i === 0 ? '<th>' : '<td>') + inlineMd(x.trim()) + (i === 0 ? '</th>' : '</td>'); }).join('') + '</tr>'; }).join('') + '</table>'); tbl = []; }
    function flushP() { if (para.length) { out.push('<p>' + para.map(inlineMd).join('<br>') + '</p>'); para = []; } }
    String(src || '').split('\n').forEach(function (ln) {
      if (/^\|/.test(ln)) { flushP(); tbl.push(ln.trim()); return; }
      flushT();
      if (/^##\s/.test(ln)) { flushP(); out.push('<h3 class="s3g-md-h">' + inlineMd(ln.replace(/^##\s*/, '')) + '</h3>'); }
      else if (!ln.trim()) flushP(); else para.push(ln);
    });
    flushT(); flushP(); return out.join('');
  }
  function gSt(A, id) { return store().get('p:' + id, { a: {}, ok: {}, i: 0, res: null }); }
  function gSave(id, st) { store().set('p:' + id, st); }
  function qItem(ex) { return ex.type === 'recognition' ? { k: 'pick', a: 'ABCD'.charAt(0) } : { k: 'text', a: ex.answers }; }
  function gradeEx(ex, val) {
    if (ex.type === 'recognition') return { ok: val === ex.answers[0] };
    return grade({ k: 'fill', a: ex.answers }, val);
  }
  var KIND_VI = { recognition: 'Nhận diện', fill: 'Điền từ', correct: 'Sửa lỗi', transform: 'Biến đổi câu' };

  function rgHome(q, A) {
    var tps = RG.flat, nDone = tps.filter(function (x) { return lDone(A, x.id); }).length, nx = nextLesson(A);
    var next = nx ? '<a class="card s3g-next" href="#' + lessonPath(nx) + '"><span class="s3g-nic">' + ic('play', 22) + '</span><span class="s3g-nt"><small>' + (nDone ? 'Tiếp theo' : 'Bắt đầu từ đây') + '</small><b>' + esc(nx.topic.nameVi) + ' · ' + esc(nx.lesson.nameVi) + '</b><span class="hint">' + esc(nx.lesson.focus) + '</span></span>' + ic('chev', 18) + '</a>' : '';
    var links = '<div class="s3g-links"><a class="lnk" href="#/ielts/grammar/mistakes">Lỗi sai của tôi · ' + mistakeList(q).length + '</a><a class="lnk" href="#/ielts/grammar/check">Tìm lỗ hổng</a></div>';
    var rq = (ui.rq || '').toLowerCase(), rsk = ui.rsk || 'all';
    function topicOk(tp) { return tp.lessons.length && (!rq || (tp.nameEn + ' ' + tp.nameVi).toLowerCase().indexOf(rq) >= 0) && (rsk === 'all' || (RG_SKILL[rsk] || []).some(function (k) { return tp.slug.indexOf(k) >= 0; })); }
    var shown = 0, cur = nx ? RG.data.indexOf(nx.tier) : 0;
    var tiers = RG.data.map(function (t, ti) {
      var open = ui.rt == null ? ti === cur : ui.rt === ti, n = t.topics.reduce(function (s, tp) { return s + tp.lessons.length; }, 0), d = t.topics.reduce(function (s, tp) { return s + topicDone(A, t, tp); }, 0);
      var list = t.topics.filter(topicOk); shown += list.length;
      if (!list.length && (rq || rsk !== 'all')) return '';
      var head = '<button type="button" class="s3g-thead" data-act="s3g:rtier" data-v="' + ti + '" aria-expanded="' + (open || !!rq) + '"><span class="s3g-tn"><b>' + esc(t.nameVi) + '</b><span class="hint">band ' + esc(t.bandLabel) + '</span></span><span class="hint s3g-tc">' + t.topics.length + ' chủ điểm · ' + d + '/' + n + ' bài</span>' + ic('chevd', 16) + '</button>';
      if (!open && !rq && rsk === 'all') return '<section class="s3g-tier">' + head + '</section>';
      var cards = list.map(function (tp) {
        var dn = topicDone(A, t, tp);
        return '<a class="card s3g-topic" href="#/ielts/grammar/' + t.code + '/' + tp.slug + '"><b>' + esc(tp.nameEn) + '</b><span class="hint">' + esc(tp.nameVi) + '</span>' + A.ui.bar(dn / tp.lessons.length * 100) + '<span class="s3g-tf"><span class="hint">' + dn + '/' + tp.lessons.length + ' bài · band ' + esc(t.bandLabel) + '</span><span class="s3g-go">Vào học</span></span></a>';
      }).join('');
      return '<section class="s3g-tier open">' + head + '<div class="s3g-grid">' + cards + '</div></section>';
    }).join('');
    var tabs = '<span class="seg lt-tabs" role="tablist"><a class="segb on" role="tab" aria-selected="true" href="#/ielts/grammar">Ngữ pháp</a><a class="segb" role="tab" aria-selected="false" href="#/ielts/lessons">Bài học</a><a class="segb" role="tab" aria-selected="false" href="#/ielts/irregular">Động từ bất quy tắc</a></span>';
    var find = '<label class="s3g-dsearch">' + ic('search', 18) + '<input class="inp" type="search" data-s3g="rsearch" value="' + esc(ui.rq || '') + '" placeholder="Tìm chủ điểm" aria-label="Tìm chủ điểm"></label>' +
      '<label class="s3g-dfld"><span class="hint">Kỹ năng</span><select class="inp s3g-sel" data-s3g="rskill" aria-label="Kỹ năng">' + [['all', 'Tất cả · ' + RG.data.reduce(function (s, t) { return s + t.topics.filter(function (x) { return x.lessons.length; }).length; }, 0)], ['t1', 'Writing Task 1'], ['t2', 'Writing Task 2'], ['sp', 'Speaking']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === rsk ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
      '<p class="hint" id="s3g-rcount">' + shown + ' kết quả</p>';
    return page('s3g-home', 'Ngữ pháp', '<span class="chip ok">' + nDone + '/' + tps.length + ' bài đã xong</span>', tabs + next + links + find + (tiers || A.ui.empty({ icon: 'search', title: 'Không có chủ điểm nào khớp', action: A.ui.btn('Xoá bộ lọc', { kind: 'out', act: 's3g:rclear' }) })));
  }
  function rgTopic(t, tp, q, A) {
    var rows = tp.lessons.map(function (l, i) {
      var id = t.code + '/' + tp.slug + '/' + l.slug, dn = lDone(A, id), sc = A.engine.progress.get('grammar_lesson', id);
      return '<a class="s3g-row" href="#/ielts/grammar/' + id + roadQ(q, true) + '"><span class="s3g-num">' + (i + 1) + '</span><span class="s3g-rt"><b>' + esc(l.nameEn) + '</b><span class="hint">' + esc(l.nameVi) + '</span></span>' + (dn ? '<span class="chip ok">✓ ' + (sc && sc.score != null ? sc.score + '%' : 'Xong') + '</span>' : '<span class="chip">Mới</span>') + '</a>';
    }).join('');
    return page('s3g-topic-page', tp.nameEn, '', back('#/ielts/grammar', 'Ngữ pháp') + '<p class="desc">' + esc(tp.nameVi) + ' · ' + topicDone(A, t, tp) + '/' + tp.lessons.length + ' bài đã xong</p><section class="card s3g-list">' + rows + '</section>');
  }
  function rgLesson(x, q, A) {
    var l = x.lesson, sc = A.engine.progress.get('grammar_lesson', x.id);
    var body = A.ui.card(mdHtml(l.contentVi), { title: l.nameVi });
    var ex = A.ui.card('<ul class="s3g-exl">' + (l.examples || []).map(function (s) { return '<li class="s3g-ex">' + esc(s) + '</li>'; }).join('') + '</ul>', { title: 'Ví dụ band cao' });
    var path = '#' + lessonPath(x, '/practice', q);
    var prac = '<section class="card s3g-prac"><div><b>Luyện bài này · ' + l.exercises.length + ' câu</b><span class="hint">Nhận diện · Điền từ · Sửa lỗi · Biến đổi câu — giải thích sau mỗi câu</span></div><div class="s3g-btns">' +
      A.ui.btn(gSt(A, x.id).i > 0 && !gSt(A, x.id).res ? 'Tiếp tục' : 'Bắt đầu', { kind: 'pri', href: path }) + (sc ? A.ui.btn('Làm lại', { kind: 'ghost', act: 's3g:rgredo', data: { id: x.id } }) : '') + '</div></section>';
    return '<div class="page s3g s3g-lesson">' + back('#/ielts/grammar/' + x.tier.code + '/' + x.topic.slug, x.topic.nameEn) + '<div class="s3g-lh"><h1>' + esc(l.nameEn) + ' <span class="hint s3g-sub">' + esc(l.nameVi) + '</span></h1>' + (sc ? '<span class="chip ok">✓ Đã luyện · ' + sc.score + '%</span>' : '') + '</div>' +
      '<p class="s3g-focus"><b>Trọng tâm:</b> ' + esc(l.focus) + '</p>' + body + ex + prac + '</div>';
  }
  function rgPractice(x, q, A) {
    var l = x.lesson, st = gSt(A, x.id), n = l.exercises.length, fromRoad = q.from === 'road';
    var bk = fromRoad ? { label: 'Lộ trình', href: '#/ielts/plan', act: 'r:exit' } : { label: 'Bài học', href: '#/ielts/grammar/' + x.id };
    if (st.res) {
      var r = st.res, btn = fromRoad ? EP.ui.btn('Về Lộ trình', { kind: 'pri', act: 'r:finish', icon: 'check', wide: 1 }) : EP.ui.btn('Về chủ điểm', { kind: 'pri', href: '#/ielts/grammar/' + x.tier.code + '/' + x.topic.slug, wide: 1 });
      var nx = nextLesson(A), more = !fromRoad && nx && nx.id !== x.id ? EP.ui.btn('Bài tiếp theo', { kind: 'out', href: '#' + lessonPath(nx), wide: 1 }) : '';
      var wrong = l.exercises.map(function (e, i) { return st.ok[i] ? '' : '<li><b>' + esc(e.prompt) + '</b><br><span class="hint">Đáp án: ' + esc(e.type === 'recognition' ? e.options['ABCD'.indexOf(e.answers[0])] : e.answers[0]) + ' · ' + esc(e.explainVi) + '</span></li>'; }).join('');
      var body = '<section class="card s3g-sum"><h1>' + esc(l.nameVi) + ': xong</h1><p class="s3g-xp">' + (r.xp ? '+' + r.xp + ' XP' : 'Làm lại · không cộng XP') + '</p><div class="s3g-stats"><div><b>' + r.right + '/' + n + '</b><small>Câu đúng</small></div><div><b>' + r.pct + '%</b><small>Chính xác</small></div></div>' +
        (wrong ? '<h2>Câu cần xem lại</h2><ul class="s3g-wl">' + wrong + '</ul>' : '<p class="hint">Đúng hết, không có câu cần xem lại.</p>') + '<div class="s3g-btns col">' + btn + more + '</div></section>';
      return A.ui.examFrame({ back: bk, title: l.nameEn, body: body });
    }
    var i = Math.max(0, Math.min(n - 1, st.i | 0)), ex = l.exercises[i], ans = st.a[i] != null, ok = !!st.ok[i];
    var inner;
    if (ex.type === 'recognition') {
      inner = '<div class="opts" role="group">' + ex.options.map(function (t, j) {
        var L = 'ABCD'.charAt(j), cls = 'opt' + (ans ? (L === ex.answers[0] ? ' on' : L === st.a[i] ? ' bad' : '') : '');
        return '<button type="button" class="' + cls + '" data-act="s3g:rgpick" data-id="' + x.id + '" data-v="' + L + '"' + (ans ? ' aria-disabled="true"' : '') + '><b>' + esc(t) + '</b></button>';
      }).join('') + '</div>';
    } else {
      inner = '<label class="fld" for="f-rga">' + (ex.type === 'correct' ? 'Viết lại câu cho đúng' : ex.type === 'transform' ? 'Viết câu mới' : 'Điền từ') + '<input class="inp" id="f-rga" data-s3g="rga" type="text" autocomplete="off" value="' + esc(ans ? st.a[i] : (ex.type === 'correct' ? ex.prompt : '')) + '"' + (ans ? ' disabled' : '') + '></label>' + (ans ? '' : A.ui.btn('Kiểm tra', { kind: 'pri', act: 's3g:rgcheck', data: { id: x.id } }));
    }
    var fb = ans ? '<div class="s3g-fb ' + (ok ? 'ok' : 'bad') + '" role="status"><b>' + (ok ? 'Chính xác' : (st.typo && st.typo[i] ? 'Gần đúng, sai 1 ký tự' : 'Chưa đúng')) + '</b><p>' + esc(ex.explainVi) + '</p>' + (ok ? '' : '<p>Đáp án: <b>' + esc(ex.type === 'recognition' ? ex.answers[0] + '. ' + ex.options['ABCD'.indexOf(ex.answers[0])] : ex.answers[0]) + '</b></p>') + '</div>' : '';
    var last = i + 1 >= n;
    var foot = '<div class="s3g-pf"><span></span>' + A.ui.btn(last ? 'Xem kết quả' : 'Câu tiếp', { kind: 'pri', act: last ? 's3g:rgfin' : 's3g:rgnext', data: { id: x.id }, disabled: !ans }) + '</div>';
    var body = '<section class="card s3g-rq"><div class="s3g-qh"><span class="chip">' + KIND_VI[ex.type] + '</span><span class="hint">Câu ' + (i + 1) + '/' + n + '</span></div><p class="s3g-qt">' + esc(ex.prompt).replace(/___/g, '<span class="blank">___</span>') + '</p>' + inner + fb + '</section>' + foot;
    return A.ui.examFrame({ back: bk, title: l.nameEn, q: { label: 'Câu ' + (i + 1) + '/' + n, bar: Math.round(i / n * 100) }, body: body });
  }
  function rgFinish(A, id) {
    var x = RG.flat.filter(function (y) { return y.id === id; })[0], st = gSt(A, id), n = x.lesson.exercises.length, right = 0;
    x.lesson.exercises.forEach(function (e, i) { if (st.ok[i]) right++; });
    var pct = Math.round(right / n * 100), first = !A.engine.progress.isDone('grammar_lesson', id), xp = Math.max(5, Math.round(pct / 4));
    var r = A.engine.progress.done('grammar_lesson', id, { score: pct, xp: xp });
    st.res = { right: right, pct: pct, xp: first ? r.xp : 0 }; gSave(id, st);
  }
  // ── Tìm lỗ hổng: 1 câu mỗi chủ điểm của tầng (lesson.check), đúng/sai ngay, bản đồ cuối ──
  function chkTier(A) { var u = EP.road && EP.road.startUnit ? EP.road.startUnit() : 1; return u >= 3 ? 'foundation' : 'a1a2'; }
  function chkItems(code) {
    var t = tierOfCode(code), out = [];
    t.topics.forEach(function (tp) { if (tp.lessons.length && tp.lessons[0].check) out.push({ topic: tp, lesson: tp.lessons[0], c: tp.lessons[0].check }); });
    return out;
  }
  function chkState(A) { var t = chkTier(A), s = store().get('chk', null); if (!s || s.tier !== t || s.fin && s.day !== A.engine.today()) s = { tier: t, a: {}, i: 0, fin: false, day: A.engine.today() }; return s; }
  function rgCheckIntro(q, A) {
    var code = chkTier(A), items = chkItems(code), fr = q.from === 'road';
    return page('s3g-check', 'Tìm lỗ hổng', '', back('#/ielts/grammar', 'Ngữ pháp') + '<section class="card"><div class="cbody"><h2>' + esc(tierOfCode(code).nameVi) + ' · ' + items.length + ' câu</h2><p class="desc">Mỗi chủ điểm 1 câu. Biết ngay chủ điểm nào cần học lại; chủ điểm sai sẽ được gợi ý bài học.</p>' + A.ui.btn('Bắt đầu', { kind: 'pri', href: '#/ielts/grammar/check/run' + roadQ(q, true) }) + '</div></section>');
  }
  function rgCheckRun(q, A) {
    var s = chkState(A), items = chkItems(s.tier), n = items.length, fr = q.from === 'road';
    var bk = fr ? { label: 'Lộ trình', href: '#/ielts/plan', act: 'r:exit' } : { label: 'Ngữ pháp', href: '#/ielts/grammar' };
    var i = Math.max(0, Math.min(n - 1, s.i | 0)), it = items[i], ans = s.a[i] != null, c = it.c;
    var opts = c.options.map(function (t, j) { var cls = 'opt' + (ans ? (j === c.answer ? ' on' : j === s.a[i] ? ' bad' : '') : ''); return '<button type="button" class="' + cls + '" data-act="s3g:rcpick" data-v="' + j + '"' + (ans ? ' aria-disabled="true"' : '') + '><b>' + esc(t) + '</b></button>'; }).join('');
    var last = i + 1 >= n;
    var body = '<section class="card s3g-rq"><div class="s3g-qh"><span class="chip">' + esc(it.topic.nameVi) + '</span><span class="hint">Câu ' + (i + 1) + '/' + n + '</span></div><p class="s3g-qt">' + esc(c.prompt).replace(/___/g, '<span class="blank">___</span>') + '</p><div class="opts" role="group">' + opts + '</div>' +
      (ans ? '<div class="s3g-fb ' + (s.a[i] === c.answer ? 'ok' : 'bad') + '" role="status"><b>' + (s.a[i] === c.answer ? 'Chính xác' : 'Chưa đúng') + '</b><p>Đáp án: ' + esc(c.options[c.answer]) + '</p></div>' : '') + '</section><div class="s3g-pf"><span></span>' + A.ui.btn(last ? 'Xem bản đồ' : 'Câu tiếp', { kind: 'pri', act: last ? 's3g:rcfin' : 's3g:rcnext', disabled: !ans }) + '</div>';
    return A.ui.examFrame({ back: bk, title: 'Tìm lỗ hổng', q: { label: 'Câu ' + (i + 1) + '/' + n, bar: Math.round(i / n * 100) }, body: body });
  }
  function rgCheckResult(q, A) {
    var s = store().get('chk', null); if (!s || !s.fin) return null;
    var items = chkItems(s.tier), fr = q.from === 'road', right = 0;
    var rows = items.map(function (it, i) {
      var ok = s.a[i] === it.c.answer; if (ok) right++;
      return '<li class="s3g-row"><span class="s3g-rt"><b>' + esc(it.topic.nameEn) + '</b><span class="hint">' + esc(it.topic.nameVi) + '</span></span>' + (ok ? '<span class="chip ok">✓ Vững</span>' : '<a class="chip warn" href="#/ielts/grammar/' + tierOfCode(s.tier).code + '/' + it.topic.slug + '/' + it.lesson.slug + '">Cần học · bài 1</a>') + '</li>';
    }).join('');
    var btn = fr ? EP.ui.btn('Về Lộ trình', { kind: 'pri', act: 'r:finish', icon: 'check' }) : EP.ui.btn('Về Ngữ pháp', { kind: 'pri', href: '#/ielts/grammar' });
    return page('s3g-check', 'Bản đồ lỗ hổng', '', '<section class="card s3g-sum"><h1>' + right + '/' + items.length + ' chủ điểm vững</h1><p class="s3g-xp">' + (s.xp ? '+' + s.xp + ' XP' : '') + '</p><ul class="s3g-list">' + rows + '</ul><div class="s3g-btns">' + btn + '</div></section>');
  }

  // ═══ Thao tác ═══
  function act(a, el, A) {
    var v = el.dataset.v, q = A.parse().q;
    if (a === 'retry') return A.go(A.parse().path + (q.s ? '?s=' + q.s : ''));
    if (a === 'rdretry') { RD.err = false; return A.render(); }
    if (a === 'rgretry') { RG.err = false; RG.busy = false; return A.render(); }
    if (a === 'rtier') { var ri = +v, rc = ui.rt == null ? (function () { var nx0 = RG.flat.length ? nextLesson(A) : null; return nx0 ? RG.data.indexOf(nx0.tier) : 0; })() : ui.rt; ui.rt = rc === ri ? -1 : ri; return A.render(); }
    if (a === 'rgpick') { var s1 = gSt(A, el.dataset.id), x1 = RG.flat.filter(function (y) { return y.id === el.dataset.id; })[0], i1 = s1.i | 0; if (s1.a[i1] == null) { s1.a[i1] = v; s1.ok[i1] = v === x1.lesson.exercises[i1].answers[0]; gSave(el.dataset.id, s1); } return A.render(); }
    if (a === 'rgcheck') {
      var s2 = gSt(A, el.dataset.id), x2 = RG.flat.filter(function (y) { return y.id === el.dataset.id; })[0], i2 = s2.i | 0, inp = A.$('#f-rga', A.frame), val = inp ? inp.value.trim() : '';
      if (!val) return A.toast('Hãy nhập câu trả lời', null, 'err');
      var g2 = gradeEx(x2.lesson.exercises[i2], val); s2.a[i2] = val; s2.ok[i2] = !!g2.ok; s2.typo = s2.typo || {}; if (g2.typo) s2.typo[i2] = 1; gSave(el.dataset.id, s2); return A.render();
    }
    if (a === 'rgnext') { var s3 = gSt(A, el.dataset.id); s3.i = (s3.i | 0) + 1; gSave(el.dataset.id, s3); return A.render(); }
    if (a === 'rgfin') { rgFinish(A, el.dataset.id); return A.render(); }
    if (a === 'rgredo') { gSave(el.dataset.id, { a: {}, ok: {}, i: 0, res: null }); return A.go('/ielts/grammar/' + el.dataset.id + '/practice' + roadQ(q, true)); }
    if (a === 'rcpick') { var c1 = chkState(A); if (c1.a[c1.i] == null) { c1.a[c1.i] = +v; store().set('chk', c1); } return A.render(); }
    if (a === 'rcnext') { var c2 = chkState(A); c2.i = (c2.i | 0) + 1; store().set('chk', c2); return A.render(); }
    if (a === 'rcfin') {
      var c3 = chkState(A), its = chkItems(c3.tier), rt = 0; its.forEach(function (it, i) { if (c3.a[i] === it.c.answer) rt++; });
      var seq = A.engine.progress.list('grammar_check').length + 1, rr = A.engine.progress.done('grammar_check', c3.tier + '#' + seq, { score: Math.round(rt / its.length * 100), xp: 15 });
      c3.fin = true; c3.xp = rr.xp; store().set('chk', c3); return A.go('/ielts/grammar/check/result' + roadQ(q, true));
    }
    if (a === 'rclear') { ui.rq = ''; ui.rsk = 'all'; return A.render(); }
    if (a === 'filter') { ui.filter = !ui.filter; return A.render(); }
    if (a === 'skill') { ui.skill = v; return A.render(); }
    if (a === 'tier') { var i = +v, cur = ui.tier == null ? (function () { var c = TIERS.findIndex(function (t) { return t.topics.some(function (x) { return x.lessons && done(x, q) < x.lessons; }); }); return Math.max(0, c); })() : ui.tier; ui.tier = cur === i ? -1 : i; return A.render(); }
    if (a === 'setlock') return A.toast('Bộ ' + v + ' chưa mở', 'Xong hết bài nguồn của tầng để mở', 'lock');
    if (a === 'lang') { store().set('lang', v); return A.render(); }
    if (a === 'toggle') { ui.open[v] = !ui.open[v]; return A.render(); }
    if (a === 'more') { ui.more = true; return A.render(); }
    if (a === 'mysent') {
      var s = ui.sent.trim();
      if (!s) ui.sentFb = { k: 'warn', t: 'Chưa có câu để chấm', m: 'Viết 1 câu rồi bấm Chấm.' };
      else if (/^(he|she|it)\s+(go|work|play|eat|like|live|study)\b/i.test(s)) ui.sentFb = { k: 'bad', t: 'Có 1 lỗi', m: 'Ngôi thứ ba số ít cần -s hoặc -es: "' + s.split(' ')[0] + ' ' + s.split(' ')[1] + 's".' };
      else ui.sentFb = { k: 'ok', t: 'Không thấy lỗi ngữ pháp', m: 'Câu dùng đúng thì và chủ ngữ.' };
      return A.render();
    }
    // Màn luyện
    var g = ui.gp;
    if (a === 'gpick' && g && !(g.fb && g.fb.final)) { g.val = v; return A.render(); }
    if (a === 'gok' && g) { g.val = '__ok__'; applyCheck(g); return A.render(); }
    if (a === 'gcheck' && g) { readInput(g); if (g.val) applyCheck(g); return A.render(); }
    if (a === 'gnext' && g) { g.i++; g.val = ''; g.fb = null; g.typoUsed = false; return A.render(); }
    // Tìm lỗ hổng
    var c = ui.chk;
    if (a === 'chkpick' && c) { c.ans[c.i] = +v; return A.render(); }
    if (a === 'chknext') { if (!c || q.tierdone || c.i >= CHECK.length) return A.go('/ielts/grammar/check/result'); if (c.ans[c.i] === undefined) return; c.i++; return A.render(); }
    // Chính tả
    if (a === 'dcm') { var cd = el.closest('.s3g-deck'); cd.querySelectorAll('.seg button').forEach(function (b) { var on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); var go = cd.querySelector('a.btn'); go.setAttribute('href', go.getAttribute('href').replace(/mode=\w+/, 'mode=' + v)); return; }
    if (a === 'dlv') { ui.lv = v; return A.go('/ielts/dictation' + (v === 'all' ? '' : '?lv=' + v)); }
    if (a === 'dclear') { ui.lv = 'all'; ui.tp = 'all'; return A.go('/ielts/dictation'); }
    if (a === 'dmode') { var pa = A.parse(); return A.go(pa.path + '?mode=' + v + roadQ(q)); }
    var t = ui.dt;
    if (a === 'dplay' && t) { if (t.playing) { stopPlay(); setPlaying(false); } else playSentence(); return; }
    if (a === 'dreplay' && t) return playSentence();
    if (a === 'dretry' && t) { t.retried = true; return A.render(); }
    if (a === 'dshow' && t) { t.show = true; return A.render(); }
    if (a === 'dhint' && t) { t.hints++; t.totalHints++; var S = SENT[t.i], first = words(S.s).map(function (w, j) { return [j, w]; }).filter(function (x) { return (t.mode === 'full' || S.k.indexOf(x[0]) >= 0) && !t.vals[x[0]]; })[0]; if (first) { t.vals[first[0]] = bare(first[1]).charAt(0); } A.toast('Gợi ý: chữ đầu của từ', 'Trừ 15% XP câu này'); return A.render(); }
    if (a === 'dcheck' && t) { readDict(t); dictGrade(); return A.render(); }
    if (a === 'dfix' && t) { t.graded = null; return A.render(); }
    if (a === 'dnext' && t) {
      stopPlay(); t.i++; t.vals = {}; t.hints = 0; t.graded = null; t.firstDone = null; t.retried = false; t.show = false;
      var pr = store().get('dict', {}); pr[t.id] = Math.min(t.i, SENT.length); store().set('dict', pr);
      return A.render();
    }
    if (a === 'dredo' && t) { var pr2 = store().get('dict', {}); pr2[t.id] = 0; store().set('dict', pr2); ui.dt = null; return A.go('/ielts/dictation/' + t.id + '?mode=' + t.mode + roadQ(q)); }
    if (a === 'dsave') return A.toast('Đã lưu ' + (t ? t.wrong.length || 3 : 3) + ' từ vào Từ của tôi');
    // Ô chọn
    if (a === 'ddopen') { ui.dd = ui.dd === el.dataset.k ? null : el.dataset.k; return A.render(); }
    if (a === 'ddclose') { ui.dd = null; return A.render(); }
    if (a === 'dgap') { var ds = dset(); ds.gap = v; store().set('dictSet', ds); return A.render(); }
    if (a === 'ddpick') {
      var k = el.dataset.k; ui.dd = null;
      if (k === 'speed' && t) t.speed = v;
      else if (k === 'replay') { var d2 = dset(); d2.replay = v; store().set('dictSet', d2); }
      else if (k === 'lvl') { ui.lv = v; return A.go('/ielts/dictation' + (v === 'all' ? '' : '?lv=' + v)); }
      else if (k === 'topic') { ui.tp = v; return A.go('/ielts/dictation' + (v === 'all' ? '' : '?tp=' + encodeURIComponent(v))); }
      return A.render();
    }
  }
  function readInput(g) { var i = document.querySelector('[data-s3g="gp"]'); if (i && i.value) g.val = i.value; }
  function readDict(t) { document.querySelectorAll('[data-s3g="d"]').forEach(function (i) { t.vals[i.dataset.j] = i.value; }); }

  // Gõ: ghi nhận ngay, không vẽ lại (giữ con trỏ)
  document.addEventListener('input', function (ev) {
    var el = ev.target;
    if (!el || !el.dataset) return;
    if (el.dataset.s3g === 'gp' && ui.gp) { ui.gp.val = el.value; var b = document.querySelector('[data-act="s3g:gcheck"]'); if (b) b.disabled = !el.value.trim(); }
    else if (el.dataset.s3g === 'dsearch') {
      var qs = el.value.trim().toLowerCase(), shown = 0;
      document.querySelectorAll('.s3g-deck').forEach(function (c) { var ok = c.dataset.name.indexOf(qs) >= 0; c.hidden = !ok; if (ok) shown++; });
      var ct = document.getElementById('s3g-dcount'); if (ct) ct.textContent = shown + ' kết quả';
    }
    else if (el.dataset.s3g === 'rsearch') { ui.rq = el.value.trim(); EP.api().render(); var ni = document.querySelector('[data-s3g="rsearch"]'); if (ni) { ni.focus(); ni.setSelectionRange(ni.value.length, ni.value.length); } }
    else if (el.dataset.s3g === 'd' && ui.dt) {
      ui.dt.vals[el.dataset.j] = el.value; if (ui.dt.playing) { stopPlay(); setPlaying(false); }
      var f = document.getElementById('s3g-filled'); if (f) f.textContent = 'Đã điền ' + Object.keys(ui.dt.vals).filter(function (k) { return ui.dt.vals[k]; }).length + '/' + document.querySelectorAll('[data-s3g="d"]').length + ' từ';
    } else if (el.name === 'mysent') ui.sent = el.value;
  });
  document.addEventListener('change', function (ev) { var el = ev.target; if (el && el.dataset && el.dataset.s3g === 'rskill') { ui.rsk = el.value; EP.api().render(); } });
  var ctrlAlone = false;
  document.addEventListener('keydown', function (ev) {
    var A = EP.api(), el = ev.target;
    if (!A.frame.querySelector('.s3g, .s3g-qcard, .s3g-dcard, .s3g-sum')) return;
    if (ev.key === 'Control') { ctrlAlone = true; return; }
    ctrlAlone = false;
    if (ev.key === 'Escape' && ui.dd) { ui.dd = null; return A.render(); }
    var typing = el && el.tagName === 'TEXTAREA';
    if (el && el.dataset && el.dataset.s3g === 'd') {
      if (ev.key === ' ') { ev.preventDefault(); var all = Array.prototype.slice.call(document.querySelectorAll('[data-s3g="d"]')), n = all[all.indexOf(el) + 1]; if (n) n.focus(); return; }
      if (ev.key === 'Enter') { ev.preventDefault(); return act(ui.dt && ui.dt.graded ? 'dnext' : 'dcheck', el, A); }
    }
    if (ev.altKey && (ev.key === 'k' || ev.key === 'K') && ui.dt) { ev.preventDefault(); return act('dplay', el, A); }
    if (ui.gp && !typing) {
      var g = ui.gp, it = g.items[g.i], fin = g.fb && g.fb.final;
      if (ev.key === 'Enter' && it && !(el && el.tagName === 'BUTTON' && !/gcheck|gnext/.test(el.dataset.act || ''))) { ev.preventDefault(); if (fin) return act('gnext', el, A); readInput(g); return g.val ? act('gcheck', el, A) : undefined; }
      if (it && it.k === 'pick' && !fin && /^[a-dA-D]$/.test(ev.key) && !(el && el.tagName === 'INPUT')) { g.val = ev.key.toUpperCase(); return A.render(); }
    }
    if (ui.chk && ev.key === 'Enter' && ui.chk.ans[ui.chk.i] !== undefined) { ev.preventDefault(); return act('chknext', el, A); }
  });
  document.addEventListener('keyup', function (ev) {
    if (ev.key === 'Control' && ctrlAlone && ui.dt && EP.api().frame.querySelector('.s3g-dcard')) { ctrlAlone = false; playSentence(); }
  });
  // Bấm ra ngoài ô chọn → đóng
  document.addEventListener('click', function (ev) {
    if (ui.dd && !ev.target.closest('.s3g-dd, .bsheet')) { ui.dd = null; EP.api().render(); }
  });

  function after(A) {
    var q = A.parse().q;
    if (!ui.enterBound) { ui.enterBound = true; A.frame.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && ev.target && ev.target.dataset && ev.target.dataset.s3g === 'rga') { var b = A.$('[data-act="s3g:rgcheck"]', A.frame); if (b) b.click(); } }); }
    var ri = A.$('#f-rga:not([disabled])', A.frame); if (ri && document.activeElement !== ri && !A.isPhone()) ri.focus({ preventScroll: true });
    var inp = A.$('[data-s3g="gp"]', A.frame);
    if (inp && !inp.disabled && ui.gp && document.activeElement !== inp) inp.focus({ preventScroll: true });
    if (ui.dt && !ui.dt.graded && !q.dd && !q.audio && !A.isPhone()) {
      var first = A.$$('[data-s3g="d"]', A.frame).filter(function (i) { return !i.value; })[0];
      var cur = document.activeElement;
      if (first && !(cur && cur.dataset && cur.dataset.s3g === 'd')) first.focus({ preventScroll: true });
    }
  }

  var SCREENS = [
    ['#/ielts/grammar', '1 · Ngữ pháp: 4 tầng, chủ điểm thật'],
    ['#/ielts/grammar?state=loading', '1c · Ngữ pháp: đang tải'],
    ['#/ielts/grammar?state=error', '1d · Ngữ pháp: lỗi tải'],
    ['#/ielts/grammar/a1a2/present-simple', '2 · Chủ điểm: danh sách bài'],
    ['#/ielts/grammar/a1a2/present-simple/1', '3 · Bài học'],
    ['#/ielts/grammar/a1a2/present-simple/1/practice', '4 · Luyện: câu đầu'],
    ['#/ielts/grammar/check', '9 · Tìm lỗ hổng: giới thiệu'],
    ['#/ielts/grammar/check/run', '10 · Tìm lỗ hổng: làm bài'],
    ['#/ielts/grammar/mistakes', '12 · Lỗi sai'],
    ['#/ielts/grammar/mistakes?many=1', '12b · Lỗi sai: nhiều (Xem thêm)'],
    ['#/ielts/grammar/mistakes?empty=1', '12c · Lỗi sai: rỗng'],
    ['#/ielts/grammar/mistakes/practice', '12d · Lỗi sai: luyện lại'],
    ['#/ielts/dictation', '13 · Chính tả: danh sách'],
    ['#/ielts/dictation?state=error', '13b · Chính tả: lỗi tải'],
    ['#/ielts/dictation/d1?mode=full', '14 · Chính tả: Chép câu'],
    ['#/ielts/dictation/d1?mode=full&at=3&g=bad', '14b · Chính tả: đã chấm có ô sai'],
    ['#/ielts/dictation/d1?mode=blanks', '15 · Chính tả: Điền từ'],
    ['#/ielts/dictation/d1?mode=full&audio=err', '16 · Chính tả: lỗi âm thanh'],
    ['#/ielts/dictation/d1?mode=full&dd=speed', '17 · Chính tả: chọn tốc độ'],
    ['#/ielts/dictation/d1?mode=full&dd=replay', '18 · Chính tả: tự phát lại'],
    ['#/ielts/dictation/d1?mode=full&done=1', '19 · Chính tả: tổng kết']
  ];
  EP.real = EP.real || {};
  EP.real.grammar = function () { return '/ielts/grammar/next'; };
  EP.real.grammar_check = function () { return '/ielts/grammar/check'; };
  EP.register({ id: ID, prefix: 's3g', sprint: 'S3', title: 'Ngữ pháp, Chính tả', screens: SCREENS, route: route, act: act, overlay: overlay, after: after,
    reset: function () { store().clear(); ui.tier = null; ui.rq = ''; ui.rsk = 'all'; ui.skill = 'all'; ui.lv = 'all'; ui.tp = 'all'; ui.sent = ''; ui.open = {}; ui.hash = null; } });
})();
