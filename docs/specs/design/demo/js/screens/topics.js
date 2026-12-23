/* Daily topics (shadowing by topic) + the user's own AI keys (BYOK).
   Routes: #/ielts/topics · #/ielts/topics/<slug> (practice) · #/ielts/nokey?from=writing|topic · #/settings?tab=keys.
   Sample key store: A.store('topics') — starts with 1 key; delete all keys to see the "no key" state.
   Listening to the mp3 needs no key; only the AI voice scoring step needs one. */
(function () {
  'use strict';
  var A, D = null, busy = false, failed = false;
  var MAX = 5, UI = { form: null, show: false, err: {}, pl: null };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var GROUP_VI = { basics: 'Cơ bản', 'daily-life': 'Đời sống', home: 'Nhà cửa', people: 'Con người', food: 'Ăn uống', health: 'Sức khoẻ', work: 'Công việc', travel: 'Du lịch', shopping: 'Mua sắm', transport: 'Đi lại', animals: 'Động vật', events: 'Sự kiện', weather: 'Thời tiết', places: 'Địa điểm', school: 'Trường học', services: 'Dịch vụ', technology: 'Công nghệ', leisure: 'Giải trí', communication: 'Giao tiếp' };
  var PROV = [['gemini', 'Gemini'], ['openai', 'OpenAI'], ['claude', 'Claude'], ['other', 'Khác']];
  var MODELS = { gemini: ['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash'], openai: ['gpt-6-luna', 'gpt-6.2-sol', 'gpt-6.3-astra'], claude: ['claude-haiku-5-5', 'claude-sonnet-5-5', 'claude-opus-5-5'], other: [] };
  var MANUAL = '__manual';
  var store = function () { return A.store('topics'); };
  var keys = function () { return store().get('keys', [{ id: 'k1', provider: 'gemini', model: 'gemini-3.6-flash', last4: 'a9F2', active: true }]); };
  var setKeys = function (k) { store().set('keys', k); };
  // v3: a topic = lessons[] (2-3 lessons). Each lesson is a v2 lesson (passage/dialogue + questions + vocab); the last one may carry "speak" (Nói về bạn).
  // Progress is kept per lesson, key "<slug>-<n>". Sample progress: lesson 1 of morning-routine done, lesson 2 half way, ordering-coffee lesson 1 just started.
  var SEED = { 'morning-routine-1': 19, 'morning-routine-2': 8, 'ordering-coffee-1': 4 };
  var prog = function (L) { var m = store().get('prog', {}); return m[L.key] != null ? m[L.key] : (SEED[L.key] || 0); };
  var setProg = function (key, n) { var m = store().get('prog', {}); m[key] = n; store().set('prog', m); };
  var VC = {};
  // Lesson view: the lesson fields + topic info + its key. Old 6-sentence topics (no lessons[]) are one lesson of their own.
  function lessonsOf(T) { return (T.lessons || [T]).map(function (l, i) { return LV(T, i + 1, l); }); }
  function LV(T, n, l) {
    var k = T.slug + '-' + n; if (VC[k]) return VC[k];
    l = l || (T.lessons || [T])[n - 1];
    var v = {}; Object.keys(l).forEach(function (x) { v[x] = l[x]; });
    v.T = T; v.n = n; v.N = (T.lessons || [T]).length; v.key = k; v.slug = T.slug; v.cefr = T.cefr;
    return (VC[k] = v);
  }
  var QSEED = { 'morning-routine-1': 6 }; // sample: all 6 questions of lesson 1 answered, the 3rd wrong
  // v2: a topic = a passage/dialogue (sentences) + multiple-choice questions + vocab. Progress counts sentences practised + questions answered.
  var STEPS = [['read', 'Đọc'], ['practice', 'Luyện'], ['quiz', 'Trắc nghiệm'], ['result', 'Kết quả']];
  var SKILL = { detail: 'Chi tiết', inference: 'Suy luận', vocab: 'Từ vựng' };
  var KIND = { passage: 'Đoạn văn', dialogue: 'Hội thoại', scenario: 'Tình huống' };
  var LET = 'ABCD';
  var nQ = function (t) { return (t.questions || []).length; };
  var total = function (t) { return t.sentences.length + nQ(t); };
  var nWords = function (t) { return t.sentences.map(function (x) { return x.text; }).join(' ').split(/\s+/).length; };
  var ans = function (t) {
    var m = store().get('qa', {}); if (m[t.key]) return m[t.key];
    return QSEED[t.key] ? t.questions.slice(0, QSEED[t.key]).map(function (q, i) { return i === 2 ? (q.answer + 1) % q.options.length : q.answer; }) : [];
  };
  var setAns = function (key, a) { var m = store().get('qa', {}); m[key] = a; store().set('qa', m); };
  var qDone = function (t) { return ans(t).filter(function (x) { return x != null; }).length; };
  var qRight = function (t) { var a = ans(t); return (t.questions || []).filter(function (q, i) { return a[i] === q.answer; }).length; };
  var done = function (t) { return Math.min(prog(t), t.sentences.length) + qDone(t); };
  // Topic totals over its lessons
  var tDone = function (T) { return lessonsOf(T).reduce(function (a, l) { return a + done(l); }, 0); };
  var tTotal = function (T) { return lessonsOf(T).reduce(function (a, l) { return a + total(l); }, 0); };
  var lDone = function (l) { return done(l) >= total(l); };
  var nDoneL = function (T) { return lessonsOf(T).filter(lDone).length; };
  var minutes = function (T) { return lessonsOf(T).reduce(function (a, l) { return a + (l.est_minutes || 0); }, 0); };
  // Lesson to open from "Tiếp tục": the one half done, else the first not done, else the first.
  var resume = function (T) { var ls = lessonsOf(T); return ls.filter(function (l) { return done(l) > 0 && !lDone(l); })[0] || ls.filter(function (l) { return !lDone(l); })[0] || ls[0]; };
  var lhref = function (l) { return '#/ielts/topics/' + l.slug + (l.N > 1 ? '/' + l.n : ''); };
  var MODES = [['listen', 'Nghe'], ['repeat', 'Nhắc lại'], ['speak', 'Nói']];
  var MODE_HINT = { listen: 'Nghe câu mẫu, nhìn chữ để làm quen.', repeat: 'Nghe xong, đọc theo to. Không chấm, không cần key.', speak: 'Chữ được ẩn. Nhớ câu và nói, rồi AI chấm giọng.' };

  function need() {
    if (D) return true;
    if (!busy) {
      busy = true;
      Promise.all([A.loadData('daily-topics-v2'), A.loadData('daily-topics')]).then(function (r) {
        var have = {}; r[0].forEach(function (t) { have[t.slug] = 1; });
        D = r[0].concat(r[1].filter(function (t) { return !have[t.slug]; })); busy = false; A.render();
      }, function () { busy = false; failed = true; A.render(); });
    }
    return false;
  }

  // ── "No key" block (also shown inside the practice screen and the grading screens) ──
  function noKey(from) {
    var what = from === 'writing' ? 'chấm bài Viết' : from === 'speaking' ? 'chấm bài Nói' : 'chấm giọng đọc';
    return '<div class="tp-nokey">' + A.ui.empty({ icon: 'lock', title: 'Thêm API key để dùng', desc: 'Tính năng ' + what + ' bằng AI cần key của bạn. Key chỉ lưu cho tài khoản này, bạn xoá được bất cứ lúc nào. Nghe mẫu vẫn dùng bình thường.',
      action: A.ui.btn('Thêm API key', { kind: 'pri', href: '#/settings?tab=keys', icon: 'plus' }) }) + '</div>';
  }

  // ── Topic list (50+ topics, paged) ──
  function listPage(q) {
    UI.pl = null; // coming back to the list resets the open topic
    var head = A.ui.pageTitle('Hằng ngày') + '<p class="hint">Mỗi chủ đề là một đoạn văn hoặc hội thoại: đọc, nghe, nhắc lại, nói, rồi làm trắc nghiệm. AI chấm giọng cần key của bạn.</p>';
    if (failed) return '<div class="page tp-page">' + head + A.ui.error({ act: 'app:retry' }) + '</div>';
    if (!need()) return '<div class="page tp-page">' + head + A.ui.loading() + '</div>';
    var groups = {}; D.forEach(function (t) { groups[t.topic] = GROUP_VI[t.topic] || t.topic; });
    var items = D.map(function (t, i) { var d = tDone(t), n = tTotal(t); return { t: t, n: i, topic: t.topic, cefr: t.cefr, done: d, tot: n, st: d >= n ? 'done' : d > 0 ? 'doing' : 'new' }; });
    var pick = items.filter(function (it) { return it.st === 'doing'; })[0] || items.filter(function (it) { return it.st === 'new'; })[0];
    var rl = pick && resume(pick.t), multi = pick && rl.N > 1;
    var hero = pick ? '<section class="card tp-hero" aria-label="Gợi ý hôm nay"><div class="tp-hm"><span class="ls-kick">' + (pick.st === 'doing' ? 'Tiếp tục hôm nay' : 'Gợi ý hôm nay') + ' · ' + esc(groups[pick.topic]) + '</span>' +
      '<b class="tp-ht">' + esc(pick.t.title_vi) + '</b><span class="tp-hs">' + (multi ? 'Bài ' + rl.n + '/' + rl.N + ': ' + esc(rl.title_vi) + ' · ' + done(rl) + '/' + total(rl) + ' bước' : esc(pick.t.title) + ' · ' + pick.done + '/' + pick.tot + ' bước') + '</span>' + A.ui.bar((multi ? done(rl) / total(rl) : pick.done / pick.tot) * 100) + '</div>' +
      A.ui.btn(pick.st === 'doing' ? 'Tiếp tục' + (multi ? ' Bài ' + rl.n : '') : 'Bắt đầu', { kind: 'pri', icon: 'headphones', href: lhref(rl) }) + '</section>' : '';
    var nDone = items.filter(function (it) { return it.st === 'done'; }).length;
    var cfg = { id: 'topics', kind: 'page', size: 12, items: items, layout: 'grid', cls: 'ls-g3', placeholder: 'Tìm chủ đề',
      text: function (it) { return it.t.title + ' ' + it.t.title_vi; },
      filters: [{ key: 'status', label: 'Trạng thái', options: [['all', 'Tất cả'], ['new', 'Chưa luyện'], ['doing', 'Đang luyện'], ['done', 'Xong']], test: function (it, v) { return it.st === v; } },
        { key: 'group', label: 'Nhóm', options: [['all', 'Mọi nhóm']].concat(Object.keys(groups).sort().map(function (k) { return [k, groups[k]]; })), test: function (it, v) { return it.topic === v; } },
        { key: 'cefr', label: 'Cấp', options: [['all', 'Mọi cấp'], ['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1']], test: function (it, v) { return it.cefr === v; } }],
      row: function (it) {
        var ls = lessonsOf(it.t), N = ls.length, nd = nDoneL(it.t), rs = resume(it.t), h = N > 1 ? '#/ielts/topics/' + it.t.slug : lhref(rs);
        var segs = N > 1 ? '<div class="tp-segs" role="img" aria-label="' + nd + '/' + N + ' bài xong">' + ls.map(function (l) { return '<span class="tp-sg' + (lDone(l) ? ' ok' : done(l) ? ' on' : '') + '"><i style="width:' + Math.round(done(l) / total(l) * 100) + '%"></i></span>'; }).join('') + '</div>' : A.ui.bar(it.done / it.tot * 100);
        var st = it.st === 'done' ? '<span class="chip ok">Xong' + (N > 1 ? ' ' + N + '/' + N + ' bài' : '') + '</span>' : N > 1 ? (it.st === 'doing' ? '<span><b>Bài ' + rs.n + '/' + N + '</b> · xong ' + nd + '/' + N + ' bài</span>' : '<span>' + N + ' bài · ~' + minutes(it.t) + ' phút</span>') : '<span>' + it.done + '/' + it.tot + (it.t.kind ? ' bước' : ' câu') + '</span>';
        return '<article class="card ls-card"><div class="ls-ck"><span class="ls-kick">' + esc(groups[it.topic]) + '</span><span class="chip mut">' + it.cefr + '</span></div>' +
          '<b class="ls-ct"><a href="' + h + '">' + esc(it.t.title_vi) + '</a></b><p class="ls-cs">' + esc(it.t.title) + (N > 1 ? ' · ' + N + ' bài · ~' + minutes(it.t) + ' phút' : it.t.kind ? ' · ' + KIND[it.t.kind] + ' · ~' + it.t.est_minutes + ' phút' : '') + '</p>' + segs +
          '<div class="ls-cf"><span class="ls-meta">' + st + '</span><a class="btn out sm" href="' + h + '"><span>' + (it.st === 'done' ? 'Xem lại' : it.st === 'doing' ? 'Tiếp tục' : 'Bắt đầu') + '</span></a></div></article>';
      },
      empty: { title: 'Không có chủ đề nào', icon: 'headphones' } };
    return '<div class="page tp-page">' + head + hero + '<p class="hint tp-sum">Đã xong ' + nDone + '/' + items.length + ' chủ đề</p>' + EP.list.view(A, q, cfg) + '</div>';
  }

  // ── Topic screen: 4 steps (Đọc → Luyện → Trắc nghiệm → Kết quả) ──
  function meta(t) {
    var h = (t.N > 1 ? '<span class="chip">Bài ' + t.n + '/' + t.N + '</span>' : '') + '<span class="chip mut">' + t.cefr + '</span>';
    if (t.kind) h += '<span class="chip mut">' + KIND[t.kind] + '</span><span>~' + t.est_minutes + ' phút</span><span>' + nWords(t) + ' từ</span><span>' + t.sentences.length + ' câu</span><span>' + nQ(t) + ' câu hỏi</span>';
    else h += '<span>' + t.sentences.length + ' câu</span>';
    return '<p class="tp-meta">' + h + '</p>';
  }
  function dots(n, cls, act, at) {
    var h = '';
    for (var i = 0; i < n; i++) h += '<button type="button" class="tp-dot' + (i === at ? ' on' : '') + (cls(i) ? ' ' + cls(i) : '') + '" data-act="' + act + '" data-i="' + i + '" aria-label="' + (i + 1) + '"' + (i === at ? ' aria-current="step"' : '') + '>' + (i + 1) + '</button>';
    return '<div class="tp-dots" role="group">' + h + '</div>';
  }
  function readBody(t, p) {
    var dlg = !!t.sentences[0].speaker, spk = t.speakers || [], n = t.sentences.length;
    var lines = t.sentences.map(function (s, i) {
      var side = dlg ? spk.indexOf(s.speaker) % 2 : 0;
      return '<li class="tp-ln' + (dlg ? ' tp-msg s' + side : '') + (i === p.at ? ' on' : '') + '"><button type="button" class="tp-lb" data-act="tp:at" data-i="' + i + '"' + (i === p.at ? ' aria-current="true"' : '') + '>' +
        (dlg ? '<b class="tp-sp">' + esc(s.speaker) + '</b>' : '') + '<span class="tp-lt">' + esc(s.text) + '</span>' + (p.vi ? '<span class="tp-lv">' + esc(s.vi) + '</span>' : '') + '</button></li>';
    }).join('');
    var bar = '<div class="card tp-bar"><div class="tp-bt">' + A.ui.btn(p.play ? 'Dừng' : 'Nghe cả bài', { kind: 'pri', icon: p.play ? 'pause' : 'volume', act: 'tp:all' }) +
      '<span class="tp-now" role="status">' + (p.play ? 'Đang phát câu ' + (p.at + 1) + '/' + n : 'Chạm vào một câu để nghe riêng câu đó') + '</span></div>' +
      '<div class="tp-bt">' + A.ui.seg([['1', 'Hiện nghĩa'], ['0', 'Ẩn nghĩa']], p.vi ? '1' : '0', 'tp:vi') + '</div></div>';
    var voc = (t.vocab || []).length ? '<section class="card tp-vocab"><h2 class="tp-h">Từ vựng chính (' + t.vocab.length + ')</h2><ul class="tp-voc">' + t.vocab.map(function (v) { return '<li><b>' + esc(v.word) + '</b><span>' + esc(v.vi) + '</span></li>'; }).join('') + '</ul></section>' : '';
    return bar + '<div class="card tp-pass"><ol class="tp-lines">' + lines + '</ol></div>' + voc +
      (t.speak ? '<p class="hint">Cuối bài này có phần <b>Nói về bạn</b>: tự nói 3–5 câu về chính bạn.</p>' : '') +
      '<div class="tp-nav">' + A.ui.btn('Luyện từng câu', { kind: 'pri', icon: 'headphones', act: 'tp:step', data: { v: 'practice' } }) + '</div>';
  }
  function practiceBody(t, p) {
    var s = t.sentences[p.at], n = t.sentences.length, hasKey = keys().length > 0, res = p.res[p.at];
    var mode = p.mode, canRec = mode !== 'listen', canGrade = mode === 'speak';
    var score = !canGrade ? '' : hasKey ? (res ? '<div class="note ' + (res >= 70 ? 'ok' : 'warn') + '" role="status">' + A.ic(res >= 70 ? 'check' : 'alert', 16) + '<span>Giọng đọc khớp ' + res + '%. ' + (res >= 70 ? 'Tốt, sang câu sau.' : 'Nghe lại rồi đọc thêm lần nữa.') + '</span></div>'
      : A.ui.btn('Chấm giọng đọc', { kind: 'pri', icon: 'check', act: 'tp:grade', disabled: !p.rec[p.at] }) + (p.rec[p.at] ? '' : '<p class="hint">Ghi âm trước, rồi bấm Chấm.</p>')) : noKey('topic');
    var hidden = mode === 'speak' && !p.rec[p.at], dn = Math.min(prog(t), n);
    var last = p.at === n - 1;
    return '<div class="tp-top">' + A.ui.seg(MODES, mode, 'tp:mode') + A.ui.btn('Nghe cả bài', { kind: 'out', sm: true, icon: 'volume', act: 'tp:all' }) + '</div><p class="hint tp-mh">' + MODE_HINT[mode] + '</p>' +
      dots(n, function (i) { return i < dn ? 'ok' : ''; }, 'tp:at', p.at) +
      '<div class="card tp-sent">' + (s.speaker ? '<span class="chip mut tp-spk">' + esc(s.speaker) + '</span>' : '') + '<p class="tp-en' + (hidden ? ' tp-blur' : '') + '"' + (hidden ? ' aria-label="Chữ đang ẩn"' : '') + '>' + esc(s.text) + '</p><p class="tp-vi">' + esc(s.vi) + '</p>' +
      '<div class="tp-ctl">' + A.ui.btn('Nghe', { kind: 'out', icon: 'volume', act: 'tp:listen' }) + (!canRec ? '' :
      A.ui.btn(p.rec[p.at] === 'on' ? 'Dừng ghi âm' : p.rec[p.at] ? 'Ghi âm lại' : 'Ghi âm', { kind: p.rec[p.at] === 'on' ? 'dng' : 'out', icon: 'mic', act: 'tp:rec' })) + '</div></div>' +
      '<div class="tp-score">' + score + '</div>' +
      '<div class="tp-nav">' + A.ui.btn('Câu trước', { kind: 'ghost', icon: 'chevl', act: 'tp:go', data: { d: -1 }, disabled: p.at === 0 }) + A.ui.btn(last ? (nQ(t) ? 'Sang trắc nghiệm' : 'Xong') : 'Câu sau', { kind: 'pri', act: 'tp:go', data: { d: 1 } }) + '</div>';
  }
  function quizBody(t, p) {
    var a = ans(t), qs = t.questions, nq = qs.length, q = qs[p.qi], got = a[p.qi], checked = got != null, sel = checked ? got : p.sel;
    var opts = q.options.map(function (o, i) {
      var c = checked ? (i === q.answer ? ' ok' : i === got ? ' no' : '') : (i === sel ? ' on' : '');
      return '<button type="button" class="tp-opt' + c + '" data-act="tp:pick" data-i="' + i + '"' + (checked ? ' disabled' : '') + ' aria-pressed="' + (i === sel) + '"><span class="tp-ol">' + LET[i] + '</span><span class="tp-ot">' + esc(o) + '</span>' +
        (checked && i === q.answer ? A.ic('check', 18) : checked && i === got ? A.ic('x', 18) : '') + '</button>';
    }).join('');
    var ok = got === q.answer, ev = t.sentences[q.evidence];
    var fb = !checked ? '' : '<div class="note ' + (ok ? 'ok' : 'warn') + ' tp-fb" role="status">' + A.ic(ok ? 'check' : 'alert', 16) + '<span><b>' + (ok ? 'Đúng.' : 'Chưa đúng. Đáp án: ' + LET[q.answer] + '.') + '</b> ' + esc(q.explain_vi) + '</span></div>' +
      '<blockquote class="tp-ev"><small>Trong bài, câu ' + (q.evidence + 1) + '</small>“' + esc(ev.text) + '”' + A.ui.btn('Xem trong bài', { kind: 'ghost', sm: true, act: 'tp:ev', data: { i: q.evidence } }) + '</blockquote>';
    return dots(nq, function (i) { return a[i] == null ? '' : a[i] === qs[i].answer ? 'ok' : 'no'; }, 'tp:qat', p.qi) +
      '<div class="card tp-q"><div class="tp-qh"><span class="chip">' + (SKILL[q.skill] || q.skill) + '</span><small>Câu hỏi ' + (p.qi + 1) + '/' + nq + '</small></div><h2 class="tp-qt">' + esc(q.q) + '</h2><div class="tp-opts">' + opts + '</div>' + fb + '</div>' +
      '<div class="tp-nav">' + A.ui.btn('Câu trước', { kind: 'ghost', icon: 'chevl', act: 'tp:qgo', data: { d: -1 }, disabled: p.qi === 0 }) +
      (!checked ? A.ui.btn('Kiểm tra', { kind: 'pri', icon: 'check', act: 'tp:check', disabled: sel == null }) : p.qi < nq - 1 ? A.ui.btn('Câu sau', { kind: 'pri', act: 'tp:qgo', data: { d: 1 } }) : A.ui.btn('Xem kết quả', { kind: 'pri', act: 'tp:step', data: { v: 'result' } })) + '</div>';
  }
  function resultBody(t, p) {
    var qs = t.questions, a = ans(t), nq = qs.length, dn = qDone(t), right = qRight(t), pct = Math.round(right / nq * 100), sd = Math.min(prog(t), t.sentences.length);
    var verdict = dn < nq ? 'Còn ' + (nq - dn) + ' câu hỏi chưa làm.' : pct >= 80 ? 'Hiểu bài tốt. Sang chủ đề tiếp theo.' : pct >= 50 ? 'Khá. Đọc lại các câu sai rồi làm lại.' : 'Cần nghe và đọc lại bài trước khi làm lại.';
    var sk = Object.keys(SKILL).map(function (k) {
      var idx = qs.map(function (q, i) { return q.skill === k ? i : -1; }).filter(function (i) { return i >= 0; }); if (!idx.length) return '';
      var r = idx.filter(function (i) { return a[i] === qs[i].answer; }).length;
      return '<li><span>' + SKILL[k] + '</span>' + A.ui.bar(r / idx.length * 100) + '<b>' + r + '/' + idx.length + '</b></li>'; }).join('');
    var rows = qs.map(function (q, i) {
      var st = a[i] == null ? 'mut' : a[i] === q.answer ? 'ok' : 'no';
      return '<li class="tp-rr ' + st + '"><span class="tp-ri">' + (st === 'ok' ? A.ic('check', 16) : st === 'no' ? A.ic('x', 16) : (i + 1)) + '</span><span class="tp-rq">' + esc(q.q) + '</span>' + A.ui.btn('Xem', { kind: 'ghost', sm: true, act: 'tp:review', data: { i: i } }) + '</li>'; }).join('');
    var T = t.T, nxtL = t.n < t.N ? LV(T, t.n + 1) : null, nxt = !nxtL && D[D.indexOf(T) + 1];
    var spk = !t.speak ? '' : '<section class="card tp-about"><span class="ls-kick">Nói về bạn</span><h2 class="tp-qt">' + esc(t.speak.q) + '</h2><p class="tp-vi">' + esc(t.speak.q_vi) + '</p>' +
      '<p class="hint">Tự nói 3–5 câu bằng lời của bạn. Không có đáp án đúng hay sai.</p><div class="tp-ctl">' +
      A.ui.btn(p.srec === 'on' ? 'Dừng ghi âm' : p.srec ? 'Ghi âm lại' : 'Ghi âm', { kind: p.srec === 'on' ? 'dng' : 'out', icon: 'mic', act: 'tp:srec' }) +
      A.ui.btn(p.sample ? 'Ẩn câu mẫu' : 'Xem câu mẫu', { kind: 'ghost', icon: 'eye', act: 'tp:sample' }) + '</div>' +
      (p.sample ? '<blockquote class="tp-ev"><small>Câu mẫu, không cần nói giống</small>“' + esc(t.speak.sample) + '”<span class="tp-vi">' + esc(t.speak.sample_vi) + '</span></blockquote>' : '') +
      (keys().length ? (p.srec === 'done' ? '<div class="note ok" role="status">' + A.ic('check', 16) + '<span>Đã ghi âm. Bấm "Nhờ AI nhận xét" để xem góp ý về từ và ngữ pháp.</span></div>' + A.ui.btn('Nhờ AI nhận xét', { kind: 'pri', icon: 'check', act: 'tp:sgrade' }) : '') : noKey('topic')) + '</section>';
    return '<div class="card tp-res"><div class="tp-rs">' + A.ui.ring(pct, 96) + '<div><b class="tp-rn">' + right + '/' + nq + ' câu đúng</b><p class="tp-rv">' + verdict + '</p></div></div>' +
      '<ul class="tp-sk">' + sk + '</ul></div>' +
      '<div class="card tp-sum2"><div><b>' + sd + '/' + t.sentences.length + '</b><small>câu đã luyện nói</small></div><div><b>' + dn + '/' + nq + '</b><small>câu hỏi đã làm</small></div><div><b>' + done(t) + '/' + total(t) + '</b><small>bước của bài' + (t.N > 1 ? ' ' + t.n : '') + '</small></div></div>' +
      spk + '<section class="card"><h2 class="tp-h">Từng câu hỏi</h2><ul class="tp-rl">' + rows + '</ul></section>' +
      (right < nq && dn === nq && t.vocab ? '<section class="card tp-vocab"><h2 class="tp-h">Ôn lại từ vựng</h2><ul class="tp-voc">' + t.vocab.slice(0, 4).map(function (v) { return '<li><b>' + esc(v.word) + '</b><span>' + esc(v.vi) + '</span></li>'; }).join('') + '</ul></section>' : '') +
      '<div class="tp-nav">' + A.ui.btn('Làm lại trắc nghiệm', { kind: 'out', icon: 'refresh', act: 'tp:redo' }) +
      (nxtL ? A.ui.btn('Sang Bài ' + nxtL.n + '/' + nxtL.N, { kind: 'pri', href: lhref(nxtL) }) : nxt ? A.ui.btn('Chủ đề tiếp theo', { kind: 'pri', href: '#/ielts/topics/' + nxt.slug }) : A.ui.btn('Về danh sách', { kind: 'pri', href: '#/ielts' + '/topics' })) + (t.N > 1 ? A.ui.btn('Về danh sách bài', { kind: 'ghost', href: '#/ielts/topics/' + t.slug }) : '') + '</div>';
  }
  // ── Topic page: list of lessons (Bài 1/2/3) with progress per lesson ──
  function topicPage(slug) {
    var T = D && D.filter(function (x) { return x.slug === slug; })[0];
    var back = { label: 'Chủ đề', href: '#/ielts/topics' };
    if (!T) return A.ui.empty({ title: 'Không tìm thấy chủ đề', icon: 'headphones', action: A.ui.btn('Về danh sách', { href: '#/ielts/topics' }) });
    var ls = lessonsOf(T), N = ls.length, nd = nDoneL(T), rs = resume(T), d = tDone(T), n = tTotal(T);
    var words = ls.reduce(function (a, l) { return a + nWords(l); }, 0), qs = ls.reduce(function (a, l) { return a + nQ(l); }, 0), voc = ls.reduce(function (a, l) { return a + (l.vocab || []).length; }, 0);
    var head = A.ui.pageTitle(T.title_vi) + '<p class="tp-meta"><span class="chip mut">' + T.cefr + '</span><span>' + esc(T.title) + '</span><span>' + N + ' bài · ~' + minutes(T) + ' phút</span><span>' + words + ' từ</span><span>' + qs + ' câu hỏi</span><span>' + voc + ' từ vựng</span></p>';
    var sum = '<section class="card tp-hero" aria-label="Tiến độ chủ đề"><div class="tp-hm"><span class="ls-kick">Tiến độ chủ đề</span><b class="tp-ht">Xong ' + nd + '/' + N + ' bài</b>' +
      '<span class="tp-hs">' + d + '/' + n + ' bước</span>' + A.ui.bar(d / n * 100) + '</div>' +
      (nd < N ? A.ui.btn((d > 0 ? 'Tiếp tục Bài ' : 'Bắt đầu Bài ') + rs.n, { kind: 'pri', icon: 'headphones', href: lhref(rs) }) : '') + '</section>';
    var rows = ls.map(function (l) {
      var dl = done(l), tl = total(l), st = lDone(l) ? 'done' : dl > 0 ? 'doing' : 'new', next = l === rs && nd < N;
      var chip = st === 'done' ? '<span class="chip ok">Xong</span>' : st === 'doing' ? '<span class="chip">Đang học · ' + dl + '/' + tl + ' bước</span>' : '<span class="chip mut">Chưa học</span>';
      return '<li class="card tp-les' + (next ? ' next' : '') + '"><span class="tp-ln0" aria-hidden="true">' + l.n + '</span><div class="tp-lc"><div class="tp-lh"><b class="tp-lt0">Bài ' + l.n + ': ' + esc(l.title_vi) + '</b>' + chip + '</div>' +
        '<p class="tp-ls0">' + esc(l.title) + ' · ' + KIND[l.kind] + '</p>' +
        '<p class="tp-lm">~' + l.est_minutes + ' phút · ' + nWords(l) + ' từ · ' + l.sentences.length + ' câu · ' + nQ(l) + ' câu hỏi' + (l.speak ? ' · có <b>Nói về bạn</b>' : '') + '</p>' + A.ui.bar(dl / tl * 100) +
        '<div class="tp-la">' + (next ? '<span class="chip">Nên học tiếp</span>' : '') + A.ui.btn(st === 'done' ? 'Học lại' : st === 'doing' ? 'Tiếp tục' : 'Học bài ' + l.n, { kind: st === 'done' || !next && st === 'new' ? 'out' : 'pri', href: lhref(l) }) + '</div></div></li>'; }).join('');
    return '<div class="page tp-page">' + head + sum + '<p class="hint">Các bài đều mở sẵn. Nên học từ Bài 1 để theo mạch; bạn vẫn chọn bài nào cũng được. Mỗi bài có 4 bước: Đọc · Luyện · Trắc nghiệm · Kết quả.</p><ol class="tp-lesl">' + rows + '</ol></div>';
  }
  function player(slug, n, q) {
    var T = D && D.filter(function (x) { return x.slug === slug; })[0], t = T && (T.lessons || [T])[n - 1] && LV(T, n);
    var back = t && t.N > 1 ? { label: 'Bài học', href: '#/ielts/topics/' + slug } : { label: 'Chủ đề', href: '#/ielts/topics' };
    if (!need()) return A.ui.examFrame({ back: back, title: 'Chủ đề', body: A.ui.loading() });
    if (!t) return A.ui.examFrame({ back: back, title: 'Chủ đề', body: A.ui.empty({ title: 'Không tìm thấy chủ đề', icon: 'headphones', action: A.ui.btn('Về danh sách', { href: '#/ielts/topics' }) }) });
    var steps = STEPS.filter(function (s) { return nQ(t) || (s[0] === 'read' || s[0] === 'practice'); });
    var pk = slug + '/' + n + JSON.stringify(q || {});
    if (!UI.pl || UI.pl.pk !== pk) { // (re)open: the query only seeds the state, so the demo/screenshots can land on any step
      var p0 = UI.pl = { pk: pk, t: t, step: steps.some(function (s) { return s[0] === q.step; }) ? q.step : 'read', at: +q.at || 0, qi: +q.qi || 0, sel: q.sel != null ? +q.sel : null, vi: q.vi !== '0', play: q.play === '1', sample: q.sample === '1', srec: q.srec || null, rec: {}, res: {}, mode: q.mode === 'speak' || q.mode === 'repeat' ? q.mode : 'listen' };
      if (q.full === '1' && nQ(t)) setAns(t.key, t.questions.map(function (x, i) { return i === 2 || i === 5 ? (x.answer + 1) % x.options.length : x.answer; }));
      if (q.pick != null) { var aa = ans(t).slice(); aa[p0.qi] = +q.pick; setAns(slug, aa); }
    }
    var p = UI.pl, n = t.sentences.length, nq = nQ(t);
    var label = p.step === 'practice' ? 'Câu ' + (p.at + 1) + '/' + n : p.step === 'quiz' ? 'Hỏi ' + (p.qi + 1) + '/' + nq : done(t) + '/' + total(t) + ' bước';
    var body = p.step === 'practice' ? practiceBody(t, p) : p.step === 'quiz' && nq ? quizBody(t, p) : p.step === 'result' && nq ? resultBody(t, p) : readBody(t, p);
    var nav = steps.length > 1 ? '<div class="tp-steps">' + A.ui.seg(steps, p.step, 'tp:step') + '</div>' : '';
    return A.ui.examFrame({ back: back, title: (t.N > 1 ? 'Bài ' + t.n + '/' + t.N + ' · ' : '') + t.title_vi, q: { bar: Math.round(done(t) / total(t) * 100), label: label }, body: '<div class="page tp-play">' + meta(t) + nav + body + '</div>' });
  }

  // ── Key management (Settings → API key) ──
  function readForm() {
    var f = UI.form; if (!f) return;
    ['base', 'key'].forEach(function (k) { var el = document.getElementById('f-' + k); if (el) f[k] = el.value; });
    readModel(f);
  }
  function readModel(f) {
    var t = document.getElementById('f-model-text'); if (t) f.model = t.value;
  }
  // Model picker: a list of the provider's models + "Nhập tay…" (shows a text box). "Khác" has no list: text box only.
  function modelField(f, err) {
    var list = MODELS[f.provider] || [], only = !list.length, manual = only || f.manual, id = f.id || 'new';
    var sel = only ? '' : '<label class="fld" for="f-model">Model<select class="inp tp-sel" id="f-model" name="model" data-for="' + id + '">' +
      list.map(function (m) { return '<option value="' + m + '"' + (!manual && f.model === m ? ' selected' : '') + '>' + m + '</option>'; }).join('') +
      '<option value="' + MANUAL + '"' + (manual ? ' selected' : '') + '>Nhập tay…</option></select></label>';
    var hint = !only && f.model && list.indexOf(f.model) < 0 && f.old ? 'Model đã lưu không có trong danh sách. Giữ nguyên hoặc chọn model khác ở trên.' : 'Gõ đúng tên model của nhà cung cấp.';
    var txt = manual ? A.ui.field({ label: only ? 'Model' : 'Tên model', name: 'model-text', value: f.model, placeholder: 'ví dụ: my-model-v1', err: err, hint: hint }) : (err ? '<span class="err" role="alert">' + esc(err) + '</span>' : '');
    return '<div class="tp-model">' + sel + txt + '</div>';
  }
  document.addEventListener('change', function (ev) {
    var el = ev.target; if (!el || el.id !== 'f-model' || !A) return;
    var f = el.dataset['for'] === 'new' ? UI.form : UI.edit; if (!f) return;
    if (el.value === MANUAL) { f.manual = true; if (MODELS[f.provider].indexOf(f.model) >= 0) f.model = ''; } else { f.manual = false; f.model = el.value; }
    f.old = false; A.render();
  });
  // Screenshot/demo seed: ?form=pick|manual opens the add form in that state (applied once per value).
  function seedForm(q) {
    if (q.form === UI.seed) return;
    UI.seed = q.form; UI.err = {};
    if (q.form === 'pick') UI.form = { provider: 'gemini', model: 'gemini-3.6-flash', base: '', key: '' };
    if (q.form === 'manual') UI.form = { provider: 'claude', model: 'claude-sonnet-4-20250514', manual: true, base: '', key: '' };
    if (q.form === 'old') UI.edit = { id: 'k1', provider: 'gemini', model: 'gemini-2.5-flash', manual: true, old: true };
    if (q.form === 'error') { UI.form = { provider: 'other', model: '', base: 'http://api.example.com', key: '' }; UI.err = { base: 'Nhập địa chỉ bắt đầu bằng https://', model: 'Chọn hoặc gõ tên model', key: 'Key quá ngắn, kiểm tra lại' }; }
    if (q.form === 'full') setKeys(['gemini', 'openai', 'claude', 'other', 'gemini'].map(function (pv, i) { return { id: 'k' + (i + 1), provider: pv, model: MODELS[pv][0] || 'my-model-v1', base: pv === 'other' ? 'https://api.example.com/v1' : '', last4: ['a9F2', 'Qx71', 'm3Zk', 'T0pL', 'w8Rd'][i], active: i === 0 }; }));
    else if (q.form) setKeys([{ id: 'k1', provider: 'gemini', model: 'gemini-3.6-flash', last4: 'a9F2', active: true }]);
  }
  // Pop up (shared dialog from app.js): add form or "Đổi model". Closing by ×, Esc or the dark background clears the form state.
  function popup() {
    var ed = UI.edit, f = UI.form;
    if (!ed && !f) return null;
    return { title: ed ? 'Đổi model' : 'Thêm key', cls: 'tp-pop', closeLabel: '<span role="img" aria-label="Đóng">' + A.ic('x', 20) + '</span>', body: function () { return ed ? editBox(UI.edit) : addForm(UI.form, UI.err); } };
  }
  function addForm(f, e) {
    return '<div class="tp-form"><div class="tp-prov"><span class="tp-lab">Nhà cung cấp</span>' + A.ui.seg(PROV, f.provider, 'tp:prov') + '</div>' +
      (f.provider === 'other' ? A.ui.field({ label: 'Địa chỉ API (https)', name: 'base', value: f.base, placeholder: 'https://api.example.com/v1', err: e.base }) : '') +
      modelField(f, e.model) +
      A.ui.field({ label: 'API key', name: 'key', type: UI.show ? 'text' : 'password', value: f.key, placeholder: 'Dán key vào đây', err: e.key, hint: 'Sau khi lưu, chỉ hiện 4 ký tự cuối.' }) +
      '<div class="tp-fa">' + A.ui.btn('Lưu key', { kind: 'pri', act: 'tp:save' }) + A.ui.btn(UI.show ? 'Ẩn key' : 'Hiện key', { kind: 'ghost', icon: 'eye', act: 'tp:show' }) + A.ui.btn('Huỷ', { kind: 'ghost', act: 'tp:cancel' }) + '</div></div>';
  }
  function editBox(ed) {
    return '<div class="tp-edit">' + modelField(ed, UI.err.edit) + '<div class="tp-fa">' + A.ui.btn('Lưu model', { kind: 'pri', act: 'tp:saveedit' }) + A.ui.btn('Huỷ', { kind: 'ghost', act: 'tp:canceledit' }) + '</div></div>';
  }
  function keysPage() {
    var ks = keys(), full = ks.length >= MAX;
    var tabs = '<div class="seg s1-tabs" role="tablist">' + [['learn', 'Học tập'], ['ai', 'AI'], ['keys', 'API key'], ['admin', 'Quản trị']].map(function (t) {
      return '<a class="segb' + (t[0] === 'keys' ? ' on' : '') + '" role="tab" aria-selected="' + (t[0] === 'keys') + '" href="#/settings?tab=' + t[0] + '">' + t[1] + '</a>'; }).join('') + '</div>';
    var list = ks.length ? '<ul class="tp-keys">' + ks.map(function (k) {
      return '<li class="card tp-key"><div class="tp-km"><b>' + esc((PROV.filter(function (p) { return p[0] === k.provider; })[0] || [0, k.provider])[1]) + ' · ' + esc(k.model) + '</b>' +
        '<small>' + (k.base ? esc(k.base) + ' · ' : '') + '•••• ' + esc(k.last4) + '</small></div><div class="tp-ka">' +
        (k.active ? '<span class="chip ok">Đang dùng</span>' : A.ui.btn('Dùng', { kind: 'out', sm: true, act: 'tp:use', data: { id: k.id } })) +
        A.ui.btn('Đổi model', { kind: 'ghost', sm: true, act: 'tp:edit', data: { id: k.id } }) +
        A.ui.btn('', { kind: 'ghost', sm: true, icon: 'trash', label: 'Xoá key ' + k.last4, act: 'tp:del', data: { id: k.id } }) + '</div>' + '</li>'; }).join('') + '</ul>'
      : A.ui.empty({ icon: 'lock', title: 'Chưa có key', desc: 'Thêm key của bạn để AI chấm bài Viết, Nói và giọng đọc.' });
    var form = A.ui.btn('Thêm key', { kind: 'pri', icon: 'plus', act: 'tp:new', disabled: full }) + (full ? '<small class="tp-max">Tối đa ' + MAX + ' key. Xoá bớt 1 key để thêm key mới.</small>' : '');
    var pop = popup();
    if (pop && !A.dialogOpen()) { if (UI.opened) { UI.form = UI.edit = null; UI.err = {}; UI.show = false; pop = null; } else A.setDialog(pop); }
    UI.opened = !!pop;
    return { active: 'settings', sub: true, title: 'Cài đặt', html: '<div class="page s1-page tp-page">' + A.ui.pageTitle('Cài đặt') + tabs +
      '<p class="hint">Tối đa ' + MAX + ' key (' + ks.length + '/' + MAX + '). Key chỉ dùng để gọi AI chấm bài cho bạn.</p>' + list + form + '</div>' };
  }

  function act(name, el, api) {
    A = api; var d = el.dataset, ks, p = UI.pl;
    switch (name) {
      case 'new': UI.form = { provider: 'gemini', model: MODELS.gemini[0], base: '', key: '' }; UI.err = {}; UI.opened = true; return A.openDialog(popup());
      case 'cancel': UI.form = null; UI.err = {}; UI.show = false; UI.opened = false; return A.closeDialog();
      case 'edit': var kk = keys().filter(function (x) { return x.id === d.id; })[0]; UI.err = {};
        UI.edit = { id: kk.id, provider: kk.provider, model: kk.model, manual: MODELS[kk.provider].indexOf(kk.model) < 0, old: MODELS[kk.provider].indexOf(kk.model) < 0 }; UI.opened = true; return A.openDialog(popup());
      case 'canceledit': UI.edit = null; UI.err = {}; UI.opened = false; return A.closeDialog();
      case 'saveedit': readModel(UI.edit);
        if (!(UI.edit.model || '').trim()) { UI.err = { edit: 'Chọn hoặc gõ tên model' }; break; }
        ks = keys(); ks.forEach(function (k) { if (k.id === UI.edit.id) k.model = UI.edit.model.trim(); }); setKeys(ks); UI.edit = null; UI.err = {}; UI.opened = false; A.closeDialog(); A.toast('Đã đổi model'); return;
      case 'show': readForm(); UI.show = !UI.show; break;
      case 'prov': readForm(); UI.form.provider = d.v; UI.form.model = MODELS[d.v][0] || ''; UI.form.manual = false; UI.err = {}; break;
      case 'save':
        readForm(); var f = UI.form, er = {};
        if (f.provider === 'other' && !/^https:\/\/[^\s/]+/.test(f.base || '')) er.base = 'Nhập địa chỉ bắt đầu bằng https://';
        if (!(f.model || '').trim()) er.model = 'Chọn hoặc gõ tên model';
        if ((f.key || '').trim().length < 8) er.key = 'Key quá ngắn, kiểm tra lại';
        UI.err = er; if (Object.keys(er).length) break;
        ks = keys(); if (ks.length >= MAX) break;
        ks.forEach(function (k) { k.active = false; });
        ks.push({ id: 'k' + Date.now(), provider: f.provider, model: f.model.trim(), base: f.provider === 'other' ? f.base.trim() : '', last4: f.key.trim().slice(-4), active: true });
        setKeys(ks); UI.form = null; UI.show = false; UI.opened = false; A.closeDialog(); A.toast('Đã lưu key'); return;
      case 'use': ks = keys(); ks.forEach(function (k) { k.active = k.id === d.id; }); setKeys(ks); A.toast('Đã chọn key này'); break;
      case 'del': ks = keys().filter(function (k) { return k.id !== d.id; }); if (ks.length && !ks.some(function (k) { return k.active; })) ks[0].active = true; setKeys(ks); A.toast('Đã xoá key'); break;
      case 'mode': p.mode = d.v; break;
      case 'at': p.at = +d.i; break;
      case 'step': p.step = d.v; break;
      case 'vi': p.vi = d.v === '1'; break;
      case 'all': if (p && p.step === 'read') { p.play = !p.play; break; } A.toast('Đang phát cả bài', 'Các câu liên tiếp, không cần key'); return;
      case 'listen': A.toast('Đang phát mẫu', 'Nghe mp3 không cần key'); return;
      case 'rec': p.rec[p.at] = p.rec[p.at] === 'on' ? 'done' : 'on'; break;
      case 'grade': p.res[p.at] = 62 + (p.at * 9) % 34; break;
      case 'go': var T = p.t, nn = T.sentences.length, from = p.at;
        if (+d.d > 0) setProg(T.key, Math.max(prog(T), from + 1));
        if (+d.d > 0 && from === nn - 1) { if (nQ(T)) { p.step = 'quiz'; break; } location.hash = '#/ielts/topics' + (T.N > 1 ? '/' + T.slug : ''); return; }
        p.at = Math.max(0, Math.min(nn - 1, from + (+d.d))); break;
      case 'pick': p.sel = +d.i; break;
      case 'check': var a2 = ans(p.t).slice(); a2[p.qi] = p.sel; setAns(p.t.key, a2); p.sel = null; break;
      case 'qgo': p.qi = Math.max(0, p.qi + (+d.d)); p.sel = null; break;
      case 'qat': p.qi = +d.i; p.sel = null; break;
      case 'ev': p.at = +d.i; p.step = 'read'; break;
      case 'review': p.qi = +d.i; p.sel = null; p.step = 'quiz'; break;
      case 'redo': setAns(p.t.key, []); p.qi = 0; p.sel = null; p.step = 'quiz'; break;
      case 'srec': p.srec = p.srec === 'on' ? 'done' : 'on'; break;
      case 'sample': p.sample = !p.sample; break;
      case 'sgrade': A.toast('AI đang nhận xét', 'Dùng key của bạn'); return;
    }
    A.render();
  }

  EP.register({
    id: 'topics', prefix: 'tp', sprint: 'Hằng ngày', title: 'Hằng ngày + API key',
    screens: [['#/ielts/topics', 'Danh sách chủ đề (tiến độ theo bài)'], ['#/ielts/topics?page=2', 'Danh sách, trang 2'], ['#/ielts/topics/morning-routine', 'Chủ đề · Danh sách bài (1 xong, 1 đang học)'], ['#/ielts/topics/ordering-coffee', 'Chủ đề · Danh sách bài (vừa bắt đầu)'], ['#/ielts/topics/at-the-office', 'Chủ đề · Danh sách bài (chưa học)'], ['#/ielts/topics/morning-routine/2', 'Bài 2 · Hội thoại, đọc và nghe cả bài'], ['#/ielts/topics/morning-routine/1?play=1&at=4', 'Bài 1 · Đoạn văn đang phát'], ['#/ielts/topics/at-the-office/3?vi=0', 'Bài 3 · Tình huống, ẩn nghĩa, có Nói về bạn'], ['#/ielts/topics/morning-routine/2?step=practice&at=3', 'Luyện câu · Nghe'], ['#/ielts/topics/ordering-coffee/1?step=practice&mode=speak&at=1', 'Luyện câu · Nói (chữ ẩn)'], ['#/ielts/topics/morning-routine/2?step=quiz&qi=3&sel=2', 'Trắc nghiệm · Đang chọn'], ['#/ielts/topics/morning-routine/1?step=quiz&qi=2', 'Trắc nghiệm · Trả lời sai, có giải thích'], ['#/ielts/topics/at-the-office/1?step=quiz&qi=0&pick=1', 'Trắc nghiệm · Trả lời đúng'], ['#/ielts/topics/morning-routine/1?step=result', 'Kết quả Bài 1 · Sang Bài 2'], ['#/ielts/topics/ordering-coffee/3?step=result&full=1&sample=1&srec=done', 'Kết quả Bài cuối · Nói về bạn (đã ghi âm, có câu mẫu)'], ['#/ielts/topics/at-the-office/3?step=result', 'Kết quả Bài cuối · Chưa làm trắc nghiệm'], ['#/settings?tab=keys', 'Cài đặt · API key'], ['#/settings?tab=keys&form=pick', 'Cài đặt · Thêm key (chọn sẵn)'], ['#/settings?tab=keys&form=manual', 'Cài đặt · Thêm key (nhập tay)'], ['#/settings?tab=keys&form=old', 'Cài đặt · Đổi model (model cũ)'], ['#/settings?tab=keys&form=error', 'Cài đặt · Thêm key (lỗi)'], ['#/settings?tab=keys&form=full', 'Cài đặt · Đủ 5 key'], ['#/ielts/nokey?from=writing', 'Chưa có key (chấm bài Viết)']],
    route: function (p, q, api) {
      A = api;
      if (p[0] === 'settings' && q.tab === 'keys') { seedForm(q); return keysPage(); }
      if (p[0] !== 'ielts') return null;
      if (p[1] === 'nokey') return { active: 'topics', sub: true, title: 'Cần API key', html: '<div class="page tp-page">' + noKey(q.from) + '</div>' };
      if (p[1] !== 'topics') return null;
      if (p[2]) {
        if (!need()) return { full: true, html: player(p[2], 1, q) };
        var T = D.filter(function (x) { return x.slug === p[2]; })[0];
        if (T && T.lessons && !p[3]) return { active: 'topics', sub: true, title: T.title_vi, html: topicPage(p[2]) };
        return { full: true, html: player(p[2], +p[3] || 1, q) };
      }
      return { active: 'topics', title: 'Hằng ngày', html: listPage(q) };
    },
    act: act
  });
})();
