/* Sprint 4: Nâng cấp diễn đạt (F6), Impromptu (F7), Nhận xét + lỗi lặp (F8). AI kiểm tra và ghi âm được mô phỏng. Thao tác: data-act="s4:rw-|imp-|fb-...". */
(function () {
  'use strict';
  var T = window.DATA.S4, H = window.S4H, R = T.RESULT, RS = T.S_RES, IKEY = 'ep-demo-s4-imp';
  var u = { cards: {}, all: false, xp: {}, hash: null, imp: { part: 1, cat: 'all', topic: null, last: [], i: 0, st: 'ready', t: 0, notes: '', opener: false, spin: false }, fb: 'all' };
  var timer = null;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mmss(s) { s = Math.max(0, s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function norm(s) { return String(s).toLowerCase().replace(/\s+/g, ' '); }
  function sets() { try { return Object.assign({ sound: true, prep: 60, vi: true, hint: false }, JSON.parse(localStorage.getItem(IKEY))); } catch (e) { return { sound: true, prep: 60, vi: true, hint: false }; } }
  function saveSets(o) { localStorage.setItem(IKEY, JSON.stringify(o)); }

  // ═════════ F6: Nâng cấp diễn đạt ═════════
  function model(sentence, issues) { var out = sentence; issues.forEach(function (i) { if (out.indexOf(i.quote) >= 0) out = out.replace(i.quote, i.fix); }); return out; }
  function cardsOf(kind) {
    if (kind === 's') return [
      { key: 'sc1', crit: 'Grammar', sentence: 'I go there last year with my family.', issues: [RS.issues[0]] },
      { key: 'sc2', crit: 'Grammar', sentence: 'The weather was very cool and the scenery is beautiful.', issues: [RS.issues[1]] }
    ];
    var by = {};
    R.issues.filter(function (i) { return i.crit === 'grammar' || i.crit === 'lexical'; }).forEach(function (i) { (by[i.s] = by[i.s] || []).push(i); });
    return Object.keys(by).map(Number).sort(function (a, b) { return a - b; }).map(function (s) { return { key: 'w' + s, crit: by[s].some(function (i) { return i.crit === 'grammar'; }) ? 'Grammar' : 'Lexical', sentence: R.sentences[s], issues: by[s] }; });
  }
  function apply(kind, q, A) {
    var h = location.hash; if (u.hash === h) return; u.hash = h;
    var cs = cardsOf(kind), c = cs[0]; if (!c) return;
    var st = u.cards[c.key] = { val: c.sentence, res: null, ans: false };
    if (q.checked === '1') { st.val = c.sentence.replace(c.issues[0].quote, c.issues[0].fix); st.res = check(c, st.val); }
    if (q.answer === '1') st.ans = true;
    if (q.say === '1') st.val = model(c.sentence, c.issues);
  }
  function check(c, val) {
    var ok = c.issues.filter(function (i) { return norm(val).indexOf(norm(i.fix)) >= 0; }).length;
    return { fixed: ok, total: c.issues.length };
  }
  function card(c, kind, best, quota, A) {
    var st = u.cards[c.key] || (u.cards[c.key] = { val: c.sentence, res: null, ans: false });
    var r = st.res, lab = r ? (r.fixed === r.total ? ['ok', 'Đã sửa'] : r.fixed ? ['warn', 'Một phần'] : ['r0', 'Chưa sửa']) : null;
    var rem = r ? c.issues.filter(function (i) { return norm(st.val).indexOf(norm(i.fix)) < 0; }) : [];
    var resH = '';
    if (r) resH = '<div class="s4rwr" role="status"><div class="s4chips"><b>Đã sửa ' + r.fixed + '/' + r.total + '</b><span class="chip ' + lab[0] + '">' + lab[1] + '</span></div><p>' + (r.fixed === r.total ? 'Tốt lắm, câu đã đúng.' : 'Còn ' + rem.length + ' lỗi: ' + rem.map(function (i) { return i.why; }).join(' ')) + '</p>' + modelBox(c) + '<div class="s4rwa"><button type="button" class="btn out" data-act="s4:rw-retry" data-v="' + c.key + '">Thử lại</button></div></div>';
    var ansH = st.ans ? '<div class="s4rwr">' + modelBox(c) + '<ul class="s4fixes">' + c.issues.map(function (i) { return '<li><del>' + esc(i.quote) + '</del> → <ins>' + esc(i.fix) + '</ins><span class="hint">' + i.why + '</span></li>'; }).join('') + '</ul><p class="hint">Xem đáp án không gọi AI, không có XP.</p></div>' : '';
    var say = kind === 's' ? '<button type="button" class="btn out" data-act="s4:rw-say" data-v="' + c.key + '">' + A.ic('mic', 14) + 'Nói lại cả câu</button>' : '';
    return '<div class="card s4rwc" id="s4c-' + c.key + '"><div class="s4chips"><span class="chip">' + c.crit + '</span><b>Bạn đã ' + (kind === 's' ? 'nói' : 'viết') + '</b>' + (best ? '<span class="chip new">Bắt đầu từ đây</span>' : '') + '</div>' +
      '<p class="s4orig">' + esc(c.sentence) + '</p><p class="hint">' + c.issues.length + ' lỗi trong câu này</p>' +
      '<textarea class="s4rwt" data-rw="' + c.key + '" rows="2" aria-label="Viết lại câu">' + esc(st.val) + '</textarea>' +
      (kind === 's' ? '<p class="hint">Nói lại cả câu: ghi tối đa 45 giây, máy nhận giọng và điền vào ô.</p>' : '') +
      '<div class="s4rwa"><button type="button" class="btn pri" data-act="s4:rw-check" data-v="' + c.key + '"' + (quota ? ' disabled' : '') + '>Kiểm tra câu của tôi <small>Ctrl+Enter</small></button>' + say + '<button type="button" class="btn ghost" data-act="s4:rw-ans" data-v="' + c.key + '">Xem đáp án</button></div>' +
      (quota ? '<p class="s4warn">Hết lượt AI hôm nay — Kiểm tra bị khoá. Xem đáp án vẫn dùng được.</p>' : '') + resH + ansH + '</div>';
  }
  function modelBox(c) {
    return '<div class="s4model"><small class="hint">Bản nâng cấp mẫu</small><p>' + esc(model(c.sentence, c.issues)) + '</p><small class="hint">Cụm nên giữ</small><div class="s2chips">' + c.issues.map(function (i) { return '<button type="button" class="fchip" data-act="s4:savewords" data-v="' + esc(i.fix) + '">+ ' + esc(i.fix) + '</button>'; }).join('') + '</div></div>';
  }
  function vocabCard(kind, A) {
    var rp = (kind === 's' ? RS : R).rephrase[0], alt = rp.alt[0], st = u.cards.v1 = u.cards.v1 || { val: '', res: null };
    var res = st.res === null ? '' : '<div class="s4rwr" role="status">' + (st.res ? '<b class="ok">✓ Đã dùng "' + alt + '" đúng chỗ.</b>' : '<b class="bad">Chưa thấy cụm "' + alt + '" trong câu của bạn.</b>') + '</div>';
    return '<div class="card s4rwc" id="s4c-v1"><div class="s4chips"><span class="chip">Từ vựng</span><b>Cụm yếu: ' + rp.phrase + ' × ' + rp.count + '</b></div><p>Bản nâng cấp: <b>' + alt + '</b> <button type="button" class="fchip" data-act="s4:savewords" data-v="' + alt + '">+ Lưu</button></p>' +
      '<p>Biến nó thành của bạn — viết 1 câu dùng <b>' + alt + '</b></p><textarea class="s4rwt" data-rw="v1" rows="2" aria-label="Viết câu">' + esc(st.val) + '</textarea><div class="s4rwa"><button type="button" class="btn pri" data-act="s4:rw-vcheck">Kiểm tra</button><button type="button" class="btn ghost" data-act="s4:rw-vskip">Bỏ qua</button></div>' + res + '</div>';
  }
  function rewrite(kind, q, A) {
    apply(kind, q, A);
    var cs = cardsOf(kind), quota = q.quota === '0';
    var best = cs.slice().sort(function (a, b) { return b.issues.length - a.issues.length; })[0];
    var shown = (u.all || q.card === 'v1') ? cs : cs.slice(0, 3);
    return '<section class="card s4sec" id="s4rw"><h2>Nâng cấp cách diễn đạt</h2><p class="hint">Tự sửa từng câu có lỗi. AI kiểm tra bạn đã sửa đúng chưa. Sửa đúng hết lần đầu: +' + (kind === 's' ? 20 : 10) + ' XP.</p>' +
      shown.map(function (c) { return card(c, kind, c === best, quota, A); }).join('') +
      (cs.length > shown.length ? '<button type="button" class="btn out" data-act="s4:rw-all">Hiện hết (' + cs.length + ' câu)</button>' : '') + vocabCard(kind, A) + '</section>';
  }
  function rwAct(a, el, A) {
    var key = el.dataset.v, cs = cardsOf((A.parse().parts[2] === 'speaking') ? 's' : 'w'), c = cs.filter(function (x) { return x.key === key; })[0];
    var kind = A.parse().parts[2] === 'speaking' ? 's' : 'w';
    if (a === 'rw-all') { u.all = true; return A.render(); }
    if (a === 'rw-check') {
      if (A.parse().q.quota === '0') return;
      var st = u.cards[key]; st.res = check(c, st.val);
      if (st.res.fixed === st.res.total && !u.xp[key]) { u.xp[key] = 1; var n = kind === 's' ? 20 : 10; A.S.xp += n; A.save(); A.toast('+' + n + ' XP', kind === 's' ? 'rewrite_spoken' : 'rewrite_fixed'); }
      return A.render();
    }
    if (a === 'rw-retry') { u.cards[key].res = null; u.cards[key].ans = false; return A.render(); }
    if (a === 'rw-ans') { u.cards[key].ans = !u.cards[key].ans; return A.render(); }
    if (a === 'rw-say') { A.toast('Đang nhận giọng…', 'Câu nói được điền vào ô'); u.cards[key].val = model(c.sentence, c.issues); return setTimeout(function () { A.render(); }, 400); }
    if (a === 'rw-vcheck') { var v = u.cards.v1, alt = (kind === 's' ? RS : R).rephrase[0].alt[0]; v.res = norm(v.val).indexOf(norm(alt)) >= 0; return A.render(); }
    if (a === 'rw-vskip') { u.cards.v1 = { val: '', res: null }; return A.render(); }
  }

  // ═════════ F7: Impromptu ═════════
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
  var FRAME = { 1: ['ARE', ['Trả lời', 'Lý do', 'Ví dụ']], 2: ['PPF', ['Quá khứ', 'Hiện tại', 'Tương lai']], 3: ['PEEL', ['Ý chính', 'Giải thích', 'Ví dụ', 'Liên kết']] };
  var CHIPS = { 1: ['I’d say…', 'The main reason is…', 'For example,…'], 3: ['From my perspective…', 'This is mainly because…', 'Take … for instance'] };
  var MAXS = { 1: 30, 2: 120, 3: 60 };
  var HIST = [{ d: '09/11/2026', p: 'Part 2', t: 'A place where you like to relax', s: 'Band 6.0', id: 'g1' }, { d: '08/11/2026', p: 'Part 1', t: 'Daily routine', s: 'Đang chấm', id: 'g5' }, { d: '06/11/2026', p: 'Part 3', t: 'Social media', s: 'Chờ nhận giọng', id: 'g3' }];

  function pool(part) { var p = u.imp, a = part === 2 ? IM.p2 : IM.p13, cats = part === 2 ? CAT2 : CAT13; return a.filter(function (x) { return p.cat === 'all' || x.cat === cats[+p.cat]; }); }
  function topicOf(part) { var p = u.imp; return (part === 2 ? IM.p2 : IM.p13).filter(function (x) { return x.topic === p.topic || x.title === p.topic; })[0] || pool(part)[0] || (part === 2 ? IM.p2 : IM.p13)[0]; }
  function head(A, left, extra) {
    var dark = A.S.theme === 'dark';
    return '<header class="s4wh s4imph"><a class="btn ghost" href="' + left[0] + '">' + A.ic('chevl', 16) + '<span class="s4tx2">' + left[1] + '</span></a><b class="s4kind">IMPROMPTU</b><span class="s4sp"></span>' +
      '<a class="btn ghost" href="#/ielts/impromptu/history">Lịch sử</a><button type="button" class="ibtn" data-act="s4:imp-theme" aria-label="Đổi sáng / tối">' + A.ic(dark ? 'sun' : 'moon', 18) + '</button><a class="ibtn" href="#/ielts/impromptu?set=1" aria-label="Cài đặt">' + A.ic('gear', 18) + '</a></header>';
  }
  function ready(q, A) {
    var p = u.imp, part = p.part, cats = part === 2 ? CAT2 : CAT13;
    var done = q.spin === 'done';
    if (done && !p.topic) p.topic = (pool(part)[0] || IM.p13[0]).topic || pool(part)[0].title;
    var seg = '<span class="seg" role="radiogroup" aria-label="Part">' + [1, 2, 3].map(function (k) { return '<button type="button" role="radio" aria-checked="' + (part === k) + '" class="' + (part === k ? 'on' : '') + '" data-act="s4:imp-part" data-v="' + k + '">Part ' + k + '</button>'; }).join('') + '</span>';
    var chips = '<div class="s2chips" role="group" aria-label="Danh mục">' + cats.map(function (c, k) { var key = k === 0 ? 'all' : String(k); return '<button type="button" class="fchip' + (p.cat === key ? ' on' : '') + '" data-act="s4:imp-cat" data-v="' + key + '">' + c + '</button>'; }).join('') + '</div>';
    var tp = topicOf(part), title = part === 2 ? tp.title : tp.topic;
    var mid = p.spin ? '<div class="s4spin" id="s4spin" aria-live="polite">…</div>' : done ? '<div class="s4topic"><small class="hint">Chủ đề của bạn</small><h2>' + esc(title) + '</h2><span class="chip">' + tp.cat + '</span><div class="s4rwa"><a class="btn pri" href="#/ielts/impromptu/run?part=' + part + '">Bắt đầu</a><button type="button" class="btn out" data-act="s4:imp-spin">Quay chủ đề khác</button></div></div>'
      : '<div class="s4topic"><p class="s4big">Nhấn Quay để nhận chủ đề</p><button type="button" class="btn pri s4rbtn" data-act="s4:imp-spin">' + A.ic('redo', 18) + 'Quay</button></div>';
    return '<div class="solo s4write s4impready">' + head(A, ['#/ielts/dashboard', 'Thoát']) + '<div class="s4center s4wide">' + seg + chips + '<div class="card s4stage">' + mid + '</div></div></div>';
  }
  function run(q, A) {
    var p = u.imp; if (q.part) p.part = +q.part; if (q.hint) p.hint = q.hint === '1'; var part = p.part, tp = topicOf(part), S = sets();
    if (u.runKey !== part + ':' + location.hash) { if (u.runKey == null || u.runPart !== part) { p.i = 0; p.st = part === 2 && S.prep > 0 ? 'prep' : 'ready'; p.t = 0; p.notes = ''; p.opener = false; p.hint = S.hint; } u.runKey = part + ':' + location.hash; u.runPart = part; }
    var qs = part === 1 ? tp.p1 : part === 3 ? tp.p3 : [tp.title], n = qs.length, fr = FRAME[part];
    var frame = '<div class="s4frame"><b>' + fr[0] + ':</b> ' + fr[1].map(function (x, k) { return '<span class="chip">' + (k + 1) + '. ' + x + '</span>'; }).join('→') + '</div>';
    var main, hint, tm;
    var lenHint = part === 1 ? '2–3 câu: trả lời, lý do, 1 chi tiết' : part === 3 ? '3–5 câu: quan điểm, lý do, ví dụ' : 'Nói liên tục 1–2 phút, đủ 4 ý trên thẻ';
    if (part === 2) {
      main = '<div class="s4cue card"><b>' + esc(tp.title) + '</b><p class="hint">You should say:</p><ul>' + tp.say.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>';
      hint = '<p class="hint">' + lenHint + '</p>' + frame + '<p class="hint">Cụm từ gợi ý</p><div class="s2chips">' + tp.words.map(function (w) { return '<span class="chip">' + w + '</span>'; }).join('') + '</div><p class="hint">Từ nối</p><div class="s2chips">' + tp.conn.map(function (w) { return '<button type="button" class="fchip" data-act="s4:imp-chip" data-v="' + esc(w) + '">Thử dùng: ' + w + '</button>'; }).join('') + '</div>';
    } else {
      main = '<small class="hint">Câu ' + (p.i + 1) + '/' + n + '</small><p class="s4q">' + esc(qs[p.i]) + '</p>';
      hint = '<p class="hint">' + lenHint + '</p>' + frame + '<div class="s2chips">' + CHIPS[part].map(function (w) { return '<button type="button" class="fchip" data-act="s4:imp-chip" data-v="' + esc(w) + '">Thử dùng: ' + esc(w) + '</button>'; }).join('') + '</div>' +
        (part === 1 ? '<button type="button" class="lnk" data-act="s4:imp-opener">Xem một hướng mở đầu</button>' + (p.opener ? '<div class="s4info ok">“It’s a place I really enjoy.” · “I’d say it depends, but mostly yes.”<br><b>Đừng học thuộc — nói theo cách của bạn.</b></div>' : '') : '');
    }
    main += '<button type="button" class="btn out s4hbtn" aria-pressed="' + !!p.hint + '" data-act="s4:imp-hint">' + A.ic('sparkles', 14) + (p.hint ? 'Ẩn gợi ý' : 'Gợi ý') + '</button>' + (p.hint ? '<div class="s4hint card">' + hint + '</div>' : '');
    var max = MAXS[part];
    if (p.st === 'prep') tm = '<span class="s4tm" id="s4it">Chuẩn bị ' + mmss(S.prep - p.t) + '</span>';
    else if (p.st === 'rec') tm = '<span class="s4tm rec" id="s4it">' + A.ic('mic', 16) + ' ' + mmss(p.t) + ' / ' + mmss(max) + '</span>';
    else tm = '<span class="s4tm">0:00 / ' + mmss(max) + '</span>';
    var btn = p.st === 'rec' ? '<button type="button" class="btn pri s4rbtn stop" data-act="s4:imp-stop">Dừng</button>' : '<button type="button" class="btn pri s4rbtn" data-act="s4:imp-start">' + A.ic('mic', 18) + (p.st === 'prep' ? 'Bắt đầu nói · tối đa 2:00' : 'Bắt đầu ghi') + '</button>';
    return '<div class="solo s4write">' + head(A, ['#/ielts/impromptu', 'Thoát']) + '<div class="s4split"><section class="s4left s4sleft"><span class="chip">' + esc(part === 2 ? tp.cat : tp.topic) + '</span>' + main + '</section>' +
      '<section class="s4right s4sright"><div class="s4sbar"><span class="hint">Part ' + part + '</span>' + tm + '</div>' + btn + (p.hint ? '<label class="hint" for="s4notes">Ghi chú</label><textarea id="s4notes" class="s4rwt s4notes" rows="5" placeholder="Ghi nhanh ý của bạn…">' + esc(p.notes) + '</textarea>' : '') + '</section></div></div>';
  }
  function settingsDlg(A) {
    var S = sets();
    return '<div class="scrim" data-act="s4:imp-closeset"></div><div class="bsheet" role="dialog" aria-modal="true" aria-label="Cài đặt Impromptu"><span class="grab"></span><div class="bshead"><button type="button" class="lnkbtn" data-act="s4:imp-closeset">Đóng</button><b>Cài đặt</b><span class="lnkbtn ghost"></span></div><div class="bsbody">' +
      '<label class="s4opt"><input type="checkbox" data-sact="s4:imp-sound"' + (S.sound ? ' checked' : '') + '><span><b>Âm thanh khi quay</b></span></label>' +
      '<div class="s4opt"><span><b>Chuẩn bị Part 2</b><span class="seg s4gseg" role="radiogroup">' + [[0, 'Tắt'], [30, '30 giây'], [60, '1 phút']].map(function (i) { return '<button type="button" role="radio" aria-checked="' + (S.prep === i[0]) + '" class="' + (S.prep === i[0] ? 'on' : '') + '" data-act="s4:imp-prep" data-v="' + i[0] + '">' + i[1] + '</button>'; }).join('') + '</span></span></div>' +
      '<label class="s4opt"><input type="checkbox" data-sact="s4:imp-vi"' + (S.vi ? ' checked' : '') + '><span><b>Nhận xét tiếng Việt</b></span></label>' +
      '<label class="s4opt"><input type="checkbox" data-sact="s4:imp-shint"' + (S.hint ? ' checked' : '') + '><span><b>Hiện gợi ý ngay</b></span></label>' +
      '<p class="hint">Cài đặt này lưu trên máy này, không đồng bộ giữa các thiết bị.</p></div></div>';
  }
  function history(q, A) {
    var rows = q.empty === '1' ? [] : HIST;
    var body = rows.length ? '<div class="card s4hist">' + rows.map(function (r) { return '<a class="s4hrow" href="#/ielts/feedback/speaking/' + r.id + '"><span class="hint">' + r.d + '</span><b>' + r.p + '</b><span class="s4ht">' + esc(r.t) + '</span><span class="chip ' + (/Band/.test(r.s) ? 'ok' : 'warn') + '">' + r.s + '</span></a>'; }).join('') + '</div>'
      : '<div class="s2empty card">' + A.ic('mic', 32) + '<p>Chưa có lượt nào. Quay một chủ đề và ghi âm để bắt đầu.</p><a class="btn pri" href="#/ielts/impromptu">Quay chủ đề</a></div>';
    return '<div class="solo s4write">' + head(A, ['#/ielts/impromptu', 'Quay lại']) + '<div class="s4center s4wide"><h1 class="s4h1">Lịch sử Impromptu</h1>' + body + '</div></div>';
  }
  function impAct(a, el, A) {
    var p = u.imp, S = sets();
    if (a === 'imp-theme') { A.S.theme = A.S.theme === 'dark' ? 'light' : 'dark'; A.save(); return A.render(); }
    if (a === 'imp-part') { p.part = +el.dataset.v; p.cat = 'all'; p.topic = null; return A.go('/ielts/impromptu'); }
    if (a === 'imp-cat') { p.cat = el.dataset.v; p.topic = null; return A.go('/ielts/impromptu'); }
    if (a === 'imp-spin') {
      if (p.spin) return; p.spin = true; A.go('/ielts/impromptu');
      var pl = pool(p.part), pn = pl.map(function (x) { return x.topic || x.title; }), k = 0, fresh = pn.filter(function (x) { return p.last.indexOf(x) < 0; });
      var pickFrom = fresh.length ? fresh : pn, iv = setInterval(function () { var e = A.frame.querySelector('#s4spin'); if (e) e.textContent = pn[k++ % pn.length]; }, 90);
      return setTimeout(function () { clearInterval(iv); var t = pickFrom[Math.floor(Math.random() * pickFrom.length)]; p.topic = t; p.last = [t].concat(p.last).slice(0, 5); p.spin = false; A.go('/ielts/impromptu?spin=done'); }, 1000);
    }
    if (a === 'imp-chip') { p.notes += (p.notes ? ' ' : '') + el.dataset.v; return A.render(); }
    if (a === 'imp-hint') { p.hint = !p.hint; return A.render(); }
    if (a === 'imp-opener') { p.opener = !p.opener; return A.render(); }
    if (a === 'imp-start') { p.st = 'rec'; p.t = 0; return A.render(); }
    if (a === 'imp-stop') {
      clearInterval(timer); timer = null;
      var part = p.part, tp = topicOf(part), n = part === 1 ? tp.p1.length : part === 3 ? tp.p3.length : 1;
      if (p.i >= n - 1) { A.S.xp += 20; A.save(); A.toast('+20 XP', 'Impromptu'); return A.go('/ielts/feedback/speaking/g1'); }
      p.i++; p.st = 'ready'; p.t = 0; return A.render();
    }
    if (a === 'imp-closeset') return A.go('/ielts/impromptu');
    if (a === 'imp-sound') { S.sound = el.checked; saveSets(S); return; }
    if (a === 'imp-shint') { S.hint = el.checked; saveSets(S); return; }
    if (a === 'imp-vi') { S.vi = el.checked; saveSets(S); return; }
    if (a === 'imp-prep') { S.prep = +el.dataset.v; saveSets(S); return A.render(); }
  }
  function tick(A) {
    if (timer) clearInterval(timer); timer = null;
    var p = u.imp, r = A.parse(); if (!(r.parts[1] === 'impromptu' && r.parts[2] === 'run') || (p.st !== 'prep' && p.st !== 'rec')) return;
    timer = setInterval(function () {
      var e = A.frame.querySelector('#s4it'); if (!e) { clearInterval(timer); timer = null; return; }
      p.t++; var S = sets();
      if (p.st === 'prep') { if (p.t >= S.prep) { clearInterval(timer); timer = null; } e.textContent = 'Chuẩn bị ' + mmss(S.prep - p.t); }
      else { e.innerHTML = e.innerHTML.replace(/\d+:\d\d \//, mmss(p.t) + ' /'); if (p.t >= MAXS[p.part]) impAct('imp-stop', null, A); }
    }, 1000);
  }

  // ═════════ F8: Nhận xét + lỗi lặp ═════════
  var FB = [
    { k: 'Viết', t: 'Writing Test 1', s: 'Task 2 · luyện', d: '10/11/2026', st: 'band', b: 6.5, h: 'writing/f1' },
    { k: 'Viết', t: 'Writing Test 2', s: 'Cả đề · tính band', d: '09/11/2026', st: 'band', b: 6.5, h: 'writing/f7' },
    { k: 'Nói', t: 'Speaking Test 1', s: 'Đề đầy đủ · tính band', d: '09/11/2026', st: 'band', b: 6.0, h: 'speaking/g1' },
    { k: 'Viết', t: 'Writing Test 3', s: 'Task 1 · luyện', d: '08/11/2026', st: 'Đang chấm', h: 'writing/f2' },
    { k: 'Viết', t: 'Writing Test 4', s: 'Task 2 · luyện', d: '07/11/2026', st: 'Chờ lượt AI', h: 'writing/f3' },
    { k: 'Nói', t: 'Speaking Test 2', s: 'Part 2 · luyện', d: '06/11/2026', st: 'Chờ nhận giọng', h: 'speaking/g3' },
    { k: 'Nói', t: 'Speaking Test 3', s: 'Part 1, 3 · luyện', d: '05/11/2026', st: 'Lỗi — Chấm lại', h: 'speaking/g7' }
  ];
  var SAMPLES = [{ k: 'Viết', t: 'Bài Viết mẫu', s: 'Task 2 · Opinion', d: '', st: 'band', b: 6.5, h: 'writing/f1' }, { k: 'Nói', t: 'Bài Nói mẫu', s: 'Part 1–3', d: '', st: 'band', b: 6.0, h: 'speaking/g1' }];
  function fbCard(x, sample, A) {
    var chip = x.st === 'band' ? '<span class="s4bchip">' + H.band(x.b) + '</span>' : '<span class="chip ' + (/Lỗi/.test(x.st) ? 'r0' : 'warn') + '">' + x.st + '</span>';
    return '<a class="card s2test s4fb" href="#/ielts/feedback/' + x.h + '"><span class="s2tk ' + (x.k === 'Viết' ? 'skW' : 'skS') + '">' + A.ic(x.k === 'Viết' ? 'note' : 'mic', 18) + '</span><span class="s2tb"><b>' + x.t + '</b>' + (sample ? ' <span class="chip new">Mẫu</span>' : '') + '<span class="hint">' + x.k + ' · ' + x.s + (x.d ? ' · ' + x.d : '') + '</span></span>' + chip + '</a>';
  }
  function feedback(q, A) {
    var empty = q.empty === '1';
    var f = u.fb, list = (empty ? SAMPLES : FB).filter(function (x) { return f === 'all' || x.k === f; });
    var seg = '<span class="seg" role="radiogroup" aria-label="Lọc">' + [['all', 'Tất cả'], ['Viết', 'Viết'], ['Nói', 'Nói']].map(function (i) { return '<button type="button" role="radio" aria-checked="' + (f === i[0]) + '" class="' + (f === i[0] ? 'on' : '') + '" data-act="s4:fb-f" data-v="' + i[0] + '">' + i[1] + '</button>'; }).join('') + '</span>';
    var body = '<div class="s2bar">' + seg + '</div>' + (empty ? '<div class="s4info">Bạn chưa có bài nào. Đây là 2 bài mẫu, chỉ để đọc.</div>' : '') + '<div class="s4fbl">' + list.map(function (x) { return fbCard(x, empty, A); }).join('') + '</div>' +
      (empty ? '<div><a class="btn pri" href="#/ielts/mock-tests?tab=writing">Làm một đề</a></div>' : '<p class="hint">Mới nhất trước · 20 thẻ mỗi trang</p>');
    return H.page('Nhận xét', '', body);
  }
  var ML = [
    { k: 'Viết', t: 'Article', n: 5, d: '10/11/2026', a: 'have chance', b: 'have a chance', g: 'Articles (a, an, the)' },
    { k: 'Viết', t: 'Subject–verb agreement', n: 4, d: '10/11/2026', a: 'free education help', b: 'free education helps', g: 'Present simple' },
    { k: 'Nói', t: 'Past tense', n: 2, d: '09/11/2026', a: 'I go there last year', b: 'I went there last year', g: 'Past simple' },
    { k: 'Viết', t: 'Collocation', n: 2, d: '10/11/2026', a: 'money for this', b: 'money on this', g: '' },
    { k: 'Nói', t: 'Word stress', n: 1, d: '09/11/2026', a: 'university', b: 'u-ni-VER-si-ty', g: '' }
  ];
  function mistakes(q, A) {
    var tabs = '<div class="s2ptabs" role="tablist">' + ['Listening', 'Reading'].map(function (x) { return '<span role="tab" class="s2ptab dis" aria-disabled="true">' + x + '</span>'; }).join('') + '<span role="tab" class="s2ptab on" aria-selected="true">Writing & Speaking</span></div>';
    var rows = q.empty === '1' ? [] : ML.slice().sort(function (a, b) { return b.n - a.n; });
    var M = rows.reduce(function (s, r) { return s + r.n; }, 0);
    var body = rows.length ? '<p><b>' + rows.length + ' lỗi lặp</b> từ ' + M + ' chỗ sửa</p><div class="s4fbl">' + rows.map(function (r) {
      return '<div class="card s4sec"><div class="s4chips"><span class="chip ' + (r.k === 'Viết' ? 'warn' : 'r3') + '">' + r.k + '</span><b>' + r.t + '</b><span class="chip">' + r.n + ' lần</span><span class="hint">lần gần nhất ' + r.d + '</span></div><div><del>' + esc(r.a) + '</del> → <ins>' + esc(r.b) + '</ins></div>' +
        (r.g ? '<a class="chip ok" href="#/ielts/grammar">Bài ngữ pháp: ' + r.g + '</a>' : '') + '<div><a class="btn out" href="' + (r.g ? '#/ielts/grammar' : '#/ielts/mock-tests?tab=' + (r.k === 'Viết' ? 'writing' : 'speaking')) + '">Luyện ngay</a></div></div>';
    }).join('') + '</div>' : '<div class="s2empty card">' + A.ic('check', 32) + '<p>Chưa có lỗi Viết/Nói nào được ghi</p></div>';
    return H.page('Nhật ký lỗi', '', tabs + body);
  }

  // ═════════ Định tuyến ═════════
  function route(p, q, A) {
    if (!(p[1] === 'impromptu' && p[2] === 'run')) { u.runKey = null; clearInterval(timer); timer = null; } // rời màn nói → lần sau vào là lượt mới
    if (p[1] === 'impromptu') {
      if (p[2] === 'run') return { full: true, html: run(q, A) };
      if (p[2] === 'history') return { full: true, html: history(q, A) };
      return { full: true, html: ready(q, A) };
    }
    if (p[1] === 'feedback' && !p[2]) return { active: 'feedback', html: feedback(q, A) };
    if (p[1] === 'mistakes' || p[1] === 'error-log') return { active: 'error-log', html: mistakes(q, A) };
    return null;
  }
  function overlay(p, q, A) { if (p[1] === 'impromptu' && q.set === '1') return settingsDlg(A); return ''; }
  function act(a, el, A) {
    if (a.indexOf('rw-') === 0) return rwAct(a, el, A);
    if (a.indexOf('imp-') === 0) return impAct(a, el, A);
    if (a === 'fb-f') { u.fb = el.dataset.v; return A.render(); }
  }
  function after(A) {
    tick(A);
    var fr = A.frame;
    if (!fr.dataset.s4m) {
      fr.dataset.s4m = '1';
      fr.addEventListener('input', function (ev) {
        var e = ev.target; if (e.dataset && e.dataset.rw) { (u.cards[e.dataset.rw] = u.cards[e.dataset.rw] || { val: '' }).val = e.value; if (u.cards[e.dataset.rw].res !== undefined && e.dataset.rw !== 'v1') { /* giữ kết quả cũ đến khi kiểm tra lại */ } }
        if (e.id === 's4notes') u.imp.notes = e.value;
      });
      fr.addEventListener('keydown', function (ev) {
        var e = ev.target; if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey) && e.dataset && e.dataset.rw && e.dataset.rw !== 'v1') { ev.preventDefault(); var b = fr.querySelector('[data-act="s4:rw-check"][data-v="' + e.dataset.rw + '"]'); if (b && !b.disabled) b.click(); }
      });
    }
    var q = A.parse().q;
    if (q.card && u.scrolled !== location.hash) { u.scrolled = location.hash; var t = fr.querySelector(q.card === 'v1' ? '#s4c-v1' : '.s4rwc'); if (t && t.scrollIntoView) t.scrollIntoView(); }
  }
  window.S4M = { rewrite: rewrite, route: route, overlay: overlay, act: act, after: after };
})();
