/* Màn Nói (Sprint 4): chọn đề (F1), ghi âm (F4), kết quả (F5). Ghi âm và nhận giọng được mô phỏng.
   Dùng chung khung với s4.js (window.S4H). Thao tác: data-act="s4:sp-...". */
(function () {
  'use strict';
  var T = window.DATA.S4, H = window.S4H, R = T.S_RES;
  var u = { p3: null, micOk: false, prog: {}, part: 'all', rpart: 1, rcrit: 'fluency', rmode: 'orig', gtab: 'err', sscope: null };
  var sp = null, timer = null;
  var JOBS = { g2: 'mixed', g3: 'whisper', g4: 'none', g5: 'wait', g6: 'quota', g7: 'err' };
  var CL = { fluency: 'Fluency & Coherence', lexical: 'Lexical Resource', grammar: 'Grammar Range & Accuracy', pronunciation: 'Pronunciation' };
  var TABS = [['fluency', 'Fluency'], ['lexical', 'Vocabulary'], ['pronunciation', 'Pronunciation'], ['grammar', 'Grammar']];
  var CRITS = [['fluency', 'Fluency'], ['lexical', 'Lexical'], ['grammar', 'Grammar'], ['pronunciation', 'Pronunciation']];

  function mmss(s) { s = Math.max(0, s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function ic(A, n, s) { return A.ic(n, s); }

  // ═════════ F1: danh sách + hộp phạm vi ═════════
  function list(q, A) {
    var body = H.tabs('speaking') + '';
    var rnd = T.S_TESTS.filter(function (t) { return !t.done; })[0];
    body += '<div class="s2bar"><a class="btn out" href="#/ielts/mock-tests?tab=speaking&pick=' + rnd.id + '">' + ic(A, 'redo', 16) + 'Đề ngẫu nhiên</a></div>';
    body += '<div class="s4grid">' + T.S_TESTS.map(function (t) {
      return '<a class="card s2test s4test" href="#/ielts/mock-tests?tab=speaking&pick=' + t.id + '"><span class="s2tk skS">' + ic(A, 'mic', 18) + '</span><span class="s2tb"><b>' + t.name + '</b><span class="hint">3 part · ~14 phút</span>' +
        '<span class="hint">P1 ' + t.p1 + ' · P2 ' + t.p2 + ' · P3 ' + t.p3 + '</span>' + (t.isNew ? '<span class="chip new">Mới</span>' : '') + (t.done ? '<span class="chip ok">Đã làm</span>' : '') + (u.prog[t.id] ? '<span class="chip warn">Tiếp tục · ' + u.prog[t.id] + ' câu đã ghi</span>' : '') + '</span></a>';
    }).join('') + '</div>';
    var link = function (key, v) { var t = T.S_TESTS.filter(function (x) { return x[key] === v; })[0] || T.S_TESTS[0]; return '#/ielts/mock-tests?tab=speaking&pick=' + t.id; };
    body += '<section class="card s4grp"><h2>Part 1 · 11 chủ đề</h2><div class="s2chips">' + T.S_P1.map(function (x) { return '<a class="fchip" href="' + link('p1', x) + '">' + x + '</a>'; }).join('') + '</div></section>';
    body += '<section class="card s4grp"><h2>Part 2 · 5 loại cue card</h2><div class="s2chips">' + T.S_P2.map(function (x) { return '<a class="fchip" href="' + link('p2', x) + '">' + x + '</a>'; }).join('') + '</div></section>';
    var sel = T.S_P3.filter(function (x) { return x[0] === u.p3; })[0];
    body += '<section class="card s4grp"><h2>Part 3 · 8 dạng câu</h2><div class="s2chips" role="group" aria-label="Dạng câu Part 3">' + T.S_P3.map(function (x) { return '<button type="button" class="fchip' + (u.p3 === x[0] ? ' on' : '') + '" data-act="s4:sp-p3" data-v="' + x[0] + '">' + x[0] + '</button>'; }).join('') + '</div>' +
      (sel ? '<div class="s4info ok"><b>' + sel[0] + ':</b> ' + sel[1] + ' <a class="lnk" href="' + link('p3', sel[0]) + '">Luyện dạng này</a></div>' : '<p class="hint">Chọn một dạng để xem khung trả lời gợi ý.</p>') + '</section>';
    return H.page('Đề thi thử', '<a class="btn pri sm" href="#/ielts/exam">Chế độ thi</a>', body);
  }
  function pickDialog(id, A) {
    var t = T.S_TESTS.filter(function (x) { return x.id === id; })[0]; if (!t) return '';
    var sel = u.sscope || { 1: true, 2: true, 3: true };
    var n = [1, 2, 3].filter(function (k) { return sel[k]; });
    var full = n.length === 3;
    var box = function (k, label, sub) { return '<label class="s4opt"><input type="checkbox" data-sact="s4:sp-scope" data-k="' + k + '"' + (sel[k] ? ' checked' : '') + '><span><b>' + label + '</b><span class="hint">' + sub + '</span></span></label>'; };
    var info = full ? '<div class="s4info ok">Đề đầy đủ — 3 part · ~14 phút</div>' : n.length ? '<div class="s4info">Luyện từng part. Lưu dưới dạng bài luyện (không tính band)</div>' : '<div class="s4info bad">Chọn ít nhất 1 part</div>';
    var go = '#/ielts/speaking/' + id + '?parts=' + n.join(',') + (u.micOk ? '' : '&mic=ask');
    var cont = u.prog[id] ? '<a class="btn out" href="#/ielts/speaking/' + id + '?parts=' + n.join(',') + '">Tiếp tục</a>' : '';
    return '<div class="scrim" data-act="s4:closepick"></div><div class="bsheet" role="dialog" aria-modal="true" aria-label="' + t.name + '"><span class="grab"></span>' +
      '<div class="bshead"><button type="button" class="lnkbtn" data-act="s4:closepick">Đóng</button><b>' + t.name + '</b><span class="lnkbtn ghost"></span></div>' +
      '<div class="bsbody"><p class="hint">P1 ' + t.p1 + ' · P2 ' + t.p2 + ' · P3 ' + t.p3 + '</p>' +
      box(1, 'Part 1', '4–5 phút') + box(2, 'Part 2', '3–4 phút') + box(3, 'Part 3', '4–5 phút') + info +
      '<div class="s2dact"><button type="button" class="btn out" data-act="s4:closepick">Huỷ</button>' + cont + (n.length ? '<a class="btn pri" href="' + go + '">' + (full ? 'Bắt đầu' : 'Luyện ' + n.length + ' part') + '</a>' : '<button class="btn pri" disabled>Bắt đầu</button>') + '</div></div></div>';
  }

  // ═════════ F4: màn Nói ═════════
  function flat(parts) {
    var out = [];
    parts.forEach(function (p) {
      if (p === 1) T.S_EX.p1.forEach(function (g) { g.qs.forEach(function (x) { out.push({ part: 1, text: x, topic: g.topic }); }); });
      if (p === 2) out.push({ part: 2, text: T.S_EX.p2.title, cue: true });
      if (p === 3) T.S_EX.p3.forEach(function (x) { out.push({ part: 3, text: x }); });
    });
    return out;
  }
  function init(id, q) {
    var parts = (q.parts || '1,2,3').split(',').map(Number).filter(Boolean);
    var key = id + ':' + parts.join(',');
    if (!sp || sp.key !== key || q.rec || q.silent || q.upload || q.tts || q.exit) {
      var qs = flat(parts), st = 'ready', t = 0, stat = false;
      if (q.rec === '1') { st = 'rec'; t = 21; stat = true; if (!parts.length || parts[0] !== 2) parts = [2]; }
      sp = { key: key, id: id, parts: parts, qs: qs, i: 0, st: st, t: t, stat: stat, done: 0, silent: q.silent === '1', upload: q.upload === 'err', tts: q.tts === 'err' };
      if (q.rec === '1' || q.rec === 'done') { sp.qs = flat([2]); sp.parts = [2]; sp.st = q.rec === '1' ? 'rec' : 'done'; sp.t = q.rec === '1' ? 21 : 43; sp.stat = true; }
      else if (parts[0] === 2) { sp.st = 'prep'; sp.t = 18; sp.stat = !!q.parts && !q.live; }
      if (q.silent === '1') { sp.st = 'silent'; sp.stat = true; }
    }
    return sp;
  }
  function micScreen(q, A) {
    var denied = q.mic === 'denied';
    var steps = '<ol class="s4steps"><li>Bấm biểu tượng ổ khoá cạnh địa chỉ trang trong Chrome.</li><li>Chọn <b>Micro</b> → <b>Cho phép</b>.</li><li>Tải lại trang rồi bấm <b>Thử lại</b>.</li></ol>';
    return '<div class="solo s4write"><header class="s2th s3th s4th"><a class="s2x" href="#/ielts/mock-tests?tab=speaking" aria-label="Danh sách">' + ic(A, 'chevl', 18) + '<span>Danh sách</span></a><span class="s2tt">Nói</span></header>' +
      '<div class="s4center card">' + ic(A, 'mic', 40) + (denied ? '<h2>Micro đang bị chặn</h2><p class="hint">Trang cần micro để ghi âm câu trả lời của bạn.</p>' + steps + '<a class="btn pri" href="#/ielts/speaking/' + (A.parse().parts[2] || 's1') + '?mic=ask">Thử lại</a>' : '<h2>Cho phép dùng micro</h2><p class="hint">Bài Nói cần ghi âm câu trả lời. Âm thanh chỉ dùng để nhận giọng và chấm bài của bạn.</p><button type="button" class="btn pri" data-act="s4:sp-allow" data-id="' + (A.parse().parts[2] || 's1') + '">Cho phép micro</button><a class="lnk" href="#/ielts/speaking/' + (A.parse().parts[2] || 's1') + '?mic=denied">Mô phỏng: bị từ chối</a>') + '</div></div>';
  }
  // Hàng 2: tiến độ câu trong phần (chỉ xem, thi thật không nhảy câu)
  function progRow(idx, n) {
    var b = '';
    for (var k = 1; k <= n; k++) b += '<span class="s3sn' + (k === idx ? ' on' : k < idx ? ' done' : '') + '"' + (k === idx ? ' aria-current="step"' : '') + '>' + k + '</span>';
    return '<nav class="s3snav s4prog" aria-label="Tiến độ"><span class="s2cnt">Câu ' + idx + '/' + n + '</span><span class="s3snl">' + b + '</span></nav>';
  }
  function screen(id, q, A) {
    if (q.mic) return micScreen(q, A);
    var s = init(id, q), cur = s.qs[s.i] || s.qs[0], part = cur.part;
    var inPart = s.qs.filter(function (x) { return x.part === part; }), idx = inPart.indexOf(cur) + 1;
    var done = {}; s.qs.forEach(function (x, k) { if (k < s.i) done[x.part] = (done[x.part] || 0) + 1; });
    var ptabs = '<span class="seg" role="tablist" aria-label="Part">' + [1, 2, 3].map(function (p) {
      var on = s.parts.indexOf(p) >= 0, fin = on && s.qs.filter(function (x) { return x.part === p; }).every(function (x) { return s.qs.indexOf(x) < s.i; });
      return '<span role="tab" class="segb' + (p === part ? ' on' : '') + (on ? '' : ' dis') + '" aria-selected="' + (p === part) + '"' + (on ? '' : ' aria-disabled="true"') + '>Part ' + p + (fin ? ' ' + ic(A, 'check', 14) : '') + '</span>';
    }).join('') + '</span>';
    var head = '<header class="s2th s3th s4th"><a class="s2x" href="#/ielts/speaking/' + id + '?exit=1' + (q.parts ? '&parts=' + q.parts : '') + '" aria-label="Danh sách">' + ic(A, 'chevl', 18) + '<span>Danh sách</span></a><span class="s2tt">Nói</span><span class="s3sp"></span>' + ptabs + '<button type="button" class="btn pri" data-act="s4:sp-finish">Hoàn thành</button></header>' + (cur.cue ? '' : progRow(idx, inPart.length));
    var max = T.S_MAX[part];
    var judgeTxt = idx === 1 ? T.S_EX.judge[part] : '';
    var left = '<section class="s4left s4sleft" aria-label="Giám khảo"><div class="s4judge"><span class="s4jav">' + ic(A, 'user', 18) + '</span><div><small class="hint">Giám khảo</small><p>' + (judgeTxt || '…') + '</p></div></div>' +
      (s.tts ? '<div class="s4info warn" role="alert">Không phát được giọng giám khảo — đọc câu hỏi bên dưới.</div>' : '') +
      (cur.cue ? '<div class="s4cue card"><b>' + T.S_EX.p2.title + '</b><p class="hint">You should say:</p><ul>' + T.S_EX.p2.say.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' : (cur.topic ? '<span class="chip">' + cur.topic + '</span>' : '') + '<p class="s4q">' + cur.text + '</p>') +
      '<button type="button" class="btn out s4rep2" data-act="s4:sp-replay">' + ic(A, 'play', 14) + 'Nghe lại</button></section>';
    var hint = part === 1 ? '2–3 câu: trả lời, lý do, 1 chi tiết' : part === 3 ? '3–5 câu: quan điểm, lý do, ví dụ' : 'Nói liên tục 1–2 phút, đủ 4 ý trên thẻ';
    var timeLbl, main;
    if (s.st === 'prep') {
      timeLbl = '<span class="s4tm" id="s4t">Chuẩn bị ' + mmss(60 - s.t) + '</span>';
      main = '<button type="button" class="btn pri s4rbtn" data-act="s4:sp-start">' + ic(A, 'mic', 18) + 'Bắt đầu nói · tối đa 2:00</button><p class="hint">Hết 1:00 chuẩn bị, máy không tự ghi. Bấm nút để bắt đầu nói.</p>';
    } else if (s.st === 'rec') {
      timeLbl = '<span class="s4tm rec" id="s4t">' + ic(A, 'mic', 16) + ' <span id="s4tv">' + mmss(s.t) + ' / ' + mmss(max) + '</span></span>';
      main = '<div class="s4wave" aria-hidden="true">' + Array(28).join('<i></i>').split('</i>').slice(0, 27).map(function (x, k) { return '<i style="animation-delay:-' + (k * 0.07).toFixed(2) + 's"></i>'; }).join('') + '</div><button type="button" class="btn pri s4rbtn stop" id="s4rec" data-act="s4:sp-stop">Dừng</button>';
    } else if (s.st === 'done') {
      timeLbl = '<span class="s4tm">Đã ghi ' + mmss(s.t) + '</span>';
      main = '<div class="s4acts"><button type="button" class="btn out" data-act="s4:sp-redo">Ghi lại</button><button type="button" class="btn pri" data-act="s4:sp-next">' + (s.i >= s.qs.length - 1 ? 'Nộp bài' : 'Phần tiếp theo') + '</button></div>';
    } else if (s.st === 'silent') {
      timeLbl = '<span class="s4tm">Đã ghi 0:01</span>';
      main = '<p class="hint">Không nghe thấy giọng. Ghi lại để tiếp tục.</p>';
    } else {
      timeLbl = '<span class="s4tm">0:00 / ' + mmss(max) + '</span>';
      main = '<button type="button" class="btn pri s4rbtn" data-act="s4:sp-start">' + ic(A, 'mic', 18) + 'Bắt đầu ghi</button><p class="hint">Dừng sau 5 giây im lặng hoặc khi hết ' + max + ' giây. Demo: dừng trước 2 giây = im lặng.</p>';
    }
    var up = s.upload ? '<div class="s4info bad" role="alert">Tải lên lỗi. Bản ghi vẫn được giữ. <button type="button" class="btn out" data-act="s4:sp-retry">Thử tải lại</button></div>' : '';
    var right = '<section class="s4right s4sright" aria-label="Ghi âm"><div class="s4sbar"><span class="hint">Part ' + part + '</span>' + timeLbl + '</div>' + main + up +
      '<p class="s4tip">' + hint + '</p>' + ((s.st === 'ready' || s.st === 'prep') ? '<button type="button" class="btn ghost s4skip" data-act="s4:sp-skip">Bỏ qua câu</button>' : '') + '</section>';
    return '<div class="solo s4write">' + head + '<div class="s4split">' + left + right + '</div></div>';
  }
  function dialogs(p, q, A) {
    var id = p[2];
    var box = function (title, body, acts) { return '<div class="scrim" data-act="s4:sp-close"></div><div class="bsheet" role="dialog" aria-modal="true" aria-label="' + title + '"><span class="grab"></span><div class="bshead"><span class="lnkbtn ghost"></span><b>' + title + '</b><span class="lnkbtn ghost"></span></div><div class="bsbody">' + body + '<div class="s2dact">' + acts + '</div></div></div>'; };
    if (sp && sp.st === 'silent') return box('Không nghe thấy giọng', '<p>Không nghe thấy giọng — Ghi lại?</p><p class="hint">Âm lượng dưới ngưỡng. Kiểm tra micro rồi ghi lại.</p>', '<button type="button" class="btn out" data-act="s4:sp-skip">Bỏ qua câu</button><button type="button" class="btn pri" data-act="s4:sp-redo">Ghi lại</button>');
    if (q.exit === '1') return box('Thoát giữa chừng?', '<p>Câu đã ghi được giữ lại. Lần sau bấm <b>Tiếp tục</b> để làm tiếp.</p>', '<a class="btn out" href="#/ielts/speaking/' + id + (q.parts ? '?parts=' + q.parts : '') + '">Ở lại</a><a class="btn pri" href="#/ielts/mock-tests?tab=speaking" data-act="s4:sp-leave">Thoát</a>');
    return '';
  }
  function tick(A) {
    if (timer) clearInterval(timer); timer = null;
    if (!sp || sp.stat || (sp.st !== 'rec' && sp.st !== 'prep')) return;
    timer = setInterval(function () {
      var fr = A.frame, el = fr.querySelector('#s4t');
      if (!el || !sp || (sp.st !== 'rec' && sp.st !== 'prep')) { clearInterval(timer); timer = null; return; }
      sp.t++;
      if (sp.st === 'prep') { if (sp.t >= 60) { sp.t = 60; clearInterval(timer); timer = null; } el.textContent = 'Chuẩn bị ' + mmss(60 - sp.t); }
      else { var v = fr.querySelector('#s4tv'); if (v) v.textContent = mmss(sp.t) + ' / ' + mmss(T.S_MAX[sp.qs[sp.i].part]); if (sp.t >= T.S_MAX[sp.qs[sp.i].part]) stop(A); }
    }, 1000);
  }
  function stop(A) {
    var t = sp.t; clearInterval(timer); timer = null;
    if (t < 2) { sp.st = 'silent'; sp.stat = true; return A.render(); }
    if (sp.qs[sp.i].part === 2) { sp.st = 'done'; return A.render(); }
    advance(A);
  }
  function advance(A) {
    sp.done++; u.prog[sp.id] = sp.done;
    if (sp.i >= sp.qs.length - 1) { delete u.prog[sp.id]; sp = null; return A.go('/ielts/feedback/speaking/g1'); }
    sp.i++; sp.t = 0; sp.stat = false; sp.silent = false; sp.upload = false;
    sp.st = sp.qs[sp.i].part === 2 ? 'prep' : 'ready';
    if (sp.st === 'prep') sp.t = 0;
    A.render();
  }
  function act(a, el, A) {
    var r = A.parse();
    if (a === 'sp-p3') { u.p3 = u.p3 === el.dataset.v ? null : el.dataset.v; return A.render(); }
    if (a === 'sp-scope') { u.sscope = u.sscope || { 1: true, 2: true, 3: true }; u.sscope[el.dataset.k] = el.checked; return A.render(); }
    if (a === 'sp-allow') { u.micOk = true; return A.go('/ielts/speaking/' + el.dataset.id + '?parts=1,2,3&live=1'); }
    if (a === 'sp-start') { if (!sp) return; sp.st = 'rec'; sp.t = 0; sp.stat = false; return A.render(); }
    if (a === 'sp-stop') return stop(A);
    if (a === 'sp-redo') { if (!sp) return; sp.st = sp.qs[sp.i].part === 2 ? 'prep' : 'ready'; sp.t = 0; sp.stat = false; return A.render(); }
    if (a === 'sp-next' || a === 'sp-retry') return advance(A);
    if (a === 'sp-skip') return advance(A);
    if (a === 'sp-replay') return A.toast('Đang phát giọng giám khảo');
    if (a === 'sp-finish') { sp = null; return A.go('/ielts/feedback/speaking/g1'); }
    if (a === 'sp-close') return A.go(r.path + (r.q.parts ? '?parts=' + r.q.parts : ''));
    if (a === 'sp-leave') { sp = null; return; }
    // kết quả
    if (a === 'sp-rpart') { u.rpart = +el.dataset.v; return A.render(); }
    if (a === 'sp-rcrit') { u.rcrit = el.dataset.v; return A.render(); }
    if (a === 'sp-rmode') { u.rmode = el.dataset.v; return A.render(); }
    if (a === 'sp-gtab') { u.gtab = el.dataset.v; return A.render(); }
    if (a === 'sp-open') { H.u.open[el.dataset.v] = !H.u.open[el.dataset.v]; return A.render(); }
    if (a === 'sp-listen') return A.toast('Đang phát bản ghi của bạn');
    if (a === 'sp-rerec') return A.go('/ielts/speaking/s1?parts=2&live=1');
    if (a === 'sp-regrade') { A.toast('Đã gửi chấm lại'); return A.go('/ielts/feedback/speaking/g5'); }
  }

  // ═════════ F5: kết quả Nói ═════════
  function answersFor(job) {
    var ans = JSON.parse(JSON.stringify(R.answers));
    if (job === 'mixed') { ans[1].status = 'silent'; ans[3].status = 'too_short'; }
    if (job === 'whisper') ans.forEach(function (a) { if (a.status === 'ok') a.status = 'waiting_whisper'; });
    if (job === 'none') ans.forEach(function (a) { if (a.status === 'ok') a.status = 'silent'; });
    return ans;
  }
  var STAT = { skipped: 'Bỏ qua', silent: 'Im lặng', too_short: 'Quá ngắn', waiting_whisper: 'Chờ nhận giọng' };
  function result(id, q, A) {
    var job = JOBS[id] || 'done';
    var top = '<a class="lnk" href="#/ielts/feedback">' + ic(A, 'chevl', 14) + 'Nhận xét</a>';
    var ans = answersFor(job);
    if (q.tab) u.rcrit = ({ fluency: 'fluency', vocab: 'lexical', pron: 'pronunciation', grammar: 'grammar' })[q.tab] || u.rcrit;
    var state = function (icn, h, p, extra, cls) { return H.page('Kết quả Nói', '', top + '<div class="card s4state ' + (cls || '') + '">' + ic(A, icn, 32) + '<h2>' + h + '</h2>' + (p ? '<p class="hint">' + p + '</p>' : '') + (extra || '') + '</div>' + answersBlock(ans, A)); };
    if (job === 'wait') return state('clock', 'Đang chấm…', 'Trang tự cập nhật mỗi 15 giây.');
    if (job === 'quota') return state('alert', 'Hết lượt AI hôm nay — bài sẽ được chấm vào ngày mai', 'Bản ghi đã lưu. Bạn vẫn xem được bài.');
    if (job === 'err') return state('alert', 'Chấm lỗi: AI trả kết quả sai định dạng', '', '<button type="button" class="btn pri" data-act="s4:sp-regrade">' + ic(A, 'redo', 16) + 'Chấm lại</button>', 'err');
    if (job === 'whisper') return state('clock', 'Chờ nhận giọng', 'Bài đã lưu. Hệ thống sẽ tự nhận giọng và chấm, bạn quay lại xem sau.', '');
    if (job === 'none') return state('alert', 'Không có câu nào đủ để chấm', 'Các câu đều im lặng hoặc quá ngắn. Hãy làm lại bài.', '<a class="btn pri" href="#/ielts/mock-tests?tab=speaking">Làm một đề</a>');
    var graded = job === 'mixed' ? '2/3' : R.parts;
    var body = top + bandCard(graded, A) + strong(A) + criteria(A) + target(A) + detail(ans, job, q, A) + window.S4M.rewrite('s', q, A) +
      '<section class="card s4sec s4tip2"><p>Tiêu chí kéo band xuống nhiều nhất: <b>' + R.tip + '</b></p><a class="btn pri" href="#/ielts/roadmap">Đến lộ trình</a></section>';
    return H.page('Kết quả Nói', '', body);
  }
  function bandCard(graded, A) {
    var b = R.bands;
    var cells = CRITS.map(function (c) { return '<div class="s4cell"><small>' + c[1] + '</small><b>' + H.band(b[c[0]]) + '</b></div>'; }).join('');
    return '<section class="card s4band"><div class="s2band"><small>SPEAKING · BAND</small><b>' + H.band(b.overall) + '</b></div><div class="s4bmeta"><div class="s4chips"><span class="chip">CEFR ' + R.cefr + '</span><span class="chip">Đề đầy đủ · tính band</span><span class="chip">Đã chấm ' + graded + ' part</span><span class="chip warn">ước lượng từ transcript</span></div><div class="s4cells">' + cells + '</div></div></section>';
  }
  function strong(A) {
    return '<div class="s2ab s4two"><section class="card s4sec"><h2>Mạnh nhất</h2><ul>' + R.strengths.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></section><section class="card s4sec"><h2>Tập trung tiếp theo</h2><p><b>' + CL[R.focus.crit] + '.</b> ' + R.focus.comment + '</p></section></div>';
  }
  function criteria(A) {
    return '<section class="card s4sec"><h2>4 tiêu chí</h2>' + CRITS.map(function (c) {
      var k = c[0], o = H.u.open['s' + k];
      return '<div class="s4crit"><button type="button" class="s4ch" aria-expanded="' + !!o + '" data-act="s4:sp-open" data-v="s' + k + '"><span>' + CL[k] + '</span><b>' + H.band(R.bands[k]) + '</b>' + ic(A, 'chevd', 16) + '</button>' +
        (o ? '<div class="s4cb"><p>' + R.comments[k] + '</p><ul class="s4subs">' + R.sub[k].map(function (s) { return '<li><span>' + s[0] + '</span><b>' + s[1] + '</b></li>'; }).join('') + '</ul><p class="hint">Điểm thành phần chỉ để tham khảo.</p></div>' : '') + '</div>';
    }).join('') + '</section>';
  }
  function target(A) {
    var items = R.improvement.slice().sort(function (a, b) { return b.priority - a.priority; });
    return '<section class="card s4sec"><h2>Hướng tới Band ' + H.band(R.bands.overall + 0.5) + '</h2><ol class="s4todo">' + items.map(function (i) { return '<li' + (i.priority ? ' class="pri"' : '') + '><b>' + i.title + '</b>' + (i.priority ? '<span class="chip warn">Ưu tiên</span>' : '') + '<span class="hint">' + i.detail + '</span></li>'; }).join('') + '</ol></section>';
  }
  function answersBlock(ans, A) {
    return '<section class="card s4sec"><h2>Câu trả lời của bạn</h2>' + ans.map(function (a) { return ansView(a, 'orig', null, A); }).join('') + '</section>';
  }
  function hl(text, pats, cls) {
    var out = A_esc(text);
    pats.forEach(function (p, k) { if (!p.re) return; out = out.replace(p.re, function (m) { return '<mark class="' + cls + '">' + m + (p.n ? '<sup>' + p.n + '</sup>' : '') + '</mark>'; }); });
    return out;
  }
  var A_esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function ansView(a, mode, crit, A) {
    var head = '<div class="s4ah"><span class="s4n s4nn">' + a.n + '</span><b>' + a.q + '</b></div>';
    if (a.status !== 'ok') {
      var lbl = STAT[a.status] || 'Không chấm';
      var redo = (a.part === 2 && (a.status === 'silent' || a.status === 'too_short')) ? '<button type="button" class="btn out" data-act="s4:sp-rerec">Ghi lại</button>' : '';
      return '<div class="s4ans muted2">' + head + '<div class="s4chips"><span class="chip gray">Không chấm</span><span class="hint">' + lbl + (a.status === 'too_short' ? ' · Câu trả lời quá ngắn để chấm' : a.status === 'silent' ? ' · Không nghe thấy giọng' : '') + '</span></div>' + redo + '</div>';
    }
    var low = a.conf < 0.6 ? '<span class="chip warn">Nghe không rõ</span>' : '';
    var body;
    if (mode === 'better') body = '<p class="s4essay">' + A_esc(a.better) + '</p>';
    else if (mode === 'mark') {
      var is = R.issues.filter(function (i) { return i.a === a.n && i.crit === crit; });
      var pats = is.map(function (i, k) { return { re: new RegExp(i.quote.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), n: k + 1 }; });
      if (crit === 'fluency') pats = [{ re: /\b(uh|um)\b/gi }];
      if (crit === 'lexical') pats = R.rephrase.map(function (r) { return { re: new RegExp(r.phrase, 'gi') }; });
      body = '<p class="s4essay">' + hl(a.text, pats, 's4mk') + '</p>';
    } else body = '<p class="s4essay' + (a.conf < 0.6 ? ' s4low' : '') + '">' + A_esc(a.text) + '</p>';
    return '<div class="s4ans">' + head + body + '<div class="s4chips">' + low + '<button type="button" class="btn ghost s4lis" data-act="s4:sp-listen">' + ic(A, 'play', 14) + 'Nghe lại · ' + a.sec + 's</button></div></div>';
  }
  function detail(ans, job, q, A) {
    var part = u.rpart, crit = u.rcrit;
    var pt = '<div class="s2ptabs" role="tablist">' + [1, 2, 3].map(function (p) { return '<button type="button" role="tab" class="s2ptab' + (part === p ? ' on' : '') + '" aria-selected="' + (part === p) + '" data-act="s4:sp-rpart" data-v="' + p + '">Part ' + p + '</button>'; }).join('') + '</div>';
    var ct = '<div class="s2ptabs" role="tablist">' + TABS.map(function (c) { return '<button type="button" role="tab" class="s2ptab' + (crit === c[0] ? ' on' : '') + '" aria-selected="' + (crit === c[0]) + '" data-act="s4:sp-rcrit" data-v="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>';
    var modes = [['orig', 'Bản gốc'], ['mark', 'Nhận xét'], ['better', 'Câu trả lời band +1']];
    var seg = '<span class="seg s4modes" role="radiogroup">' + modes.map(function (m) { return '<button type="button" role="radio" aria-checked="' + (u.rmode === m[0]) + '" class="' + (u.rmode === m[0] ? 'on' : '') + '" data-act="s4:sp-rmode" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</span>';
    var pa = ans.filter(function (a) { return a.part === part; });
    var left = pa.length ? pa.map(function (a) { return ansView(a, u.rmode, crit, A); }).join('') : '<p class="muted">Không có câu nào ở Part này.</p>';
    var okA = pa.filter(function (a) { return a.status === 'ok'; });
    var right = '<div class="s4rhead"><b>' + H.band(R.bands[crit]) + '</b><p>' + R.comments[crit] + '</p></div>';
    if (crit === 'fluency') {
      var wpm = okA.length ? Math.round(okA.reduce(function (s, a) { return s + a.wpm; }, 0) / okA.length) : 0;
      var pos = Math.max(0, Math.min(100, (wpm - 60) / 140 * 100)), lab = wpm < 120 ? 'Chậm' : wpm <= 150 ? 'Lý tưởng' : 'Nhanh';
      var conn = {}, pauses = 0, fill = 0; okA.forEach(function (a) { Object.keys(a.conn).forEach(function (k) { conn[k] = (conn[k] || 0) + a.conn[k]; }); pauses += a.pauses; fill += (a.fillers.uh || 0) + (a.fillers.um || 0); });
      right += okA.length ? '<h3>Tốc độ nói</h3><div class="s4gauge"><div class="s4gbar"><span class="s4g1"></span><span class="s4g2"></span><span class="s4g3"></span><i style="left:' + pos + '%"></i></div><div class="s4gl2"><small>60</small><small>120</small><small>150</small><small>200</small></div></div><p><b>' + wpm + ' từ/phút</b> · <span class="chip ' + (lab === 'Lý tưởng' ? 'ok' : 'warn') + '">' + lab + '</span></p>' +
        '<h3>Từ nối</h3><div class="s2chips">' + Object.keys(conn).map(function (k) { return '<span class="chip">' + k + ' × ' + conn[k] + '</span>'; }).join('') + '</div><h3>Ngập ngừng</h3><p>' + pauses + ' lần lặng ≥ 0,6 giây · ' + fill + ' từ đệm (uh/um)</p>' : '<p class="muted">Không có câu nào được chấm ở Part này.</p>';
    } else if (crit === 'lexical') {
      right += '<h3>Phân bố từ A1–C2</h3><div class="s4dist">' + Object.keys(R.vocab).map(function (k) { return '<span class="s4d"><i style="height:' + (R.vocab[k] * 2 + 2) + 'px"></i><small>' + k + '</small><b>' + R.vocab[k] + '%</b></span>'; }).join('') + '</div><h3>Cụm dùng lặp</h3>' +
        R.rephrase.map(function (r) { return '<div class="s4rep"><b>' + r.phrase + '</b> × ' + r.count + '<div class="s2chips">' + r.alt.map(function (x) { return '<button type="button" class="fchip" data-act="s4:savewords" data-v="' + x + '">+ ' + x + '</button>'; }).join('') + '</div></div>'; }).join('');
    } else {
      var isu = R.issues.filter(function (i) { return i.crit === crit && pa.some(function (a) { return a.n === i.a && a.status === 'ok'; }); });
      if (q.clean === '1' && crit === 'grammar') isu = [];
      if (crit === 'grammar') {
        right += '<div class="s2ptabs"><button type="button" class="s2ptab' + (u.gtab === 'err' ? ' on' : '') + '" data-act="s4:sp-gtab" data-v="err">Lỗi (' + isu.length + ')</button><button type="button" class="s2ptab' + (u.gtab === 'fixed' ? ' on' : '') + '" data-act="s4:sp-gtab" data-v="fixed">Đã sửa (0)</button></div>';
        if (u.gtab === 'fixed') isu = null;
      } else right += '<h3>Lỗi phát âm (' + isu.length + ')</h3>';
      if (isu === null) right += '<p class="muted">Chưa có câu nào được sửa.</p>';
      else if (!isu.length) right += '<div class="s2empty">' + ic(A, 'check', 28) + '<p>' + (crit === 'grammar' ? 'Không có lỗi Grammar nào — làm tốt lắm.' : 'Không có lỗi phát âm ở Part này.') + '</p></div>';
      else right += isu.map(function (i, k) {
        return '<div class="s4issue"><span class="s4n">' + (k + 1) + '</span><div><div>Câu ' + i.a + ' · ' + (crit === 'grammar' ? '<del>' + A_esc(i.quote) + '</del> → <ins>' + A_esc(i.fix) + '</ins>' : '<b>' + A_esc(i.quote) + '</b> ' + (i.ipa ? '<span class="s4ipa">' + i.ipa + '</span>' : '')) + '</div><span class="hint">' + i.type + ' · ' + (crit === 'grammar' ? i.why : i.fix + ' · ' + i.why) + '</span></div></div>';
      }).join('');
      if (crit === 'pronunciation') right += '<p class="hint">Ước lượng từ lời đã nhận. Câu máy nghe không chắc được tô vàng "Nghe không rõ".</p>';
    }
    return '<section class="card s4sec"><h2>Phản hồi chi tiết</h2>' + pt + ct + '<div class="s4dbar">' + seg + '</div><div class="s4dgrid"><div class="s4dl">' + left + '</div><div class="s4dr">' + right + '</div></div></section>';
  }

  window.S4S = { list: list, pick: pickDialog, screen: screen, dialogs: dialogs, result: result, act: act, tick: tick, hasSp: function () { return !!sp; } };
})();
