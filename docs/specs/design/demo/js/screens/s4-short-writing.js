/* Viết ngắn (S4 · F9): Viết câu (Nền tảng, chặng 3–7) và Viết đoạn (chặng 8–12) + AI nhận xét từng câu. Spec: docs/specs/sprint-4/F9-short-writing.md.
   Route: /ielts/writing/short?mode=sentence|paragraph[&st=empty|typing|grading|result|quota][&ai=0 (hết lượt khi nộp)][&from=road&node=<mục>&s=<kịch bản>].
   Khung làm bài + ô viết dùng lại class của màn Viết (s4-split, s4-ta, s4-foot). AI chấm là mô phỏng: kết quả mẫu cố định.
   Phải nạp TRƯỚC s4-write-speak.js (route /ielts/writing/<id> của nó sẽ bắt "short"). */
(function () {
  'use strict';
  var ui = { hash: null, text: { sentence: null, paragraph: null }, t: null, res: { sentence: null, paragraph: null } };
  var P = {
    sentence: {
      title: 'Viết câu', cap: 'Chặng 3 · Nền tảng · Ngữ pháp: từ loại + vị trí',
      prompt: 'Viết 3 câu dùng thì quá khứ đơn kể về cuối tuần trước của bạn.',
      reqs: [['n', '3 câu, mỗi câu từ 5 từ'], ['', 'Thì quá khứ đơn (went, visited, ate…)'], ['', 'Tính từ đứng trước danh từ']],
      hint: 'Gợi ý mở câu: Last weekend I… · On Saturday morning we… · In the evening…',
      typing: 'Last weekend I visited my grandparents in Nam Dinh. We cooked a big dinner together.',
      sample: 'Last weekend I go to the beach with my family. We swam in the sea beautiful and ate seafood. In the evening we watched a film at home.',
      fb: [
        { o: 'Last weekend I go to the beach with my family.', mk: [['go', 'went']], b: 'Last weekend I went to the beach with my family.', w: 'Việc đã xong ở quá khứ → quá khứ đơn: go → went.' },
        { o: 'We swam in the sea beautiful and ate seafood.', mk: [['the sea beautiful', 'the beautiful sea']], b: 'We swam in the beautiful sea and ate fresh seafood.', w: 'Tính từ đứng trước danh từ: the beautiful sea.' },
        { o: 'In the evening we watched a film at home.', mk: [], b: 'In the evening, we relaxed and watched a film at home.', w: 'Đúng. Thêm dấu phẩy sau cụm chỉ thời gian ở đầu câu cho dễ đọc.' }
      ],
      score: 7, chips: [['Đủ 3/3 câu', 'ok'], ['Đúng thì 2/3', 'warn'], ['Vị trí từ 2/3', 'warn']],
      summary: 'Đúng chủ đề, đủ câu. Sửa 2 lỗi: thì quá khứ và vị trí tính từ.'
    },
    paragraph: {
      title: 'Viết đoạn', cap: 'Chặng 9 · Nền tảng · Ngữ pháp: mệnh đề quan hệ',
      prompt: 'Viết 1 đoạn 80–120 từ về một người bạn ngưỡng mộ.',
      reqs: [['w', '80–120 từ'], ['', 'Câu chủ đề ở đầu đoạn'], ['', '2–3 ý hỗ trợ, có ví dụ'], ['', 'Câu kết'], ['', 'Ít nhất 1 mệnh đề quan hệ (who / which)']],
      hint: 'Dàn ý: câu chủ đề (ai, vì sao) → ý 1 + ví dụ → ý 2 + ví dụ → câu kết.',
      typing: 'The person who I admire most is my aunt Lan, a nurse in Hanoi. She works in a hospital which is always busy, and she always help her patients with a smile. Last year, when my grandfather was ill, she stayed with him every night after work.',
      sample: 'The person who I admire most is my aunt Lan, a nurse in Hanoi. She works in a hospital which is always busy, and she always help her patients with a smile. Last year, when my grandfather was ill, she stayed with him every night after work. She even cooked his favourite soup and read the newspaper to him. She also teach me how to stay calm when things go wrong at school or at home. Because she is kind, patient and hard-working.',
      fb: [
        { o: 'The person who I admire most is my aunt Lan, a nurse in Hanoi.', mk: [], b: null, w: 'Câu chủ đề rõ: nói ngay người bạn ngưỡng mộ.' },
        { o: 'She works in a hospital which is always busy, and she always help her patients with a smile.', mk: [['help', 'helps']], b: 'She works in a hospital which is always busy, and she always helps her patients with a smile.', w: 'Chủ ngữ số ít (she), hiện tại đơn → động từ thêm -s.' },
        { o: 'Last year, when my grandfather was ill, she stayed with him every night after work.', mk: [], b: null, w: 'Ví dụ cụ thể cho ý hỗ trợ.' },
        { o: 'She even cooked his favourite soup and read the newspaper to him.', mk: [], b: null, w: 'Tốt: thêm chi tiết cho ví dụ trước.' },
        { o: 'She also teach me how to stay calm when things go wrong at school or at home.', mk: [['teach', 'teaches']], b: 'She also teaches me how to stay calm when things go wrong at school or at home.', w: 'Chủ ngữ số ít (she) → teaches.' },
        { o: 'Because she is kind, patient and hard-working.', mk: [['Because she', 'I admire her because she']], b: 'I admire her because she is kind, patient and hard-working.', w: 'Câu chỉ có mệnh đề "because" là câu cụt; cần mệnh đề chính. Câu này làm câu kết.' }
      ],
      structure: [['Câu chủ đề', 1, 'Câu 1'], ['Ý hỗ trợ + ví dụ', 1, 'Câu 2–5'], ['Câu kết', 0, 'Câu 6 là câu cụt'], ['Mệnh đề quan hệ', 1, 'who, which']],
      score: 7, chips: [['83 từ', 'ok'], ['3 lỗi ngữ pháp', 'warn'], ['Cấu trúc đoạn 3/4', 'warn']],
      summary: 'Ý rõ, ví dụ tốt. Sửa động từ số ít và viết lại câu kết.'
    }
  };
  function modeOf(q) { return q.mode === 'paragraph' ? 'paragraph' : 'sentence'; }
  function words(t) { return (t || '').trim().split(/\s+/).filter(Boolean).length; }
  function sentences(t) { return (t || '').split(/[.!?]+/).filter(function (s) { return words(s) >= 5; }).length; }
  function valid(mode, t) { return mode === 'sentence' ? sentences(t) >= 3 : words(t) >= 80; }
  function countTxt(mode, t) {
    var w = words(t);
    return mode === 'sentence' ? w + ' từ · ' + Math.min(sentences(t), 9) + '/3 câu' : w + ' / 80–120 từ';
  }
  function needTxt(mode, t) {
    if (mode === 'sentence') { var n = 3 - sentences(t); return n > 0 ? 'Cần thêm ' + n + ' câu để nộp' : ''; }
    var w = words(t); return w < 80 ? 'Cần thêm ' + (80 - w) + ' từ để nộp' : w > 120 ? 'Hơi dài: nên ≤ 120 từ' : '';
  }
  function reqOk(r, mode, t) { return r[0] === 'n' ? sentences(t) >= 3 : r[0] === 'w' ? words(t) >= 80 && words(t) <= 120 : null; }
  function keep(q, extra) {
    var o = Object.assign({ mode: modeOf(q), from: q.from, node: q.node, s: q.s, ai: q.ai }, extra || {}), a = [];
    Object.keys(o).forEach(function (k) { if (o[k]) a.push(k + '=' + o[k]); });
    return '/ielts/writing/short?' + a.join('&');
  }
  function textNow(q) { var mode = modeOf(q); return ui.text[mode] == null ? '' : ui.text[mode]; }

  // ── Màn viết (trống, đang gõ) ──
  function editor(q, A) {
    var ic = A.ic, esc = A.esc, mode = modeOf(q), x = P[mode], t = textNow(q), need = needTxt(mode, t);
    var reqs = '<ul class="sw-req" id="sw-req">' + x.reqs.map(function (r, i) {
      var ok = reqOk(r, mode, t);
      return '<li data-i="' + i + '" class="' + (ok ? 'ok' : '') + '">' + ic(ok ? 'check' : r[0] ? 'minus' : 'sparkles', 16) + '<span>' + esc(r[1]) + '</span>' + (r[0] ? '' : '<small>AI kiểm tra</small>') + '</li>';
    }).join('') + '</ul>';
    return '<div class="s4-split"><section class="s4-left sw-left" aria-label="Đề bài"><small class="rcap">' + esc(x.cap.toUpperCase()) + '</small><h2>' + esc(x.prompt) + '</h2>' + reqs +
      '<p class="s4-tip">' + esc(x.hint) + '</p></section>' +
      '<section class="s4-right" aria-label="Bài viết"><textarea id="sw-ta" class="s4-ta sw-ta ' + mode + '" placeholder="' + (mode === 'sentence' ? 'Viết 3 câu của bạn…' : 'Viết đoạn văn của bạn…') + '" aria-label="' + x.title + '">' + esc(t) + '</textarea>' +
      '<div class="s4-foot"><span id="sw-wc" class="s4-wc">' + countTxt(mode, t) + '</span><span id="sw-need" class="sw-need' + (need && valid(mode, t) ? ' warn' : '') + '">' + need + '</span>' +
      '<span class="s4-save" id="sw-save">' + (t ? 'Đã tự lưu 09:41' : 'Tự lưu khi gõ') + '</span></div></section></div>';
  }
  function mine(t, A) { return '<section class="rcard sw-mine"><h2>Bài của bạn</h2><p>' + A.esc(t) + '</p></section>'; }
  function goal(q, A) { return q.from === 'road' && EP.road ? EP.road.resultGoal(q, A) : ''; }
  function endBtns(q, A, redo) {
    var road = q.from === 'road';
    return '<div class="sw-btns">' + (road ? A.ui.btn('Về Lộ trình', { kind: 'pri', icon: 'check', act: 'r:finish' }) : A.ui.btn('Về Viết', { kind: 'pri', href: '#/ielts/writing' })) +
      (redo ? A.ui.btn('Viết lại', { kind: 'out', icon: 'redo', act: 'sw:redo' }) : '') + '</div>';
  }
  function grading(q, A) {
    var mode = modeOf(q), t = textNow(q) || P[mode].sample;
    return '<section class="rcard sw-state" role="status">' + A.ic('sparkles', 36) + '<h1>AI đang chấm từng câu…</h1><p class="rmut">Thường mất khoảng 10 giây.</p>' + A.ui.loading() + '</section>' + mine(t, A);
  }
  function quota(q, A) {
    var mode = modeOf(q), t = textNow(q) || P[mode].sample;
    return '<section class="rcard sw-state">' + A.ic('clock', 36) + '<h1>Hết lượt AI hôm nay</h1><p class="rmut">Bài đã lưu. AI chấm khi có lượt mới (sau 0:00); nhận xét hiện ở mục Nhận xét và có thông báo.</p>' +
      goal(q, A) + endBtns(q, A, false) + '</section>' + mine(t, A);
  }
  function marked(f, A) {
    var out = A.esc(f.o);
    f.mk.forEach(function (m) { out = out.replace(A.esc(m[0]), '<del class="sw-del">' + A.esc(m[0]) + '</del><ins class="sw-ins">' + A.esc(m[1]) + '</ins>'); });
    return out;
  }
  function result(q, A) {
    var ic = A.ic, esc = A.esc, mode = modeOf(q), x = ui.res[mode] ? Object.assign({}, P[mode], ui.res[mode]) : P[mode];
    var head = '<section class="rcard sw-score"><div class="sw-sn" aria-label="Điểm ' + x.score + ' trên 10"><b>' + x.score + '</b><small>/10</small></div><div class="sw-st"><h1>Chấm xong · ' + x.title + '</h1><p class="rmut">' + esc(x.summary) + '</p>' +
      '<div class="sw-chips">' + x.chips.map(function (c) { return A.ui.chip(c[0], c[1]); }).join('') + '</div></div></section>';
    var st = x.structure ? '<section class="rcard"><h2>Cấu trúc đoạn</h2><ul class="sw-struct">' + x.structure.map(function (s) {
      return '<li class="' + (s[1] ? 'ok' : 'no') + '">' + ic(s[1] ? 'check' : 'x', 16) + '<b>' + s[0] + '</b><small>' + s[2] + '</small></li>';
    }).join('') + '</ul></section>' : '';
    var list = '<section class="rcard"><div class="rch sp"><h2>Nhận xét từng câu</h2><span class="chip mut">' + x.fb.filter(function (f) { return f.mk.length; }).length + ' câu cần sửa</span></div><ol class="sw-fl">' + x.fb.map(function (f, i) {
      var fix = f.mk.length > 0;
      return '<li class="sw-f ' + (fix ? 'fix' : 'ok') + '"><span class="sw-n" aria-label="Câu ' + (i + 1) + (fix ? ', cần sửa' : ', đúng') + '">' + (fix ? i + 1 : ic('check', 14)) + '</span><div class="sw-fb">' +
        '<p class="sw-o">' + marked(f, A) + '</p>' +
        (f.b ? '<p class="sw-b">' + ic('sparkles', 16) + '<span><small>Câu tốt hơn</small>' + esc(f.b) + '</span></p>' : '') +
        '<p class="sw-w">' + ic('info', 14) + '<span>' + esc(f.w) + '</span></p></div></li>';
    }).join('') + '</ol></section>';
    var end = '<section class="rcard sw-end">' + goal(q, A) + endBtns(q, A, true) + '</section>';
    return head + st + list + end;
  }

  function screen(q, A) {
    var mode = modeOf(q), x = P[mode], st = q.st || '', t = textNow(q);
    var edit = !st || st === 'empty' || st === 'typing';
    var back = q.from === 'road' ? { label: 'Lộ trình', href: '#/ielts/plan', act: 'r:exit' } : { label: 'Viết', href: '#/ielts/writing' };
    var o = { back: back, title: x.title, body: edit ? editor(q, A) : st === 'grading' ? grading(q, A) : st === 'quota' ? quota(q, A) : result(q, A) };
    if (edit) o.primary = { label: 'Nộp bài', act: 'sw:submit', disabled: !valid(mode, t) };
    return A.ui.examFrame(o);
  }
  function route(p, q, A) {
    if (p[0] !== 'ielts' || p[1] !== 'writing' || p[2] !== 'short') return null;
    if (location.hash !== ui.hash) {
      ui.hash = location.hash; var mode = modeOf(q);
      if (q.st === 'empty') { ui.text[mode] = ''; ui.res[mode] = null; }
      else if (q.st === 'typing') ui.text[mode] = P[mode].typing;
      else if ((q.st === 'result' || q.st === 'quota' || q.st === 'grading') && !ui.text[mode]) ui.text[mode] = P[mode].sample;
    }
    return { full: true, html: screen(q, A) };
  }
  function after(A) {
    var r = A.parse(), q = r.q;
    clearTimeout(ui.t);
    if (r.parts[2] !== 'short' || q.st !== 'grading' || q.shot) return;
    var h = location.hash;
    ui.t = setTimeout(function () { if (location.hash === h) A.go(keep(q, { st: q.ai === '0' ? 'quota' : 'result', ai: null })); }, 1600);
  }
  // Chấm thật trên chữ của người học: luật kiểm tra của màn Viết (EP.s4Real), cùng bài → cùng nhận xét; điểm + XP vào A.engine.progress
  function gradeText(mode, t, A) {
    var R = EP.s4Real; if (!R) return null;
    var sents = R.sentencesOf(t).filter(function (x) { return words(x) >= 3; }), bad = 0;
    var fb = sents.map(function (sn) {
      var is = R.findIssues([sn], 'w', 0, 999).filter(function (i) { return i.type !== 'Long sentence' && i.crit !== 'coherence'; });
      if (is.length) bad++;
      var better = R.applyFixes([sn], is.map(function (i) { return Object.assign({}, i, { s: 0 }); }))[0];
      return { o: sn, mk: is.map(function (i) { return [i.quote, i.fix]; }), b: is.length ? better : '', w: is.length ? is.map(function (i) { return i.why; }).join(' ') : 'Đúng. Câu rõ ràng, không thấy lỗi theo các luật kiểm tra.' };
    });
    var n = fb.length || 1, score = Math.max(3, Math.min(10, Math.round(10 - 7 * bad / n))), okN = fb.length - bad;
    var res = { fb: fb, score: score, chips: [['Đủ ' + Math.min(fb.length, 3) + '/3 câu', fb.length >= 3 ? 'ok' : 'warn'], ['Câu đúng ' + okN + '/' + fb.length, okN === fb.length ? 'ok' : 'warn']],
      summary: bad ? 'Có ' + bad + ' câu cần sửa. Xem câu tốt hơn bên dưới.' : 'Không thấy lỗi nào. Tốt lắm!' };
    if (mode === 'paragraph') {
      var low = t.toLowerCase(), ln = sents.length;
      res.structure = [['Câu chủ đề', ln > 0 && words(sents[0]) >= 8, 'Câu đầu nêu rõ ai/cái gì và vì sao.'], ['Ý hỗ trợ', ln >= 4, 'Ít nhất 2–3 ý ở giữa đoạn.'], ['Ví dụ', /for example|for instance|last year|when |once /.test(low), 'Có ví dụ hoặc chi tiết cụ thể.'],
        ['Câu kết', ln > 1 && /so |therefore|in conclusion|overall|that is why|that\'s why|because of/.test(sents[ln - 1].toLowerCase()), 'Câu cuối chốt lại ý.'], ['Mệnh đề quan hệ', /\b(who|which|that)\b/.test(low), 'Có who / which / that.']];
    }
    A.engine.progress.done('writing_short', mode + ':' + (A.parse().q.node || 'free'), { score: score, xp: mode === 'paragraph' ? 20 : 10 });
    return res;
  }
  function act(a, el, A) {
    var q = A.parse().q;
    if (a === 'submit') { var md = modeOf(q); if (!valid(md, textNow(q))) return; ui.res[md] = gradeText(md, textNow(q), A); return A.go(keep(q, { st: 'grading' })); }
    if (a === 'redo') { ui.text[modeOf(q)] = ''; ui.res[modeOf(q)] = null; return A.go(keep(q, { st: 'empty' })); }
  }
  // Gõ: đếm từ/câu, bật nút Nộp, đánh dấu yêu cầu đếm được
  document.addEventListener('input', function (ev) {
    var e = ev.target; if (!e || e.id !== 'sw-ta') return;
    var A = EP.api(), q = A.parse().q, mode = modeOf(q), t = e.value, fr = A.frame;
    ui.text[mode] = t;
    var wc = fr.querySelector('#sw-wc'); if (wc) wc.textContent = countTxt(mode, t);
    var nd = fr.querySelector('#sw-need'); if (nd) { nd.textContent = needTxt(mode, t); nd.classList.toggle('warn', !!needTxt(mode, t) && valid(mode, t)); }
    var sv = fr.querySelector('#sw-save'); if (sv) sv.textContent = 'Đã tự lưu';
    var b = fr.querySelector('.ex-top [data-act="sw:submit"]'); if (b) b.disabled = !valid(mode, t);
    P[mode].reqs.forEach(function (r, i) {
      var li = fr.querySelector('#sw-req li[data-i="' + i + '"]'), ok = reqOk(r, mode, t);
      if (li && ok != null) { li.classList.toggle('ok', ok); li.querySelector('svg').outerHTML = A.ic(ok ? 'check' : 'minus', 16); }
    });
  });

  var S = '&from=road&node=b24m3&s=mid', PG = '&from=road&node=b82m2&s=f9';
  var SCREENS = [
    ['#/ielts/writing/short?mode=sentence&st=empty' + S, '1 · Viết câu: trống'],
    ['#/ielts/writing/short?mode=sentence&st=typing' + S, '2 · Viết câu: đang gõ (2/3 câu)'],
    ['#/ielts/writing/short?mode=sentence&st=grading' + S, '3 · Viết câu: đang chấm'],
    ['#/ielts/writing/short?mode=sentence&st=result' + S, '4 · Viết câu: nhận xét từng câu'],
    ['#/ielts/writing/short?mode=sentence&st=quota' + S, '5 · Viết câu: hết lượt AI (đã lưu)'],
    ['#/ielts/writing/short?mode=paragraph&st=empty' + PG, '6 · Viết đoạn: trống'],
    ['#/ielts/writing/short?mode=paragraph&st=typing' + PG, '7 · Viết đoạn: đang gõ (dưới 80 từ)'],
    ['#/ielts/writing/short?mode=paragraph&st=result' + PG, '8 · Viết đoạn: cấu trúc đoạn + từng câu']
  ];
  EP.register({ id: 's4-short-writing', prefix: 'sw', sprint: 'S4', title: 'Viết ngắn', screens: SCREENS, route: route, after: after, act: act });
})();
