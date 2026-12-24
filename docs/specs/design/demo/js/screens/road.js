/* Đường học (S5 · F11). Màn: /ielts/plan (đường), /ielts/plan/week (dạng danh sách theo mẫu tuần F6), màn làm bài rút gọn (?from=road&node=…).
   Mô hình: đường = chuỗi Bước (không gắn ngày). 1 Bước = nhiều mục; xong hết mục của Bước hiện tại mới mở Bước sau.
   Mục tiêu ngày: xong 1 mục bất kỳ = đạt hôm nay (giữ chuỗi ngày). 1 Chặng = 10 bước (8 bước học + Ôn tập + Kiểm tra chặng).
   Nội dung theo tầng (F11 "Nội dung theo tầng", 2026-11-20): chặng 1–12 không có dạng đề IELTS (từ, ngữ pháp theo chặng, Phát âm F8,
   chính tả, Nghe/Đọc theo cấp, Viết câu → Viết đoạn); chặng 13–28 mỗi chặng 1 dạng đề chính; 29–46 đề tính giờ.
   Cúp Kiểm tra mốc sau chặng 12/28/37/46; chưa đạt → chèn "Chặng Ôn luyện" (khoá 'R') ngay sau chặng cuối mốc.
   Tham số: s=new|mid|done|stepdone|f9|fmt|ms|msf|rev|m2 (kịch bản), sheet=cur|<id bước> (mở thẻ bước), tap=locked, just=<id mục>,
   rm=1 (giảm chuyển động), unit=<số|R>, picker=1, focus=top|future, ms=pass|fail (vừa xong Kiểm tra mốc).
   Dạng danh sách: day=1..7 (T2..CN đang xem), today=1..7 (giả lập hôm nay; mặc định T4 = 2026-11-18).
   Mục đã xong lưu ở localStorage 'ep-demo:road:state', theo từng kịch bản; "Đặt lại dữ liệu mẫu" xoá. */
(function () {
  'use strict';
  var LKEY = 'ep-demo:road:state';
  var L = loadL();
  var ui = { unit: null, picker: false, hash: null, sheet: null, scrolled: null, tapped: null, toasted: null, msClosed: false };

  function loadL() { try { return JSON.parse(localStorage.getItem(LKEY)) || {}; } catch (e) { return {}; } }
  function saveL() { try { localStorage.setItem(LKEY, JSON.stringify(L)); } catch (e) { /* bỏ qua */ } }
  function live(scn) { var o = L[scn] || (L[scn] = { done: {}, skip: {} }); o.wdone = o.wdone || {}; return o; }

  // ── Loại mục: tên, màu (p primary · r đọc · l nghe · w viết · s nói · a kiểm tra · n phát âm), icon, link sâu (F11 bảng Link sâu) ──
  // Tên trong spec F11: listening_lv = listening_graded, reading_lv = reading_graded, qtype_lesson = question_type_lesson, pron = pronunciation.
  var K = {
    diagnostic: { name: 'Kiểm tra đầu vào', c: 'p', icon: 'target', screen: 'Kiểm tra đầu vào', href: '/ielts/diagnostic', pct: true },
    vocab_review: { name: 'Ôn từ vựng', c: 'p', icon: 'repeat', screen: 'Ôn từ', href: '/ielts/vocab/review?kind=review' },
    vocab_new: { name: 'Học nhóm từ', c: 'p', icon: 'Từ vựng', screen: 'Học từ mới', href: '/ielts/vocab/review?kind=new' },
    collocation: { name: 'Collocation', c: 'p', icon: 'layers', screen: 'Học từ mới', href: '/ielts/vocab/review?kind=new' },
    grammar: { name: 'Ngữ pháp', c: 'p', icon: 'Ngữ pháp', screen: 'Luyện ngữ pháp', href: '/ielts/grammar/present-perfect/2/practice' },
    grammar_check: { name: 'Ôn ngữ pháp', c: 'p', icon: 'Ngữ pháp', screen: 'Kiểm tra ngữ pháp', href: '/ielts/grammar/check/run' },
    dictation: { name: 'Chính tả', c: 'l', icon: 'pen', screen: 'Chính tả', href: '/ielts/dictation/d14' },
    pron: { name: 'Phát âm: bước tiếp theo', c: 'n', icon: 'Phát âm', screen: 'Phát âm', href: '/ielts/pronunciation/step/next' }, // F8 (s6-pron.js)
    // Nghe/Đọc theo cấp (Tiền IELTS, Nền tảng): bài VOA / bài đọc theo CEFR, câu hỏi hiểu ý; không phải dạng đề IELTS
    listening_lv: { name: 'Nghe theo cấp', c: 'l', icon: 'headphones', screen: 'Nghe theo cấp', href: '/ielts/graded/listening/voa-a2-07' },
    reading_lv: { name: 'Đọc theo cấp', c: 'r', icon: 'bookopen', screen: 'Đọc theo cấp', href: '/ielts/graded/reading/a2-12' },
    writing_sentence: { name: 'Viết câu', c: 'w', icon: 'Viết', screen: 'Viết câu', href: '/ielts/writing/short?mode=sentence' },     // s4-short-writing.js
    writing_paragraph: { name: 'Viết đoạn', c: 'w', icon: 'Viết', screen: 'Viết đoạn', href: '/ielts/writing/short?mode=paragraph' },
    foundation_check: { name: 'Kiểm tra chặng', c: 'a', icon: 'flag', screen: 'Kiểm tra', href: '/ielts/plan/check' },
    // Định dạng, Chính xác: dạng đề IELTS
    qtype_lesson: { name: 'Bài học dạng', c: 'r', icon: 'Bài học', screen: 'Bài học dạng', href: '/ielts/qtype/lesson' },
    reading: { name: 'Đọc', c: 'r', icon: 'bookopen', screen: 'Đọc', href: '/ielts/reading/cam15-t2?parts=1', pct: true },
    listening: { name: 'Nghe', c: 'l', icon: 'headphones', screen: 'Nghe', href: '/ielts/listening/cam15-t3?parts=3', pct: true },
    writing_t1: { name: 'Viết Task 1', c: 'w', icon: 'Viết', screen: 'Viết', href: '/ielts/writing/w1?task=1' },
    writing_t2: { name: 'Viết Task 2', c: 'w', icon: 'Viết', screen: 'Viết', href: '/ielts/writing/w1?task=2' },
    weekly_check: { name: 'Kiểm tra chặng', c: 'a', icon: 'flag', screen: 'Kiểm tra chặng', href: '/ielts/reading/cam14-t1?parts=2', pct: true },
    milestone: { name: 'Kiểm tra mốc', c: 'a', icon: 'trophy', screen: 'Kiểm tra mốc', href: '/ielts/plan/milestone/1/run' },      // s5-tiers.js
    // Chỉ ở dạng danh sách theo ngày (mẫu tuần F6)
    speaking_p1: { name: 'Nói Part 1 + AI', c: 's', icon: 'mic', screen: 'Nói', href: '/ielts/speaking/s1?parts=1' },
    shadowing: { name: 'Shadowing', c: 'l', icon: 'Shadowing', screen: 'Shadowing', href: '/ielts/shadowing' },
    error_log: { name: 'Nhật ký lỗi', c: 'p', icon: 'Nhật ký lỗi', screen: 'Nhật ký lỗi', href: '/ielts/error-log' }
  };
  function kc(n) { return n.c || K[n.kind].c; }

  // ── Nội dung theo tầng ──
  var TOPICS = ['Bản thân & gia đình', 'Thói quen hằng ngày', 'Giáo dục', 'Sức khoẻ', 'Công việc', 'Môi trường', 'Du lịch', 'Công nghệ', 'Truyền thông', 'Thành phố', 'Thể thao', 'Ẩm thực'];
  // Ngữ pháp Nền tảng, chặng 3 → 12 (F11)
  var GR = ['Từ loại + vị trí trong câu', 'Thì đơn: hiện tại, quá khứ, tương lai', 'Thì tiếp diễn', 'Thì hoàn thành', 'So sánh', 'Liên từ + câu ghép', 'Mệnh đề quan hệ', 'Bị động', 'Câu điều kiện', 'Câu phức: mệnh đề danh từ, trạng ngữ'];
  var GRS = ['Từ loại + vị trí', 'Thì đơn', 'Thì tiếp diễn', 'Thì hoàn thành', 'So sánh', 'Liên từ + câu ghép', 'Mệnh đề quan hệ', 'Bị động', 'Câu điều kiện', 'Câu phức'];
  var GPRE = ['Động từ to be', 'Hiện tại đơn', 'Quá khứ đơn', 'Danh từ số nhiều', 'Mạo từ a/an/the', 'Giới từ chỉ thời gian', 'There is / There are', 'Can / can\'t'];
  // Dạng đề chính Định dạng, chặng 13 → 28 (F11). [kỹ năng l|r, tên dạng, phần đề]
  var QT = [['l', 'Form/Note completion', 'Section 1'], ['r', 'True/False/Not Given', 'Passage 1'], ['l', 'Multiple choice', 'Section 2'], ['r', 'Matching headings', 'Passage 1'],
    ['l', 'Map/Plan labelling', 'Section 2'], ['r', 'Sentence/Summary completion', 'Passage 2'], ['l', 'Matching', 'Section 3'], ['r', 'Multiple choice', 'Passage 2'],
    ['l', 'Sentence completion', 'Section 4'], ['r', 'Yes/No/Not Given', 'Passage 3'], ['l', 'Table/Flow-chart', 'Section 3'], ['r', 'Matching information', 'Passage 2'],
    ['r', 'Table/Flow-chart/Diagram', 'Passage 1'], ['r', 'Short answer', 'Passage 1'], ['l', 'Trộn các dạng Nghe', 'Section 1–4'], ['r', 'Trộn các dạng Đọc', 'Passage 1–3']];
  function qtOf(u) { return QT[u - 13]; }
  function qtName(u) { var x = qtOf(u); return (x[0] === 'l' ? 'Nghe ' : 'Đọc ') + x[1]; }
  var LV = ['A trip to Da Lat', 'Campus life', 'A healthy breakfast', 'The weekend market', 'My first job', 'City buses', 'A rainy season', 'Old photos'];
  var D = {
    rev: ['24 từ đến hạn', '18 từ đến hạn', '21 từ đến hạn', '22 từ đến hạn', '19 từ đến hạn', '20 từ đến hạn', '17 từ đến hạn', '23 từ đến hạn'],
    neu: ['Nhóm Trường học', 'Nhóm Kỳ thi', 'Nhóm Môn học', 'Nhóm Giáo viên', 'Nhóm Bằng cấp', 'Nhóm Học online', 'Nhóm Thư viện', 'Nhóm Học phí'],
    lis: ['Section 1 · Form completion', 'Section 2 · Multiple choice', 'Section 3 · Matching', 'Section 1 · Note completion', 'Section 2 · Map labelling', 'Section 3 · Multiple choice', 'Section 4 · Note completion', 'Section 2 · Matching'],
    rea: ['Passage 1 · True/False/Not Given', 'Passage 1 · Matching headings', 'Passage 2 · Sentence completion', 'Passage 1 · Summary completion', 'Passage 2 · True/False/Not Given', 'Passage 1 · Short answer', 'Passage 2 · Matching headings', 'Passage 1 · Multiple choice'],
    gra: ['Present Perfect · Bài 1', 'Present Perfect · Bài 2', 'Past Simple vs Present Perfect', 'Articles · Bài 1', 'Articles · Bài 2', 'Comparatives · Bài 1', 'Comparatives · Bài 2', 'Relative clauses · Bài 1'],
    dic: ['Bài 13 · Weekend plans', 'Bài 14 · Daily routines', 'Bài 15 · At the library', 'Bài 16 · Booking a room', 'Bài 17 · Lost property', 'Bài 18 · Train times', 'Bài 19 · Campus tour', 'Bài 20 · Course fees'],
    t1: ['Biểu đồ đường', 'Bảng số liệu', 'Bản đồ', 'Biểu đồ cột'],
    t2: ['Opinion · To what extent', 'Discussion · Both views', 'Problem – Solution', 'Advantages – Disadvantages']
  };
  // Mẫu bước theo tầng: [loại, phút]. Bước 0–7 học; 8 = Ôn tập chặng; 9 = Kiểm tra chặng.
  var TPL = {
    pre: [[['vocab_review', 10], ['vocab_new', 10], ['grammar', 20]], [['vocab_review', 10], ['listening_lv', 20], ['dictation', 15]], [['vocab_new', 10], ['reading_lv', 25], ['grammar', 20]]],
    found: [
      [['vocab_review', 10], ['vocab_new', 10], ['grammar', 20], ['pron', 15]],
      [['vocab_review', 10], ['listening_lv', 25], ['wshort', 25]],
      [['vocab_new', 10], ['reading_lv', 30], ['dictation', 15], ['pron', 15]],
      [['vocab_review', 10], ['grammar', 20], ['listening_lv', 25], ['wshort', 25]],
      [['vocab_new', 10], ['grammar', 20], ['dictation', 15], ['pron', 15]],
      [['vocab_review', 10], ['reading_lv', 30], ['wshort', 25]],
      [['vocab_new', 10], ['grammar', 20], ['listening_lv', 25], ['pron', 15]],
      [['vocab_review', 10], ['reading_lv', 30], ['dictation', 15], ['wshort', 25]]],
    fmt: [
      [['vocab_review', 15], ['qtype_lesson', 20], ['collocation', 10]],
      [['vocab_review', 15], ['practice', 30], ['grammar', 20]],
      [['collocation', 10], ['practice', 30], ['writing_t1', 30]],
      [['vocab_review', 15], ['practice', 30], ['writing_t2', 40]],
      [['collocation', 10], ['practice', 30], ['grammar', 20]],
      [['vocab_review', 15], ['practice', 30], ['writing_t1', 30]],
      [['collocation', 10], ['practice', 30], ['writing_t2', 40]],
      [['vocab_review', 15], ['practice', 30], ['writing_t2', 40]]],
    acc: [[['vocab_review', 10], ['vocab_new', 10], ['listening', 30], ['grammar', 15]], [['vocab_review', 10], ['reading', 30], ['dictation', 15]], [['vocab_new', 10], ['grammar', 15], ['dictation', 15]]],
    // Chặng Ôn luyện: dồn vào điều kiện thiếu (mẫu: thiếu từ đã thuộc + Viết thấp)
    rev: [[['vocab_new', 10], ['vocab_review', 15], ['writing_paragraph', 25], ['grammar', 15]], [['vocab_new', 10], ['vocab_review', 15], ['writing_paragraph', 25]]]
  };
  var PER = 10; // bước mỗi chặng
  var UNITS = 46;
  var MS = [{ m: 1, band: '5.0', unit: 12, words: '2.500', next: 'Định dạng · mỗi chặng 1 dạng đề' }, { m: 2, band: '6.0', unit: 28, words: '4.000' }, { m: 3, band: '6.5', unit: 37, words: '5.000' }, { m: 4, band: '7.0', unit: 46, words: '6.000' }];
  // Kịch bản. unit = chặng hiện tại (số hoặc 'R' = Chặng Ôn luyện); cur = bước hiện tại trong chặng (0..9; 10 = cúp Kiểm tra mốc);
  // prog = mục đã xong của bước hiện tại (từ hôm trước); today = số mục xong hôm nay; streak = chuỗi ngày tới hết hôm qua; rev = đã chèn Chặng Ôn luyện.
  var SC = {
    new: { unit: 1, cur: 0, placement: true, band: null, streak: 0, today: 0, prog: [] },
    mid: { unit: 3, cur: 3, band: '5.0', streak: 6, today: 0, prog: [1, 1] },
    done: { unit: 3, cur: 3, band: '5.0', streak: 6, today: 1, prog: [1, 1, 1] },
    stepdone: { unit: 3, cur: 3, band: '5.0', streak: 6, today: 2, prog: [1, 1, 1, 0] },
    f9: { unit: 9, cur: 1, band: '4.5', streak: 11, today: 0, prog: [1] },
    ms: { unit: 12, cur: 10, band: '5.0', streak: 8, today: 0, prog: [] },
    msf: { unit: 12, cur: 10, band: '5.0', streak: 8, today: 0, prog: [] },
    rev: { unit: 'R', cur: 2, band: '5.0', streak: 9, today: 0, prog: [1], rev: true },
    m2: { unit: 13, cur: 0, band: '5.5', streak: 9, today: 0, prog: [] },
    fmt: { unit: 14, cur: 3, band: '5.5', streak: 14, today: 0, prog: [1] }
  };
  var BANDS = { l: '5.5', r: '5.0', w: '4.5', s: '5.0' };

  // ── Kịch bản "live" (mặc định): đường dựng từ khảo sát + tiến độ thật trong engine (A.engine.progress, kind 'road') ──
  // Mục xong = progress.isDone('road', <id mục>). Chặng bắt đầu suy ra từ band tự khai ở khảo sát (s1-account:survey.current).
  SC.live = { unit: 1, cur: 0, placement: true, band: null, streak: 0, today: 0, prog: [] };
  function eng() { return EP.engine; }
  function survey() { try { return JSON.parse(localStorage.getItem('ep-demo:s1-account:survey')) || null; } catch (e) { return null; } }
  function selfBand() { var s = survey(), n = s && s.current ? parseFloat(s.current) : NaN; return n >= 4 ? n : null; }
  // Band tự khai → chặng bắt đầu: < 4.0 hoặc không nhớ = chặng 1; 4.0 → 3; 4.5 → 7; 5.0 → 13 (sau Mốc 1); 5.5 → 21; 6.0 → 29 (sau Mốc 2); ≥ 6.5 → 38
  function startUnit() { var b = selfBand(); return b == null ? 1 : b >= 6.5 ? 38 : b >= 6 ? 29 : b >= 5.5 ? 21 : b >= 5 ? 13 : b >= 4.5 ? 7 : 3; }
  function roadDone(id) { return eng().progress.isDone('road', id); }
  function refreshLive() {
    var E = eng(), st = startUnit(), b = selfBand(), placement = st === 1 && b == null && !live('live').skip.diag && !roadDone('diag'), unit = UNITS;
    for (var u = st; u <= UNITS; u++) {
      var full = stepsOf(u, 'live').every(function (s) { return s.items.every(function (n) { return roadDone(n.id); }); });
      if (u === st && placement) full = false;
      if (!full) { unit = u; break; }
    }
    var recs = E.progress.list().filter(function (r) { return r.date === E.today(); }).length, met = recs > 0;
    var band = b != null ? b.toFixed(1) : roadDone('diag') ? '5.0' : null;
    Object.assign(SC.live, { unit: unit, cur: 0, placement: placement, band: band, streak: E.streak() - (met ? 1 : 0), today: recs, prog: [] });
    return SC.live;
  }
  // Cho màn khác (Tổng quan, Thống kê): mô hình đường live hiện tại
  function liveModel(q) { return model('live', q || {}); }
  // Đường dẫn bài thật của 1 mục: phân hệ đăng ký EP.real[kind] = function (A, n) → path (hoặc null = dùng bài rút gọn)
  function hrefOf(n, A) { var f = EP.real && EP.real[n.kind], p = f ? f(A, n) : null; return p || K[n.kind].href; }
  // XP của mục khi phân hệ chưa tự cộng (bài rút gọn của plan 4/5); từ vựng, ngữ pháp tự cộng nên node = 0
  var OWN_XP = { vocab_new: 1, vocab_review: 1, grammar: 1, grammar_check: 1, collocation: 1 };

  function scnOf(q) { return q.s && SC[q.s] ? q.s : 'live'; }
  function isR(u) { return u === 'R'; }
  function tierKey(u) { return isR(u) ? 'rev' : u <= 2 ? 'pre' : u <= 12 ? 'found' : u <= 28 ? 'fmt' : 'acc'; }
  function tierOf(u) { return { pre: 'Tiền IELTS', found: 'Nền tảng', fmt: 'Định dạng', acc: 'Chính xác', rev: 'Ôn luyện' }[tierKey(u)]; }
  function tierCls(u) { return { pre: 'u-s', found: 'u-p', fmt: 'u-l', acc: 'u-r', rev: 'u-v' }[tierKey(u)]; }
  function topicOf(u) { return isR(u) ? 'Từ vựng + Viết' : TOPICS[(u - 1) % TOPICS.length]; }
  function unitName(u) { return isR(u) ? 'Chặng Ôn luyện' : 'Chặng ' + u; }
  // Trọng tâm của chặng (danh sách chặng, thẻ bước): ngữ pháp (Nền tảng) hoặc dạng đề chính (Định dạng)
  function focusOf(u) {
    var t = tierKey(u);
    return t === 'pre' ? 'Phát âm + ngữ pháp A1–A2' : t === 'found' ? 'Ngữ pháp: ' + GRS[u - 3].toLowerCase() : t === 'fmt' ? qtName(u) : t === 'rev' ? 'Thêm từ + Viết · kiểm tra lại Mốc 1' : 'Đề tính giờ · dồn Viết, Nói';
  }
  function msOf(u) { if (isR(u)) return MS[0]; for (var i = 0; i < MS.length; i++) if (u <= MS[i].unit) return MS[i]; return MS[3]; }
  function msAt(u) { return MS.filter(function (x) { return x.unit === u; })[0] || null; }
  function order(c) { var a = []; for (var u = 1; u <= UNITS; u++) { a.push(u); if (u === 12 && c.rev) a.push('R'); } return a; }
  function pos(c, u) { return order(c).indexOf(u); }
  function wshort(u) { return u <= 7 ? 'writing_sentence' : 'writing_paragraph'; }

  // Mục của 1 bước: [{ kind, minutes, detail, c, title }]
  function tplFor(u, i, scn) {
    var t = tierKey(u), raw, out;
    if (i === PER - 1) {
      if (t === 'rev') return [mk('vocab_review', 15, 'Từ của cả chặng'), mk('milestone', 165, 'Lần 2 · đề đủ 4 kỹ năng · Chế độ thi', null, 'Kiểm tra lại mốc 1')];
      if (t === 'pre' || t === 'found') return [mk('vocab_review', 15, 'Từ của cả chặng'), mk('foundation_check', 45, '20 từ · ngữ pháp chặng · chính tả · nghe/đọc theo cấp')];
      return [mk('vocab_review', 15, 'Từ của cả chặng'), mk('weekly_check', 60, t === 'fmt' ? 'Trộn dạng đã học' : '1 passage + 2 section')];
    }
    if (i === PER - 2) {
      if (t === 'fmt') return [mk('vocab_review', 15, 'Từ của cả chặng'), practice(u, 'Làm lại câu sai'), mk('grammar_check', 20, 'Ngữ pháp của cả chặng')];
      if (t === 'rev') return [mk('vocab_review', 20, 'Từ mới của chặng'), mk('grammar_check', 20, 'Lỗi hay gặp khi viết'), mk('writing_paragraph', 25, '80–120 từ · có câu chủ đề')];
      return [mk('vocab_review', 15, 'Từ của cả chặng'), mk('grammar_check', 20, t === 'found' ? 'Ngữ pháp: ' + GRS[u - 3].toLowerCase() : 'Ngữ pháp của cả chặng'), mk('dictation', 15, D.dic[i])];
    }
    raw = t === 'pre' ? TPL.pre[i % 3].concat([['pron', 15]]) : t === 'found' ? TPL.found[i] : t === 'fmt' ? TPL.fmt[i] : t === 'rev' ? TPL.rev[i % 2] : TPL.acc[i % 3];
    var gn = 0;
    out = raw.map(function (r) {
      var k = r[0] === 'wshort' ? wshort(u) : r[0], d = '';
      if (k === 'vocab_review') d = D.rev[i];
      else if (k === 'vocab_new') d = t === 'rev' ? 'Thêm 10 từ · ' + D.neu[i].replace('Nhóm ', '') : D.neu[i];
      else if (k === 'collocation') d = 'Cụm từ chủ đề ' + topicOf(u);
      else if (k === 'grammar') { gn++; d = t === 'pre' ? GPRE[i] : t === 'found' ? GRS[u - 3] + ' · Bài ' + (Math.floor(i / 2) + gn) : t === 'rev' ? 'Lỗi trong bài viết · Bài ' + (i / 2 + 1) : t === 'fmt' ? 'Câu phức trong bài viết' : D.gra[i]; }
      else if (k === 'dictation') d = D.dic[i];
      else if (k === 'listening_lv') d = (t === 'pre' ? 'VOA · cấp 1 · ' : 'VOA · A2 · ') + LV[i];
      else if (k === 'reading_lv') d = (t === 'pre' ? 'Bài đọc A1 · ' : 'Bài đọc A2 · ') + LV[(i + 3) % 8];
      else if (k === 'writing_sentence') d = '3 câu · ' + (u === 3 ? 'cuối tuần trước · vị trí từ' : GRS[u - 3].toLowerCase());
      else if (k === 'writing_paragraph') d = '80–120 từ · có câu chủ đề';
      else if (k === 'pron') d = pronDetail(scn);
      else if (k === 'qtype_lesson') return mk(k, r[1], 'Luật + mẹo · 5 câu thử', qtOf(u)[0], 'Bài học dạng ' + qtOf(u)[1]);
      else if (k === 'practice') return practice(u, null, r[1]);
      else if (k === 'writing_t1') d = D.t1[i % 4];
      else if (k === 'writing_t2') d = D.t2[i % 4];
      else if (k === 'listening') d = D.lis[i];
      else if (k === 'reading') d = D.rea[i];
      return mk(k, r[1], d);
    });
    return out;
  }
  function mk(kind, minutes, detail, c, title) { return { kind: kind, minutes: minutes, detail: detail || '', c: c || null, title: title || null }; }
  // Mục luyện dạng đề chính của chặng Định dạng
  function practice(u, note, minutes) { var x = qtOf(u); return mk(x[0] === 'l' ? 'listening' : 'reading', minutes || 20, (note ? note + ' · ' : x[2] + ' · ') + x[1]); }
  function pronDetail(scn) { return EP.pronNext ? EP.pronNext(scn === 'new' ? 'new' : 'mid').label : ''; }

  // ── Dữ liệu 1 kịch bản (giống GET /api/v1/ielts/road) ──
  function stepsOf(u, scn) {
    var out = [];
    for (var i = 0; i < PER; i++) {
      var no = isR(u) ? i + 1 : (u - 1) * PER + i + 1, id = isR(u) ? 'bR' + no : 'b' + no;
      var items = tplFor(u, i, scn).map(function (t, j) { return Object.assign(t, { id: id + 'm' + j, step: i }); });
      out.push({ unit: u, i: i, no: no, id: id, check: i === PER - 1, items: items });
    }
    var ms = msAt(u);
    if (ms) out.push({ unit: u, i: PER, no: 0, id: 'M' + ms.m, ms: ms.m, items: [Object.assign(mk('milestone', 165, 'Đề đủ 4 kỹ năng · Chế độ thi', null, 'Kiểm tra mốc ' + ms.m), { id: 'M' + ms.m + 'm0', step: PER })] });
    return out;
  }
  function finish(s) {
    s.done = s.items.filter(function (n) { return n.done; }).length; s.total = s.items.length; s.full = s.done === s.total;
    s.minutes = s.items.reduce(function (a, n) { return a + n.minutes; }, 0);
    return s;
  }
  function model(scn, q) {
    var isL = scn === 'live';
    if (isL) refreshLive();
    var c = SC[scn], lv = live(scn), fresh = 0;
    var steps = stepsOf(c.unit, scn).map(function (s) {
      s.items.forEach(function (n, j) {
        if (isL) { n.done = roadDone(n.id) || q.just === n.id; if (q.just === n.id && !roadDone(n.id)) fresh++; return; }
        n.done = s.i < c.cur || (s.i === c.cur && c.prog[j] === 1);
        if (!n.done && (lv.done[n.id] || q.just === n.id)) { n.done = true; fresh++; }
      });
      if (c.placement && s.i === 0 && !lv.skip.diag) {
        var dg = { id: 'diag', kind: 'diagnostic', minutes: 10, detail: 'Đọc + Nghe · tự đổi độ khó', done: isL ? roadDone('diag') || q.just === 'diag' : !!lv.done.diag || q.just === 'diag', step: 0 };
        if (q.just === 'diag' && !(isL ? roadDone('diag') : lv.done.diag)) fresh++;
        s.items.unshift(dg);
      }
      return finish(s);
    });
    // Bước hiện tại = bước đầu tiên chưa xong hết; các bước sau nó khoá.
    var cur = null;
    steps.forEach(function (s) {
      if (!cur && !s.full) { cur = s; s.vis = 'lit'; } else s.vis = cur ? 'locked' : 'done';
      var nx = null; s.items.forEach(function (n) { if (!n.done && !nx) nx = n; }); s.next = nx;
    });
    var today = c.today + fresh;
    return { scn: scn, c: c, steps: steps, cur: cur, today: today, met: today > 0, streak: c.streak + (today > 0 ? 1 : 0),
      unitDone: steps.filter(function (s) { return s.full && !s.ms; }).length };
  }
  // Bước của 1 chặng bất kỳ: chặng qua = xong hết; chặng sau = khoá; chặng hiện tại = m.steps.
  function unitSteps(m, u) {
    if (u === m.c.unit) return m.steps;
    var past = pos(m.c, u) < pos(m.c, m.c.unit);
    return stepsOf(u, m.scn).map(function (s) {
      s.items.forEach(function (n) { n.done = past; if (!past) n.detail = n.kind === 'pron' ? '' : n.detail; });
      finish(s);
      s.vis = past ? 'done' : 'locked'; s.next = null;
      // Đã chèn Chặng Ôn luyện: cúp mốc 1 chưa đạt, làm lại ở cuối Chặng Ôn luyện
      if (s.ms && m.c.rev && u === 12) { s.vis = 'locked'; s.retry = true; s.items.forEach(function (n) { n.done = false; }); finish(s); }
      return s;
    });
  }
  function unitOfId(id) {
    if (id === 'diag') return null;
    if (/^bR/.test(id)) return 'R';
    var mm = /^M(\d)/.exec(id); if (mm) return MS[+mm[1] - 1].unit;
    return Math.ceil(parseInt(id.slice(1), 10) / PER);
  }
  function stepOf(m, id) { var u = unitOfId(id); return unitSteps(m, u).filter(function (s) { return s.id === id; })[0] || null; }
  function findItem(m, id) {
    if (!id || /^w/.test(id)) return null;
    var u = unitOfId(id), hit = null;
    (u ? unitSteps(m, u) : m.steps).forEach(function (s) { s.items.forEach(function (n) { if (n.id === id) { hit = n; n.sid = s.id; } }); });
    return hit;
  }
  function stepName(s) {
    if (s.ms) return 'Kiểm tra mốc ' + s.ms;
    if (isR(s.unit)) return s.check ? 'Kiểm tra lại mốc 1' : s.i === PER - 2 ? 'Ôn tập chặng' : 'Ôn luyện · Bước ' + s.no;
    return s.check ? 'Kiểm tra chặng' : s.i === PER - 2 ? 'Ôn tập chặng' : 'Bước ' + s.no;
  }
  function nodeTitle(n) {
    if (n.title) return n.title;
    var k = K[n.kind], first = n.detail ? n.detail.split(' · ')[0] : '';
    return k.pct && n.kind !== 'diagnostic' && n.kind !== 'weekly_check' && first ? k.name + ' · ' + first : k.name;
  }
  function qType(n) { var k = K[n.kind]; return k.pct && n.detail && n.kind !== 'diagnostic' && n.kind !== 'weekly_check' ? n.detail.split(' · ').slice(1).join(' · ') : null; }

  // Vòng chia đoạn quanh nút bước: mỗi đoạn = 1 mục, đoạn tô màu = mục đã xong.
  function ring(total, done) {
    if (!total) return '';
    var C = 2 * Math.PI * 46, gap = total > 1 ? 7 : 0, seg = C / total, on = [];
    for (var i = 0; i < done; i++) on.push((seg - gap).toFixed(2), i < done - 1 ? gap : (C - done * seg + gap).toFixed(2));
    return '<svg class="rn-ring" viewBox="0 0 100 100" aria-hidden="true"><circle class="rr-b" cx="50" cy="50" r="46" stroke-dasharray="' + (seg - gap).toFixed(2) + ' ' + gap + '"/>' +
      (done ? '<circle class="rr-on" cx="50" cy="50" r="46" stroke-dasharray="' + on.join(' ') + '"/>' : '') + '</svg>';
  }
  function aria(s) {
    var st = s.retry ? 'chưa đạt, làm lại ở cuối Chặng Ôn luyện' : { done: 'đã xong', lit: 'bước hiện tại, ' + s.done + '/' + s.total + ' mục, bấm để chọn mục', locked: 'đang khoá, xong bước trước để mở' }[s.vis];
    return stepName(s) + (s.check && !isR(s.unit) ? ' · bước ' + s.no : '') + ': ' + s.total + ' mục · ' + st;
  }

  // ── Đường kiểu Duolingo: dải chặng dính trên đầu (đổi chặng ‹ › hoặc danh sách), chỉ hiện các bước của chặng đang chọn.
  var ZIG = [0, 44, 72, 44, 0, -44, -72, -44];
  function selUnit(q, c) { if (!ui.unit) ui.unit = q.unit === 'R' && c.rev ? 'R' : +q.unit || c.unit; return ui.unit; }
  function unitState(c, u) { var a = pos(c, u), b = pos(c, c.unit); return a < b ? 'past' : a === b ? 'cur' : 'future'; }
  function picker(m, A, u) {
    var c = m.c, ic = A.ic, h = '', last = null;
    order(c).forEach(function (x) {
      var ms = msOf(x);
      if (ms !== last) { var from = ms.m === 1 ? 1 : MS[ms.m - 2].unit + 1; h += '<li class="upk-g"><span>Mốc ' + ms.m + ' · Band ' + ms.band + '</span><small>Chặng ' + from + '–' + ms.unit + '</small></li>'; last = ms; }
      var st = unitState(c, x), nd = st === 'past' ? PER : st === 'cur' ? m.unitDone : 0;
      h += '<li><button type="button" class="upk-i st-' + st + (x === u ? ' on' : '') + (isR(x) ? ' rev' : '') + '" data-act="r:unitgo" data-u="' + x + '">' +
        '<span class="upk-d ' + tierCls(x) + '">' + ic(st === 'past' ? 'check' : isR(x) ? 'repeat' : st === 'cur' ? 'star' : 'lock', 14) + '</span>' +
        '<span class="upk-t"><b>' + unitName(x) + ' · ' + topicOf(x) + '</b><small>' + tierOf(x) + ' · ' + focusOf(x) + (st === 'cur' ? ' · đang học' : '') + '</small></span>' +
        '<span class="upk-n">' + nd + '/' + PER + '</span></button></li>';
    });
    return '<div class="upk" role="region" aria-label="Các chặng"><ul>' + h + '</ul></div>';
  }
  function bandHtml(m, A, u) {
    var c = m.c, ic = A.ic, ust = unitState(c, u), steps = unitSteps(m, u), ord = order(c), k = ord.indexOf(u);
    var nDone = steps.filter(function (x) { return x.full && !x.ms; }).length, t = tierKey(u);
    // Định dạng: dòng đầu = dạng đề chính ("Chặng 14 · Đọc True/False/Not Given"), tầng xuống dòng cuối
    var sub = t === 'fmt' ? 'Chặng ' + u + ' · ' + qtName(u) : t === 'rev' ? 'Chặng Ôn luyện · Mốc 1' : 'Chặng ' + u + ' · ' + tierOf(u);
    var line = (t === 'fmt' ? 'Định dạng · ' : t === 'rev' ? 'Thiếu: từ đã thuộc, Viết · ' : '') + (ust === 'future' ? 'Chưa mở · ' + PER + ' bước' : nDone + '/' + PER + ' bước' + (ust === 'past' ? ' · đã xong' : ''));
    return '<div class="ubw"><div class="ubn ' + tierCls(u) + (ust === 'future' ? ' fut' : '') + '">' +
      '<button type="button" class="ubn-a" data-act="r:unitgo" data-u="' + ord[k - 1] + '" aria-label="Chặng trước"' + (k <= 0 ? ' disabled' : '') + '>' + ic('chevl', 20) + '</button>' +
      '<button type="button" class="ubn-m" data-act="r:units" aria-expanded="' + !!ui.picker + '"><small>' + A.esc(sub) + '</small><b>' + topicOf(u) + '</b>' +
      '<span>' + A.esc(line) + ic(ui.picker ? 'chevu' : 'chevd', 16) + '</span></button>' +
      '<button type="button" class="ubn-a" data-act="r:unitgo" data-u="' + ord[k + 1] + '" aria-label="Chặng sau"' + (k >= ord.length - 1 ? ' disabled' : '') + '>' + ic('chev', 20) + '</button></div>' +
      (ui.picker ? picker(m, A, u) : '') + '</div>';
  }
  function road(q, A) {
    var scn = scnOf(q), m = model(scn, q), c = m.c, ic = A.ic, esc = A.esc, u = selUnit(q, c), steps = unitSteps(m, u);
    var html = [], y = 56, pop = '', popY = 0;
    var selId = ui.sheet === 'cur' ? (m.cur && m.cur.id) : ui.sheet;
    var just = q.just ? findItem(m, q.just) : null, justStep = just ? stepOf(m, just.sid) : null, stepJustDone = justStep && justStep.full;
    steps.forEach(function (s, i) {
      var lit = s.vis === 'lit', x = s.ms ? 0 : ZIG[i % ZIG.length], last = s.check;
      var icon = s.ms ? (s.retry ? 'repeat' : 'trophy') : last ? 'trophy' : s.i === PER - 2 ? 'repeat' : s.vis === 'done' ? 'check' : s.vis === 'locked' ? 'lock' : 'star';
      var cls = 'road-un st-' + s.vis + (lit ? ' lit' : '') + (last ? ' trophy' : '') + (s.ms ? ' msn' : '') + (s.retry ? ' retry' : '') + (s.i === PER - 2 ? ' review' : '') + (selId === s.id ? ' sel' : '') + (justStep === s ? ' just' : '') + (stepJustDone && lit && justStep.i === s.i - 1 ? ' arrive' : '');
      if (s.ms) { html.push('<div class="msdiv" style="top:' + (y - 6) + 'px"><span>' + ic('trophy', 14) + 'Mốc ' + s.ms + ' · Band ' + MS[s.ms - 1].band + '</span></div>'); y += 46; }
      if (lit) y += 76;
      html.push('<button type="button" class="' + cls + '" style="top:' + y + 'px;left:calc(50% + ' + x + 'px)" data-act="r:node" data-id="' + s.id + '" aria-label="' + esc(aria(s)) + '">' +
        (lit ? '<span class="road-un-bub">' + (s.done ? 'Tiếp tục' : 'Bắt đầu') + '<small>' + (s.ms ? 'Kiểm tra mốc' : s.done + '/' + s.total + ' mục') + '</small></span>' : '') +
        (lit ? ring(s.total, s.done) : '') + '<span class="road-un-c">' + ic(icon, s.ms ? 40 : last ? 34 : 30) + '</span>' +
        (s.ms ? '<span class="road-un-cap">' + (s.retry ? 'Làm lại sau Ôn luyện' : 'Kiểm tra mốc ' + s.ms) + '</span>' : last ? '<span class="road-un-cap">' + (isR(u) ? 'Kiểm tra lại mốc 1' : 'Kiểm tra chặng') + '</span>' : s.i === PER - 2 ? '<span class="road-un-cap">Ôn tập</span>' : '') + '</button>');
      if (selId === s.id && !wide(A) && s.vis !== 'locked') {
        popY = y + (s.ms ? 150 : lit ? 112 : 96);
        pop = '<div class="upop" style="top:' + popY + 'px" role="dialog" aria-labelledby="rsh-t"><span class="upop-ar" style="left:calc(50% + ' + x + 'px)"></span>' + stepBody(m, s, A, false) + '</div>';
      }
      y += s.ms ? 170 : last ? 150 : lit ? 120 : s.i === PER - 2 ? 124 : 92;
    });
    var ord = order(c), nx = ord[ord.indexOf(u) + 1];
    var foot = nx ? '<div class="udiv"><span>' + unitName(nx) + ' · ' + topicOf(nx) + '</span></div><div class="rend"><button type="button" class="btn out" data-act="r:unitgo" data-u="' + nx + '">' + (unitState(c, nx) === 'future' ? ic('lock', 16) + 'Xem trước ' + (isR(nx) ? 'Chặng Ôn luyện' : 'chặng ' + nx) : 'Xem ' + (isR(nx) ? 'Chặng Ôn luyện' : 'chặng ' + nx)) + '</button>' +
      '<button type="button" class="btn ghost" data-act="r:list">' + ic('list', 16) + 'Dạng danh sách</button></div>' : '';
    return '<div class="road' + (q.rm ? ' rm' : '') + '"><h1 class="sr">Lộ trình</h1>' + topBar(m, A) +
      '<div class="rwrap"><div class="rcol">' + msBanner(q, m, A) + bandHtml(m, A, u) + '<div class="umap ' + tierCls(u) + (pop ? ' has-pop' : '') + '" style="height:' + Math.max(y + 10, popY + 460) + 'px">' + html.join('') + (pop ? '<div class="scrim upop-s" data-act="r:close" data-id="' + ui.sheet + '"></div>' + pop : '') + '</div>' + foot + '</div>' +
      side(m, A) + '</div></div>';
  }
  // Vừa xong Kiểm tra mốc (ms=pass|fail): thẻ ngay trên dải chặng, đóng được
  function msBanner(q, m, A) {
    if (!q.ms || ui.msClosed) return '';
    var ic = A.ic, pass = q.ms === 'pass';
    return '<section class="rmsb ' + (pass ? 'ok' : 'rev') + '" role="status"><span class="rmsb-ic">' + ic(pass ? 'trophy' : 'repeat', 24) + '</span><div class="rmsb-t">' +
      (pass ? '<b>Đạt Mốc 1 · Band 5.0</b><small>Đã mở Mốc 2 · Band 6.0 · Chặng 13–28: mỗi chặng 1 dạng đề</small>' : '<b>Đã chèn Chặng Ôn luyện</b><small>10 bước dồn vào từ đã thuộc và Viết · bước cuối kiểm tra lại Mốc 1</small>') +
      '</div><button type="button" class="ibtn" data-act="r:msclose" aria-label="Đóng">' + ic('x', 18) + '</button></section>';
  }

  function msPct(m) {
    var c = m.c, ms = msOf(c.unit), from = ms.m === 1 ? 0 : MS[ms.m - 2].unit;
    if (isR(c.unit)) return Math.round(m.unitDone / PER * 100);
    return Math.round(((c.unit - 1 - from) + m.unitDone / PER) / (ms.unit - from) * 100);
  }
  function msLine(c) { var ms = msOf(c.unit); return isR(c.unit) ? 'Mốc 1 · Ôn luyện' : 'Mốc ' + ms.m + ' · Chặng ' + c.unit + '/' + ms.unit; }
  function topBar(m, A) {
    var c = m.c, pct = msPct(m);
    return '<div class="rtop"><div class="rtop-in">' +
      '<span class="rband" title="Band dự đoán → mục tiêu">' + A.ic('target', 16) + '<b>' + (c.band || '—') + '</b><span class="arr">→</span>7.0</span>' +
      '<span class="rms"><span class="rms-t">' + msLine(c) + '</span><span class="rbar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Tiến độ mốc"><i style="width:' + Math.max(pct, 3) + '%"></i></span></span>' +
      '<span class="stat fl" title="Chuỗi ngày đạt">' + A.ic('flame', 16) + m.streak + '</span>' +
      '<span class="rtoday' + (m.met ? ' ok' : '') + '">' + (m.met ? A.ic('check', 14) + 'Đạt hôm nay' : 'Hôm nay: <b>1 mục</b> là đạt') + '</span>' +
      '</div></div>';
  }

  // Cột phải ≥ 1024, xếp theo thứ tự việc cần làm: 1) Bước (hành động) · 2) Hôm nay (chuỗi ngày) · 3) Mục tiêu (band + mốc).
  function side(m, A) {
    var c = m.c, ic = A.ic, st = selStep(m) || m.cur, ms = msOf(c.unit);
    var sk = [['l', 'Nghe'], ['r', 'Đọc'], ['w', 'Viết'], ['s', 'Nói']];
    var wd = ['T5', 'T6', 'T7', 'CN', 'T2', 'T3', 'T4'], dots = '';
    for (var i = 0; i < 7; i++) {
      var today = i === 6, on = today ? m.met : i >= 6 - c.streak;
      dots += '<li class="' + (on ? 'on' : '') + (today ? ' now' : '') + '"><span>' + ic(on ? 'flame' : today ? 'target' : 'minus', 14) + '</span><small>' + (today ? 'Nay' : wd[i]) + '</small></li>';
    }
    var pct = msPct(m), left = isR(c.unit) ? 'Kiểm tra lại ở cuối Chặng Ôn luyện' : c.unit === ms.unit && m.unitDone === PER ? 'Kiểm tra mốc đã mở' : 'Kiểm tra mốc sau chặng ' + ms.unit + ' · còn ' + (ms.unit - c.unit) + ' chặng';
    return '<aside class="rside" aria-label="Bước, hôm nay và mục tiêu">' +
      (st ? '<section class="rcard rstep" aria-labelledby="rsp-t">' + stepBody(m, st, A, true) + '</section>' : '') +
      '<section class="rcard rday"><div class="rday-h"><span class="rday-f">' + ic('flame', 22) + '</span><div><b>' + m.streak + ' ngày liên tiếp</b>' +
        '<small class="' + (m.met ? 'ok' : '') + '">' + (m.met ? 'Hôm nay đã đạt · ' + m.today + ' mục' : 'Hôm nay: xong 1 mục là đạt') + '</small></div></div><ol class="rday-w">' + dots + '</ol></section>' +
      '<section class="rcard rgoalc"><div class="rgc-h"><div><small>Band dự đoán</small><b class="rbig">' + (c.band || '—') + ' <span>→ 7.0</span></b></div><span class="rtro-s">' + ic('trophy', 20) + '</span></div>' +
        (c.band ? '<ul class="rsk2">' + sk.map(function (s2) { return '<li class="k-' + s2[0] + '"><span>' + s2[1] + '</span><b>' + BANDS[s2[0]] + '</b></li>'; }).join('') + '</ul>' : '<p class="rmut">Làm Kiểm tra đầu vào để có band.</p>') +
        '<div class="rgc-m"><div class="rgc-mt"><b>Mốc ' + ms.m + ' · Band ' + ms.band + '</b><span>' + (isR(c.unit) ? 'Ôn luyện' : 'Chặng ' + c.unit + '/' + ms.unit) + '</span></div>' +
        '<span class="rbar"><i style="width:' + Math.max(pct, 3) + '%"></i></span><small>' + left + '</small></div></section>' +
      '</aside>';
  }

  // ── Thẻ bước: danh sách mục ──
  function itemRow(n, A, sug, act) {
    var k = K[n.kind], ic = A.ic, sub = n.minutes + ' phút' + (qType(n) ? ' · ' + A.esc(qType(n)) : n.detail && (!k.pct || n.kind === 'diagnostic' || n.kind === 'weekly_check') ? ' · ' + A.esc(n.detail) : '');
    act = act || 'r:start';
    var btn = n.lockedDay ? '<span class="rwi-lk">' + ic('lock', 14) + 'Xem trước</span>'
      : n.done ? '<button type="button" class="btn ghost sm" data-act="' + act + '" data-id="' + n.id + '">Làm lại</button>'
        : '<button type="button" class="btn ' + (sug ? 'pri' : 'out') + ' sm" data-act="' + act + '" data-id="' + n.id + '">Bắt đầu</button>';
    return '<li class="rwi' + (sug ? ' lit' : '') + (n.done ? ' ok' : '') + '"><span class="rsh-ic sm k-' + kc(n) + (n.done ? ' on' : '') + '">' + ic(n.done ? 'check' : k.icon, 18) + '</span>' +
      '<span class="rwi-t"><b>' + A.esc(nodeTitle(n)) + (sug ? '<span class="rsug">Gợi ý</span>' : '') + '</b><small>' + sub + '</small></span>' + btn + '</li>';
  }
  // 3 điều kiện đạt mốc (F11 Kiểm tra mốc), hiện trong thẻ cúp
  function msConds(A, ms, scn) {
    var x = MS[ms - 1];
    return '<ul class="rmsc"><li>' + A.ic('target', 14) + 'Band tổng ≥ ' + x.band + '</li><li>' + A.ic('layers', 14) + 'Mỗi kỹ năng ≥ ' + (parseFloat(x.band) - 0.5).toFixed(1) + '</li><li>' + A.ic('Từ vựng', 14) + 'Từ đã thuộc ≥ ' + x.words + ' · bạn: ' + ({ ms: '2.560', msf: '2.420', rev: '2.470' }[scn] || '2.180') + '</li></ul>';
  }
  // Nội dung 1 bước: dùng chung cho ô dưới nút (< 1024) và cột phải (≥ 1024).
  function stepBody(m, s, A, panel) {
    var ic = A.ic, segs = '', all = unitSteps(m, s.unit), nxt = all[all.indexOf(s) + 1];
    for (var i = 0; i < s.total; i++) segs += '<i class="' + (i < s.done ? 'on' : '') + '"></i>';
    var openTxt = s.ms ? 'đạt để mở Mốc ' + (s.ms + 1) : isR(s.unit) && s.check ? 'đạt để mở Mốc 2' : 'xong hết để mở ' + (nxt ? stepName(nxt) : 'chặng sau');
    var goal = '<div class="rgoal' + (s.full ? ' ok' : '') + '"><span class="rgoal-b" aria-hidden="true">' + segs + '</span><span class="rgoal-t">' +
      (s.full ? ic('check', 16) + 'Đã xong ' + s.total + '/' + s.total + ' mục' : '<b>' + s.done + '/' + s.total + '</b> mục · ' + openTxt) + '</span></div>';
    var day = s.vis === 'lit' && !panel ? '<p class="rsh-day' + (m.met ? ' ok' : '') + '">' + ic(m.met ? 'check' : 'flame', 16) + (m.met ? 'Hôm nay đã đạt · ' + m.streak + ' ngày liên tiếp' : 'Xong 1 mục bất kỳ là đạt hôm nay') + '</p>' : '';
    var conds = s.ms || (isR(s.unit) && s.check) ? msConds(A, s.ms || 1, m.scn) : '';
    var list = '<ul class="rwl rsh-l">' + s.items.map(function (n) { return itemRow(n, A, n === s.next && s.vis === 'lit'); }).join('') + '</ul>';
    var skip = s.items.some(function (n) { return n.id === 'diag' && !n.done; }) ? '<button type="button" class="btn ghost wide" data-act="r:skip" data-id="diag">' + ic('skip', 16) + 'Bỏ qua kiểm tra đầu vào</button>' : '';
    var tid = panel ? 'rsp-t' : 'rsh-t';
    var back = panel && m.cur && s !== m.cur ? '<button type="button" class="btn ghost sm" data-act="r:cur">' + ic('chevl', 16) + 'Về ' + stepName(m.cur) + '</button>' : '';
    var head = s.ms ? 'Mốc ' + s.ms + ' · Band ' + MS[s.ms - 1].band + ' · sau chặng ' + s.unit : unitName(s.unit) + ' · ' + tierOf(s.unit) + ' · ' + (tierKey(s.unit) === 'fmt' || tierKey(s.unit) === 'found' ? focusOf(s.unit) : topicOf(s.unit)) + (s.i >= PER - 2 && !isR(s.unit) ? ' · Bước ' + s.no : '');
    var hic = s.ms || (isR(s.unit) && s.check) ? 'k-a' : s.check || s.i === PER - 2 ? 'k-a' : 'uic ' + tierCls(s.unit);
    return '<div class="rsh-h"><span class="rsh-ic ' + hic + '">' + ic(s.full ? 'check' : s.ms ? 'trophy' : s.check ? 'flag' : 'star', 24) + '</span><div class="rsh-tt"><small>' + A.esc(head) + '</small>' +
      '<h2 id="' + tid + '">' + stepName(s) + '</h2></div>' +
      (panel ? '' : '<button type="button" class="ibtn" data-act="r:close" data-id="' + s.id + '" aria-label="Đóng">' + ic('x', 20) + '</button>') + '</div>' +
      goal + day + conds + list + skip + back;
  }
  function selStep(m) { var s = ui.sheet ? (ui.sheet === 'cur' ? m.cur : stepOf(m, ui.sheet)) : null; return s && s.vis !== 'locked' ? s : null; }
  function wide(A) { return A.frame.clientWidth >= 1024; }

  // ── Màn làm bài rút gọn (đại diện cho màn thật ở S2/S3/S6/F2) ──
  function resTitle(n) {
    var k = n.kind;
    if (k === 'diagnostic') return 'Band khởi đầu 5.0';
    if (k === 'listening_lv' || k === 'reading_lv') return 'Đúng 4/5 câu hiểu ý';
    if (k === 'qtype_lesson') return 'Xong bài học · 4/5 câu thử';
    if (k === 'foundation_check') return 'Đạt 84%';
    if (K[k].pct) return 'Đúng 7/10 · 70%';
    return 'Xong ' + (k === 'vocab_new' || k === 'collocation' ? 'nhóm từ' : k === 'dictation' ? '8 câu' : k === 'speaking_p1' ? '4 câu' : '24 thẻ');
  }
  function takeInner(n, A) {
    var ic = A.ic, k = n.kind;
    if (k === 'listening_lv') return '<div class="rtk-audio">' + ic('play', 18) + '<span class="rbar"><i style="width:42%"></i></span><span class="rmut">01:12 / 02:50</span></div>' +
      '<p class="rtk-pass"><b>' + A.esc(n.detail.split(' · ').pop()) + '</b> · VOA Learning English · tốc độ chậm</p><ol class="rtk-q" start="2"><li>Where did Mai go last summer?<div class="rtk-opts"><span>To Da Lat</span><span>To Hue</span><span>To Ha Long</span></div></li></ol>';
    if (k === 'reading_lv') return '<p class="rtk-pass"><b>' + A.esc(n.detail.split(' · ').pop()) + '</b></p><p class="rtk-pass">Last year I got my first job at a small café near my school. I worked there every Saturday morning. The work was hard, but the people were friendly…</p>' +
      '<ol class="rtk-q" start="2"><li>When did the writer work at the café?<div class="rtk-opts"><span>Every Saturday morning</span><span>Every evening</span><span>On Sundays</span></div></li></ol>';
    if (k === 'qtype_lesson') return '<ul class="rtk-rules"><li><b>TRUE</b>Câu khớp ý trong bài</li><li><b>FALSE</b>Câu trái ý trong bài</li><li><b>NOT GIVEN</b>Bài không nhắc tới</li></ul>' +
      '<p class="rtk-pass">Mẹo: tìm từ khoá tên riêng, số trước; đừng dùng hiểu biết của bạn.</p><ol class="rtk-q"><li>"Rooftop gardens supply all restaurants in the city."<div class="rtk-opts"><span>TRUE</span><span>FALSE</span><span>NOT GIVEN</span></div></li></ol>';
    if (k === 'foundation_check') return '<ol class="rtk-parts"><li class="on"><b>Từ vựng</b><small>20 từ đã học</small></li><li><b>Ngữ pháp</b><small>10 câu</small></li><li><b>Chính tả</b><small>1 bài</small></li><li><b>Nghe theo cấp</b><small>5 câu</small></li></ol>' +
      '<p class="rtk-pass">Chọn nghĩa đúng của từ in đậm: She paid the <b>tuition</b> for the whole year.</p><div class="rtk-opts"><span>học phí</span><span>tiền thuê nhà</span><span>tiền phạt</span></div>';
    if (k === 'grammar') return '<p class="rtk-pass">She <span class="blank"></span> in Hanoi since 2019.</p><div class="rtk-opts"><span>lives</span><span>has lived</span><span>lived</span></div>';
    if (k === 'dictation') return '<div class="rtk-audio">' + ic('play', 18) + '<span class="rbar"><i style="width:20%"></i></span><span class="rmut">00:04 / 00:09</span></div><div class="rtk-inp">I usually get up at <span class="blank"></span></div>';
    if (k === 'diagnostic') return '<p class="rtk-pass">Tìm band khởi đầu Đọc, Nghe · khoảng 10 phút · câu hỏi tự đổi độ khó.</p><ol class="rtk-q"><li>Choose the word that best completes the sentence <span class="blank"></span></li></ol>';
    if (K[k].pct) return k === 'listening'
      ? '<div class="rtk-audio">' + ic('play', 18) + '<span class="rbar"><i style="width:36%"></i></span><span class="rmut">02:41 / 07:20</span></div><p class="rtk-pass"><b>Riverside Sports Centre · booking form</b></p><ol class="rtk-q" start="4"><li>Name: Sarah <span class="blank"></span></li><li>Day of first lesson: <span class="blank"></span></li></ol>'
      : '<p class="rtk-pass">Urban farming has moved from a fringe hobby to a serious policy question. In several European cities, rooftop gardens now supply restaurants within walking distance…</p><ol class="rtk-q" start="4"><li>The writer suggests rooftop gardens are <span class="blank"></span></li></ol>';
    return '<div class="rtk-word"><b>sustainable</b><span class="rmut">/səˈsteɪnəb(ə)l/ · adjective</span><p>able to continue over a period of time without damaging the environment</p></div>';
  }
  // Dòng "Bước N · x/y mục" + "Đạt hôm nay" trên màn kết quả (F11 Quay về đường). Dùng chung: take(), s4-short-writing.js.
  function resultGoal(q, A) {
    var scn = scnOf(q), m = model(scn, {}), n = findItem(m, q.node), ic = A.ic;
    if (!n) return '';
    var m2 = model(scn, { just: n.id }), s = stepOf(m2, n.sid), all = unitSteps(m2, s.unit), nxt = all[all.indexOf(s) + 1], first = !n.done && m.today === 0;
    var goalTxt = s.full ? 'Xong ' + stepName(s) + (nxt ? ' · mở ' + stepName(nxt) : '') : stepName(s) + ' · ' + s.done + '/' + s.total + ' mục';
    return '<p class="rres-goal' + (s.full ? ' ok' : '') + '">' + ic(s.full ? 'award' : 'star', 16) + goalTxt + '</p>' + (first ? '<p class="rres-goal day">' + ic('flame', 16) + 'Đạt hôm nay · ' + m2.streak + ' ngày liên tiếp</p>' : '');
  }
  function take(p, q, A, given) {
    var scn = scnOf(q), m = model(scn, {}), wk = !given && /^w/.test(q.node || ''), n = given || (wk ? weekItem(q, q.node) : findItem(m, q.node)), ic = A.ic, esc = A.esc;
    if (!n) return null;
    var k = K[n.kind], fromRoad = q.from === 'road', res = q.step === 'result', lv = n.kind === 'listening_lv' || n.kind === 'reading_lv';
    var back = fromRoad ? 'Lộ trình' : 'Danh sách';
    var totalQ = k.pct ? 10 : lv ? 5 : n.kind === 'dictation' ? 8 : 0;
    var body;
    if (res) {
      var goalHtml;
      if (wk) {
        var wd = weekDays(q, scn), d = wd[n.day - 1], dn = d.items.filter(function (x) { return x.done || x.id === n.id; }).length;
        goalHtml = '<p class="rres-goal">' + ic('calendar', 16) + d.full + ' · ' + dn + '/' + d.items.length + ' mục</p>';
      } else goalHtml = resultGoal(q, A);
      var parts = n.kind === 'foundation_check' ? '<ul class="rtk-score"><li><span>Từ vựng</span><b>17/20</b></li><li><span>Ngữ pháp</span><b>8/10</b></li><li><span>Chính tả</span><b>92%</b></li><li><span>Nghe theo cấp</span><b>4/5</b></li></ul><p class="rmut">3 từ sai được thêm vào Ôn từ ngày mai.</p>' : '';
      body = '<section class="rcard rres"><span class="rres-ic' + (wk ? '' : '') + '">' + ic(n.kind === 'foundation_check' ? 'flag' : 'check', 40) + '</span>' +
        '<h1>' + resTitle(n) + '</h1><p class="rmut">' + esc(nodeTitle(n)) + (n.detail ? ' · ' + esc(n.detail.split(' · ').slice(qType(n) ? 1 : 0).join(' · ')) : '') + '</p>' + parts + goalHtml +
        '<div class="rres-b"><button type="button" class="btn pri" data-act="r:finish">' + ic('Lộ trình', 16) + (fromRoad ? (wk ? 'Về danh sách tuần' : 'Về Lộ trình') : 'Về danh sách') + '</button>' +
        '<button type="button" class="btn out" tabindex="-1" aria-disabled="true">' + ic('eye', 16) + 'Xem lại bài</button></div></section>';
    } else {
      body = '<section class="rcard"><h2 class="rtk-t">' + esc(nodeTitle(n)) + (qType(n) ? ' · ' + esc(qType(n)) : '') + '</h2>' + takeInner(n, A) + '</section>';
    }
    var o = { back: { label: back, href: '#/ielts/plan', act: 'r:exit' }, title: n.kind === 'foundation_check' ? nodeTitle(n) : k.screen, body: body };
    if (!res) {
      o.primary = { label: k.pct || lv || n.kind === 'foundation_check' ? 'Nộp bài' : 'Hoàn thành', act: 'r:submit' };
      if (k.pct || n.kind === 'foundation_check') o.timer = n.kind === 'foundation_check' ? 2580 : 1453;
      o.q = n.kind === 'foundation_check' ? { label: 'Phần 1/4 · Câu 6/20', bar: 8 } : totalQ ? { total: totalQ, cur: totalQ === 10 ? 4 : 2, done: totalQ === 10 ? [1, 2, 3] : [1], nav: false } : { label: n.kind === 'qtype_lesson' ? 'Phần 2/3 · Thử 5 câu' : 'Thẻ 6/' + (n.kind === 'vocab_new' ? 10 : 24), bar: 25 };
    }
    return A.ui.examFrame(o);
  }

  // ── Dạng danh sách: tuần theo mẫu tầng (F6). Gợi ý chia việc theo ngày; tiến độ vẫn tính theo Bước trên đường. ──
  var WD = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], WDF = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
  var WEEK = {
    pre: { daily: [['vocab_review', 15, 'Từ đến hạn'], ['vocab_new', 10, '10 từ mới'], ['grammar', 25, 'Ngữ pháp A1–A2'], ['pron', 20, '']],
      odd: [['shadowing', 15, 'Câu ngắn A1'], ['listening_lv', 20, 'Nghe dễ'], ['dictation', 15, 'Bài A1']], even: [['reading_lv', 25, 'Đọc dễ'], ['dictation', 15, 'Bài A1'], ['speaking_p1', 10, 'Part 1 ngắn']],
      sun: [['grammar_check', 20, 'Lỗ hổng ngữ pháp'], ['reading_lv', 30, 'Đọc dễ + Nghe dễ']] },
    found: { daily: [['vocab_review', 15, 'Từ đến hạn'], ['vocab_new', 10, '10 từ mới'], ['grammar', 20, ''], ['speaking_p1', 10, 'Part 1 · AI nhận xét']],
      odd: [['listening_lv', 25, 'VOA · A2'], ['wshort', 25, ''], ['pron', 15, '']], even: [['reading_lv', 30, 'Bài đọc A2'], ['shadowing', 20, 'Câu A2'], ['dictation', 15, 'Bài A2']],
      sun: [['foundation_check', 60, '20 từ đã học · ngữ pháp tuần · 1 bài chính tả · 1 bài nghe hoặc đọc theo cấp']] },
    fmt: { daily: [['vocab_review', 15, 'Từ đến hạn'], ['speaking_p1', 15, 'Part 1–3 · AI'], ['collocation', 10, '']],
      odd: [['writing_t2', 40, 'Opinion'], ['practice', 30, ''], ['error_log', 10, '']], even: [['practice', 30, ''], ['writing_t1', 30, 'Biểu đồ đường'], ['grammar', 20, 'Câu phức']],
      sun: [['weekly_check', 70, 'Trộn dạng đã học'], ['error_log', 10, '']] }
  };
  function todayOf(q) { return Math.max(1, Math.min(7, +q.today || 3)); }
  function weekDays(q, scn) {
    var c = SC[scn], t = tierKey(c.unit), W = WEEK[t === 'rev' ? 'found' : t] || WEEK.fmt, today = todayOf(q), lv = live(scn), u = isR(c.unit) ? 12 : c.unit, out = [];
    for (var d = 1; d <= 7; d++) {
      var rows = d === 7 ? [['vocab_review', 15, 'Từ đến hạn']].concat(W.sun) : W.daily.concat(d === 6 || d % 2 === 0 ? W.even : W.odd);
      var items = rows.map(function (r, j) {
        var kind = r[0] === 'wshort' ? wshort(u) : r[0], n;
        if (kind === 'practice') n = practice(u, null, r[1]);
        else n = mk(kind, r[1], r[2] || (kind === 'grammar' && t === 'found' ? GRS[u - 3] : kind === 'writing_sentence' ? '3 câu · ' + (u === 3 ? 'cuối tuần trước' : GRS[u - 3].toLowerCase()) : kind === 'writing_paragraph' ? '80–120 từ' : kind === 'pron' ? pronDetail(scn) : kind === 'collocation' ? 'Cụm từ ' + topicOf(u) : ''),
          null, kind === 'foundation_check' ? 'Kiểm tra tuần nền tảng' : kind === 'weekly_check' ? 'Kiểm tra tuần' : null);
        n.id = 'w' + d + 'm' + j; n.day = d;
        n.done = d < today || (d === today && (j < (scn === 'mid' && today === 3 ? 2 : 0) || !!lv.wdone[n.id] || q.just === n.id));
        n.lockedDay = d > today;
        return n;
      });
      var done = items.filter(function (n) { return n.done; }).length;
      out.push({ d: d, label: WD[d - 1], full: WDF[d - 1], items: items, done: done, total: items.length, minutes: items.reduce(function (a, n) { return a + n.minutes; }, 0), today: d === today, past: d < today, sun: d === 7 });
    }
    return out;
  }
  function weekItem(q, id) { var mm = /^w(\d)m(\d+)/.exec(id); if (!mm) return null; var d = weekDays(q, scnOf(q))[+mm[1] - 1]; return d ? d.items[+mm[2]] || null : null; }
  function week(q, A) {
    var scn = scnOf(q), m = model(scn, {}), c = m.c, ic = A.ic, esc = A.esc, days = weekDays(q, scn), today = todayOf(q), sel = Math.max(1, Math.min(7, +q.day || today)), d = days[sel - 1];
    var t = tierKey(c.unit), tname = tierOf(isR(c.unit) ? 12 : c.unit);
    var tiles = days.map(function (x) {
      var st = x.today ? 'now' : x.past ? 'past' : 'fut';
      return '<button type="button" class="rwd st-' + st + (x.d === sel ? ' on' : '') + (x.sun ? ' sun' : '') + '" data-act="r:wday" data-d="' + x.d + '" aria-pressed="' + (x.d === sel) + '" aria-label="' + x.full + ': ' + x.total + ' mục, ' + x.minutes + ' phút' + (x.today ? ', hôm nay' : '') + '">' +
        '<b>' + x.label + '</b><small>' + (x.past && x.done === x.total ? ic('check', 14) : x.sun ? ic('flag', 14) : x.minutes + '\'') + '</small><span class="dots">' +
        x.items.map(function (n) { return '<i class="k-' + kc(n) + (n.done ? ' on' : '') + '"></i>'; }).join('') + '</span>' + (x.today ? '<em>Nay</em>' : '') + '</button>';
    }).join('');
    var sugg = d.items.filter(function (n) { return !n.done && !n.lockedDay; })[0];
    var dayHead = '<div class="rch sp"><h2>' + d.full + (d.today ? ' · hôm nay' : '') + '</h2><span class="chip' + (d.done === d.total ? ' ok' : '') + '">' + d.done + '/' + d.total + ' mục · ' + d.minutes + ' phút</span></div>';
    var note = d.lockedDay || d.d > today ? A.ui.note('Xem trước: bài cụ thể chốt khi tới ngày, theo kết quả mới nhất.', 'info', 'eye') : '';
    var sunCard = '';
    if (d.sun) {
      var chk = d.items.filter(function (n) { return n.kind === 'foundation_check' || n.kind === 'weekly_check'; })[0];
      sunCard = chk ? '<div class="rwsun"><span class="rsh-ic k-a">' + ic('flag', 22) + '</span><div><b>' + esc(nodeTitle(chk)) + ' · ' + chk.minutes + ' phút</b><small>Đo cả tuần bằng bài chưa làm</small>' +
        (chk.kind === 'foundation_check' ? '<ol class="rwsun-p"><li>20 từ đã học</li><li>Ngữ pháp tuần</li><li>1 bài chính tả</li><li>1 bài nghe hoặc đọc theo cấp</li></ol>' : '') + '</div></div>' : '';
    }
    var list = '<ul class="rwl">' + d.items.filter(function (n) { return !(d.sun && (n.kind === 'foundation_check' || n.kind === 'weekly_check')); }).map(function (n) { return itemRow(n, A, n === sugg, 'r:wstart'); }).join('') + '</ul>';
    if (d.sun) {
      var ck = d.items.filter(function (n) { return n.kind === 'foundation_check' || n.kind === 'weekly_check'; })[0];
      if (ck) sunCard += ck.lockedDay ? '<p class="rwi-lk big">' + ic('lock', 14) + 'Mở vào Chủ nhật</p>' : ck.done ? '<button type="button" class="btn ghost" data-act="r:wstart" data-id="' + ck.id + '">' + ic('check', 16) + 'Đã làm · Làm lại</button>' : '<button type="button" class="btn pri" data-act="r:wstart" data-id="' + ck.id + '">' + ic('flag', 16) + 'Bắt đầu kiểm tra</button>';
    }
    var stepsTiles = m.steps.filter(function (st) { return !st.ms; }).map(function (st) {
      return '<div class="rwt' + (st.vis === 'lit' ? ' on' : '') + (st.vis === 'locked' ? ' rest' : '') + '"><b>' + (st.check ? ic('flag', 14) : st.no) + '</b><small>' + (st.vis === 'done' ? 'Xong' : st.done + '/' + st.total) + '</small><span class="dots">' +
        st.items.map(function (n) { return '<i class="k-' + kc(n) + (n.done ? ' on' : '') + '"></i>'; }).join('') + '</span></div>';
    }).join('');
    var tiers = ['Tiền IELTS', 'Nền tảng', 'Định dạng', 'Chính xác'], ti = { pre: 0, found: 1, rev: 1, fmt: 2, acc: 3 }[t], ms = msOf(c.unit);
    var noTask = t === 'pre' || t === 'found' ? '<p class="rwk-n">' + ic('info', 14) + 'Tầng ' + tname + ': chưa có dạng đề IELTS, chưa Viết Task 1/2.</p>' : '';
    return '<div class="page rweek">' +
      '<a class="rback" href="#/ielts/plan" data-act="r:toroad">' + ic('chevl', 18) + 'Lộ trình</a>' +
      '<section class="rcard rwb"><small>Còn ' + (UNITS - (isR(c.unit) ? 12 : c.unit) + 1) + ' chặng tới Band 7.0</small><b class="rbig">' + (c.band || '—') + ' <span>→ 7.0</span></b>' +
      '<p>Mốc ' + ms.m + ': Band ' + ms.band + ' · ' + (isR(c.unit) ? 'Chặng Ôn luyện' : 'Chặng ' + c.unit + '/' + ms.unit) + '</p><span class="rbar"><i style="width:' + Math.max(3, msPct(m)) + '%"></i></span></section>' +
      '<section class="rcard"><div class="rch sp"><h2>Tuần này · ' + tname + '</h2><span class="chip mut">≈ ' + days[0].minutes + ' phút/ngày</span></div>' +
      '<p class="rmut rwk-s">Gợi ý chia việc theo ngày · tiến độ vẫn tính theo Bước trên đường.</p>' + noTask + '<div class="rwds" role="group" aria-label="Các ngày trong tuần">' + tiles + '</div></section>' +
      '<section class="rcard">' + dayHead + note + sunCard + list + '</section>' +
      '<section class="rcard"><div class="rch sp"><h2>' + unitName(c.unit) + ' · ' + m.unitDone + '/' + PER + ' bước</h2><button type="button" class="btn ghost sm" data-act="r:toroad">' + ic('map', 16) + 'Xem trên đường</button></div><div class="rwts">' + stepsTiles + '</div></section>' +
      '<section class="rcard"><h2>' + UNITS + ' chặng của bạn</h2><ol class="rtiers">' + tiers.map(function (x, i) { return '<li class="' + (i === ti ? 'on' : '') + '">' + x + (i === ti ? '<small>Bạn đang ở đây</small>' : '') + '</li>'; }).join('') + '</ol>' +
      '<ol class="rmsl wide">' + MS.map(function (s2) { return '<li class="' + (s2.m === ms.m ? 'on' : '') + '"><span>Mốc ' + s2.m + '</span><b>' + s2.band + '</b><small>Sau chặng ' + s2.unit + '</small></li>'; }).join('') + '</ol></section>' +
      '</div>';
  }

  // ── Bộ định tuyến cho app.js ──
  function route(p, q, A) {
    if (location.hash !== ui.hash) { ui.hash = location.hash; ui.sheet = q.sheet || null; ui.unit = null; ui.picker = !!q.picker; ui.msClosed = false; }
    if (p[1] === 'plan' && !p[2]) return { active: 'plan', html: road(q, A) };
    if (p[1] === 'plan' && p[2] === 'week') return { active: 'plan', html: week(q, A) };
    if (q.node) { var h = take(p, q, A); if (h) return { full: true, html: h }; }
    return null;
  }
  function after(A) {
    var q = A.parse().q, sc = A.$('.scroll', A.frame), h = location.hash;
    if (ui.sheet && !wide(A)) { var b = A.$('.upop', A.frame); if (b && !b.contains(document.activeElement)) b.focus({ preventScroll: true }); }
    var rd = A.$('.road', A.frame);
    if (!rd) return;
    var tb = A.$('.rtop', A.frame);
    if (tb) rd.style.setProperty('--rtop-h', tb.offsetHeight + 'px');
    if (sc) rd.style.setProperty('--vh', sc.clientHeight + 'px');
    var pk = A.$('.upk', A.frame), on = pk && A.$('.upk-i.on', pk);
    if (on && ui.pkScrolled !== ui.unit + ':' + h) { ui.pkScrolled = ui.unit + ':' + h; pk.scrollTop = on.offsetTop - pk.clientHeight / 2 + on.offsetHeight / 2; }
    if (sc && ui.scrolled !== h) {
      ui.scrolled = h;
      var target = q.focus === 'top' || q.ms ? null : q.focus === 'future' ? A.$('.rend', A.frame) : A.$('.road-un.sel', A.frame) || A.$('.road-un.lit', A.frame) || A.$('.road-un.just', A.frame);
      if (target) { var r = target.getBoundingClientRect(), s2 = sc.getBoundingClientRect(); if (r.top - s2.top + sc.scrollTop < sc.clientHeight * 0.6) sc.scrollTop = 0; /* node already on the first screen: keep the unit banner and exam button visible */ else sc.scrollTop += r.top - s2.top - sc.clientHeight * 0.36; } else sc.scrollTop = 0;
    }
    if (q.tap === 'locked' && ui.tapped !== h) { ui.tapped = h; var lk = A.$('.road-un.st-locked', A.frame); if (lk) setTimeout(function () { shake(lk, A); }, 250); }
    if (q.ms && ui.toasted !== h) { ui.toasted = h; if (q.ms === 'pass') A.toast('Đạt Mốc 1', 'Đã mở Mốc 2 · Chặng 13', 'award'); else A.toast('Đã chèn Chặng Ôn luyện', 'Bước cuối: kiểm tra lại Mốc 1', 'award'); }
    if (q.just && ui.toasted !== h) {
      ui.toasted = h; var m = model(scnOf(q), q), n = findItem(m, q.just);
      if (n) {
        var s = stepOf(m, n.sid), all = unitSteps(m, s.unit), nxt = all[all.indexOf(s) + 1];
        if (s.full) A.toast('Xong ' + stepName(s), nxt ? 'Đã mở ' + stepName(nxt) : 'Xong chặng', 'award');
        else if (m.today === 1) A.toast('Đạt mục tiêu hôm nay', m.streak + ' ngày liên tiếp · còn ' + (s.total - s.done) + ' mục để xong ' + stepName(s), 'award');
        else A.toast('Xong: ' + nodeTitle(n), stepName(s) + ' · ' + s.done + '/' + s.total + ' mục', 'award');
      }
    }
  }
  function shake(el, A) {
    el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
    var q = A.parse().q, m = model(scnOf(q), q);
    if (el.classList.contains('retry')) return A.toast('Kiểm tra lại Mốc 1 ở cuối Chặng Ôn luyện', 'Xong 10 bước Ôn luyện để mở', 'lock');
    A.toast('Xong ' + (m.cur ? stepName(m.cur) : 'bước trước') + ' để mở', m.cur ? 'Còn ' + (m.cur.total - m.cur.done) + ' mục' : null, 'lock');
  }
  function withQ(path, q, keep) {
    var parts = []; Object.keys(keep).forEach(function (k2) { if (keep[k2]) parts.push(k2 + '=' + keep[k2]); });
    return path + (parts.length ? (path.indexOf('?') < 0 ? '?' : '&') + parts.join('&') : '');
  }
  function act(a, el, A) {
    var q = A.parse().q, scn = scnOf(q), lv = live(scn), id = el.dataset.id;
    var keep = { s: q.s, rm: q.rm };
    if (a === 'node') {
      var s = stepOf(model(scn, q), id);
      if (!s) return;
      if (s.vis === 'locked') return shake(el, A);
      ui.sheet = s.id; return A.render();
    }
    if (a === 'units') { ui.picker = !ui.picker; ui.pkScrolled = null; return A.render(); }
    if (a === 'unitgo') { var du = el.dataset.u; ui.unit = du === 'R' ? 'R' : Math.max(1, Math.min(UNITS, +du)); ui.picker = false; ui.sheet = null; ui.scrolled = null; return A.render(); }
    if (a === 'cur') { ui.sheet = null; return A.render(); }
    if (a === 'msclose') { ui.msClosed = true; return A.render(); }
    if (a === 'close') { ui.sheet = null; A.render(); var back = A.$('.road-un[data-id="' + id + '"]', A.frame); if (back) back.focus(); return; }
    if (a === 'start') { ui.sheet = null; var n2 = findItem(model(scn, q), id); return A.go(withQ(hrefOf(n2, A), q, { from: 'road', node: id, s: q.s, rm: q.rm })); }
    if (a === 'wstart') { var w = weekItem(q, id); return A.go(withQ(K[w.kind].href, q, { from: 'road', node: id, s: q.s, today: q.today })); }
    if (a === 'wday') { return A.go(withQ('/ielts/plan/week', q, { s: q.s, today: q.today, day: el.dataset.d })); }
    if (a === 'skip') { lv.skip[id] = 1; saveL(); A.render(); return A.toast('Đã bỏ qua Kiểm tra đầu vào', 'Làm sau ở tab Đề thi thử', 'skip'); }
    if (a === 'list') return A.go(withQ('/ielts/plan/week', q, { s: q.s }));
    if (a === 'toroad') { return A.go(withQ('/ielts/plan', q, keep)); }
    if (a === 'trophy') { var ms = MS[+el.dataset.m - 1]; return A.toast('Kiểm tra mốc ' + ms.m + ' mở sau chặng ' + ms.unit, 'Đề đủ 4 kỹ năng, Chế độ thi', 'award'); }
    if (a === 'submit') { var path = A.parse().path; return A.go(withQ(path, q, { from: q.from, node: q.node, s: q.s, rm: q.rm, today: q.today, step: 'result', kind: q.kind, parts: q.parts })); }
    if (a === 'exit') {
      if (q.from !== 'road') return A.go('/ielts/dashboard');
      if (/^w/.test(q.node || '')) { var wi = weekItem(q, q.node); return A.go(withQ('/ielts/plan/week', q, { s: q.s, today: q.today, day: wi && wi.day })); }
      return A.go(withQ('/ielts/plan', q, keep));
    }
    if (a === 'finish') {
      if (q.from !== 'road') return A.go('/ielts/dashboard');
      if (/^w/.test(q.node || '')) { var wf = weekItem(q, q.node); live(scn).wdone[q.node] = 1; saveL(); return A.go(withQ('/ielts/plan/week', q, { s: q.s, today: q.today, day: wf && wf.day })); }
      var was = findItem(model(scn, {}), q.node);
      if (scn === 'live') {
        var E = eng(), fresh = !E.progress.isDone('road', q.node);
        E.progress.done('road', q.node, { xp: was && !OWN_XP[was.kind] ? Math.max(5, Math.round(was.minutes / 2)) : 0 });
        return A.go(withQ('/ielts/plan', q, fresh ? { s: q.s, rm: q.rm, just: q.node } : keep));
      }
      live(scn).done[q.node] = 1; saveL();
      return A.go(withQ('/ielts/plan', q, was && was.done ? keep : { s: q.s, rm: q.rm, just: q.node }));
    }
  }
  // Esc đóng thẻ bước
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && ui.sheet && document.querySelector('.upop')) { var b = document.querySelector('.upop [data-act="r:close"]'); if (b) b.click(); }
  });
  // Bấm link "‹ Lộ trình" (thẻ <a>) cũng đi qua act để giữ kịch bản
  document.addEventListener('click', function (ev) { var a = ev.target.closest('a[data-act^="r:"]'); if (a) ev.preventDefault(); }, true);

  function streak(r) { return r.parts[1] === 'plan' && scnOf(r.q) !== 'live' ? model(scnOf(r.q), r.q).streak : null; }
  var SCREENS = [
    ['#/ielts/plan?s=new', '1 · Người mới: Bước 1'],
    ['#/ielts/plan?s=mid', '2 · Giữa chặng: Bước 24 đang làm'],
    ['#/ielts/plan?s=done', '3 · Đạt hôm nay (1 mục)'],
    ['#/ielts/plan?s=stepdone&just=b24m3', '4 · Vừa xong bước → mở bước sau'],
    ['#/ielts/plan?s=mid&sheet=cur', '5 · Chi tiết bước (dưới nút / cột phải)'],
    ['#/ielts/plan?s=done&sheet=cur', '5b · Thẻ bước: đã đạt hôm nay'],
    ['#/ielts/plan?s=new&sheet=cur', '5c · Thẻ bước: người mới'],
    ['#/ielts/plan?s=mid&sheet=b23', '5d · Thẻ bước đã xong'],
    ['#/ielts/plan?s=mid&tap=locked', '6 · Bấm bước khoá'],
    ['#/ielts/plan?s=mid&just=b24m2', '7 · Vừa xong 1 mục (hiệu ứng)'],
    ['#/ielts/plan?s=mid&just=b24m2&rm=1', '7b · Vừa xong · giảm chuyển động'],
    ['#/ielts/plan?s=mid&picker=1&focus=top', '8 · Danh sách chặng (chọn chặng)'],
    ['#/ielts/plan?s=mid&unit=2', '8b · Chặng đã qua (Chặng 2)'],
    ['#/ielts/plan?s=mid&unit=4&focus=top', '9 · Xem trước chặng sau (Chặng 4)'],
    ['#/ielts/plan/week?s=mid', '10 · Dạng danh sách'],
    ['#/ielts/graded/listening/voa-a2-07?from=road&node=b24m2&s=mid', '11 · Màn làm bài từ đường (Nghe theo cấp)'],
    ['#/ielts/graded/listening/voa-a2-07?from=road&node=b24m2&s=mid&step=result', '11b · Kết quả → Về Lộ trình']
  ];
  EP.register({ id: 'road', prefix: 'r', sprint: 'S5', title: 'Đường học', screens: SCREENS, streak: streak, route: route, after: after, act: act,
    reset: function () { L = {}; saveL(); ui.sheet = null; } });
  // Cho s5-tiers.js (kết quả Kiểm tra mốc) và s4-short-writing.js dùng chung dữ liệu kịch bản
  EP.road = { take: take, live: liveModel, startUnit: startUnit, stepName: stepName, nodeTitle: nodeTitle, hrefOf: hrefOf, resultGoal: resultGoal, MS: MS, SC: SC, GR: GR, GRS: GRS, QT: QT, qtName: qtName, focusOf: focusOf };
})();
