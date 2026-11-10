/* Màn Sprint 2 cho demo: danh sách đề, làm bài Nghe/Đọc, kết quả, chế độ thi, nhật ký lỗi, máy tính band.
   Khung (menu, header, thiết bị, màu) lấy từ app.js; file này chỉ trả HTML và xử lý thao tác data-act="s2:...". */
(function () {
  'use strict';
  var D = window.DATA, T = D.S2, A, u = { take: null, scope: null, hf: 'all', src: 'all', page: 1, errTab: 'all', rf: 'all', tools: {}, chg: null, open: {}, resultFilter: 'all', resultPart: 1 };
  var SK = { L: 'Listening', R: 'Reading', W: 'Writing', S: 'Speaking' };
  var SKN = { L: 'Nghe', R: 'Đọc', W: 'Viết', S: 'Nói' };
  var REASONS = ['Hết giờ', 'Không biết từ', 'Dính bẫy', 'Không nhận ra paraphrase'];

  // ── Tiện ích ──
  function esc(s) { return A.esc(s); }
  function ic(n, s) { return A.ic(n, s); }
  function content(skill) { return skill === 'L' ? T.L : T.R; }
  function qid(q) { return q.pair ? q.pair[0] : q.n; }
  function flat(skill) {
    var out = [];
    content(skill).parts.forEach(function (p) { p.items.forEach(function (it) { it.qs.forEach(function (q) { out.push({ q: q, part: p.n, head: it.head }); }); }); });
    return out;
  }
  function attempt(id) { return T.ATTEMPTS.filter(function (a) { return a.id === id; })[0]; }
  function bandOf(kind, raw) { var tb = T.BAND[kind]; for (var i = 0; i < tb.length; i++) if (raw >= tb[i][0]) return tb[i][1]; return tb[tb.length - 1][1]; }
  function isFloor(kind, band) { var tb = T.BAND[kind]; return band === tb[tb.length - 1][1]; }
  function roundBand(x) { return Math.floor(x * 2 + 0.5) / 2; }
  function fb(b) { return b == null ? '—' : b.toFixed(1); }
  function mmss(s) { var m = Math.floor(s / 60), r = s % 60; return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r; }
  function dmy(iso) { var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function pathNoDlg() { var r = A.parse(); return r.path; }
  function href(path) { return '#' + path; }
  function bandDesc(b) { return T.DESC[Math.max(2, Math.floor(b))] || T.DESC[2]; }
  function userAns(a, q) {
    var k = qid(q); if (a.wrong && a.wrong[k] !== undefined) return a.wrong[k];
    return q.ans;
  }
  function isRight(a, q) { return !(a.wrong && a.wrong[qid(q)] !== undefined); }
  function reasonOf(a, q) {
    var key = a.id + ':' + qid(q), o = A.S.s2.reasons[key];
    if (o) return { name: o, auto: false };
    var ua = a.wrong[qid(q)];
    if (ua === '') return { name: 'Hết giờ', auto: true };
    return { name: q.r === 'vocab' ? 'Không biết từ' : q.r === 'para' ? 'Không nhận ra paraphrase' : 'Dính bẫy', auto: true };
  }
  function ansText(q, v) {
    if (v === '' || v == null) return '(bỏ trống)';
    if (q.kind === 'choice' && q.opts) { var i = 'ABCDEF'.indexOf(v); return v + (i >= 0 && q.opts[i] ? '. ' + q.opts[i] : ''); }
    if (q.kind === 'choice2') return String(v).split(',').map(function (x) { return x + '. ' + q.opts['ABCDE'.indexOf(x)]; }).join(' · ');
    return String(v);
  }
  function chip(txt, cls) { return '<span class="chip ' + (cls || '') + '">' + txt + '</span>'; }
  function dlg(title, body) {
    return '<div class="scrim" data-act="s2:close"></div><div class="bsheet s2dlg" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><span class="grab" aria-hidden="true"></span>' +
      '<div class="bshead"><button type="button" class="lnkbtn" data-act="s2:close">Đóng</button><b>' + esc(title) + '</b><span class="lnkbtn ghost"></span></div><div class="bsbody">' + body + '</div></div>';
  }
  function page(title, actions, body) {
    return '<div class="page s2page"><div class="ptitle s2ptitle"><h1>' + title + '</h1>' + (actions ? '<div class="s2acts">' + actions + '</div>' : '') + '</div>' + body + '</div>';
  }
  function seg(items, on, mk) {
    return '<span class="seg" role="radiogroup">' + items.map(function (i) { return mk(i, i[0] === on); }).join('') + '</span>';
  }
  function paged(list, size, key) {
    var sz = u.pgSize || 20;
    if (u.pgKey !== key) { u.pgKey = key; u.page = 1; }
    var pages = Math.max(1, Math.ceil(list.length / sz)); u.page = Math.min(u.page, pages);
    var nums = '';
    for (var i = 1; i <= pages; i++) nums += '<button type="button" class="s2pn' + (i === u.page ? ' on' : '') + '" data-act="s2:pg" data-v="' + (i - u.page) + '"' + (i === u.page ? ' aria-current="page"' : '') + ' aria-label="Trang ' + i + '">' + i + '</button>';
    var opts = [20, 50, 100].map(function (n) { return '<option value="' + n + '"' + (n === sz ? ' selected' : '') + '>' + n + ' / trang</option>'; }).join('');
    var bar = !list.length ? '' : '<nav class="s2pager" aria-label="Phân trang"><span class="hint s2pt">' + list.length + ' mục</span><span class="s2pnums"><button type="button" class="s2pn" data-act="s2:pg" data-v="-1" aria-label="Trang trước"' + (u.page <= 1 ? ' disabled' : '') + '>‹</button>' + nums + '<button type="button" class="s2pn" data-act="s2:pg" data-v="1" aria-label="Trang sau"' + (u.page >= pages ? ' disabled' : '') + '>›</button></span><select class="s2psz" data-sact="pgsize" aria-label="Số mục mỗi trang">' + opts + '</select></nav>';
    return { items: list.slice((u.page - 1) * sz, u.page * sz), bar: bar };
  }
  function linkSeg(items, on, base) {
    return seg(items, on, function (i, o) { return '<a role="radio" aria-checked="' + o + '" class="segb ' + (o ? 'on' : '') + '" href="' + base(i[0]) + '">' + i[1] + '</a>'; });
  }
  function actSeg(items, on, act, k) {
    return seg(items, on, function (i, o) { return '<button type="button" role="radio" aria-checked="' + o + '" class="' + (o ? 'on' : '') + '" data-act="s2:' + act + '" data-k="' + (k || '') + '" data-v="' + i[0] + '">' + i[1] + '</button>'; });
  }

  // ── Điều hướng chính ──
  function route(p, q, api) {
    A = api;
    var s = p[1];
    if (s === 'mock-tests') return { active: 'mock-tests', html: hub(q) };
    if (s === 'listening' || s === 'reading') {
      var skill = s === 'listening' ? 'L' : 'R';
      if (p[3] === 'result') return { active: 'mock-tests', html: result(skill, p[2], q) };
      return { full: true, html: take(skill, p[2], q, false) };
    }
    if (s === 'exam') {
      if (p[2] === 'run' && p[4] === 'review') return { active: 'mock-tests', html: examReview() };
      if (p[2] === 'run') return { full: true, html: q.wait ? examWait() : take('R', 'm1t1', q, true) };
      return { active: 'mock-tests', html: examSelect() };
    }
    if (s === 'error-log') return { active: 'error-log', html: errorLog(q) };
    if (s === 'tools') return { active: 'tools', html: tools() };
    return null;
  }

  // ═══ F1 · Danh sách đề ═══
  // "Xem theo" (Tất cả · Chủ đề · Dạng · Lịch sử) cùng hàng với tab kỹ năng; "Chế độ thi" là nút ở dòng tiêu đề
  function hubNav(on) {
    var items = [['mock', 'Tất cả', '#/ielts/mock-tests'], ['topic', 'Theo chủ đề', '#/ielts/mock-tests?view=topic'], ['type', 'Theo dạng đề', '#/ielts/mock-tests?view=type'], ['history', 'Lịch sử', '#/ielts/mock-tests?view=history']];
    return '<nav class="seg s2hubnav" aria-label="Xem theo"><span class="hint s2viewby">Xem theo</span>' + items.map(function (i) { return '<a class="segb ' + (i[0] === on ? 'on' : '') + '"' + (i[0] === on ? ' aria-current="page"' : '') + ' href="' + i[2] + '">' + i[1] + '</a>'; }).join('') + '</nav>';
  }
  var EXAM_BTN = '<a class="btn pri sm" href="#/ielts/exam">Chế độ thi</a>';
  function tabKind(q) { return q.tab === 'listening' ? 'L' : q.tab === 'writing' ? 'W' : q.tab === 'speaking' ? 'S' : 'R'; }
  function hub(q) {
    var kind = tabKind(q), tab = q.tab || 'reading', st = A.S.s2;
    var acts = EXAM_BTN;
    var title = 'Đề thi thử';
    if (q.view === 'history') return page('Lịch sử làm bài', acts, '<div class="s2bar"><span></span>' + hubNav('history') + '</div>' + historyView());
    if (q.view === 'topic') return page('Luyện theo chủ đề', acts, '<div class="s2bar"><span></span>' + hubNav('topic') + '</div>' + topicView());
    if (q.view === 'type') return page('Luyện theo dạng đề', acts, '<div class="s2bar"><span></span>' + hubNav('type') + '</div>' + typeView(kind === 'L' ? 'L' : 'R'));
    var tabs = linkSeg([['reading', 'Reading'], ['listening', 'Listening'], ['writing', 'Writing'], ['speaking', 'Speaking']], tab, function (k) { return '#/ielts/mock-tests?tab=' + k; });
    if (kind === 'W' || kind === 'S') {
      return page(title, acts, '<div class="s2bar">' + tabs + hubNav('mock') + '</div><div class="card s2soon"><div class="soon">' + ic('hammer', 40) + '<h2>' + SK[kind] + '</h2><p class="big">Sắp có</p><p class="desc">Tính năng này đang được xây dựng.</p></div></div>');
    }
    var mod = st.module || A.S.settings.module;
    var tkind = kind === 'L' ? 'L' : (mod === 'general' ? 'G' : 'R');
    var tests = T.TESTS(tkind), p = st.progress, dues = '';
    // Đang làm dở
    var prog = p && p.skill === kind
      ? '<div class="s2prog"><div><b>' + SK[p.skill] + ' · ' + (T.SETS[p.skill][0][0]) + ' · Test ' + p.test.slice(-1) + '</b><span class="hint">Đã làm ' + p.done + '/' + p.total + ' câu</span></div>' +
        '<div class="s2pa"><a class="btn pri sm" href="#/ielts/' + (kind === 'L' ? 'listening' : 'reading') + '/m1t1">Tiếp tục</a><a class="btn out sm" href="#/ielts/mock-tests?tab=' + tab + '&redo=1">Làm lại</a></div></div>'
      : '';
    var cardProg = prog ? '<section class="card s2c"><div class="s2ch"><h2>Đang làm dở</h2></div><div class="s2cb">' + prog + '</div></section>' : '';
    var rand = '<a class="btn out sm" href="#/ielts/mock-tests?tab=' + tab + '&scope=' + tests[tests.length > 1 ? 1 : 0].id + '">Đề ngẫu nhiên</a>';
    var modLine = kind === 'R' ? '<p class="hint s2modline"><b>' + (mod === 'general' ? 'General' : 'Academic') + '</b> · <button type="button" class="lnk" data-act="s2:module" data-v="' + (mod === 'general' ? 'academic' : 'general') + '">Đổi sang ' + (mod === 'general' ? 'Academic' : 'General') + '</button></p>' : '<span></span>';
    var srcs = (T.SETS[tkind] || []);
    var cnt = tests.length, src = srcs.some(function (x) { return x[0] === u.src; }) ? u.src : 'all';
    var filt = '<div class="s2chips" role="group" aria-label="Nguồn đề"><button type="button" class="fchip' + (src === 'all' ? ' on' : '') + '" data-act="s2:src" data-v="all">Tất cả (' + cnt + ')</button>' + srcs.map(function (x) { return '<button type="button" class="fchip' + (src === x[0] ? ' on' : '') + '" data-act="s2:src" data-v="' + x[0] + '">' + x[0] + ' (' + x[1] + ')</button>'; }).join('') + '</div>';
    var pgT = paged(tests.filter(function (t) { return src === 'all' || t.set === src; }), 6, 'tests:' + tab + mod + src);
    var cards = pgT.items.map(function (t) {
      var done = (st.practiced[kind + ':' + t.id] || []);
      var lab = p && p.skill === kind && t.id === p.test ? chip('Đang làm dở', 'warn') : done.length ? chip('Đã luyện ' + done.length + '/' + (kind === 'L' ? 4 : 3) + ' phần', 'ok') : chip('Mới', 'new');
      return '<a class="card s2test" href="#/ielts/mock-tests?tab=' + tab + '&scope=' + t.id + '"><span class="s2tk sk' + kind + '">' + (kind === 'L' ? ic('Chính tả', 18) : ic('book', 18)) + '</span>' +
        '<div class="s2tb"><b>' + t.set + ' · Test ' + t.n + '</b><span class="hint">' + (kind === 'L' ? '40 câu · 32 phút' : '40 câu · 60 phút') + '</span><span class="hint">' + t.topic + '</span>' + lab + '</div></a>';
    }).join('');
    return page(title, acts, '<div class="s2bar">' + tabs + hubNav('mock') + '</div><div class="s2bar">' + modLine + rand + '</div>' + cardProg + filt + '<div class="s2grid3">' + cards + '</div>' + pgT.bar);
  }
  function topicView() {
    var pgP = paged(T.TOPICS.map(function (n, i) { return [n, i]; }), 6, 'topic');
    return '<div class="s2grid3">' + pgP.items.map(function (x) { var n = x[0], i = x[1];
      return '<div class="card s2test"><div class="s2tb"><b>' + n + '</b><span class="hint">' + (3 + (i * 5) % 7) + ' Part Nghe · ' + (2 + (i * 3) % 5) + ' Passage Đọc</span></div>' +
        '<div class="s2pa"><a class="btn out sm" href="#/ielts/listening/m1t1?parts=' + (1 + i % 4) + '&feedback=end">Nghe</a><a class="btn out sm" href="#/ielts/reading/m1t1?parts=' + (1 + i % 3) + '&feedback=end">Đọc</a></div></div>';
    }).join('') + '</div>' + pgP.bar;
  }
  function typeView(k) {
    var pgY = paged(T.TYPES[k], 7, 'type' + k);
    var rows = pgY.items.map(function (x) {
      return '<div class="s2trow"><b>' + x[0] + '</b><span class="s2pct"><i style="width:' + x[1] * 3 + '%"></i></span><span class="num">' + x[1] + '%</span><a class="btn out sm" href="#/' + 'ielts/' + (k === 'L' ? 'listening' : 'reading') + '/m1t1?parts=1&feedback=instant">Luyện</a></div>';
    }).join('');
    return '<div class="s2bar">' + linkSeg([['R', 'Reading (14 dạng)'], ['L', 'Listening (10 dạng)']], k, function (v) { return '#/ielts/mock-tests?view=type' + (v === 'L' ? '&tab=listening' : ''); }) + '</div><section class="card s2c"><div class="s2cb">' + rows + '</div></section>' + pgY.bar;
  }
  function historyView() {
    var f = u.hf, list = T.ATTEMPTS.filter(function (a) {
      if (f === 'exam') return a.mode === 'exam'; if (f === 'full') return a.mode === 'full'; if (f === 'part') return a.mode === 'part'; if (f === 'entry') return false; return true;
    }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var filter = actSeg([['all', 'Tất cả'], ['exam', 'Chế độ thi'], ['full', 'Đề đầy đủ'], ['part', 'Luyện phần'], ['entry', 'Đầu vào']], f, 'hf');
    var pgH = paged(list, 6, 'hist' + f);
    var cards = pgH.items.map(function (a) {
      var mode = a.mode === 'exam' ? 'Chế độ thi' : a.mode === 'full' ? 'Đề đầy đủ' : 'Luyện phần';
      var res = a.band != null ? 'Band ' + fb(a.band) : (a.peeked ? 'Điểm thô (đã xem đáp án)' : a.score + '/' + a.total);
      return '<div class="card s2hist"><div class="s2tb"><span class="hint">' + dmy(a.date) + ' · ' + SK[a.skill] + ' · ' + mode + '</span><b>Bộ mẫu 1 · Test 1</b>' +
        '<span class="hint">Điểm ' + a.score + '/' + a.total + ' · ' + res + ' · ' + a.time + '</span></div><a class="btn out sm" href="#/ielts/' + (a.skill === 'L' ? 'listening' : 'reading') + '/m1t1/result?attempt=' + (a.id === 'e1l' ? 'a1' : a.id) + '">Xem lại →</a></div>';
    }).join('');
    return '<div class="s2bar">' + filter + '</div>' + (cards ? '<div class="s2list">' + cards + '</div>' + pgH.bar : '<div class="card s2empty"><p>Chưa có bài nào. Làm một đề để bắt đầu.</p><a class="btn pri" href="#/ielts/mock-tests">Đề thi thử</a></div>');
  }

  // ═══ Hộp thoại (overlay) ═══
  function overlay(api) {
    A = api; var r = A.parse(), q = r.q, p = r.parts;
    if (p[0] !== 'ielts') return '';
    if (p[1] === 'mock-tests' && q.scope) return scopeDlg(q);
    if (p[1] === 'mock-tests' && q.redo) return dlg('Làm lại đề này từ đầu?', '<p class="desc">Bài làm dở sẽ bị xoá, không hoàn tác.</p><div class="s2dact"><button type="button" class="btn out" data-act="s2:close">Giữ bài làm</button><button type="button" class="btn dng" data-act="s2:redoyes">Xoá &amp; làm lại</button></div>');
    if ((p[1] === 'listening' || p[1] === 'reading') && p[3] !== 'result' && (q.grid === '1' || (u.take && u.take.grid))) { return gridSheet(takeState(p[1] === 'listening' ? 'L' : 'R', p[2], q, false), !!q.big); }
    if ((p[1] === 'listening' || p[1] === 'reading') && q.ask === 'submit') {
      var left = 40 - (u.take ? Object.keys(u.take.ans).length : 14);
      return dlg('Nộp bài?', '<p class="desc">Nộp bài khi còn <b>' + left + '</b> câu chưa trả lời? Câu trống tính sai, không sửa được sau khi nộp.</p>' + (u.take && flaggedList(u.take).length ? '<p class="desc s2fln">Bạn còn ' + flaggedList(u.take).length + ' câu đánh dấu xem lại: ' + flaggedList(u.take).join(', ') + '</p>' : '') + '<div class="s2dact"><button type="button" class="btn out" data-act="s2:close">Tiếp tục làm</button><button type="button" class="btn pri" data-act="s2:submityes">Vẫn nộp</button></div>');
    }
    if ((p[1] === 'listening' || p[1] === 'reading') && q.ask === 'exit') {
      return dlg('Rời khỏi bài thi này?', '<p class="desc">Bài dở sẽ không được chấm, bạn có thể làm tiếp sau.</p><div class="s2dact"><button type="button" class="btn out" data-act="s2:close">Ở lại</button><button type="button" class="btn dng" data-act="s2:exityes">Thoát</button></div>');
    }
    return '';
  }
  function scopeDlg(q) {
    var kind = tabKind(q), id = q.scope, n = kind === 'L' ? 4 : 3, sc = u.scope;
    if (!sc || sc.id !== id) sc = u.scope = { id: id, mode: 'full', parts: [], fb: 'instant' };
    var done = A.S.s2.practiced[kind + ':' + id] || [];
    var parts = '';
    for (var i = 1; i <= n; i++) {
      var rg = kind === 'L' ? 'Q' + (i * 10 - 9) + '–' + i * 10 : (i === 1 ? 'Q1–13' : i === 2 ? 'Q14–26' : 'Q27–40');
      var on = sc.parts.indexOf(i) >= 0;
      parts += '<button type="button" role="checkbox" aria-checked="' + on + '" class="s2part ' + (on ? 'on' : '') + '" data-act="s2:scopepart" data-v="' + i + '"><span class="s2ck">' + (on ? ic('check', 14) : '') + '</span><span><b>' + (kind === 'L' ? 'Part ' : 'Passage ') + i + '</b><small>' + rg + '</small></span>' + (done.indexOf(i) >= 0 ? '<em>✓ Đã luyện</em>' : '') + '</button>';
    }
    var full = sc.mode === 'full';
    var body = '<div class="s2opt2"><button type="button" role="radio" aria-checked="' + full + '" class="s2radio ' + (full ? 'on' : '') + '" data-act="s2:scopemode" data-v="full"><b>Cả đề</b><small>40 câu · ' + (kind === 'L' ? '32' : '60') + ' phút · tính vào band</small></button>' +
      '<button type="button" role="radio" aria-checked="' + !full + '" class="s2radio ' + (!full ? 'on' : '') + '" data-act="s2:scopemode" data-v="parts"><b>Luyện từng phần</b><small>Chọn 1 hoặc nhiều phần · không tính band</small></button></div>';
    if (!full) {
      body += '<div class="s2parts">' + parts + '</div><p class="hint">Lưu là bài luyện, không tính band.</p>' +
        '<p class="name" style="margin-top:12px">Cách kiểm tra</p>' + actSeg([['instant', 'Kiểm tra khi làm'], ['end', 'Làm hết rồi kiểm tra']], sc.fb, 'scopefb');
    }
    var go = full ? '/ielts/' + (kind === 'L' ? 'listening' : 'reading') + '/' + id : '/ielts/' + (kind === 'L' ? 'listening' : 'reading') + '/' + id + '?parts=' + (sc.parts.sort().join(',') || '1') + '&feedback=' + sc.fb;
    var cnt = full ? 40 : sc.parts.length * (kind === 'L' ? 10 : 13);
    body += '<div class="s2dact"><button type="button" class="btn out" data-act="s2:close">Huỷ</button><a class="btn pri' + (!full && !sc.parts.length ? ' dis' : '') + '" href="' + (!full && !sc.parts.length ? '#' + A.parse().path + '?tab=' + (q.tab || 'reading') + '&scope=' + id : '#' + go) + '">' + (full ? 'Bắt đầu đề đầy đủ' : 'Luyện ' + sc.parts.length + ' phần · ' + cnt + ' câu') + '</a></div>';
    return dlg('Bộ mẫu 1 · Test ' + id.slice(-1), body);
  }

  // ═══ F2 + F3 · Làm bài ═══
  // Thanh số câu theo phần (F2): chỉ hiện câu của phần đang mở; phần khác thu thành chip
  function gridModel(st, big) {
    var ps = [], i, p, nums, n;
    if (big) {
      for (p = 1; p <= 12; p++) { nums = []; for (i = 1; i <= 10; i++) { n = (p - 1) * 10 + i; nums.push({ n: n, k: n, done: n <= 24 || n % 9 === 0, flag: n === 8 || n === 58 || n === 97 }); } ps.push({ n: p, lo: (p - 1) * 10 + 1, hi: p * 10, nums: nums }); }
      return ps;
    }
    st.parts.forEach(function (pn) {
      nums = [];
      flat(st.skill).forEach(function (o) {
        if (o.part !== pn) return;
        (o.q.pair || [o.q.n]).forEach(function (nn) { nums.push({ n: nn, k: qid(o.q), done: isAnswered(st, qid(o.q)), flag: !!st.flags[qid(o.q)] }); });
      });
      ps.push({ n: pn, lo: nums[0].n, hi: nums[nums.length - 1].n, nums: nums });
    });
    return ps;
  }
  function numBtn(x, partN, cur, next) {
    return '<button type="button" class="s2num' + (x.done ? ' done' : '') + (cur ? ' cur' : '') + (next ? ' next' : '') + (x.flag ? ' flag' : '') + '" data-act="s2:jump" data-n="' + x.n + '" data-part="' + partN + '" aria-label="Câu ' + x.n + (x.flag ? ', đã đánh dấu' : '') + '">' + x.n + '</button>';
  }
  function gridBar(st, big) {
    var ps = gridModel(st, big), cur = big ? st.bigPart : st.part, lab = st.skill === 'L' ? 'Part ' : 'Passage ';
    var cp = ps.filter(function (p) { return p.n === cur; })[0] || ps[0], flagged = 0;
    var nxt = cp.nums.filter(function (x) { return !x.done; })[0];
    ps.forEach(function (p) { p.nums.forEach(function (x) { if (x.flag) flagged++; }); });
    var others = ps.filter(function (p) { return p !== cp; }).map(function (p) {
      var d = p.nums.filter(function (x) { return x.done; }).length;
      return '<button type="button" class="s2gchip' + (d === p.nums.length ? ' full' : '') + '" data-act="s2:gpart" data-to="' + p.n + '">' + lab + p.n + ' · ' + d + '/' + p.nums.length + '</button>';
    }).join('');
    return '<footer class="s2gridbar" aria-label="Thanh số câu"><div class="s2grow">' +
      '<div class="s2gnav"><button type="button" class="s2gb" data-act="s2:gpart" data-d="-1" aria-label="Phần trước">' + ic('chevl', 16) + '</button><b>' + lab + cp.n + ' · ' + cp.lo + '–' + cp.hi + '</b><button type="button" class="s2gb" data-act="s2:gpart" data-d="1" aria-label="Phần sau">' + ic('chev', 16) + '</button></div>' +
      '<div class="s2gnums">' + cp.nums.map(function (x) { return numBtn(x, cp.n, true, x === nxt); }).join('') + '</div>' +
      '<div class="s2gact"><button type="button" class="btn out sm s2gflag" data-act="s2:flagnext"' + (flagged ? '' : ' disabled') + ' title="Nhảy tới câu bạn đã đánh dấu">' + ic('flag', 14) + '<span><span class="s2lbl">Đã đánh dấu </span>' + flagged + '</span></button>' +
      '<button type="button" class="btn out sm" data-act="s2:gridall"><span class="s2lbl">Xem tất cả</span><span class="s2m">Tất cả</span></button></div></div>' +
      (others ? '<div class="s2gother" aria-label="Các phần khác">' + others + '</div>' : '') + '</footer>';
  }
  function gridSheet(st, big) {
    var ps = gridModel(st, big), lab = st.skill === 'L' ? 'Part ' : 'Passage ', tot = 0, dn = 0, fl = 0;
    var body = ps.map(function (p) {
      p.nums.forEach(function (x) { tot++; if (x.done) dn++; if (x.flag) fl++; });
      return '<div class="s2gs"><b>' + lab + p.n + ' · ' + p.lo + '–' + p.hi + '</b><div class="s2gnums">' + p.nums.map(function (x) { return numBtn(x, p.n, false); }).join('') + '</div></div>';
    }).join('');
    return dlg('Tất cả câu hỏi', '<p class="hint">Đã làm ' + dn + '/' + tot + ' · Đã đánh dấu ' + fl + '</p><div class="s2gall">' + body + '</div>');
  }
  function flaggedList(st) {
    return gridModel(st, false).reduce(function (a, p) { return a.concat(p.nums.filter(function (x) { return x.flag; }).map(function (x) { return x.n; })); }, []);
  }

  var CLOCK = { Lfull: ['32:00', '24:18'], Rfull: ['60:00', '46:05'], practice: ['00:00', '04:12'], exam: ['60:00', '41:10'] };
  function takeState(skill, id, q, exam) {
    var key = [skill, id, q.parts || '', q.feedback || '', exam ? 'x' : '', q.big || ''].join('|');
    if (!u.take || u.take.key !== key) {
      var all = flat(skill), pre = q.feedback === 'instant' ? 3 : 14, ans = {}, got = 0;
      all.forEach(function (o) { if (got >= pre) return; ans[qid(o.q)] = o.q.kind === 'choice2' ? o.q.ans.split(',') : o.q.ans; got += o.q.pair ? 2 : 1; });
      var np = content(skill).parts.length, parts = q.parts ? q.parts.split(',').map(Number) : (function () { var r = []; for (var i = 1; i <= np; i++) r.push(i); return r; })();
      u.take = { key: key, skill: skill, id: id, exam: !!exam, ans: ans, flags: { 5: true }, part: parts[0], parts: parts, practice: !!q.parts, fb: q.feedback || '', checked: {}, script: true, tab: 'passage', sel: null, hl: { B: skill === 'R' }, expl: null, note: false, grid: false, bigPart: 3 };
    }
    return u.take;
  }
  function isAnswered(st, k) { var v = st.ans[k]; return v != null && v !== '' && !(Array.isArray(v) && !v.length); }
  function isCorrect(q, v) {
    if (v == null || v === '') return false;
    if (q.kind === 'choice2') return Array.isArray(v) && v.slice().sort().join(',') === q.ans;
    var norm = function (s) { return String(s).trim().toLowerCase().replace(/^[\W_]+|[\W_]+$/g, ''); };
    return [q.ans].concat(q.alt || []).some(function (a) { return norm(a) === norm(v); });
  }
  function counts(st) {
    var all = flat(st.skill), n = 0, tot = 0;
    all.forEach(function (o) { if (st.parts.indexOf(o.part) < 0) return; var c = o.q.pair ? 2 : 1; tot += c; if (isAnswered(st, qid(o.q))) n += c; });
    return [n, tot];
  }
  function qCtl(q, st, locked) {
    var k = qid(q), v = st.ans[k], dis = locked ? ' disabled' : '';
    var L = 'ABCDEF';
    if (q.kind === 'input') return '<input class="inp s2in" data-s2q="' + k + '" value="' + esc(v || '') + '" placeholder="Nhập đáp án" aria-label="Câu ' + q.n + '"' + dis + '>';
    if (q.kind === 'choice' || q.kind === 'choice2') {
      return '<div class="s2opts">' + q.opts.map(function (o, i) {
        var on = q.kind === 'choice' ? v === L[i] : Array.isArray(v) && v.indexOf(L[i]) >= 0;
        return '<button type="button" class="s2opt ' + (on ? 'on' : '') + '" data-act="s2:ans" data-q="' + k + '" data-v="' + L[i] + '" data-multi="' + (q.kind === 'choice2' ? 1 : '') + '"' + dis + '><b>' + L[i] + '</b><span>' + esc(o) + '</span></button>';
      }).join('') + '</div>';
    }
    var opts = q.kind === 'tfng' ? (q.yn ? ['YES', 'NO', 'NOT GIVEN'] : ['TRUE', 'FALSE', 'NOT GIVEN']) : q.opts;
    return '<div class="s2lts">' + opts.map(function (o) { return '<button type="button" class="s2lt ' + (v === o ? 'on' : '') + (q.kind === 'tfng' ? ' wide' : '') + '" data-act="s2:ans" data-q="' + k + '" data-v="' + o + '"' + dis + '>' + o + '</button>'; }).join('') + '</div>';
  }
  function qBlock(o, st) {
    var q = o.q, k = qid(q), chk = st.checked[k], ok = chk && isCorrect(q, st.ans[k]);
    var fbk = chk ? '<div class="s2fb ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? '✓ Đúng' : '✗ Chưa đúng · Đáp án: ' + esc(ansText(q, q.kind === 'choice2' ? q.ans : q.ans))) + '</b><p><em>Vì sao:</em> ' + esc(q.loc) + '</p></div>' : '';
    return '<div class="s2q' + (chk ? (ok ? ' ok' : ' bad') : '') + (st.flags[k] ? ' flagged' : '') + '" id="q' + k + '"><span class="s2n">' + q.n + '</span><div class="s2qb"><p class="s2qt">' + esc(q.text) + '</p>' + qCtl(q, st, !!chk) + fbk + '</div>' +
      '<button type="button" class="s2flag' + (st.flags[k] ? ' on' : '') + '" data-act="s2:flag" data-q="' + k + '" aria-pressed="' + !!st.flags[k] + '" aria-label="Đánh dấu câu ' + q.n + ' để xem lại" title="Đánh dấu để xem lại"><span class="s2fi">' + ic('flag', 16) + '</span><small>' + (st.flags[k] ? 'Đã đánh dấu' : 'Đánh dấu') + '</small></button></div>';
  }
  function take(skill, id, q, exam) {
    var st = takeState(skill, id, q, exam), c = content(skill), part = c.parts[st.part - 1], cs = counts(st);
    var clk = exam ? CLOCK.exam : st.practice ? CLOCK.practice : skill === 'L' ? CLOCK.Lfull : CLOCK.Rfull;
    var timeTxt = st.practice ? clk[1] + ' · mục tiêu ' + (skill === 'R' ? '20:00' : '08:00') : clk[1];
    var tabs = st.parts.map(function (n) {
      var p = c.parts[n - 1];
      return '<button type="button" class="s2ptab sk' + skill + (n === st.part ? ' on' : '') + '" data-act="s2:part" data-v="' + n + '">' + (skill === 'L' ? 'Part ' : 'Passage ') + n + '<small>' + (skill === 'R' ? 'Câu ' + p.range[0] + '–' + p.range[1] : '') + '</small></button>';
    }).join('');
    var hdr = '<header class="s2th' + (exam ? ' exam' : '') + '">' +
      (exam ? '<a class="s2x" href="#/ielts/mock-tests" aria-label="Thoát">' + ic('x', 18) + '<span>Thoát</span></a><span class="s2tt">Phần 2/2 · Reading</span><span class="s2badge">CHẾ ĐỘ THI</span>'
        : '<a class="s2x" href="#' + pathNoDlg() + (q.parts ? '?parts=' + q.parts + '&feedback=' + (q.feedback || 'end') + '&' : '?') + 'ask=exit" aria-label="Thoát">' + ic('chevl', 18) + '<span>Thoát</span></a><span class="s2tt">' + c.title + '</span>') +
      '<nav class="s2ptabs" aria-label="Phần">' + tabs + '</nav>' +
      '<span class="s2clock" aria-label="Thời gian">' + ic('clock', 16) + '<b>' + timeTxt + '</b></span>' +
      (exam ? '' : '<button type="button" class="btn out sm s2hb" data-act="s2:hlmode">' + ic('highlighter', 16) + '<span>Tô sáng</span></button><button type="button" class="btn out sm s2hb" data-act="s2:note">' + ic('note', 16) + '<span>Ghi chú</span></button>') +
      '<span class="s2cnt" id="s2cnt">' + cs[0] + '/' + cs[1] + '</span>' +
      '<button type="button" class="btn pri sm" data-act="s2:submit">' + (exam ? 'Nộp phần thi' : st.practice ? 'Hoàn thành' : 'Nộp bài') + '</button></header>';
    var qs = '';
    part.items.forEach(function (it) { qs += '<h3 class="s2head">' + esc(it.head) + '</h3>' + (it.map ? '<div class="s2map" role="img" aria-label="Sơ đồ tầng trệt"><svg viewBox="0 0 320 150"><rect x="6" y="6" width="308" height="138" rx="6"/><g class="lab"><text x="30" y="40">A</text><text x="120" y="40">B</text><text x="210" y="40">C</text><text x="285" y="40">D</text><text x="30" y="120">E</text><text x="120" y="120">F</text><text x="210" y="120">G</text><text x="285" y="120">H</text></g></svg></div>' : '') + it.qs.map(function (qq) { return qBlock({ q: qq }, st); }).join(''); });
    if (st.fb === 'instant') qs += '<div class="s2chk"><button type="button" class="btn pri" data-act="s2:check">Kiểm tra Part ' + st.part + '</button></div>';
    var noteBox = st.note ? '<div class="card s2note"><label class="name" for="s2n">Ghi chú của bạn</label><textarea id="s2n" class="inp" rows="3" placeholder="Viết nhanh ý cần nhớ…"></textarea></div>' : '';
    var left, tabsRow = '';
    if (skill === 'L') {
      var sc = part.script.map(function (l) { return '<p><b>' + l[0] + ':</b> ' + esc(l[1]) + '</p>'; }).join('');
      left = '<div class="card s2audio"><div class="s2play"><button type="button" class="s2pb" data-act="s2:play" aria-label="Phát">' + ic('play', 20) + '</button><div class="s2track"><i style="width:34%"></i></div><span class="num">02:34 / 07:30</span></div><p class="hint">Đang phát Part ' + st.part + ' · bạn có thể nghe lại</p>' +
        (exam ? '' : '<button type="button" class="lnkbtn" data-act="s2:script">' + (st.script ? 'Ẩn lời thoại' : 'Hiện lời thoại') + '</button>') + '</div>' +
        (st.script && !exam ? '<div class="card s2script"><b>Lời thoại · Part ' + st.part + '</b>' + sc + '<p class="hint">Đề mẫu chưa có file âm thanh: trình duyệt đọc lời thoại, mỗi người một giọng.</p></div>' : '');
    } else {
      tabsRow = '<div class="s2mtabs">' + actSeg([['passage', 'Bài đọc'], ['questions', 'Câu hỏi']], st.tab, 'tabset') + '</div>';
      left = '<article class="s2pass"><p class="hint">READING PASSAGE ' + st.part + '</p><h2>' + esc(part.name) + '</h2>' + part.paras.map(function (pp) {
        var sel = st.sel === pp[0];
        return '<div class="s2para' + (st.hl[pp[0]] ? ' hl' : '') + (sel ? ' sel' : '') + '" id="p' + pp[0] + '" data-act="s2:sel" data-p="' + pp[0] + '"><b class="s2pl">' + pp[0] + '</b><p>' + esc(pp[1]) + '</p>' +
          (sel && !exam ? '<div class="s2float" role="toolbar"><button type="button" data-act="s2:hl" data-p="' + pp[0] + '">' + ic('highlighter', 14) + 'Tô sáng</button><button type="button" data-act="s2:expl" data-p="' + pp[0] + '">' + ic('Gia sư AI', 14) + 'Giải thích</button></div>' : '') +
          (st.expl === pp[0] && !exam ? '<div class="s2expl"><b>Giải thích</b><p>Viết lại dễ hơn: Hải ly từng bị săn bắt đến mức biến mất ở nhiều nơi.</p><p>Dịch: Đoạn này nói về nguyên nhân hải ly biến mất khỏi nhiều con sông.</p></div>' : '') + '</div>';
      }).join('') + '<p class="hint s2legend">○ Đã trả lời · ▬ Tô sáng · ● Đã gắn cờ</p></article>';
    }
    var grid = gridBar(st, !!q.big);
    return '<div class="s2take sk-' + skill + ' tab-' + st.tab + '">' + hdr + tabsRow + '<div class="s2body"><section class="s2left">' + left + '</section><section class="s2right">' + noteBox + (q.big ? '<p class="hint s2bignote">Đề mẫu 120 câu: chỉ để xem thanh số câu. Câu hỏi bên dưới là của đề mẫu 40 câu.</p>' : '') + qs + '</section></div>' + grid + '</div>';
  }

  // ═══ F5 · Kết quả ═══
  function result(skill, id, q) {
    var a = attempt(q.attempt || (skill === 'L' ? 'a1' : 'a4'));
    if (!a || a.skill !== skill) return page('Kết quả', '', '<div class="card s2empty"><p>Không tìm thấy bài làm.</p><a class="btn pri" href="#/ielts/mock-tests">Về danh sách đề</a></div>');
    var all = flat(skill), full = a.mode === 'full' || a.mode === 'exam', c = content(skill);
    var inScope = all.filter(function (o) { return full || (a.parts || []).indexOf(o.part) >= 0; });
    var partScore = c.parts.map(function (p) {
      var qs = inScope.filter(function (o) { return o.part === p.n; }); if (!qs.length) return null;
      var tot = qs.reduce(function (s, o) { return s + (o.q.pair ? 2 : 1); }, 0), bad = qs.filter(function (o) { return !isRight(a, o.q); }).length;
      return { n: p.n, ok: tot - bad, tot: tot };
    }).filter(Boolean);
    var kind = skill === 'L' ? 'L' : (a.module === 'general' ? 'G' : 'A');
    var head;
    if (full && a.band != null) {
      head = '<div class="s2band sk' + skill + '"><small>BAND</small><b>' + fb(a.band) + '</b></div><div class="s2sc"><b class="num">' + a.score + '/' + a.total + '</b><span class="chip">' + T.CEFR(a.band) + ' · ' + bandDesc(a.band) + '</span><span class="chip ok">+' + a.xp + ' XP</span><span class="hint">Thời gian ' + a.time + '</span></div>';
    } else if (full) {
      head = '<div class="s2band sk' + skill + '"><small>BAND</small><b>—</b></div><div class="s2sc"><b class="num">' + a.score + '/' + a.total + '</b><span class="chip warn">band đang chờ</span><span class="hint">Bạn đã xem đáp án đề này trong 24 giờ qua — chỉ có điểm thô, không tính band, không cộng XP.</span></div>';
    } else {
      var goal = (skill === 'R' ? 1200 : 480) * a.parts.length, spent = 17 * 60 + 40, diff = goal - spent;
      head = '<div class="s2band sk' + skill + '"><small>ĐIỂM</small><b>' + a.score + '/' + a.total + '</b></div><div class="s2sc"><span class="chip">Luyện phần · không tính band</span><span class="chip ok">+' + a.xp + ' XP</span><span class="hint">Thời gian ' + a.time + (skill === 'R' ? ' · mục tiêu ' + mmss(goal) + ' · nhanh hơn ' + mmss(diff) : '') + '</span></div>';
    }
    var chips = '<div class="s2parts2">' + partScore.map(function (p) { return '<span class="s2ps"><small>' + (skill === 'L' ? 'PART ' : 'PASSAGE ') + p.n + '</small><b>' + p.ok + '/' + p.tot + '</b></span>'; }).join('') + '</div>';
    // dạng yếu
    var byT = {}, totT = {};
    inScope.forEach(function (o) { var t = o.q.type; totT[t] = (totT[t] || 0) + 1; if (!isRight(a, o.q)) byT[t] = (byT[t] || 0) + 1; });
    var weak = Object.keys(byT).sort(function (x, y) { return byT[y] - byT[x]; })[0];
    var weakCard = weak ? '<section class="card s2c"><div class="s2ch"><h2>Dạng câu yếu</h2></div><div class="s2cb s2weak"><p>Sai <b>' + byT[weak] + '/' + totT[weak] + '</b> câu <b>' + weak + '</b></p><button type="button" class="btn out sm" disabled title="Sắp có">Hỏi Gia sư AI · Sắp có</button></div></section>' : '';
    var low = partScore.slice().sort(function (x, y) { return x.ok / x.tot - y.ok / y.tot || y.n - x.n; })[0];
    var again = full && low ? '<section class="card s2c"><div class="s2ch"><h2>Làm lại phần này ngay</h2></div><div class="s2cb s2again"><p>' + (skill === 'L' ? 'Part ' : 'Passage ') + low.n + ' có điểm thấp nhất (' + low.ok + '/' + low.tot + '). ~' + (skill === 'L' ? '10' : '20') + ' phút, không tính điểm.</p><div class="s2pa"><a class="btn pri sm" href="#/ielts/' + (skill === 'L' ? 'listening' : 'reading') + '/' + id + '?parts=' + low.n + '&feedback=end">Làm ngay</a><button type="button" class="btn out sm" disabled title="Có từ Sprint 5">Để mai</button></div></div></section>' : '';
    // xem lại
    var showParts = partScore.map(function (p) { return p.n; });
    var rp = showParts.indexOf(u.resultPart) >= 0 ? u.resultPart : showParts[0];
    var ptabs = actSeg(showParts.map(function (n) { return [n, (skill === 'L' ? 'Part ' : 'Passage ') + n]; }), rp, 'rp');
    var rows = inScope.filter(function (o) { return o.part === rp && (u.resultFilter === 'all' || !isRight(a, o.q)); }).map(function (o) { return reviewRow(a, o, skill); }).join('') || '<p class="desc">Không có câu sai trong phần này.</p>';
    var rev = '<section class="card s2c"><div class="s2ch"><h2>Xem lại câu hỏi</h2><div class="s2fl">' + actSeg([['all', 'Tất cả'], ['bad', 'Sai']], u.resultFilter, 'rf') + '</div></div><div class="s2cb"><div class="s2bar">' + ptabs + '</div>' + rows + '</div></section>';
    var title = (skill === 'L' ? 'Kết quả Listening' : 'Kết quả Reading') + ' · ' + c.title;
    return page(title, '<a class="btn out sm" href="#/ielts/mock-tests?tab=' + (skill === 'L' ? 'listening' : 'reading') + '&scope=' + id + '">Làm lại</a>',
      '<section class="card s2c s2score"><div class="s2cb s2sh">' + head + '</div>' + chips + '</section>' + weakCard + again + rev);
  }
  function reviewRow(a, o, skill) {
    var q = o.q, k = qid(q), ok = isRight(a, q), ua = userAns(a, q), L = 'ABCDEF';
    var body;
    if (q.kind === 'choice' || q.kind === 'choice2') {
      body = '<div class="s2opts">' + q.opts.map(function (t, i) {
        var l = L[i], mine = String(ua).split(',').indexOf(l) >= 0, right = q.ans.split(',').indexOf(l) >= 0;
        return '<div class="s2opt rv ' + (right ? 'right' : mine ? 'wrong' : '') + '"><b>' + l + '</b><span>' + esc(t) + '</span></div>';
      }).join('') + '</div>';
    } else if (q.kind === 'match') {
      body = ok ? '<p class="s2ar ok">✓ ' + esc(ua) + '</p>' : '<p class="s2ar bad">✗ Bạn chọn: ' + esc(ansText(q, ua)) + ' · Đáp án: ' + esc(q.ans) + '</p>';
    } else {
      body = '<p class="s2ar">' + (ok ? '<span class="ok">✓ ' + esc(ua) + '</span>' : '<span class="bad">' + esc(ansText(q, ua)) + '</span> <span class="ok">→ ' + esc(q.ans) + '</span>') + (q.alt ? ' <span class="chip">+' + q.alt.length + '</span>' : '') + '</p>';
    }
    var why = u.open['w' + k] ? '<div class="s2why"><b>Vì sao</b><p>' + (ok ? 'Bạn trả lời đúng. ' : '') + 'Đáp án nằm ở: “<mark>' + esc(q.loc) + '</mark>”.' + (q.para ? ' Cụm “' + esc(q.para[0]) + '” trong câu hỏi = “' + esc(q.para[1]) + '” trong ' + (skill === 'L' ? 'lời thoại' : 'bài') + '.' : '') + '</p></div>' : '';
    var loc = '';
    if (u.open['l' + k]) {
      var par = skill === 'R' ? content('R').parts[o.part - 1].paras.filter(function (x) { return x[0] === q.ev; })[0] : null;
      loc = '<div class="s2loc">' + (par ? '<b>Đoạn ' + par[0] + '</b><p>' + esc(par[1]).replace(esc(q.loc.split('(')[0].trim()), '<mark class="g">$&</mark>') + '</p>' : '<b>Lời thoại</b><p>…<mark class="g">' + esc(q.loc) + '</mark>…</p>') + '</div>';
    }
    return '<div class="s2rv ' + (ok ? 'ok' : 'bad') + '"><span class="s2n">' + q.n + '</span><div class="s2qb"><p class="s2qt">' + esc(q.text) + '</p>' + body +
      '<div class="s2ra"><button type="button" class="lnkbtn" data-act="s2:open" data-k="w' + k + '">Vì sao</button><button type="button" class="lnkbtn" data-act="s2:open" data-k="l' + k + '">Chỉ chỗ đáp án</button></div>' + why + loc + '</div></div>';
  }

  // ═══ F6 · Chế độ thi ═══
  var COMBOS = [['full', 'Đề đầy đủ', 'L + R + W + S', true], ['written', 'Bài thi viết', 'L + R + W', true], ['speaking', 'Speaking', 'S', true], ['lr', 'Nghe + Đọc', 'L + R', false]];
  function examSelect() {
    var ex = A.S.s2.exam, combo = COMBOS.filter(function (c) { return c[0] === ex.combo; })[0];
    var resume = '<div class="card s2resume"><div><b>Tiếp tục bài thi đang làm dở</b><span class="hint">Nghe + Đọc · Phần 2/2</span></div><a class="btn pri sm" href="#/ielts/exam/run/e1">Tiếp tục</a></div>';
    var sets = [['Bộ mẫu 1', 'Đã làm 2 lần', true], ['Bộ mẫu 2', 'Chưa làm', true], ['Bộ mẫu 3', 'Chưa làm', false]].map(function (s) {
      var on = ex.set === s[0], dis = ex.combo !== 'speaking' && !s[2];
      return '<button type="button" class="s2radio ' + (on ? 'on' : '') + '" role="radio" aria-checked="' + on + '" data-act="s2:exset" data-v="' + s[0] + '"><b>' + s[0] + '</b><small>' + s[1] + '</small>' + (dis ? '<em>Bộ này chưa có đề Reading</em>' : '') + '</button>';
    }).join('');
    var combos = COMBOS.map(function (c) {
      var on = ex.combo === c[0];
      return '<button type="button" class="s2radio ' + (on ? 'on' : '') + (c[3] ? ' locked' : '') + '" role="radio" aria-checked="' + on + '" data-act="s2:excombo" data-v="' + c[0] + '"' + (c[3] ? ' aria-disabled="true"' : '') + '><b>' + c[1] + '</b><small>' + c[2] + '</small>' + (c[3] ? '<em>' + ic('lock', 12) + ' Sắp có</em>' : '') + '</button>';
    }).join('');
    var okc = !combo[3], info = okc ? 'Nghe + Đọc · 80 câu · ~92 phút' : 'Tổ hợp này có Viết hoặc Nói, chưa làm được.';
    var summary = '<section class="card s2c s2sum"><div class="s2cb"><p class="name">' + ex.set + ' · Academic · ' + combo[1] + '</p><p class="desc">' + info + '</p><a class="btn pri' + (okc ? '' : ' dis') + '" href="' + (okc ? '#/ielts/exam/run/e1' : '#/ielts/exam') + '">Bắt đầu thi</a></div></section>';
    return page('Chế độ thi', '<a class="btn out sm" href="#/ielts/mock-tests">← Đề thi thử</a>',
      resume + '<section class="card s2c"><div class="s2ch"><h2>1. Chọn bộ đề</h2></div><div class="s2cb s2radios" role="radiogroup">' + sets + '</div></section>' +
      '<section class="card s2c"><div class="s2ch"><h2>2. Chọn tổ hợp</h2></div><div class="s2cb s2radios" role="radiogroup">' + combos + '</div></section>' + summary +
      '<p class="hint">Chỉ có band tổng khi làm đủ 4 phần trong 1 lượt. Listening và Reading chấm ngay, không dùng lượt AI.</p>');
  }
  function examWait() {
    return '<div class="s2take exam-wait"><header class="s2th exam"><a class="s2x" href="#/ielts/mock-tests">' + ic('x', 18) + '<span>Thoát</span></a><span class="s2tt">Phần 1/2 xong</span><span class="s2badge">CHẾ ĐỘ THI</span></header>' +
      '<div class="s2waitbox"><div class="card s2wait">' + ic('check', 40) + '<h1>Xong Listening</h1><p class="desc">Tiếp theo: <b>Reading · 60 phút</b>. Đồng hồ chỉ chạy khi bạn bấm bắt đầu.</p><a class="btn pri" href="#/ielts/exam/run/e1">Bắt đầu Reading</a></div></div></div>';
  }
  function examReview() {
    var L = attempt('e1l'), R = { score: 28, band: 6.5 };
    var goal = A.S.settings.skR, low = 'R';
    var card = function (sk, a) {
      if (!a) return '<div class="card s2sk off"><b>' + SK[sk] + '</b><span class="hint">Chưa làm</span></div>';
      return '<div class="card s2sk sk' + sk + (sk === low ? ' low' : '') + '">' + (sk === low ? '<em class="s2low">TẬP TRUNG</em>' : '') + '<b>' + SK[sk] + '</b><span class="hint">Đúng ' + a.score + '/40</span><b class="s2bn">' + fb(a.band) + '</b><span class="s2bar9"><i style="width:' + a.band / 9 * 100 + '%"></i></span></div>';
    };
    return page('Kết quả chế độ thi', '', '<p class="hint">Nghe + Đọc <span class="chip warn">MỘT PHẦN</span> · Bộ mẫu 1 · Test 1 · ' + dmy('2026-11-06') + '</p>' +
      '<section class="card s2c s2score"><div class="s2cb s2sh"><div class="s2band"><small>BAND TỔNG</small><b>—</b></div><div class="s2sc"><span class="hint">Band tổng chỉ có khi làm đủ 4 phần trong 1 lượt.</span></div></div></section>' +
      '<section class="card s2c"><div class="s2ch"><h2>Việc nên làm tiếp</h2></div><div class="s2cb s2again"><p>Reading thấp nhất (6.5), thấp hơn mục tiêu là ' + goal + '.</p><div class="s2pa"><a class="btn pri sm" href="#/ielts/mock-tests?tab=reading">Luyện Reading</a><a class="btn out sm" href="#/ielts/reading/m1t1/result?attempt=a4">Xem lại đáp án</a><a class="btn out sm" href="#/ielts/exam">Thi đề khác</a></div></div></section>' +
      '<div class="s2grid4">' + card('L', L) + card('R', R) + card('W', null) + card('S', null) + '</div>');
  }

  // ═══ F7 · Nhật ký lỗi ═══
  function allErrors() {
    var out = [];
    T.ATTEMPTS.forEach(function (a) {
      flat(a.skill).forEach(function (o) {
        if (a.wrong[qid(o.q)] === undefined || (a.parts && a.parts.indexOf(o.part) < 0)) return;
        var r = reasonOf(a, o.q);
        out.push({ a: a, o: o, q: o.q, r: r, key: a.id + ':' + qid(o.q) });
      });
    });
    return out;
  }
  function errorLog(q) {
    var tab = q.tab === 'map' ? 'map' : q.tab === 'ws' ? 'ws' : 'wrong';
    var tabs = linkSeg([['wrong', 'Câu sai'], ['map', 'Bản đồ paraphrase'], ['ws', 'Viết & Nói']], tab, function (k) { return '#/ielts/error-log' + (k === 'wrong' ? '' : '?tab=' + k); });
    var intro = '';
    var skTabs = actSeg([['all', 'Tất cả'], ['R', 'Reading'], ['L', 'Listening'], ['W', 'Writing'], ['S', 'Speaking']], u.errTab, 'errtab');
    var errs = q.empty ? [] : allErrors();
    if (tab === 'ws') return page('Nhật ký lỗi', '', intro + '<div class="s2bar">' + tabs + '</div><div class="card s2soon"><div class="soon">' + ic('hammer', 40) + '<p class="big">Sắp có</p><p class="desc">Lỗi lặp trong bài Viết/Nói sẽ hiện ở đây.</p></div></div>');
    if (!errs.length) return page('Nhật ký lỗi', '', intro + '<div class="s2bar">' + tabs + '</div><div class="card s2empty"><p>Chưa có lỗi nào trong 30 ngày. Làm một đề để bắt đầu.</p><a class="btn pri" href="#/ielts/mock-tests">Đề thi thử</a></div>');
    var scoped = errs.filter(function (e) { return u.errTab === 'all' || e.a.skill === u.errTab; });
    if (tab === 'map') {
      var seen = {}, list = scoped.filter(function (e) { return e.q.para && !seen[e.q.para[0]] && (seen[e.q.para[0]] = 1); });
      var pgM = paged(list, 6, 'map' + u.errTab);
      var rows = pgM.items.map(function (e) {
        var sv = A.S.s2.saved[e.q.para[0]];
        return '<div class="card s2map2"><div class="s2pp"><span class="hint">Trong câu hỏi</span><b>' + esc(e.q.para[0]) + '</b></div><span class="s2arrow">↔</span><div class="s2pp"><span class="hint">Trong bài</span><b>' + esc(e.q.para[1]) + '</b></div>' +
          '<button type="button" class="btn ' + (sv ? 'out' : 'pri') + ' sm" data-act="s2:savepara" data-k="' + esc(e.q.para[0]) + '"' + (sv ? ' aria-pressed="true"' : '') + '>' + (sv ? 'Đã lưu' : 'Lưu vào ôn từ vựng') + '</button></div>';
      }).join('');
      return page('Nhật ký lỗi', '', intro + '<div class="s2bar">' + tabs + skTabs + '</div><div class="s2list">' + (rows || '<p class="desc">Chưa có cặp paraphrase nào.</p>') + '</div>' + pgM.bar);
    }
    // thanh "Điểm mất ở đâu"
    var colors = ['r0', 'r1', 'r2', 'r3'];
    var bars = ['R', 'L'].map(function (sk) {
      var mine = errs.filter(function (e) { return e.a.skill === sk; });
      var cnt = REASONS.map(function (rn) { return mine.filter(function (e) { return e.r.name === rn; }).length; });
      var tot = mine.length, max = Math.max.apply(null, cnt), top = REASONS[cnt.indexOf(max)];
      return '<div class="s2lost"><b class="sk' + sk + '">' + SK[sk] + '</b><div class="s2stack">' + cnt.map(function (c, i) { return c ? '<i class="' + colors[i] + '" style="flex:' + c + '" title="' + REASONS[i] + ': ' + c + '"></i>' : ''; }).join('') + '</div><span class="hint">' + max + '/' + tot + ' câu do ' + top + '</span></div>';
    }).join('');
    var legend = '<p class="s2leg">' + REASONS.map(function (r, i) { return '<span><i class="' + colors[i] + '"></i>' + r + '</span>'; }).join('') + '</p>';
    var fl = actSeg([['all', 'Mọi lý do']].concat(REASONS.map(function (r) { return [r, r]; })), u.rf, 'rfilter');
    var shown = scoped.filter(function (e) { return u.rf === 'all' || e.r.name === u.rf; });
    var pgE = paged(shown, 10, 'err' + u.errTab + u.rf);
    var cards = pgE.items.map(errCard).join('');
    return page('Nhật ký lỗi', '', intro + '<div class="s2bar">' + tabs + '</div><section class="card s2c"><div class="s2ch"><h2>Điểm mất ở đâu (30 ngày)</h2></div><div class="s2cb">' + bars + legend + '</div></section>' +
      '<div class="s2bar">' + skTabs + '</div><div class="s2bar">' + fl + '</div><div class="s2list">' + (cards || '<p class="desc">Không có câu nào khớp bộ lọc.</p>') + '</div>' + pgE.bar);
  }
  function errCard(e) {
    var q = e.q, k = e.key, ua = userAns(e.a, q);
    var chg = u.chg === k ? '<div class="s2chg" role="listbox">' + REASONS.map(function (r) { return '<button type="button" role="option" class="s2ro' + (r === e.r.name ? ' on' : '') + '" data-act="s2:setreason" data-k="' + k + '" data-v="' + r + '">' + r + '</button>'; }).join('') + '</div>' : '';
    var sk = e.a.skill;
    return '<article class="card s2err"><div class="s2eh"><span class="chip sk' + sk + '">' + SK[sk] + '</span><span class="hint">' + q.type + ' · Bộ mẫu 1 · Test 1 · ' + dmy(e.a.date) + '</span></div>' +
      '<p class="s2qt"><b>Câu ' + q.n + '.</b> ' + esc(q.text) + '</p>' +
      '<div class="s2ab"><div><span class="hint">Bạn trả lời</span><b class="bad">' + esc(ansText(q, ua)) + '</b></div><div><span class="hint">Đáp án</span><b class="ok">' + esc(ansText(q, q.ans)) + '</b></div></div>' +
      '<div class="s2rs"><span class="chip r' + REASONS.indexOf(e.r.name) + '">' + e.r.name + (e.r.auto ? ' · tự động' : '') + '</span><button type="button" class="lnkbtn" data-act="s2:chg" data-k="' + k + '">Đổi</button></div>' + chg +
      '<div class="s2ra"><button type="button" class="lnkbtn" data-act="s2:open" data-k="w' + k + '">Vì sao</button><button type="button" class="lnkbtn" data-act="s2:open" data-k="l' + k + '">Chỉ chỗ đáp án</button>' +
      '<a class="lnkbtn" href="#/ielts/' + (sk === 'L' ? 'listening' : 'reading') + '/m1t1/result?attempt=' + (e.a.id === 'e1l' ? 'a1' : e.a.id) + '">Xem bài làm</a><a class="lnkbtn" href="#/ielts/' + (sk === 'L' ? 'listening' : 'reading') + '/m1t1">Mở đề</a></div>' +
      (u.open['w' + k] ? '<div class="s2why"><b>Vì sao</b><p>Đáp án nằm ở: “<mark>' + esc(q.loc) + '</mark>”.</p></div>' : '') +
      (u.open['l' + k] ? '<div class="s2loc"><b>Chỗ đáp án</b><p>…<mark class="g">' + esc(q.loc) + '</mark>…</p></div>' : '') + '</article>';
  }

  // ═══ F8 · Máy tính band ═══
  var TOOLS = [
    { id: 'tot', title: 'Tổng', fields: ['L', 'R', 'W', 'S'], how: 'Lấy trung bình 4 kỹ năng rồi làm tròn tới 0.5 (6.25 → 6.5).', faq: [['Thiếu 1 kỹ năng thì sao?', 'Không có band tổng.'], ['Làm tròn thế nào?', '.25 làm tròn lên .5, .75 lên tới số nguyên kế tiếp.'], ['Dùng cho TOEIC được không?', 'Không, đây là thang IELTS.']] },
    { id: 'lis', title: 'Listening', fields: ['raw'], how: 'Đổi số câu đúng (0–40) ra band theo bảng chuẩn.', faq: [['Dưới 10 câu đúng?', 'Hiện “≤ 3.5” (sàn).'], ['Bảng có đổi theo đề không?', 'Không, dùng một bảng chung.'], ['30/40 là band mấy?', 'Band 7.0.']] },
    { id: 'rea', title: 'Reading', fields: ['mod', 'raw'], how: 'Chọn Academic hoặc General rồi nhập số câu đúng; hai loại dùng bảng khác nhau.', faq: [['Vì sao 30/40 ra 2 band?', 'General có bảng khắt khe hơn.'], ['Dưới sàn?', 'Academic ≤ 3.0 từ 7 câu trở xuống.'], ['Nên chọn loại nào?', 'Loại bạn thi thật.']] },
    { id: 'wri', title: 'Writing', fields: ['t1', 't2'], how: '(Task 1 + 2 × Task 2) ÷ 3, làm tròn tới 0.5.', faq: [['Vì sao Task 2 nặng gấp đôi?', 'IELTS tính vậy.'], ['6 và 7 ra mấy?', 'Band 6.5.'], ['Có lưu không?', 'Không, chỉ tính tại chỗ.']] },
    { id: 'spe', title: 'Speaking', fields: ['fc', 'lr', 'gra', 'pr'], how: 'Trung bình 4 tiêu chí, làm tròn tới 0.5.', faq: [['4 tiêu chí là gì?', 'Trôi chảy · Từ vựng · Ngữ pháp · Phát âm.'], ['Cách làm tròn?', 'Giống Tổng.'], ['Có dùng AI không?', 'Không.']] }
  ];
  var FL = { L: 'Nghe', R: 'Đọc', W: 'Viết', S: 'Nói', raw: 'Số câu đúng (0–40)', t1: 'Task 1', t2: 'Task 2', fc: 'Trôi chảy', lr: 'Từ vựng', gra: 'Ngữ pháp', pr: 'Phát âm' };
  function bandVal(v) { var x = parseFloat(v); return isNaN(x) || x < 1 || x > 9 || (x * 2) % 1 !== 0 ? null : x; }
  function toolResult(tl) {
    var v = u.tools[tl.id] || {};
    var inputs = tl.fields.filter(function (f) { return f !== 'mod'; });
    if (tl.id === 'lis' || tl.id === 'rea') {
      var raw = v.raw; if (raw == null || raw === '') return '<span class="muted">Band sẽ hiện ở đây (0/1 đã nhập)</span>';
      var n = +raw; if (!/^\d+$/.test(String(raw)) || n < 0 || n > 40) return '<span class="bad">Nhập số từ 0 đến 40</span>';
      var kind = tl.id === 'lis' ? 'L' : (v.mod === 'general' ? 'G' : 'A'), b = bandOf(kind, n);
      return n + '/40 → Band <b>' + (isFloor(kind, b) ? '≤ ' : '') + b.toFixed(1) + '</b>';
    }
    var vals = inputs.map(function (f) { return bandVal(v[f]); }), got = vals.filter(function (x) { return x != null; }).length;
    if (inputs.some(function (f) { return v[f] && bandVal(v[f]) == null; })) return '<span class="bad">Nhập band từ 1.0 đến 9.0 (bước 0.5)</span>';
    if (got < inputs.length) return '<span class="muted">Band sẽ hiện ở đây (' + got + '/' + inputs.length + ' đã nhập)</span>';
    var m = tl.id === 'wri' ? (vals[0] + 2 * vals[1]) / 3 : vals.reduce(function (s, x) { return s + x; }, 0) / vals.length;
    return (tl.id === 'wri' ? 'Điểm ' + m.toFixed(2) : 'Trung bình ' + m.toFixed(2)) + ' → Band <b>' + roundBand(m).toFixed(1) + '</b>';
  }
  function tools() {
    var cards = TOOLS.map(function (tl) {
      var v = u.tools[tl.id] || {};
      var f = tl.fields.map(function (k) {
        if (k === 'mod') return '<div class="s2f"><span class="name">Loại</span>' + actSeg([['academic', 'Academic'], ['general', 'General']], v.mod || 'academic', 'toolmod', tl.id) + '</div>';
        return '<label class="s2f"><span class="name">' + FL[k] + '</span><input class="inp s2tin" inputmode="decimal" data-s2t="' + tl.id + '" data-f="' + k + '" value="' + esc(v[k] || '') + '" placeholder="' + (k === 'raw' ? '0–40' : '1.0–9.0') + '" aria-label="' + FL[k] + '"></label>';
      }).join('');
      return '<section class="card s2c s2tool"><div class="s2ch"><h2>' + tl.title + '</h2><button type="button" class="btn out sm" data-act="s2:toolreset" data-k="' + tl.id + '">' + ic('redo', 14) + ' Đặt lại</button></div><div class="s2cb"><div class="s2fs">' + f + '</div>' +
        '<p class="s2res" id="res-' + tl.id + '" aria-live="polite">' + toolResult(tl) + '</p></div></section>';
    }).join('');
    return page('Công cụ', '', '<h2 class="s2sec">Máy tính band</h2><div class="s2grid2">' + cards + '</div><div class="card s2soon"><div class="soon">' + ic('hammer', 32) + '<p class="big">Sắp có</p><p class="desc">Các công cụ khác đang được xây dựng.</p></div></div>');
  }

  // ═══ Thao tác ═══
  function closeDlg() {
    var r = A.parse(), keep = [];
    Object.keys(r.q).forEach(function (k) { if (['scope', 'redo', 'ask', 'd', 't', 'shot', 'check', 'grid'].indexOf(k) < 0) keep.push(k + '=' + r.q[k]); });
    A.go(r.path + (keep.length ? '?' + keep.join('&') : ''));
  }
  function updateGrid(st) {
    var ft = A.$('.s2gridbar', A.frame); if (!ft || !st) return;
    ft.outerHTML = gridBar(st, !!A.parse().q.big);
  }
  function updateCounts() {
    var st = u.take; if (!st) return;
    var c = counts(st), el = A.$('#s2cnt', A.frame); if (el) el.textContent = c[0] + '/' + c[1];
    A.$$('.s2num', A.frame).forEach(function (b) {
      var o = flat(st.skill).filter(function (x) { return x.q.pair ? x.q.pair.indexOf(+b.dataset.n) >= 0 : String(x.q.n) === b.dataset.n; })[0];
      if (!o) return; var k = qid(o.q);
      b.classList.toggle('done', isAnswered(st, k)); b.classList.toggle('flag', !!st.flags[k]);
    });
  }
  function act(a, el, api) {
    A = api; var v = el.dataset.v, k = el.dataset.k, st = u.take, r = A.parse(), q = r.q;
    switch (a) {
      case 'close': if (st) st.grid = false; return closeDlg();
      case 'redoyes': A.S.s2.progress = null; A.save(); closeDlg(); return A.toast('Đã xoá bài làm dở');
      case 'scopemode': u.scope.mode = v; return A.render();
      case 'scopepart': var i = u.scope.parts.indexOf(+v); if (i >= 0) u.scope.parts.splice(i, 1); else u.scope.parts.push(+v); return A.render();
      case 'scopefb': u.scope.fb = v; return A.render();
      case 'hf': u.hf = v; return A.render();
      case 'module': A.S.s2.module = v; A.save(); return A.render();
      case 'ans': {
        var qq = flat(st.skill).filter(function (o) { return String(qid(o.q)) === el.dataset.q; })[0].q;
        if (el.dataset.multi) { var cur = (st.ans[qid(qq)] || []).slice(), ix = cur.indexOf(v); if (ix >= 0) cur.splice(ix, 1); else if (cur.length < 2) cur.push(v); st.ans[qid(qq)] = cur; }
        else st.ans[qid(qq)] = st.ans[qid(qq)] === v && qq.kind !== 'input' ? '' : v;
        var wrap = el.closest('.s2qb');
        A.$$('[data-act="s2:ans"]', wrap).forEach(function (b) { var cv = st.ans[qid(qq)]; b.classList.toggle('on', Array.isArray(cv) ? cv.indexOf(b.dataset.v) >= 0 : cv === b.dataset.v); });
        return updateCounts();
      }
      case 'flag': {
        var on = !st.flags[el.dataset.q]; st.flags[el.dataset.q] = on;
        var blk = el.closest('.s2q'); if (blk) blk.classList.toggle('flagged', on);
        el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); el.querySelector('small').textContent = on ? 'Đã đánh dấu' : 'Đánh dấu';
        updateGrid(st);
        return A.toast(on ? 'Đã đánh dấu câu ' + (blk ? blk.querySelector('.s2n').textContent : '') : 'Đã bỏ đánh dấu', on ? 'Bấm "Đã đánh dấu" ở đáy màn hình để quay lại các câu này.' : '');
      }
      case 'flagnext': {
        var fl = flaggedList(st); if (!fl.length) return;
        var curN = st.lastFlag || 0, nx = fl.filter(function (n) { return n > curN; })[0] || fl[0]; st.lastFlag = nx;
        var o2 = flat(st.skill).filter(function (o) { return (o.q.pair || [o.q.n]).indexOf(nx) >= 0; })[0];
        st.part = o2.part; st.tab = 'questions'; A.render();
        return setTimeout(function () { var t = A.$('#q' + qid(o2.q), A.frame); if (t) { t.scrollIntoView({ block: 'center' }); t.classList.add('pulse'); } }, 20);
      }
      case 'gpart': {
        var big = !!q.big, ps2 = gridModel(st, big), curp = big ? st.bigPart : st.part, to = el.dataset.to ? +el.dataset.to : null;
        if (to == null) { var idx = ps2.map(function (p) { return p.n; }).indexOf(curp) + (+el.dataset.d); idx = Math.max(0, Math.min(ps2.length - 1, idx)); to = ps2[idx].n; }
        if (big) st.bigPart = to; else { st.part = to; st.sel = null; st.expl = null; }
        return A.render();
      }
      case 'gridall': if (q.grid === '1') return closeDlg(); st.grid = !st.grid; return A.render();
      case 'jump': st.grid = false; if (q.big) { st.bigPart = +el.dataset.part; if (q.grid === '1') return closeDlg(); return A.render(); } if (q.grid === '1') closeDlg(); st.part = +el.dataset.part; st.tab = 'questions'; A.render(); return setTimeout(function () { var t = A.$('#q' + (el.dataset.n), A.frame); if (t) t.scrollIntoView({ block: 'center' }); }, 20);
      case 'part': st.part = +v; st.sel = null; st.expl = null; return A.render();
      case 'tabset': st.tab = v; return A.render();
      case 'script': st.script = !st.script; return A.render();
      case 'note': st.note = !st.note; return A.render();
      case 'hlmode': return A.toast('Chọn một đoạn trong bài, rồi bấm Tô sáng');
      case 'play': return A.toast('Đang phát Part ' + st.part);
      case 'sel': if (st.exam) return; st.sel = st.sel === el.dataset.p ? null : el.dataset.p; st.expl = null; return A.render();
      case 'hl': st.hl[el.dataset.p] = !st.hl[el.dataset.p]; st.sel = null; return A.render();
      case 'expl': st.expl = el.dataset.p; st.sel = null; return A.render();
      case 'check': flat(st.skill).forEach(function (o) { if (o.part === st.part) st.checked[qid(o.q)] = true; }); return A.render();
      case 'submit': {
        var c = counts(st), left = c[1] - c[0];
        if (left > 0) return A.go(r.path + '?ask=submit' + (q.parts ? '&parts=' + q.parts + '&feedback=' + (q.feedback || 'end') : ''));
        return finish(st);
      }
      case 'submityes': return finish(st);
      case 'exityes': A.S.s2.progress = { skill: st.skill, test: 'm1t1', done: counts(st)[0], total: 40 }; A.save(); A.go('/ielts/mock-tests'); return A.toast('Đã lưu bài làm dở');
      case 'rf': u.resultFilter = v; return A.render();
      case 'rp': u.resultPart = +v; return A.render();
      case 'open': u.open[k] = !u.open[k]; return A.render();
      case 'exset': A.S.s2.exam.set = v; A.save(); return A.render();
      case 'excombo': if (el.getAttribute('aria-disabled')) return A.toast('Viết và Nói sắp có'); A.S.s2.exam.combo = v; A.save(); return A.render();
      case 'errtab': u.errTab = v; u.page = 1; return A.render();
      case 'rfilter': u.rf = v; u.page = 1; return A.render();
      case 'src': u.src = v; return A.render();
      case 'pgsize': u.pgSize = +el.value || 20; u.page = 1; return A.render();
      case 'pg': u.page = Math.max(1, u.page + (+v)); return A.render();
      case 'chg': u.chg = u.chg === k ? null : k; return A.render();
      case 'setreason': A.S.s2.reasons[k] = v; u.chg = null; A.save(); A.render(); return A.toast('Đã đổi lý do');
      case 'savepara': A.S.s2.saved[k] = !A.S.s2.saved[k]; A.save(); A.render(); return A.toast(A.S.s2.saved[k] ? 'Đã lưu vào ôn từ vựng' : 'Đã bỏ lưu');
      case 'toolmod': (u.tools[k] = u.tools[k] || {}).mod = v; return A.render();
      case 'toolreset': u.tools[k] = {}; return A.render();
    }
  }
  function finish(st) {
    var target = st.exam ? '/ielts/exam/run/e1/review' : '/ielts/' + (st.skill === 'L' ? 'listening' : 'reading') + '/m1t1/result?attempt=' + (st.practice ? 'a2' : st.skill === 'L' ? 'a1' : 'a4');
    if (st.practice && st.skill === 'L') target = '/ielts/listening/m1t1/result?attempt=a1';
    A.S.s2.progress = null; A.save(); u.take = null; A.go(target);
  }

  // Gõ vào ô trả lời / ô máy tính: ghi nhận ngay, không vẽ lại (giữ con trỏ)
  document.getElementById('frame').addEventListener('input', function (ev) {
    var el = ev.target;
    if (el.dataset && el.dataset.s2q && u.take) { u.take.ans[el.dataset.s2q] = el.value; updateCounts(); }
    if (el.dataset && el.dataset.s2t) {
      var tl = TOOLS.filter(function (x) { return x.id === el.dataset.s2t; })[0];
      (u.tools[tl.id] = u.tools[tl.id] || {})[el.dataset.f] = el.value;
      var out = document.getElementById('res-' + tl.id); if (out) out.innerHTML = toolResult(tl);
    }
  });

  window.S2 = { route: route, overlay: overlay, act: act };
})();
