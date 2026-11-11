/* Màn Sprint 4 cho demo: Viết, Nói, kết quả chấm, Impromptu, Nhận xét.
   Khung (menu, header, thiết bị, màu) lấy từ app.js; file này trả HTML và xử lý thao tác data-act="s4:...".
   Bước 5: Chọn đề Viết (F1), màn Viết (F2), kết quả Viết (F3). Nói, Impromptu, Nhận xét: bước 6–7. */
(function () {
  'use strict';
  var A, T = window.DATA.S4;
  var DKEY = 'ep-demo-s4-draft';
  var u = { gt: false, topic: 'all', crit: 'task', mode: 'mark', open: { task: true }, cards: {} };
  var ACTIVE = { 'error-log': 'error-log', 'mock-tests': 'mock-tests', writing: 'mock-tests', speaking: 'mock-tests', feedback: 'feedback', impromptu: 'impromptu', mistakes: 'error-log' };
  var CRIT = [['task', 'Task'], ['coherence', 'Coherence'], ['lexical', 'Lexical'], ['grammar', 'Grammar']];
  var CRIT_L = { task: 'Task Achievement', coherence: 'Coherence & Cohesion', lexical: 'Lexical Resource', grammar: 'Grammar Range & Accuracy' };

  function esc(s) { return A.esc(s); }
  function ic(n, s) { return A.ic(n, s); }
  function cur(q) { return '#/ielts/' + (q.path || ''); }
  function qs(o) { var k = Object.keys(o).filter(function (x) { return o[x] != null && o[x] !== ''; }); return k.length ? '?' + k.map(function (x) { return x + '=' + o[x]; }).join('&') : ''; }
  function page(title, actions, body) { return '<div class="page s2page s4page"><div class="ptitle s2ptitle"><h1>' + title + '</h1>' + (actions ? '<div class="s2acts">' + actions + '</div>' : '') + '</div>' + body + '</div>'; }
  function wc(s) { return (String(s || '').match(/\S+/g) || []).filter(function (w) { return /[A-Za-z0-9À-ɏ]/.test(w); }).length; }
  function draft() { try { return JSON.parse(localStorage.getItem(DKEY)) || {}; } catch (e) { return {}; } }
  function saveDraft(d) { localStorage.setItem(DKEY, JSON.stringify(d)); }
  function nowHM() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function band(b) { return Number(b).toFixed(1); }

  // ═════════ F1: chọn đề ═════════
  function tabs(active) {
    var T4 = [['reading', 'Reading'], ['listening', 'Listening'], ['writing', 'Writing'], ['speaking', 'Speaking']];
    return '<div class="s2bar"><span class="seg" role="radiogroup" aria-label="Kỹ năng">' + T4.map(function (t) {
      return '<a role="radio" aria-checked="' + (t[0] === active) + '" class="segb' + (t[0] === active ? ' on' : '') + '" href="#/ielts/mock-tests?tab=' + t[0] + '">' + t[1] + '</a>';
    }).join('') + '</span></div>';
  }
  function modLine(kind) {
    var other = kind === 'General' ? 'Academic' : 'General';
    return '<p class="hint s2modline"><b>' + kind + '</b> · <button type="button" class="lnk" data-act="s4:kind" data-v="' + other + '">Đổi sang ' + other + '</button></p>';
  }
  function listing(q) {
    var tab = q.tab || 'writing';
    if (tab === 'speaking') return window.S4S.list(q, A);
    if (q.gt) u.gt = q.gt === '1';
    if (!q.pick) u.scope = null; // mở đề khác → chọn lại cả 2 task
    var kind = u.gt ? 'General' : 'Academic';
    var acts = '<a class="btn pri sm" href="#/ielts/exam">Chế độ thi</a>';
    var body = tabs(tab) + modLine(kind);
    if (q.quota === '0') body += '<div class="s4banner warn" role="status">' + ic('alert', 16) + '<span>Hết lượt AI hôm nay — bài sẽ được chấm vào ngày mai. Bạn vẫn làm và nộp được.</span></div>';
    var by = q.by === 'type';
    body += '<div class="s2bar"><span class="seg" role="radiogroup" aria-label="Cách chọn">' +
      '<a class="segb' + (!by ? ' on' : '') + '" role="radio" aria-checked="' + !by + '" href="#/ielts/mock-tests?tab=writing' + (q.quota ? '&quota=' + q.quota : '') + '">Theo chủ đề</a>' +
      '<a class="segb' + (by ? ' on' : '') + '" role="radio" aria-checked="' + by + '" href="#/ielts/mock-tests?tab=writing&by=type' + (q.quota ? '&quota=' + q.quota : '') + '">Theo dạng</a></span>' +
      '<a class="btn out" href="#/ielts/mock-tests?tab=writing&pick=' + randomId(kind) + '">' + ic('redo', 16) + 'Đề ngẫu nhiên</a></div>';
    if (by) body += byType(kind); else body += byTopic(kind, q);
    return page('Đề thi thử', acts, body);
  }
  function randomId(kind) { var l = T.W_TESTS.filter(function (t) { return t.kind === kind && !t.done; }); return (l[0] || T.W_TESTS[0]).id; }
  function byTopic(kind, q) {
    var list = T.W_TESTS.filter(function (t) { return t.kind === kind && (u.topic === 'all' || t.topic === u.topic); });
    if (q.empty === '1') list = [];
    var chips = '<div class="s2chips" role="group" aria-label="Chủ đề">' + [['all', 'Tất cả']].concat(T.W_TOPICS.map(function (x) { return [x, x]; })).map(function (i) {
      return '<button type="button" class="fchip' + (u.topic === i[0] ? ' on' : '') + '" data-act="s4:topic" data-v="' + i[0] + '">' + i[1] + '</button>';
    }).join('') + '</div>';
    if (!list.length) return chips + '<div class="s2empty card">' + ic('book', 32) + '<p>Chưa có đề cho bộ lọc này</p><a class="btn out" href="#/ielts/mock-tests?tab=writing">Xoá bộ lọc</a></div>';
    return chips + '<div class="s4grid">' + list.map(function (t) {
      return '<a class="card s2test s4test" href="#/ielts/mock-tests?tab=writing&pick=' + t.id + '"><span class="s2tk skW">' + ic('note', 18) + '</span><span class="s2tb"><b>' + t.name + '</b><span class="hint">2 task · 60 phút</span>' +
        '<span class="hint">' + t.t1 + (t.t1sub ? ' (' + t.t1sub + ')' : '') + ' · ' + t.t2 + '</span>' +
        (t.isNew ? '<span class="chip new">Mới</span>' : '') + (t.done ? '<span class="chip ok">Đã làm</span>' : '') + '</span></a>';
    }).join('') + '</div>';
  }
  function byType(kind) {
    var t1 = T.W_TYPES1.concat(kind === 'General' ? T.W_TYPES1_GT : []);
    function group(title, types, which) {
      return '<section class="card s4grp"><h2>' + title + '</h2>' + types.map(function (ty) {
        var all = T.W_TESTS.filter(function (t) { return t.kind === kind && t[which] === ty; });
        var done = all.filter(function (t) { return t.done; }).length;
        var next = all.filter(function (t) { return !t.done; })[0] || all[0];
        return '<div class="s4trow"><div><b>' + ty + '</b><span class="hint">' + T.W_TYPE_DESC[ty] + ' · đã làm ' + done + ' / ' + all.length + '</span></div>' +
          (next ? '<a class="btn out" href="#/ielts/mock-tests?tab=writing&pick=' + next.id + '">Luyện một đề mới</a>' : '<span class="chip">Sắp có</span>') + '</div>';
      }).join('') + '</section>';
    }
    return '<div class="s4cols">' + group('Task 1', t1, 't1') + group('Task 2', T.W_TYPES2, 't2') + '</div>';
  }
  function pickDialog(id) {
    var t = T.W_TESTS.filter(function (x) { return x.id === id; })[0]; if (!t) return '';
    var sel = u.scope || { 1: true, 2: true };
    var full = sel[1] && sel[2];
    var box = function (n, label, sub) { return '<label class="s4opt"><input type="checkbox" data-sact="s4:scope" data-k="' + n + '"' + (sel[n] ? ' checked' : '') + '><span><b>' + label + '</b><span class="hint">' + sub + '</span></span></label>'; };
    var info = full ? '<div class="s4info ok">Đề đầy đủ — 2 task · 60 phút · tính vào band</div>' : (sel[1] || sel[2]) ? '<div class="s4info">Luyện 1 phần. Lưu dưới dạng bài luyện (không tính band)</div>' : '<div class="s4info bad">Chọn ít nhất 1 task</div>';
    var go = '#/ielts/writing/' + id + (full ? '' : '?task=' + (sel[1] ? 1 : 2));
    return '<div class="scrim" data-act="s4:closepick"></div><div class="bsheet" role="dialog" aria-modal="true" aria-label="' + t.name + '"><span class="grab"></span>' +
      '<div class="bshead"><button type="button" class="lnkbtn" data-act="s4:closepick">Đóng</button><b>' + t.name + '</b><span class="lnkbtn ghost"></span></div>' +
      '<div class="bsbody"><p class="hint">' + t.kind + ' · ' + t.t1 + ' + ' + t.t2 + '</p>' +
      box(1, 'Task 1', 'tối thiểu 150 từ · 20 phút') + box(2, 'Task 2', 'tối thiểu 250 từ · 40 phút') + info +
      '<div class="s2dact"><button type="button" class="btn out" data-act="s4:closepick">Huỷ</button>' +
      ((sel[1] || sel[2]) ? '<a class="btn pri" href="' + go + '">' + (full ? 'Bắt đầu' : 'Luyện 1 phần') + '</a>' : '<button class="btn pri" disabled>Bắt đầu</button>') + '</div></div></div>';
  }

  // ═════════ F2: màn Viết ═════════
  function chartSvg(c) {
    var W = 460, H = 240, L = 44, B = 36, Tp = 16, R = 24, pw = W - L - R, ph = H - B - Tp;
    var max = 0; c.series.forEach(function (s) { s.values.forEach(function (v) { max = Math.max(max, v); }); });
    max = Math.ceil(max / 20) * 20;
    var n = c.categories.length, x = function (i) { return L + (n === 1 ? pw / 2 : pw * i / (n - 1)); }, y = function (v) { return Tp + ph - ph * v / max; };
    var g = '';
    for (var k = 0; k <= max; k += max / 4) g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(k) + '" y2="' + y(k) + '" class="s4gl"/><text x="' + (L - 6) + '" y="' + (y(k) + 4) + '" text-anchor="end" class="s4tx">' + k + '</text>';
    c.categories.forEach(function (t, i) { g += '<text x="' + x(i) + '" y="' + (H - B + 16) + '" text-anchor="middle" class="s4tx">' + t + '</text>'; });
    var s = '';
    c.series.forEach(function (se, si) {
      var pts = se.values.map(function (v, i) { return x(i) + ',' + y(v); }).join(' ');
      s += '<polyline points="' + pts + '" class="s4ln s4c' + si + '"/>' + se.values.map(function (v, i) { return '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="3" class="s4pt s4c' + si + '"/>'; }).join('');
    });
    var lg = c.series.map(function (se, si) { return '<span class="s4lg"><i class="s4c' + si + '"></i>' + se.name + '</span>'; }).join('');
    return '<figure class="s4chart"><figcaption>' + c.title + '</figcaption><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(c.title) + '">' + g + s + '</svg><div class="s4legend">' + lg + '</div></figure>';
  }
  function mapSvg() {
    function panel(x, title, items) {
      return '<g transform="translate(' + x + ',0)"><rect x="0" y="22" width="200" height="150" rx="8" class="s4mbox"/><text x="100" y="16" text-anchor="middle" class="s4tx">' + title + '</text>' + items + '</g>';
    }
    var a = '<rect x="70" y="70" width="60" height="50" class="s4m1"/><text x="100" y="100" text-anchor="middle" class="s4tx">Market</text><rect x="70" y="30" width="60" height="28" class="s4m2"/><text x="100" y="48" text-anchor="middle" class="s4tx">Library</text><rect x="140" y="80" width="50" height="40" class="s4m3"/><text x="165" y="104" text-anchor="middle" class="s4tx">Car park</text>';
    var b = '<circle cx="100" cy="95" r="26" class="s4m1"/><text x="100" y="99" text-anchor="middle" class="s4tx">Fountain</text><rect x="60" y="30" width="80" height="28" class="s4m2"/><text x="100" y="48" text-anchor="middle" class="s4tx">Shopping centre</text><rect x="140" y="125" width="50" height="35" class="s4m3"/><text x="165" y="147" text-anchor="middle" class="s4tx">Bus station</text>';
    return '<figure class="s4chart"><figcaption>Town centre: 1995 and today</figcaption><svg viewBox="0 0 440 180" role="img" aria-label="Maps of a town centre in 1995 and today">' + panel(0, '1995', a) + panel(230, 'Today', b) + '</svg></figure>';
  }
  function promptHtml(id, task) {
    var p = T.pr(id);
    var meta = '<p class="s4tmeta">Tối thiểu ' + MIN[task] + ' từ · ' + (task === 1 ? 20 : 40) + ' phút</p>';
    if (task === 2) return '<h2>Writing Task 2</h2>' + meta + p.t2.split('\n\n').map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '<p class="hint">Write at least 250 words.</p>';
    var t1 = p.t1, fig = '';
    if (t1.chart) fig = t1.chart.type === 'table' ? '' : chartSvg(t1.chart);
    else if (t1.map) fig = mapSvg();
    return '<h2>Writing Task 1</h2>' + meta + t1.text.split('\n\n').map(function (x) { return '<p>' + esc(x).replace(/\n/g, '<br>') + '</p>'; }).join('') + fig + '<p class="hint">Write at least ' + (t1.letter ? 150 : 150) + ' words.</p>';
  }
  var MIN = { 1: 150, 2: 250 }, FLOOR = { 1: 75, 2: 125 };
  function writeScreen(id, q) {
    var t = T.W_TESTS.filter(function (x) { return x.id === id; })[0] || T.W_TESTS[0];
    var whole = !q.task, task = +(q.task || u.task || 1);
    if (whole) task = u.wtask || 1;
    var d = draft(), key = id + ':' + task, text = d[key] || '';
    if (q.short === '1' && !text) text = 'Some people think free university is good. I agree with this because many students are poor and cannot pay. The government should help them study.';
    var n = wc(text);
    var low = q.time === 'low', over = q.time === 'over';
    var clock = over ? '−0:42' : low ? '04:38' : (whole ? '58:12' : task === 1 ? '19:20' : '39:10');
    var cl = '<span class="s4clock' + (low || over ? ' low' : '') + '" role="timer" aria-label="Thời gian còn lại">' + ic('clock', 16) + clock + '</span>';
    var tabsH = whole ? '<span class="seg" role="tablist" aria-label="Task">' + [1, 2].map(function (k) {
      return '<button type="button" role="tab" class="segb' + (task === k ? ' on' : '') + '" aria-selected="' + (task === k) + '" data-act="s4:wtask" data-v="' + k + '">Task ' + k + '</button>';
    }).join('') + '</span>' : '';
    var tip = task === 1 ? 'Lập dàn ý 3\' · viết 15\' · soát 2\'' : 'Lập dàn ý 5\' · viết 30\' · soát 5\'';
    var warn = n < MIN[task] ? '<span class="s4warn">Dưới số từ tối thiểu sẽ bị trừ điểm</span>' : '';
    var short = n > 0 && n < FLOOR[task] ? '<div class="s4info bad" role="alert">Bài quá ngắn để chấm (cần ít nhất ' + FLOOR[task] + ' từ)</div>' : '';
    var status = q.offline === '1' ? '<span class="s4save bad">Chưa lưu — đang thử lại · giữ bản trên máy</span>' : '<span class="s4save" id="s4save">Đã tự lưu ' + nowHM() + '</span>';
    var overBanner = over ? '<div class="s4info warn" role="status">Hết giờ — bạn vẫn viết tiếp được. Đồng hồ đếm âm.</div>' : '';
    var head = '<header class="s2th s3th s4th"><a class="s2x" href="#/ielts/writing/' + id + (q.task ? '?task=' + q.task + '&' : '?') + 'exit=1" aria-label="Danh sách">' + ic('chevl', 18) + '<span>Danh sách</span></a><span class="s2tt">Viết</span><span class="s3sp"></span>' + tabsH + cl + '<button type="button" class="btn pri" data-act="s4:submit" data-id="' + id + '">Nộp bài</button></header>';
    return '<div class="solo s4write">' + head +
      '<div class="s4split"><section class="s4left" aria-label="Đề bài">' + promptHtml(id, task) + '<p class="s4tip">' + tip + '</p></section>' +
      '<section class="s4right" aria-label="Bài viết"><textarea id="s4ta" class="s4ta" data-id="' + id + '" data-task="' + task + '" placeholder="Bắt đầu viết bài của bạn…" aria-label="Bài viết Task ' + task + '">' + esc(text) + '</textarea>' +
      short + overBanner + '<div class="s4foot"><span id="s4wc" class="s4wc">' + n + ' / ' + MIN[task] + ' từ</span>' + warn + status + '</div></section></div></div>';
  }
  function writeDialogs(path, q) {
    var id = path[2];
    if (q.submit === '1') return '<div class="scrim" data-act="s4:closedlg"></div><div class="bsheet" role="dialog" aria-modal="true" aria-label="Nộp bài"><span class="grab"></span><div class="bshead"><span class="lnkbtn ghost"></span><b>Nộp bài</b><span class="lnkbtn ghost"></span></div><div class="bsbody"><p>Task 2 còn trống — vẫn nộp?</p><div class="s2dact"><button type="button" class="btn out" data-act="s4:closedlg">Quay lại viết</button><a class="btn pri" href="#/ielts/feedback/writing/f7">Vẫn nộp</a></div></div></div>';
    if (q.exit === '1') return '<div class="scrim" data-act="s4:closedlg"></div><div class="bsheet" role="dialog" aria-modal="true" aria-label="Thoát"><span class="grab"></span><div class="bshead"><span class="lnkbtn ghost"></span><b>Thoát</b><span class="lnkbtn ghost"></span></div><div class="bsbody"><p>Lưu nháp và thoát?</p><p class="hint">Lần sau mở lại, chữ và giờ còn lại được khôi phục.</p><div class="s2dact"><button type="button" class="btn out" data-act="s4:closedlg">Ở lại</button><a class="btn pri" href="#/ielts/mock-tests?tab=writing">Lưu và thoát</a></div></div></div>';
    return '';
  }

  // ═════════ F3: kết quả Viết ═════════
  var JOBS = { f2: 'wait', f3: 'quota', f4: 'nokey', f5: 'err', f6: 'short', f7: 'whole' };
  function resultPage(id) {
    var R = T.RESULT, job = JOBS[id] || 'done';
    var top = '<a class="lnk" href="#/ielts/feedback">' + ic('chevl', 14) + 'Nhận xét</a>';
    if (job === 'wait') return page('Kết quả Viết', '', top + '<div class="card s4state">' + ic('clock', 32) + '<h2>Đang chấm…</h2><p class="hint">Trang tự cập nhật mỗi 15 giây. Bạn có thể xem bài đã nộp bên dưới.</p></div>' + mySubmission(R));
    if (job === 'quota') return page('Kết quả Viết', '', top + '<div class="card s4state">' + ic('alert', 32) + '<h2>Hết lượt AI hôm nay — bài sẽ được chấm vào ngày mai</h2><p class="hint">Bài đã lưu. Bạn vẫn xem được bài.</p></div>' + mySubmission(R));
    if (job === 'nokey') return page('Kết quả Viết', '', top + '<div class="card s4state">' + ic('alert', 32) + '<h2>Chưa cấu hình AI</h2><p class="hint">Thêm khoá AI trong Cài đặt để chấm bài. Bài đã lưu.</p></div>' + mySubmission(R));
    if (job === 'err') return page('Kết quả Viết', '', top + '<div class="card s4state err">' + ic('alert', 32) + '<h2>Chấm lỗi: AI trả kết quả sai định dạng</h2><button type="button" class="btn pri" data-act="s4:regrade">' + ic('redo', 16) + 'Chấm lại</button></div>' + mySubmission(R));
    if (job === 'short') return page('Kết quả Viết', '', top + '<div class="card s4state">' + ic('alert', 32) + '<h2>Bài quá ngắn để chấm</h2><p class="hint">Task 2 cần ít nhất 125 từ. Bài của bạn có 96 từ.</p><a class="btn out" href="#/ielts/mock-tests?tab=writing">Làm lại</a></div>');
    var whole = job === 'whole';
    var body = top + bandCard(R, whole) + strong(R) + criteria(R) + target(R) + detail(R) + window.S4M.rewrite('w', A.parse().q, A) + tipBox(R);
    return page('Kết quả Viết', '', body);
  }
  function mySubmission(R) { return '<section class="card s4sec"><h2>Bài của bạn</h2><p class="s4essay">' + esc(R.sentences.join(' ')) + '</p></section>'; }
  function bandCard(R, whole) {
    var b = R.bands, lab = whole ? 'Cả đề' : R.kind;
    var cells = CRIT.map(function (c) { return '<div class="s4cell"><small>' + c[1] + '</small><b>' + band(b[c[0]]) + '</b></div>'; }).join('');
    var wholeRow = whole ? '<div class="s4wb"><span>Task 1 <b>6.0</b></span><span>Task 2 <b>6.5</b></span><span class="hint">Band Viết = làm tròn (T1 + 2 × T2) / 3</span></div>' : '';
    return '<section class="card s4band"><div class="s2band"><small>' + lab.toUpperCase() + ' · BAND</small><b>' + (whole ? '6.5' : band(b.overall)) + '</b></div>' +
      '<div class="s4bmeta"><div class="s4chips"><span class="chip">CEFR ' + R.cefr + '</span><span class="chip">' + R.words + ' từ</span><span class="chip">' + (whole ? 'Đề đầy đủ · tính band' : R.scope) + '</span></div><div class="s4cells">' + cells + '</div>' + wholeRow + '</div></section>';
  }
  function strong(R) {
    return '<div class="s2ab s4two"><section class="card s4sec"><h2>Mạnh nhất</h2><ul>' + R.strengths.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></section>' +
      '<section class="card s4sec"><h2>Tập trung tiếp theo</h2><p><b>' + CRIT_L[R.focus.crit] + '.</b> ' + R.focus.comment + '</p></section></div>';
  }
  function criteria(R) {
    return '<section class="card s4sec"><h2>4 tiêu chí</h2>' + CRIT.map(function (c) {
      var o = u.open[c[0]], k = c[0];
      return '<div class="s4crit"><button type="button" class="s4ch" aria-expanded="' + !!o + '" data-act="s4:open" data-v="' + k + '"><span>' + CRIT_L[k] + '</span><b>' + band(R.bands[k]) + '</b>' + ic('chevd', 16) + '</button>' +
        (o ? '<div class="s4cb"><p>' + R.comments[k] + '</p><ul class="s4subs">' + R.sub[k].map(function (s) { return '<li><span>' + s[0] + '</span><b>' + s[1] + '</b></li>'; }).join('') + '</ul><p class="hint">Điểm thành phần chỉ để tham khảo.</p></div>' : '') + '</div>';
    }).join('') + '</section>';
  }
  function target(R) {
    var x = band(R.bands.overall + 0.5);
    var items = R.improvement.slice().sort(function (a, b) { return b.priority - a.priority; });
    return '<section class="card s4sec"><h2>Hướng tới Band ' + x + '</h2><ol class="s4todo">' + items.map(function (i) {
      return '<li' + (i.priority ? ' class="pri"' : '') + '><b>' + i.title + '</b>' + (i.priority ? '<span class="chip warn">Ưu tiên</span>' : '') + '<span class="hint">' + i.detail + '</span></li>';
    }).join('') + '</ol></section>';
  }
  var GRAMMAR_MAP = { 'Subject–verb agreement': 'Present simple', 'Article': 'Articles (a, an, the)' };
  function detail(R) {
    var modes = [['orig', 'Bản gốc'], ['mark', 'Nhận xét'], ['up', 'Viết lại band +1'], ['out', 'Dàn ý của tôi'], ['model', 'Bài mẫu band 9']];
    var tabs = '<div class="s2ptabs" role="tablist">' + CRIT.map(function (c) { return '<button type="button" role="tab" class="s2ptab' + (u.crit === c[0] ? ' on' : '') + '" aria-selected="' + (u.crit === c[0]) + '" data-act="s4:crit" data-v="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>';
    var seg = '<span class="seg s4modes" role="radiogroup">' + modes.map(function (m) { return '<button type="button" role="radio" aria-checked="' + (u.mode === m[0]) + '" class="' + (u.mode === m[0] ? 'on' : '') + '" data-act="s4:mode" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</span>';
    var issues = R.issues.filter(function (i) { return i.crit === u.crit; });
    var left;
    if (u.mode === 'orig') left = '<p class="s4essay">' + esc(R.sentences.join(' ')) + '</p>';
    else if (u.mode === 'mark') {
      left = '<p class="s4essay">' + R.sentences.map(function (s, si) {
        var out = esc(s);
        R.issues.filter(function (i) { return i.s === si && i.crit === u.crit; }).forEach(function (i) {
          var n = issues.indexOf(i) + 1;
          out = out.replace(esc(i.quote), '<mark class="s4mk">' + esc(i.quote) + '<sup>' + n + '</sup></mark>');
        });
        return out;
      }).join(' ') + '</p>';
    } else if (u.mode === 'up') left = R.improved.split('\n\n').map(function (x) { return '<p class="s4essay">' + esc(x) + '</p>'; }).join('');
    else if (u.mode === 'out') left = '<ol class="s4outline">' + R.outline.map(function (o) { return '<li><b>' + o.idea + '</b><span class="hint">Nâng cấp:</span> ' + esc(o.up) + '</li>'; }).join('') + '</ol>';
    else left = '<div class="s2empty">' + ic('book', 28) + '<p>Đề này chưa có bài mẫu</p></div>';
    var right = '<div class="s4rhead"><b>' + band(R.bands[u.crit]) + '</b><p>' + R.comments[u.crit] + '</p></div>';
    if (u.crit === 'lexical') {
      right += '<h3>Phân bố từ A1–C2</h3><div class="s4dist">' + Object.keys(R.vocab).map(function (k) { return '<span class="s4d"><i style="height:' + (R.vocab[k] * 2 + 2) + 'px"></i><small>' + k + '</small><b>' + R.vocab[k] + '%</b></span>'; }).join('') + '</div>' +
        '<h3>Cụm dùng lặp</h3>' + R.rephrase.map(function (r) { return '<div class="s4rep"><b>' + r.phrase + '</b> × ' + r.count + '<div class="s2chips">' + r.alt.map(function (a) { return '<button type="button" class="fchip" data-act="s4:savewords" data-v="' + esc(a) + '">+ ' + a + '</button>'; }).join('') + '</div></div>'; }).join('');
    }
    right += '<h3>Lỗi (' + issues.length + ')</h3>' + (issues.length ? issues.map(function (i, k) {
      var g = GRAMMAR_MAP[i.type];
      return '<div class="s4issue"><span class="s4n">' + (k + 1) + '</span><div><div><del>' + esc(i.quote) + '</del> → <ins>' + esc(i.fix) + '</ins></div><span class="hint">' + i.type + ' · ' + i.why + '</span>' + (g && u.crit === 'grammar' ? '<a class="chip ok" href="#/ielts/grammar">Bài ngữ pháp: ' + g + '</a>' : '') + '</div></div>';
    }).join('') : '<p class="muted">Không có lỗi ở tiêu chí này.</p>');
    return '<section class="card s4sec"><h2>Phản hồi chi tiết</h2>' + tabs + '<div class="s4dbar">' + seg + '</div><div class="s4dgrid"><div class="s4dl">' + left + '</div><div class="s4dr">' + right + '</div></div></section>';
  }
  function tipBox(R) { return '<section class="card s4sec s4tip2"><p>Tiêu chí kéo band xuống nhiều nhất: <b>' + R.tip + '</b></p><a class="btn pri" href="#/ielts/roadmap">Đến lộ trình</a></section>'; }

  // ═════════ Định tuyến ═════════
  function route(p, q, api) {
    A = api;
    var m = window.S4M && window.S4M.route(p, q, A); if (m) return m;
    if (!ACTIVE[p[1]]) return null;
    if (p[1] === 'mock-tests') return { active: 'mock-tests', html: listing(q) };
    if (p[1] === 'writing' && p[2]) return { full: true, html: writeScreen(p[2], q) };
    if (p[1] === 'speaking' && p[2]) return { full: true, html: window.S4S.screen(p[2], q, A) };
    if (p[1] === 'feedback' && p[2] === 'speaking' && p[3]) return { active: 'feedback', html: window.S4S.result(p[3], q, A) };
    if (p[1] === 'feedback' && p[2] === 'writing' && p[3]) return { active: 'feedback', html: resultPage(p[3]) };
    var path = '#/' + p.join('/') + qs(q);
    return { active: ACTIVE[p[1]], html: page('Màn chưa dựng', '', '<p>Màn này dựng ở bước 6–7.</p><p><code>' + esc(path) + '</code></p>') };
  }
  function overlay(api) {
    A = api; var r = A.parse(), p = r.parts, q = r.q;
    if (p[1] === 'mock-tests' && q.pick) return q.pick.charAt(0) === 's' ? window.S4S.pick(q.pick, A) : pickDialog(q.pick);
    if (p[1] === 'speaking' && p[2]) return window.S4S.dialogs(p, q, A);
    if (p[1] === 'writing' && p[2]) return writeDialogs(p, q);
    var o = window.S4M.overlay(p, q, A); if (o) return o;
    return '';
  }
  function act(a, el, api) {
    A = api; var r = A.parse(), q = r.q;
    if (a.indexOf('sp-') === 0) return window.S4S.act(a, el, A);
    if (/^(rw|imp|fb)-/.test(a)) return window.S4M.act(a, el, A);
    if (a === 'kind') { u.gt = el.dataset.v === 'General'; return A.render(); }
    if (a === 'topic') { u.topic = el.dataset.v; return A.render(); }
    if (a === 'scope') { u.scope = u.scope || { 1: true, 2: true }; u.scope[el.dataset.k] = el.checked; return A.render(); }
    if (a === 'closepick') return A.go('/ielts/mock-tests?tab=' + (q.pick && q.pick.charAt(0) === 's' ? 'speaking' : 'writing'));
    if (a === 'closedlg') return A.go(r.path + (q.task ? '?task=' + q.task : ''));
    if (a === 'wtask') { u.wtask = +el.dataset.v; return A.render(); }
    if (a === 'submit') {
      var id = el.dataset.id, d = draft(), whole = !q.task;
      var t1 = wc(d[id + ':1']), t2 = wc(d[id + ':2']);
      var tk = +(q.task || u.wtask || 1), n = wc(d[id + ':' + tk]);
      if (whole && !t2) return A.go(r.path + (r.path.indexOf('?') < 0 ? '?' : '&') + 'submit=1');
      if (n < FLOOR[tk]) { A.toast('Bài quá ngắn để chấm', 'Cần ít nhất ' + FLOOR[tk] + ' từ'); return; }
      return A.go('/ielts/feedback/writing/' + (whole ? 'f7' : 'f1'));
    }
    if (a === 'open') { u.open[el.dataset.v] = !u.open[el.dataset.v]; return A.render(); }
    if (a === 'crit') { u.crit = el.dataset.v; return A.render(); }
    if (a === 'mode') { u.mode = el.dataset.v; return A.render(); }
    if (a === 'savewords') { A.toast('Đã lưu vào Từ của tôi', el.dataset.v); return; }
    if (a === 'regrade') { A.toast('Đã gửi chấm lại'); return A.go('/ielts/feedback/writing/f2'); }
  }
  function after(api) {
    A = api;
    if (window.S4S) window.S4S.tick(A);
    if (window.S4M) window.S4M.after(A);
    var fr = A.frame;
    if (!fr.dataset.s4in) { // gõ bài: đếm từ + tự lưu nháp
      fr.dataset.s4in = '1';
      fr.addEventListener('input', function (ev) {
        var el = ev.target; if (el.id !== 's4ta') return;
        var task = +el.dataset.task, d = draft(); d[el.dataset.id + ':' + task] = el.value; saveDraft(d);
        var n = wc(el.value), c = fr.querySelector('#s4wc'); if (c) c.textContent = n + ' / ' + MIN[task] + ' từ';
        var s = fr.querySelector('#s4save'); if (s) s.textContent = 'Đã tự lưu ' + nowHM();
      });
    }
  }
  window.S4H = { page: page, band: band, tabs: tabs, u: u };
  window.S4 = { route: route, overlay: overlay, act: act, after: after };
})();
