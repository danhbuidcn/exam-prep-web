/* Phân hệ S6 · Luyện thêm (docs/specs/sprint-6: F1 Thư viện Shadowing, F2 Trình phát, F3 Phát âm, F4 Gia sư AI, F5 Bài học, F6 Công cụ, F7 Bài mẫu).
   Route (đều dưới /ielts/): shadowing[/<id>] · pronunciation/sounds[/<n>[/practice]] (Bảng 44 âm; lộ trình phát âm ở s6-pron.js) · tutor · lessons[/<mã>] · tools[/<công cụ>|history] · samples[/<mã>].
   Chính tả (dictation) là của S3. Gia sư AI có nút nổi + panel ở mọi trang; module khác mở panel ngữ cảnh bằng EP.tutorOpen('write'|'result'|'speak').
   Class CSS bắt đầu bằng "s6-"; data-act = "s6:<tên>". Tham số xem trước (chụp ảnh) ghi ở đầu từng khối bên dưới. */
(function () {
  'use strict';
  var ID = 's6-practice', A = null;
  var ROUTES = [], ACTS = {}, SCREENS = [], OVERLAYS = [], AFTERS = [], RESETS = [];
  var ui = { sh: null, shHash: null, pr: null, prHash: null, ls: null, lsHash: null };
  var store = function () { return A.store(ID); };

  // ═══ Hàm dùng chung ═══
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ic(n, sz) { return A.ui.ic(n, sz); }
  function btn(l, o) { return A.ui.btn(l, o); }
  function chip(t, k) { return A.ui.chip(t, k); }
  function page(inner, cls) { return '<div class="page' + (cls ? ' ' + cls : '') + '">' + inner + '</div>'; }
  function title(t, d) { return '<div class="ptitle"><h1>' + esc(t) + '</h1></div>' + (d ? '<p class="desc s6-lead">' + d + '</p>' : ''); }
  function mmss(s) { s = Math.round(s); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }
  function plain(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); }
  function words(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean); }
  function wc(s) { return (String(s || '').trim().match(/\S+/g) || []).length; }
  function url(path, o) { var a = []; Object.keys(o || {}).forEach(function (k) { if (o[k] != null && o[k] !== '' && o[k] !== false) a.push(k + '=' + encodeURIComponent(o[k])); }); return '#/ielts/' + path + (a.length ? '?' + a.join('&') : ''); }
  function back(label, href) { return '<a class="s6-back" href="' + href + '">' + ic('chevl', 18) + '<span>' + esc(label) + '</span></a>'; }
  function state(q, okHtml, act) {
    if (q.state === 'loading') return A.ui.loading();
    if (q.state === 'error') return A.ui.error({ act: act || 's6:retry' });
    return okHtml;
  }
  function dlg(titleText, body, o) {
    o = o || {};
    return '<div class="scrim" data-act="s6:' + (o.close || 'dlgclose') + '"></div><div class="bsheet s6-dlg" role="dialog" aria-modal="true" aria-label="' + esc(titleText) + '">' +
      '<div class="bshead"><button type="button" class="lnkbtn" data-act="s6:' + (o.close || 'dlgclose') + '">' + (o.closeLabel || 'Huỷ') + '</button><b>' + esc(titleText) + '</b>' +
      (o.done ? '<button type="button" class="lnkbtn strong" data-act="s6:' + o.done + '">' + o.doneLabel + '</button>' : '<span class="lnkbtn ghost"></span>') + '</div><div class="bsbody">' + body + '</div></div>';
  }
  function here(drop) { var r = A.parse(), q = {}; Object.keys(r.q).forEach(function (k) { if (['d', 't', 'shot', 'check', 'full'].indexOf(k) < 0 && (drop || []).indexOf(k) < 0) q[k] = r.q[k]; }); return { path: r.path.replace(/^\/(ielts\/)?/, ''), q: q }; }
  function goHere(patch, drop) { var h = here(drop); Object.keys(patch || {}).forEach(function (k) { h.q[k] = patch[k]; }); A.go('/' + url(h.path, h.q).slice(2)); }
  function clearParam(keys) { var h = here(keys); A.go('/' + url(h.path, h.q).slice(2)); }

  // ═══════════════════════════════════════════════════════════════════
  // F1 · Thư viện Shadowing  /ielts/shadowing
  //   ?kind=all|news|conversation|story|lesson|pronunciation|speaking_mock|saved|user · level=A1..C2 · short=1 · sort=new|short|level · part=1|2|3 · q=
  //   state=loading|error · empty=1 (Đã lưu / Bài của bạn rỗng) · add=1[&err=size|len] (hộp thêm bài) · proc=1|err (đang xử lý / lỗi xử lý)
  // ═══════════════════════════════════════════════════════════════════
  var KINDS = [['news', 'Tin tức', 'globe'], ['conversation', 'Trò chuyện', 'headphones'], ['story', 'Truyện', 'bookopen'], ['lesson', 'Bài giảng', 'pen'], ['pronunciation', 'Phát âm', 'volume'], ['speaking_mock', 'Speaking mẫu', 'mic']];
  var KLAB = {}, KICO = { user: 'download' };
  KINDS.forEach(function (k) { KLAB[k[0]] = k[1]; KICO[k[0]] = k[2]; });
  KLAB.user = 'Bài của bạn';
  var LV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  function L(id, kind, name, lv, dur, n, cat, part) { return { id: id, kind: kind, name: name, lv: lv, dur: dur, n: n, cat: cat, part: part || null }; }
  var SH = [
    L('n1', 'news', 'City Opens New Bike Lanes', 'B1', 192, 14, 'Tin trong ngày'), L('n2', 'news', 'Scientists Study Ocean Heat', 'B2', 245, 17, 'Khoa học'), L('n3', 'news', 'Schools Try a Shorter Week', 'B1', 168, 12, 'Giáo dục'), L('n4', 'news', 'Farmers Use Small Robots', 'B2', 210, 15, 'Công nghệ'),
    L('c1', 'conversation', 'Ordering Coffee', 'A2', 52, 9, 'Đời sống'), L('c2', 'conversation', 'Asking for Directions', 'A1', 80, 8, 'Đời sống'), L('c3', 'conversation', 'A Call to the Doctor', 'A2', 112, 11, 'Sức khoẻ'),
    L('s1', 'story', 'The Lost Umbrella', 'B1', 310, 24, 'Truyện ngắn'), L('s2', 'story', 'A Letter from Home', 'A2', 275, 20, 'Truyện ngắn'),
    L('l1', 'lesson', 'Everyday Grammar: Used To', 'B1', 188, 13, 'Ngữ pháp'), L('l2', 'lesson', 'Words for the Weather', 'A2', 150, 10, 'Từ vựng'),
    L('p1', 'pronunciation', 'The Sound of Th', 'A2', 98, 9, 'Phát âm'), L('p2', 'pronunciation', 'Word Stress Basics', 'B1', 134, 11, 'Phát âm'),
    L('m1', 'speaking_mock', 'Part 2 · A Book You Enjoyed', 'B2', 140, 12, 'Part 2', 2), L('m2', 'speaking_mock', 'Part 1 · Your Hometown', 'B1', 86, 9, 'Part 1', 1), L('m3', 'speaking_mock', 'Part 3 · Education Today', 'C1', 165, 13, 'Part 3', 3),
    L('u1', 'user', 'Lecture clip — climate', 'B2', 134, 11, 'Đã xử lý'), L('u2', 'user', 'Interview practice', 'B1', 75, 7, 'Đã xử lý')
  ];
  // ── Shadowing thật: 30 bài từ data/dictation.js (có audio mp3) + Speaking mẫu từ data/speaking.js (trình duyệt đọc câu hỏi) ──
  var SH_MOCK = SH.slice(), SHR = { ok: false, err: false, loading: false };
  function shLoad() {
    if (SHR.ok || SHR.loading) return;
    SHR.loading = true; SHR.err = false;
    Promise.all([A.loadData('dictation'), A.loadData('speaking')]).then(function (r) {
      var out = [];
      r[0].forEach(function (l) {
        var d = l.sentences.reduce(function (a, x) { return a + (x.seconds || 3); }, 0);
        out.push({ id: 'dc-' + l.id, kind: 'story', name: l.title, lv: l.cefr, dur: Math.round(d), n: l.sentences.length, cat: l.titleVi || l.topic, part: null,
          sents: l.sentences.map(function (x) { return { t: x.text, vi: x.vi, ipa: '', d: x.seconds || 3, audio: x.audio }; }) });
      });
      r[1].tests.forEach(function (t) {
        var one = function (id, name, lv, part, cat, texts) { out.push({ id: id, kind: 'speaking_mock', name: name, lv: lv, dur: texts.length * 12, n: texts.length, cat: cat, part: part, sents: texts.map(function (x) { return { t: x, vi: '', ipa: '', d: Math.max(2, x.split(/\s+/).length * 0.4), audio: null }; }) }); };
        var p1 = []; t.part1.forEach(function (g) { g.questions.forEach(function (x) { p1.push(x); }); });
        one('sp-' + t.id + '-1', t.name + ' · Part 1', 'B1', 1, 'Part 1', p1);
        one('sp-' + t.id + '-2', t.name + ' · Part 2', 'B2', 2, 'Part 2', [t.part2.title].concat(t.part2.bullets.map(function (b) { return 'You should say ' + b + '.'; })));
        one('sp-' + t.id + '-3', t.name + ' · Part 3', 'C1', 3, 'Part 3', t.part3.questions);
      });
      SH = out; SHR.ok = true; SHR.loading = false; A.render();
    }, function () { SHR.err = true; SHR.loading = false; A.render(); });
  }
  function shById(id) { return SH.filter(function (x) { return x.id === id; })[0] || SH_MOCK.filter(function (x) { return x.id === id; })[0]; }
  function savedIds() { return store().get('saved', []); }
  function shLevel(q) { return q.level || store().get('level', 'all'); }
  function shFilter(q) {
    var kind = q.kind || 'all', lv = shLevel(q), sv = savedIds(), key = plain(q.q || '');
    var list = SH.filter(function (x) {
      if (kind === 'saved') { if (sv.indexOf(x.id) < 0) return false; } else if (kind === 'user') { if (x.kind !== 'user') return false; } else if (kind === 'all') { if (x.kind === 'user') return false; } else if (x.kind !== kind) return false;
      if (lv !== 'all' && x.lv !== lv) return false;
      if (q.short === '1' && x.dur > 300) return false;
      if (q.part && q.part !== 'all' && String(x.part) !== q.part) return false;
      if (key && plain(x.name + ' ' + x.cat).indexOf(key) < 0) return false;
      return true;
    });
    if (q.sort === 'short') list.sort(function (a, b) { return a.dur - b.dur; });
    else if (q.sort === 'level') list.sort(function (a, b) { return LV.indexOf(a.lv) - LV.indexOf(b.lv); });
    if (q.empty === '1' && (kind === 'saved' || kind === 'user')) return [];
    return list;
  }
  function shCard(x, q) {
    var on = savedIds().indexOf(x.id) >= 0;
    return '<article class="s6-card s6-k-' + x.kind + '"><a class="s6-cl" href="' + url('shadowing/' + x.id, { kind: q.kind, level: q.level }) + '"><span class="s6-tile">' + ic(KICO[x.kind], 32) + chip(x.lv, 'mut') + '<span class="s6-dur">' + mmss(x.dur) + '</span></span>' +
      '<span class="s6-ct"><b>' + esc(x.name) + '</b><small>' + x.n + ' câu · ' + esc(x.cat) + '</small></span></a>' +
      '<button type="button" class="s6-heart' + (on ? ' on' : '') + '" data-act="s6:sh-save" data-v="' + x.id + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Bỏ lưu' : 'Lưu') + ' bài ' + esc(x.name) + '">' + ic('bookmark', 18) + '</button></article>';
  }
  // Tab strip shared by Chính tả / Shadowing / Phát âm (as in the app): EP.listenTabs('dictation'|'shadowing'|'pronunciation')
  EP.listenTabs = function (on) {
    return '<span class="seg lt-tabs" role="tablist">' + [['dictation', 'Chính tả'], ['shadowing', 'Shadowing'], ['pronunciation', 'Phát âm']].map(function (t) {
      return '<a class="segb' + (t[0] === on ? ' on' : '') + '" role="tab" aria-selected="' + (t[0] === on) + '" href="#/ielts/' + t[0] + '">' + t[1] + '</a>';
    }).join('') + '</span>';
  };
  function tabsHtml(q) {
    var kind = q.kind || 'all', sv = savedIds(), n = {};
    SH.forEach(function (x) { n[x.kind] = (n[x.kind] || 0) + 1; });
    var all = SH.filter(function (x) { return x.kind !== 'user'; }).length;
    var items = [['all', 'Tất cả', all]].concat(KINDS.map(function (k) { return [k[0], k[1], n[k[0]] || 0]; })).concat([['saved', 'Đã lưu', sv.length], ['user', 'Bài của bạn', n.user || 0]]);
    return '<div class="s6-scr"><span class="seg s6-tabs" role="tablist">' + items.map(function (i) {
      return '<a class="segb' + (i[0] === kind ? ' on' : '') + '" role="tab" aria-selected="' + (i[0] === kind) + '" href="' + url('shadowing', { kind: i[0] === 'all' ? '' : i[0], level: q.level, q: q.q }) + '">' + i[1] + ' <small class="s6-n">' + i[2] + '</small></a>';
    }).join('') + '</span></div>';
  }
  function libFilters(q) {
    var kind = q.kind || 'all', lv = shLevel(q), one = kind !== 'all';
    var lvs = '<div class="s6-scr"><span class="s6-lvs" role="radiogroup" aria-label="Trình độ">' + ['all'].concat(LV).map(function (l) {
      return '<button type="button" role="radio" aria-checked="' + (l === lv) + '" class="s6-lv' + (l === lv ? ' on' : '') + '" data-act="s6:sh-level" data-v="' + l + '">' + (l === 'all' ? 'Mọi trình độ' : l) + '</button>';
    }).join('') + '</span></div>';
    var extra = '';
    if (one) {
      extra = '<div class="s6-frow">' + '<button type="button" class="s6-lv' + (q.short === '1' ? ' on' : '') + '" role="switch" aria-checked="' + (q.short === '1') + '" data-act="s6:sh-short">≤ 5 phút</button>' +
        A.ui.seg([['new', 'Mới nhất'], ['short', 'Ngắn nhất'], ['level', 'Trình độ']], q.sort || 'new', 's6:sh-sort') +
        (kind === 'speaking_mock' ? A.ui.seg([['all', 'Mọi Part'], ['1', 'Part 1'], ['2', 'Part 2'], ['3', 'Part 3']], q.part || 'all', 's6:sh-part') : '') + '</div>';
    }
    return lvs + extra;
  }
  function shLibrary(q) {
    var kind = q.kind || 'all', lv = shLevel(q), list = shFilter(q), body = '';
    if (kind === 'all' && !q.q && list.length) {
      KINDS.forEach(function (k) {
        var rows = list.filter(function (x) { return x.kind === k[0]; }); if (!rows.length) return;
        body += '<section class="s6-rowsec"><div class="s6-rh"><h2>' + k[1] + '</h2><a class="lnk" href="' + url('shadowing', { kind: k[0], level: q.level }) + '">Xem tất cả ›</a></div><div class="s6-row">' + rows.slice(0, 10).map(function (x) { return shCard(x, q); }).join('') + '</div></section>';
      });
    } else if (list.length) body = '<div class="s6-grid">' + list.map(function (x) { return shCard(x, q); }).join('') + '</div>';
    var proc = '';
    if (kind === 'user' && q.proc) proc = q.proc === 'err'
      ? '<div class="note warn" role="alert">' + ic('alert', 16) + '<span><b>Chưa xử lý được bài "Interview practice 2"</b> — dịch vụ nhận giọng nói chưa chạy.</span>' + btn('Thử lại', { kind: 'out', sm: true, icon: 'refresh', act: 's6:sh-proc' }) + '</div>'
      : '<div class="s6-proc card" role="status"><div class="s6-pc">' + ic('refresh', 20) + '<div><b>Đang xử lý "Interview practice 2"</b><small class="hint">Còn khoảng 1–2 phút. Bạn có thể học bài khác trong lúc chờ.</small></div></div>' + A.ui.bar(45) + '</div>';
    if (!body) {
      if (kind === 'saved') body = A.ui.empty({ icon: 'bookmark', title: 'Chưa lưu bài nào', desc: 'Bấm tim ở góc một bài để luyện sau.', action: btn('Xem tất cả bài', { kind: 'out', href: url('shadowing') }) });
      else if (kind === 'user') body = proc ? '' : A.ui.empty({ icon: 'download', title: 'Bạn chưa thêm bài nào', desc: 'Tải tệp âm thanh tiếng Anh ≤ 10 phút để luyện.', action: btn('Thêm bài', { kind: 'pri', icon: 'plus', href: url('shadowing', { kind: 'user', add: 1 }) }) });
      else body = A.ui.empty({ icon: 'search', title: 'Chưa có bài khớp bộ lọc', action: btn('Bỏ lọc', { kind: 'out', href: url('shadowing', {}), act: 's6:sh-clear' }) });
    }
    var addBtn = kind === 'user' && (list.length || proc) ? '<div>' + btn('Thêm bài', { kind: 'pri', icon: 'plus', href: url('shadowing', { kind: 'user', add: 1 }) }) + '</div>' : '';
    return page(EP.listenTabs('shadowing') + '<p class="desc s6-lead">Nghe từng câu, đọc theo, ghi âm để chấm — mỗi câu đạt từ 50% nhận +10 XP.</p>' +
      '<div class="s6-search"><label class="s6-sf">' + ic('search', 18) + '<input class="inp" id="s6-q" type="search" placeholder="Tìm bài theo tên…" value="' + esc(q.q || '') + '" aria-label="Tìm bài theo tên"></label></div>' +
      tabsHtml(q) + libFilters(q) + addBtn + proc + state(q, body));
  }
  function addDialog(q) {
    var f = store().get('addfile', null), er = q.err;
    var body = '<div class="s6-drop' + (f ? ' has' : '') + '">' + ic('download', 24) + (f ? '<b>' + esc(f.name) + '</b><small class="hint">' + f.len + ' · ' + f.mb + '</small>' : '<b>Chọn tệp âm thanh</b><small class="hint">mp3, m4a, webm, wav · ≤ 10 phút · ≤ 20 MB</small>') +
      btn(f ? 'Đổi tệp' : 'Chọn tệp', { kind: 'out', sm: true, act: 's6:sh-file' }) + '</div>' +
      (er ? '<p class="err" role="alert">' + (er === 'size' ? 'Tệp quá lớn: tối đa 20 MB.' : 'Bài quá dài: tối đa 10 phút.') + '</p>' : '') +
      A.ui.field({ label: 'Tiêu đề', name: 's6-title', value: f ? 'Interview practice 2' : '', placeholder: 'Ví dụ: Bài phỏng vấn' }) +
      '<div class="fld"><span>Trình độ</span><div class="s6-lvs s6-lvs-wrap" role="radiogroup" aria-label="Trình độ">' + LV.map(function (l) { return '<button type="button" role="radio" aria-checked="' + (l === 'B1') + '" class="s6-lv' + (l === 'B1' ? ' on' : '') + '" data-act="s6:noop">' + l + '</button>'; }).join('') + '</div></div>' +
      A.ui.field({ label: 'Lời bài (nếu có)', name: 's6-script', multiline: true, placeholder: 'Dán lời để chấm đúng chữ hơn' });
    return dlg('Thêm bài của bạn', body, { done: 'sh-add', doneLabel: 'Thêm' });
  }
  ACTS['sh-save'] = function (el) { var s = savedIds(), i = s.indexOf(el.dataset.v); if (i < 0) s.push(el.dataset.v); else s.splice(i, 1); store().set('saved', s); A.toast(i < 0 ? 'Đã lưu bài' : 'Đã bỏ lưu'); A.render(); };
  ACTS['sh-level'] = function (el) { store().set('level', el.dataset.v); goHere({ level: el.dataset.v === 'all' ? 'all' : el.dataset.v }); };
  ACTS['sh-short'] = function () { var q = here().q; goHere({ short: q.short === '1' ? '' : '1' }); };
  ACTS['sh-sort'] = function (el) { goHere({ sort: el.dataset.v === 'new' ? '' : el.dataset.v }); };
  ACTS['sh-part'] = function (el) { goHere({ part: el.dataset.v === 'all' ? '' : el.dataset.v }); };
  ACTS['sh-clear'] = function () { store().set('level', 'all'); A.go('/ielts/shadowing'); };
  ACTS['sh-file'] = function () { store().set('addfile', { name: 'interview-2.mp3', len: '1:15', mb: '1,2 MB' }); A.render(); };
  ACTS['sh-add'] = function () { if (!store().get('addfile', null)) return A.toast('Chọn tệp trước', 'Cần có tệp âm thanh để thêm bài', 'err'); store().set('addfile', null); A.go('/ielts/shadowing?kind=user&proc=1'); };
  ACTS['sh-proc'] = function () { A.go('/ielts/shadowing?kind=user&proc=1'); };
  ACTS['dlgclose'] = function () { var h = here(['add', 'err', 'word', 'opts', 'end']); if (/shadowing$/.test(h.path)) return A.go('/' + url(h.path, h.q).slice(2)); if (ui.sh) { ui.sh.word = null; ui.sh.opts = false; } A.render(); };
  ACTS['retry'] = function () { clearParam(['state']); };
  ACTS['noop'] = function () { };
  ACTS['sh-retry'] = function () { SHR.err = false; A.render(); };

  // ═══════════════════════════════════════════════════════════════════
  // F2 · Trình phát  /ielts/shadowing/<id>
  //   ?at=<câu> · mode=rec|listen · play=1[&w=<từ>] (tô từ đang đọc) · rec=1 (đang ghi) · r=a|b|silent|err (lần nói 1 · lần nói 2 · im lặng · chấm lỗi)
  //   tr=1 (bản dịch) · opts=1 (tuỳ chọn) · word=<từ> (tra từ; zzz = đang tra) · end=1 (hết bài) · trs=err|busy (bài của bạn: dịch lỗi / đang dịch) · ipa=1
  // ═══════════════════════════════════════════════════════════════════
  function S(vi, en, ipa, dur) { return { t: en, vi: vi, ipa: ipa, d: dur }; }
  var TR = [
    S('Chào buổi sáng! Hôm nay bạn muốn dùng gì?', 'Good morning! What can I get for you today?', '/ɡʊd ˈmɔːnɪŋ wɒt kæn aɪ ɡet fə juː təˈdeɪ/', 3.4),
    S('Cho tôi một cà phê lớn với sữa.', 'I would like a large coffee with milk, please.', '/aɪ wʊd laɪk ə lɑːdʒ ˈkɒfi wɪð mɪlk pliːz/', 3.6),
    S('Vâng. Bạn có muốn dùng gì kèm không?', 'Sure. Would you like anything to eat with that?', '/ʃɔː wʊd juː laɪk ˈeniθɪŋ tuː iːt wɪð ðæt/', 3.2),
    S('Có, cho tôi một miếng bánh sô-cô-la.', 'Yes, I will have a slice of chocolate cake.', '/jes aɪ wɪl hæv ə slaɪs əv ˈtʃɒklət keɪk/', 3.3),
    S('Tổng cộng sáu đô năm mươi xu.', 'That comes to six dollars and fifty cents.', '/ðæt kʌmz tuː sɪks ˈdɒləz ənd ˈfɪfti sents/', 3.5),
    S('Tôi trả bằng thẻ được không?', 'Can I pay by card?', '/kæn aɪ peɪ baɪ kɑːd/', 1.6),
    S('Được ạ. Mời bạn chạm thẻ ở đây.', 'Of course. Please tap your card here.', '/əv kɔːs pliːz tæp jɔː kɑːd hɪə/', 2.8),
    S('Cảm ơn. Bạn có bàn cạnh cửa sổ không?', 'Thank you. Do you have a table by the window?', '/θæŋk juː duː juː hæv ə ˈteɪbl baɪ ðə ˈwɪndəʊ/', 3.0),
    S('Mời bạn đi lối này. Chúc ngon miệng!', 'Right this way. Enjoy your breakfast!', '/raɪt ðɪs weɪ ɪnˈdʒɔɪ jɔː ˈbrekfəst/', 2.7)
  ];
  var TR_MOCK = TR;
  var SAY = { 0: ['good morning what can I get you today', 'good morning what can I get for you today'], 1: ['I would like large coffee milk', 'I would like a large coffee with milk please'], 2: ['sure you want eat that', 'sure would you like anything to eat with that'], 3: ['yes I have a slice of chocolate cake', 'yes I will have a slice of chocolate cake'], 4: ['that comes to 6 dollars and 50 cents', 'that comes to six dollars and fifty cents'] };
  var WORD = {
    coffee: ['/ˈkɒfi/', 'danh từ', 'cà phê', 'I drink coffee every morning.'], milk: ['/mɪlk/', 'danh từ', 'sữa', 'Do you want milk in your tea?'], slice: ['/slaɪs/', 'danh từ', 'lát, miếng (bánh)', 'Can I have a slice of bread?'],
    cake: ['/keɪk/', 'danh từ', 'bánh ngọt', 'She baked a cake for his birthday.'], card: ['/kɑːd/', 'danh từ', 'thẻ (ngân hàng)', 'I will pay by card.'], table: ['/ˈteɪbl/', 'danh từ', 'cái bàn; bàn ăn', 'We booked a table for four.'],
    window: ['/ˈwɪndəʊ/', 'danh từ', 'cửa sổ', 'Please open the window.'], breakfast: ['/ˈbrekfəst/', 'danh từ', 'bữa sáng', 'I have breakfast at seven.'], enjoy: ['/ɪnˈdʒɔɪ/', 'động từ', 'thích thú, thưởng thức', 'Enjoy your meal!'], large: ['/lɑːdʒ/', 'tính từ', 'lớn', 'A large pizza, please.'], tap: ['/tæp/', 'động từ', 'chạm nhẹ', 'Tap your card on the reader.']
  };
  function shOpts() { return Object.assign({ speed: 1, rep: 1, wait: 'off', ipa: false }, store().get('opts', {})); }
  function stripw(w) { return w.toLowerCase().replace(/[^a-z']/g, ''); }
  // So từng từ: dãy con chung dài nhất; từ khớp = đúng; chỗ nói khác = sai; còn lại = thiếu (nói thừa không trừ)
  var NUM = { '5': 'five', '6': 'six', '50': 'fifty', '1': 'one', '2': 'two', '3': 'three', '4': 'four' };
  function norm(s) { return words(s).map(function (w) { return NUM[w] || w; }); }
  function grade(orig, said) {
    var o = norm(orig), s = norm(said), n = o.length, m = s.length, d = [], i, j, st = [], pairs = [];
    for (i = 0; i <= n; i++) { d[i] = []; for (j = 0; j <= m; j++) d[i][j] = 0; }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) d[i][j] = o[i] === s[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
    i = 0; j = 0;
    while (i < n && j < m) { if (o[i] === s[j]) { pairs.push([i, j]); i++; j++; } else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++; }
    pairs.push([n, m]);
    var pi = 0, pj = 0, ok = 0;
    pairs.forEach(function (p) {
      var go = p[0] - pi, gs = p[1] - pj, k;
      for (k = 0; k < go; k++) st.push(k < gs ? 'bad' : 'miss');
      if (p[0] < n) { st.push('ok'); ok++; }
      pi = p[0] + 1; pj = p[1] + 1;
    });
    return { st: st, pct: n ? Math.round(ok / n * 100) : 0, said: said };
  }
  function label(p) { return p >= 80 ? ['Tốt', 'ok'] : p >= 50 ? ['Khá', 'warn'] : ['Thử lại', 'err']; }
  // Ghi âm giả lập (không dùng micro): lần 1 nói thiếu/lệch vài từ (cố định theo câu), lần 2 nói đúng. Bài mẫu cũ giữ SAY viết tay.
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
  function sayOf(at, x) {
    if (!x || !x.sents) return SAY[at] || [TR[at].t, TR[at].t];
    var t = TR[at].t, h = hash(t), ws = t.split(/\s+/), out = [];
    ws.forEach(function (w, j) { var m = (h + j * 7) % 9; if (ws.length > 3 && m === 0) return; if (ws.length > 3 && m === 1) { out.push('uh'); return; } out.push(w); });
    return [out.join(' '), t];
  }
  // Từ nói sai/thiếu → Nhật ký lỗi (Phát âm/Shadowing)
  function shLog(x, at, r) {
    var st = A.store('real-errors'), all = st.get('list', []), ws = TR[at].t.split(/\s+/), d = A.engine.today();
    ws.forEach(function (w, k) {
      if (r.st[k] === 'ok') return; var word = stripw(w); if (!word) return;
      var key = (x ? x.id : '') + ':' + at + ':' + word;
      if (!all.some(function (e) { return e.key === key; })) all.push({ src: 'shadow', key: key, word: word, text: TR[at].t, vi: TR[at].vi || '', lesson: x ? x.id : '', date: d, fixed: false });
    });
    st.set('list', all);
  }
  function shFix(x, at, r) {   // nói đúng lại từ từng sai → "Đã sửa" trong Nhật ký lỗi
    var st = A.store('real-errors'), all = st.get('list', []), ws = TR[at].t.split(/\s+/), ch = false;
    ws.forEach(function (w, k) { if (r && r.st[k] !== 'ok') return; var key = (x ? x.id : '') + ':' + at + ':' + stripw(w); all.forEach(function (e) { if (e.key === key && !e.fixed) { e.fixed = true; ch = true; } }); });
    if (ch) st.set('list', all);
  }
  // Âm thanh thật: câu có mp3 → phát mp3; không có → trình duyệt đọc
  var SAUD = null, SDONE = null;
  function shStop() { if (SAUD) { SAUD.onended = null; try { SAUD.pause(); } catch (e) { /* bỏ qua */ } } try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* bỏ qua */ } }
  function shSpeak() {
    var sh = ui.sh, x = sh && shById(sh.id); if (!sh || !x || !x.sents) return;
    var t = TR[sh.at], rate = shOpts().speed || 1; shStop();
    if (t.audio) { if (!SAUD) SAUD = new Audio(); SAUD.src = t.audio; SAUD.playbackRate = rate; var pr = SAUD.play(); if (pr && pr.catch) pr.catch(function () { /* trình duyệt chặn tự phát */ }); }
    else { try { var m = new SpeechSynthesisUtterance(t.t); m.lang = 'en-GB'; m.rate = rate; window.speechSynthesis.speak(m); } catch (e) { /* bỏ qua */ } }
  }
  function shInit(q, id) {
    var x = shById(id) || SH[4], at = Math.max(1, Math.min(TR.length, +q.at || 1)) - 1, o = shOpts();
    var sh = { id: x.id, at: at, mode: (q.mode === 'rec' || q.rec || q.r) ? 'rec' : 'listen', playing: !!q.play, hold: !!q.play, wi: q.w != null ? +q.w : -1, rec: !!q.rec, tr: !!q.tr, opts: !!q.opts, word: q.word || null, end: !!q.end, res: {}, tries: {}, trs: q.trs || (x.kind === 'user' ? 'none' : 'ok'), silent: q.r === 'silent', gerr: q.r === 'err', ipa: !!q.ipa };
    if (q.r === 'a' || q.r === 'b') { var tx = sayOf(at, x); sh.res[at] = grade(TR[at].t, tx[q.r === 'a' ? 0 : 1]); sh.tries[at] = q.r === 'a' ? 1 : 2; }
    return sh;
  }
  function sentHtml(i, sh, cur) {
    var s = TR[i], r = sh.res[i], parts = s.t.split(/\s+/), g = r && cur ? r.st : null, h = '';
    parts.forEach(function (w, k) {
      var cls = 's6-w' + (cur && sh.wi === k ? ' hi' : '') + (g ? ' ' + g[k] : '');
      h += '<button type="button" class="' + cls + '" data-act="s6:sh-word" data-v="' + esc(stripw(w)) + '">' + esc(w) + '</button> ';
    });
    return h;
  }
  function shPlayer(q, id) {
    var x = shById(id); if (!x) return A.ui.empty({ title: 'Không tìm thấy bài' });
    TR = x.sents || TR_MOCK;
    if (ui.shHash !== location.hash || !ui.sh) { ui.sh = shInit(q, id); ui.shHash = location.hash; }
    var sh = ui.sh, o = shOpts(), N = TR.length, at = sh.at, cur = TR[at];
    if (q.ipa) o.ipa = true;
    var back = { label: 'Thư viện', href: url('shadowing', { kind: q.kind, level: q.level }) };
    var optsHtml = '<b>Tuỳ chọn</b>' + optRow('Tốc độ', 'speed', [[0.5, '0.5×'], [0.75, '0.75×'], [1, '1×'], [1.25, '1.25×'], [1.5, '1.5×']], o.speed) +
      optRow('Lặp lại', 'rep', [[1, '×1'], [2, '×2'], [3, '×3'], [5, '×5'], [10, '×10']], o.rep) +
      optRow('Chờ sau câu', 'wait', [['off', 'Tắt'], ['hand', 'Tay'], ['3', '3s'], ['5', '5s'], ['10', '10s'], ['15', '15s']], o.wait) +
      '<div class="s6-orow"><span>Hiện IPA</span><button type="button" class="sw' + (o.ipa ? ' on' : '') + '" role="switch" aria-checked="' + !!o.ipa + '" aria-label="Hiện IPA" data-act="s6:sh-ipa"><i></i></button></div>';
    var spd = (o.speed === 1 ? '1' : o.speed) + '×', summary = '<button type="button" class="s6-optchip" data-act="s6:sh-opts" aria-label="Tuỳ chọn: tốc độ ' + spd + ', lặp ×' + o.rep + '">' + ic('sliders', 16) + '<span>' + spd + ' · ×' + o.rep + '</span></button>';
    var transToggle;
    if (x.kind === 'user' && sh.trs !== 'ok') {
      transToggle = sh.trs === 'busy' ? '<span class="chip">' + ic('refresh', 14) + 'Đang dịch…</span>' : sh.trs === 'err' ? '<span class="err" role="alert">Dịch chưa được, thử lại</span>' + btn('Thử lại', { kind: 'out', sm: true, act: 's6:sh-translate' }) : btn('Dịch', { kind: 'out', sm: true, icon: 'globe', act: 's6:sh-translate' });
    } else transToggle = '<span class="s6-orow s6-tg"><span>Bản dịch</span><button type="button" class="sw' + (sh.tr ? ' on' : '') + '" role="switch" aria-checked="' + sh.tr + '" aria-label="Bản dịch" data-act="s6:sh-tr"><i></i></button></span>';
    var lines = TR.map(function (s, i) {
      var isC = i === at, r = sh.res[i];
      var tx = (sh.tr && (x.kind !== 'user' || sh.trs === 'ok')) ? '<p class="s6-vi">' + esc(s.vi) + '</p>' : '';
      var ip = isC && o.ipa && s.ipa ? '<p class="s6-ipa">' + esc(s.ipa) + '</p>' : '';
      var res = '';
      if (isC && r && !sh.rec) {
        var lb = label(r.pct);
        res = '<div class="s6-res"><div class="s6-rr">' + chip(lb[0] + ' · ' + r.pct + '%', lb[1]) + '<span class="s6-leg"><i class="ok"></i>đúng <i class="bad"></i>sai <i class="miss"></i>thiếu</span></div><p class="s6-said">Bạn nói: <em>' + esc(r.said) + '</em></p></div>';
      }
      return '<div class="s6-line' + (isC ? ' cur' : '') + (r && !isC ? ' done' : '') + '" data-act="s6:sh-sent" data-v="' + i + '"' + (isC ? ' aria-current="true"' : '') + '><span class="s6-ln">' + (isC ? ic('volume', 16) : i + 1) + '</span><div class="s6-lt"><p class="s6-txt">' + sentHtml(i, sh, isC) + '</p>' + ip + tx + res + '</div></div>';
    }).join('');
    var msg = '';
    if (sh.silent) msg = '<div class="note warn" role="alert">' + ic('alert', 16) + '<span>Không nghe được giọng nói — hãy ghi lại và nói rõ vào micro.</span></div>';
    if (sh.gerr) msg = '<div class="note warn" role="alert">' + ic('alert', 16) + '<span>Chưa chấm được: dịch vụ nhận giọng nói chưa chạy.</span>' + btn('Thử lại', { kind: 'out', sm: true, act: 's6:sh-rec' }) + '</div>';
    var end = sh.end ? '<div class="card s6-end"><div class="cbody" style="padding-top:20px">' + ic('award', 32) + '<h2>Hết bài</h2><p class="desc">Bạn đã nghe và nói theo ' + N + ' câu.</p>' + btn('Luyện lại từ đầu', { kind: 'pri', icon: 'redo', act: 's6:sh-again' }) + '</div></div>' : '';
    var autoStop = Math.min(30, Math.ceil(cur.d * 1.5) + 1);
    var main;
    if (sh.mode === 'rec') main = '<button type="button" class="s6-round rec' + (sh.rec ? ' on' : '') + '" data-act="s6:sh-rec" aria-label="' + (sh.rec ? 'Dừng ghi' : 'Ghi âm') + '">' + (sh.rec ? '<span class="s6-stop"></span>' : ic('mic', 28)) + '</button>';
    else main = '<button type="button" class="s6-round" data-act="s6:sh-play" aria-label="' + (sh.playing ? 'Tạm dừng' : 'Nghe') + '">' + ic(sh.playing ? 'pause' : 'play', 28) + '</button>';
    var bar = '<div class="s6-bar"><div class="s6-bseg">' + A.ui.seg([['rec', 'Ghi âm'], ['listen', 'Nghe']], sh.mode, 's6:sh-mode') + '</div><div class="s6-ctl">' +
      A.ui.iconBtn('repeat', 'Nghe lại', { act: 's6:sh-replay' }) + A.ui.iconBtn('chevl', 'Câu trước', { act: 's6:sh-prev' }) + main + A.ui.iconBtn('chev', 'Câu sau', { act: 's6:sh-next' }) +
      '<span class="s6-hint hint">' + (sh.rec ? 'Đang ghi — tự dừng sau ' + autoStop + ' giây' : sh.mode === 'rec' ? 'Bấm để ghi, nói theo câu vừa nghe' : sh.playing ? 'Đang phát…' : 'Bấm ▶ để nghe câu') + '</span></div></div>';
    var idx = SH.indexOf(x), prev = SH.filter(function (y) { return y.kind === x.kind; }), pi = prev.indexOf(x);
    var nav = '<div class="s6-pn">' + (pi > 0 ? btn('Bài trước', { kind: 'out', icon: 'chevl', href: url('shadowing/' + prev[pi - 1].id) }) : '<span></span>') + (pi < prev.length - 1 ? btn('Bài sau', { kind: 'out', icon: 'chev', href: url('shadowing/' + prev[pi + 1].id) }) : '') + '</div>';
    var pctDone = Math.round(((at + (sh.end ? 1 : 0)) / N) * 100);
    var body = '<div class="s6-sh"><div class="s6-meta"><b class="num">Câu ' + (at + 1) + ' / ' + N + '</b>' + summary + '<span class="s6-sp"></span>' + transToggle + '</div>' + msg + '<div class="s6-lines">' + lines + '</div>' + end + nav + '</div>' + bar;
    return A.ui.examFrame({ back: back, title: x.name, tools: optsHtml, toolsAct: 's6:sh-opts', toolsOpen: sh.opts, q: { label: mmss(x.dur * pctDone / 100) + ' / ' + mmss(x.dur), bar: pctDone }, body: body });
  }
  function optRow(lab, key, items, on) {
    return '<div class="s6-orow col"><span>' + lab + '</span><span class="s6-ochips">' + items.map(function (i) { return '<button type="button" class="s6-lv' + (String(i[0]) === String(on) ? ' on' : '') + '" data-act="s6:sh-opt" data-k="' + key + '" data-v="' + i[0] + '">' + i[1] + '</button>'; }).join('') + '</span></div>';
  }
  function wordDlg(w) {
    var d = WORD[w], body;
    if (!d) body = '<div class="s6-word"><b class="s6-wt">' + esc(w) + '</b><p class="desc">Từ này chưa có sẵn — đang hỏi gia sư AI…</p>' + A.ui.loading() + '</div>';
    else {
      var saved = store().get('words', []).indexOf(w) >= 0;
      body = '<div class="s6-word"><div class="s6-wh"><b class="s6-wt">' + esc(w) + '</b>' + A.ui.iconBtn('volume', 'Nghe từ ' + w, { act: 's6:sh-say' }) + '</div><p class="desc">' + d[0] + ' · ' + d[1] + '</p><p class="s6-wm">' + esc(d[2]) + '</p><p class="hint">' + esc(d[3]) + '</p>' +
        btn(saved ? 'Đã lưu vào Từ của tôi' : 'Lưu từ', { kind: saved ? 'out' : 'pri', wide: true, icon: saved ? 'check' : 'bookmark', act: 's6:sh-wsave', data: { v: w } }) + '</div>';
    }
    return dlg('Tra từ', body, { closeLabel: 'Đóng' });
  }
  function shNext(step) { shStop(); var sh = ui.sh; sh.at = Math.max(0, Math.min(TR.length - 1, sh.at + step)); sh.rec = false; sh.playing = false; sh.wi = -1; sh.end = false; sh.silent = false; sh.gerr = false; A.render(); }
  ACTS['sh-opts'] = function () { if (ui.sh) { ui.sh.opts = !ui.sh.opts; A.render(); } };
  ACTS['sh-opt'] = function (el) { var o = shOpts(), v = el.dataset.v; o[el.dataset.k] = el.dataset.k === 'speed' ? +v : el.dataset.k === 'rep' ? +v : v; store().set('opts', o); A.render(); };
  ACTS['sh-ipa'] = function () { var o = shOpts(); o.ipa = !o.ipa; store().set('opts', o); A.render(); };
  ACTS['sh-tr'] = function () { ui.sh.tr = !ui.sh.tr; A.render(); };
  ACTS['sh-translate'] = function () { ui.sh.trs = 'busy'; A.render(); setTimeout(function () { if (ui.sh) { ui.sh.trs = 'ok'; ui.sh.tr = true; A.render(); } }, 900); };
  ACTS['sh-mode'] = function (el) { shStop(); ui.sh.mode = el.dataset.v; ui.sh.rec = false; ui.sh.playing = false; A.render(); };
  ACTS['sh-sent'] = function (el) { var sh = ui.sh, i = +el.dataset.v; sh.at = i; sh.mode = 'listen'; sh.playing = true; sh.hold = false; sh.wi = -1; sh.end = false; shSpeak(); A.render(); };
  ACTS['sh-play'] = function () { var sh = ui.sh; sh.playing = !sh.playing; sh.hold = false; sh.wi = sh.playing ? 0 : -1; if (sh.playing) shSpeak(); else shStop(); A.render(); };
  ACTS['sh-replay'] = function () { var sh = ui.sh; sh.mode = 'listen'; sh.playing = true; sh.hold = false; sh.wi = 0; shSpeak(); A.render(); };
  ACTS['sh-prev'] = function () { shNext(-1); };
  ACTS['sh-next'] = function () { if (ui.sh.at >= TR.length - 1) { ui.sh.end = true; ui.sh.playing = false; return A.render(); } shNext(1); };
  ACTS['sh-again'] = function () { ui.sh.at = 0; ui.sh.end = false; ui.sh.res = {}; ui.sh.tries = {}; A.render(); };
  ACTS['sh-rec'] = function () {
    var sh = ui.sh;
    if (!sh.rec) { sh.rec = true; sh.silent = false; sh.gerr = false; return A.render(); }
    sh.rec = false; var at = sh.at, t = (sh.tries[at] = (sh.tries[at] || 0) + 1), x0 = shById(sh.id), tx = sayOf(at, x0);
    sh.res[at] = grade(TR[at].t, tx[Math.min(t, tx.length) - 1]);
    if (sh.res[at].pct >= 50) { var pr = A.engine.progress.done('shadow', sh.id + ':' + at, { score: sh.res[at].pct, xp: 10 }); if (pr.fresh) A.toast('+10 XP', 'Câu đạt từ 50% lần đầu', 'award'); }
    if (sh.res[at].pct < 100) shLog(x0, at, sh.res[at]);
    else shFix(x0, at);
    shFix(x0, at, sh.res[at]);
    A.render();
  };
  ACTS['sh-word'] = function (el, ev) { ui.sh.word = el.dataset.v; A.render(); };
  ACTS['sh-say'] = function () { A.toast('Đang phát giọng đọc'); };
  ACTS['sh-wsave'] = function (el) { var w = store().get('words', []); if (w.indexOf(el.dataset.v) < 0) w.push(el.dataset.v); store().set('words', w); A.toast('Đã lưu vào Từ của tôi', el.dataset.v); A.render(); };
  function shAfter(api) {
    ui.tm = ui.tm || {}; if (ui.tm.sh) { clearInterval(ui.tm.sh); ui.tm.sh = null; }
    var sh = ui.sh; if (!sh || !/shadowing\/./.test(location.hash)) { ui.sh = null; ui.shHash = null; return; }
    if (sh.playing && !sh.hold) {
      var n = TR[sh.at].t.split(/\s+/).length, tm = setInterval(function () {
        var els = A.$$('.s6-line.cur .s6-w', A.frame);
        if (!ui.sh || !ui.sh.playing || !els.length) return clearInterval(tm);
        ui.sh.wi++; if (ui.sh.wi >= n) { clearInterval(tm); ui.sh.playing = false; ui.sh.wi = -1; return A.render(); }
        els.forEach(function (e, k) { e.classList.toggle('hi', k === ui.sh.wi); });
      }, 330);
      ui.tm.sh = tm;
    }
  }
  ROUTES.push(function (p, q) {
    if (p[0] !== 'ielts' || p[1] !== 'shadowing') return null;
    if (!SHR.ok && !q.state && !(p[2] && SH_MOCK.some(function (x) { return x.id === p[2]; }))) {
      shLoad();
      var wait = SHR.err ? A.ui.error({ act: 's6:sh-retry' }) : A.ui.loading();
      return p[2] ? { full: true, html: A.ui.examFrame({ back: { label: 'Thư viện', href: '#/ielts/shadowing' }, title: 'Shadowing', body: wait }) } : { active: 'shadowing', html: page(title('Shadowing') + wait) };
    }
    if (p[2]) return { full: true, html: shPlayer(q, p[2]) };
    return { active: 'shadowing', html: shLibrary(q) };
  });
  OVERLAYS.push(function (r) {
    var p = r.parts, q = r.q;
    if (p[1] !== 'shadowing') return '';
    if (!p[2] && q.add) return addDialog(q);
    if (p[2] && ui.sh && ui.sh.word) return wordDlg(ui.sh.word);
    return '';
  });
  AFTERS.push(shAfter);
  RESETS.push(function () { ui.sh = null; ui.shHash = null; });
  SCREENS.push(
    ['#/ielts/shadowing', 'Shadowing · thư viện (Tất cả)'], ['#/ielts/shadowing?kind=news', 'Thư viện · 1 loại (Tin tức)'], ['#/ielts/shadowing?kind=speaking_mock&part=2', 'Thư viện · Speaking mẫu, lọc Part'],
    ['#/ielts/shadowing?kind=saved', 'Thư viện · Đã lưu'], ['#/ielts/shadowing?kind=saved&empty=1', 'Thư viện · Đã lưu (rỗng)'], ['#/ielts/shadowing?level=A1&short=1&kind=story', 'Thư viện · lọc không khớp'],
    ['#/ielts/shadowing?kind=user', 'Thư viện · Bài của bạn'], ['#/ielts/shadowing?kind=user&empty=1', 'Thư viện · Bài của bạn (rỗng)'], ['#/ielts/shadowing?kind=user&add=1', 'Thêm bài của bạn'], ['#/ielts/shadowing?kind=user&add=1&err=size', 'Thêm bài · tệp quá lớn'],
    ['#/ielts/shadowing?kind=user&proc=1', 'Đang xử lý bài tải lên'], ['#/ielts/shadowing?kind=user&proc=err', 'Xử lý bài tải lên · lỗi'], ['#/ielts/shadowing?state=loading', 'Thư viện · đang tải'], ['#/ielts/shadowing?state=error', 'Thư viện · lỗi tải'],
    ['#/ielts/shadowing/c1?at=2', 'Trình phát · nghe câu'], ['#/ielts/shadowing/c1?at=2&play=1&w=3&ipa=1&tr=1', 'Trình phát · tô từ, IPA, bản dịch'], ['#/ielts/shadowing/c1?at=2&mode=rec&rec=1', 'Trình phát · đang ghi'],
    ['#/ielts/shadowing/c1?at=2&r=b', 'Trình phát · chấm Tốt'], ['#/ielts/shadowing/c1?at=2&r=a', 'Trình phát · chấm Khá'], ['#/ielts/shadowing/c1?at=3&r=a&ipa=1', 'Trình phát · chấm Thử lại'],
    ['#/ielts/shadowing/c1?at=2&mode=rec&r=silent', 'Trình phát · im lặng'], ['#/ielts/shadowing/c1?at=2&mode=rec&r=err', 'Trình phát · chấm lỗi'], ['#/ielts/shadowing/c1?at=2&opts=1', 'Trình phát · tuỳ chọn'],
    ['#/ielts/shadowing/c1?at=2&word=coffee', 'Trình phát · tra từ'], ['#/ielts/shadowing/c1?at=2&word=zzz', 'Trình phát · tra từ (hỏi AI)'], ['#/ielts/shadowing/c1?at=9&end=1', 'Trình phát · hết bài'],
    ['#/ielts/shadowing/u1?at=2&trs=err', 'Bài của bạn · dịch lỗi'], ['#/ielts/shadowing/u1?at=2&trs=none', 'Bài của bạn · chưa dịch']
  );
  // Ô nhập: nghe 1 lần ở khung (sau mỗi lần vẽ ô nhập mới vẫn dùng được)
  var INPUT = {}, CHANGE = {};
  AFTERS.push(function (api) {
    var fr = api.frame; if (fr.dataset.s6in) return; fr.dataset.s6in = '1';
    fr.addEventListener('input', function (ev) { var f = INPUT[ev.target.id]; if (f) f(ev.target); });
    fr.addEventListener('change', function (ev) { var f = CHANGE[ev.target.id]; if (f) f(ev.target); });
    fr.addEventListener('keydown', function (ev) { var f = INPUT['key:' + ev.target.id]; if (f) f(ev.target, ev); });
  });
  CHANGE['s6-q'] = function (el) { goHere({ q: el.value.trim() }); };
  // ═══════════════════════════════════════════════════════════════════
  // F3 · Bảng 44 âm  /ielts/pronunciation/sounds[?family=vowel|diph|cons] · /sounds/<n> · /sounds/<n>/practice (2026-11-20: thành trang tham khảo của F8)
  //   bảng: state=loading|error · trang âm: novideo=1 (ẩn video)
  //   luyện: w=<từ 1..10> · s=rec|ok|bad|silent (đang ghi · đạt · không đạt · im lặng) · sum=1 (màn tổng) · hint=1 (mở sẵn cặp từ dễ nhầm)
  // ═══════════════════════════════════════════════════════════════════
  var SND = [];
  // [IPA, ví dụ, cách viết hay gặp (ví dụ), ghi chú giọng Mỹ]. Số bài giữ như cũ: phụ âm 1–24, nguyên âm đơn 25–36, nguyên âm đôi 37–44.
  function addS(arr, g) { arr.forEach(function (x) { SND.push({ n: SND.length + 1, ipa: x[0], eg: x[1], sp: x[2], us: x[3] || '', g: g }); }); }
  addS([['p', 'pen', 'p, pp (happy)'], ['b', 'bag', 'b, bb (rabbit)'], ['t', 'tea', 't, tt, -ed (little, walked)'], ['d', 'dog', 'd, dd, -ed (ladder, played)'], ['k', 'cat', 'c, k, ck, ch (key, back, school)'], ['ɡ', 'go', 'g, gg, gu (egg, guest)'],
    ['f', 'fish', 'f, ff, ph, gh (off, phone, laugh)'], ['v', 'very', 'v, f (of)'], ['θ', 'think', 'th (three, bath)'], ['ð', 'this', 'th (they, mother)'], ['s', 'sun', 's, ss, c, sc (miss, city, science)'], ['z', 'zoo', 'z, s, zz (is, buzz)'],
    ['ʃ', 'she', 'sh, ti, ci, ch (station, special, machine)'], ['ʒ', 'vision', 's, si, ge (usually, garage)'], ['h', 'hat', 'h, wh (who)'], ['tʃ', 'chair', 'ch, tch, t (watch, future)'], ['dʒ', 'job', 'j, g, dge (age, bridge)'], ['m', 'man', 'm, mm, mb (summer, lamb)'],
    ['n', 'no', 'n, nn, kn (dinner, know)'], ['ŋ', 'sing', 'ng, n (think)'], ['l', 'look', 'l, ll (ball)'], ['r', 'red', 'r, rr, wr (sorry, write)'], ['w', 'we', 'w, wh, u (what, quick)'], ['j', 'yes', 'y, u, ew (use, new)']], 'cons');
  addS([['iː', 'see', 'ee, ea, e, ie, ey (sea, me, piece, key)'], ['ɪ', 'sit', 'i, y, e (gym, pretty)'], ['e', 'bed', 'e, ea (head)'], ['æ', 'cat', 'a (bad)'], ['ʌ', 'cup', 'u, o, ou (love, young)'], ['ɑː', 'car', 'ar, a, al (father, half)', 'Mỹ: /ɑːr/'],
    ['ɒ', 'hot', 'o, a (what)', 'Mỹ: /ɑː/'], ['ɔː', 'door', 'or, aw, al, oor (short, saw, talk)'], ['ʊ', 'book', 'oo, u (put)'], ['uː', 'blue', 'oo, ue, ew, o (food, new, do)'], ['ɜː', 'bird', 'ir, er, ur, or (her, turn, work)', 'Mỹ: /ɝː/'], ['ə', 'about', 'a, er, o, u (teacher, today, support)']], 'vowel');
  addS([['eɪ', 'day', 'a_e, ai, ay (make, rain)'], ['aɪ', 'my', 'i_e, y, igh (time, night)'], ['ɔɪ', 'boy', 'oi, oy (coin)'], ['əʊ', 'go', 'o_e, oa, ow, o (home, boat, know)', 'Mỹ: /oʊ/'], ['aʊ', 'now', 'ou, ow (out)'],
    ['ɪə', 'ear', 'ear, eer, ere (near, deer, here)', 'Mỹ: /ɪr/'], ['eə', 'air', 'air, are, ere, ear (care, where, bear)', 'Mỹ: /er/'], ['ʊə', 'tour', 'ure, our (pure)', 'Mỹ: /ʊr/']], 'diph');
  var GLAB = { cons: 'Phụ âm', vowel: 'Nguyên âm đơn', diph: 'Nguyên âm đôi' };
  var SCORE = { 1: 88, 2: 76, 3: 92, 7: 81, 8: 70, 9: 58, 10: 66, 11: 90, 13: 84, 25: 79, 26: 62 };
  function vdur(n) { return 120 + (n * 37) % 150; }
  function sound(n) { return SND[(+n || 1) - 1]; }
  function pscores() { return Object.assign({}, SCORE, store().get('pscore', {})); }
  // Bộ 10 từ mẫu: [từ, IPA, máy nghe nhầm thành]. Chỉ 3 âm có bộ riêng; âm khác dùng chung bộ gần nhất
  var PW = {
    9: { tip: 'Đặt đầu lưỡi giữa hai hàm răng, thổi nhẹ hơi ra. Dây thanh không rung. Tránh đọc thành /s/ hoặc /t/.', pairs: [['think', 'sink'], ['thin', 'tin'], ['bath', 'bass'], ['three', 'free']],
      words: [['think', '/θɪŋk/', 'sink'], ['three', '/θriː/', 'tree'], ['thank', '/θæŋk/', 'sank'], ['thing', '/θɪŋ/', 'sing'], ['both', '/bəʊθ/', 'boat'], ['bath', '/bɑːθ/', 'bass'], ['mouth', '/maʊθ/', 'mouse'], ['nothing', '/ˈnʌθɪŋ/', 'nutting'], ['birthday', '/ˈbɜːθdeɪ/', 'bursday'], ['throw', '/θrəʊ/', 'row']] },
    13: { tip: 'Môi chu nhẹ ra trước, lưỡi nâng lên gần vòm miệng, thổi hơi liên tục. Dây thanh không rung.', pairs: [['she', 'see'], ['ship', 'sip'], ['shy', 'sigh'], ['wash', 'wasp']],
      words: [['ship', '/ʃɪp/', 'sip'], ['shop', '/ʃɒp/', 'sop'], ['she', '/ʃiː/', 'see'], ['fish', '/fɪʃ/', 'fiss'], ['wish', '/wɪʃ/', 'wiss'], ['shoe', '/ʃuː/', 'sue'], ['sure', '/ʃɔː/', 'sore'], ['push', '/pʊʃ/', 'puss'], ['wash', '/wɒʃ/', 'wasp'], ['station', '/ˈsteɪʃn/', 'stasion']] },
    25: { tip: 'Môi kéo rộng như cười, lưỡi cao và hướng về phía trước, giữ âm dài hơn /ɪ/.', pairs: [['ship', 'sheep'], ['bit', 'beat'], ['live', 'leave'], ['sit', 'seat']],
      words: [['see', '/siː/', 'sea'], ['green', '/ɡriːn/', 'grin'], ['meet', '/miːt/', 'mit'], ['team', '/tiːm/', 'tim'], ['feel', '/fiːl/', 'fill'], ['need', '/niːd/', 'nid'], ['cheese', '/tʃiːz/', 'chiz'], ['speak', '/spiːk/', 'spick'], ['please', '/pliːz/', 'plis'], ['three', '/θriː/', 'tree']] }
  };
  function pwFor(n) { n = +n; if (PW[n]) return PW[n]; var s = sound(n); return s.g === 'cons' ? PW[13] : PW[25]; }
  function pTip(n) { return PW[+n] ? PW[+n].tip : 'Xem video để quan sát khẩu hình rồi nhắc lại chậm: đặt miệng, lưỡi đúng vị trí trước khi bật hơi.'; }
  function prList(q) {
    var fam = q.family || 'all', sc = pscores(), done = Object.keys(sc).length, avg = Math.round(Object.keys(sc).reduce(function (a, k) { return a + sc[k]; }, 0) / (done || 1));
    var low = SND.filter(function (s) { return sc[s.n] != null && sc[s.n] < 70; }).sort(function (a, b) { return sc[a.n] - sc[b.n]; })[0] || SND.filter(function (s) { return sc[s.n] == null; })[0];
    var cnt = { all: 44, vowel: 12, diph: 8, cons: 24 }, ORDER = ['vowel', 'diph', 'cons'];
    var tabs = '<div class="s6-scr"><span class="seg s6-tabs" role="tablist">' + [['all', 'Tất cả'], ['vowel', 'Nguyên âm đơn'], ['diph', 'Nguyên âm đôi'], ['cons', 'Phụ âm']].map(function (i) {
      return '<a class="segb' + (i[0] === fam ? ' on' : '') + '" role="tab" aria-selected="' + (i[0] === fam) + '" href="' + url('pronunciation/sounds', { family: i[0] === 'all' ? '' : i[0] }) + '">' + i[1] + ' <small class="s6-n">' + cnt[i[0]] + '</small></a>';
    }).join('') + '</span></div>';
    var secs = ORDER.filter(function (g) { return fam === 'all' || fam === g; }).map(function (g) {
      var rows = SND.filter(function (s) { return s.g === g; }).map(function (s) {
        var v = sc[s.n];
        return '<li><a class="pc-row" href="' + url('pronunciation/sounds/' + s.n) + '"><b class="pc-ipa">/' + esc(s.ipa) + '/</b><span class="pc-eg"><b>' + esc(s.eg) + '</b>' + (s.us ? '<small>' + esc(s.us) + '</small>' : '') + '</span>' +
          '<span class="pc-sp">' + esc(s.sp) + '</span>' + (v != null ? '<span class="chip ' + (v >= 70 ? 'ok' : 'warn') + '">' + v + '%</span>' : '<span class="chip mut">Chưa luyện</span>') + ic('chev', 16) + '</a></li>';
      }).join('');
      return '<section class="card pc-sec"><div class="chead"><div><h2>' + GLAB[g] + ' · ' + cnt[g] + '</h2></div></div><div class="pc-head" aria-hidden="true"><span>Âm</span><span>Ví dụ</span><span>Cách viết hay gặp</span><span>Điểm</span></div><ul class="pc-list">' + rows + '</ul></section>';
    }).join('');
    var next = low ? '<a class="s6-need card" href="' + url('pronunciation/sounds/' + low.n + '/practice') + '"><span class="s6-nic">' + ic('target', 22) + '</span><div class="s6-nt"><small>Âm cần luyện</small><b>/' + esc(low.ipa) + '/ · ' + esc(low.eg) + '</b>' + (sc[low.n] != null ? '<span class="hint">Điểm tốt nhất của âm này: ' + sc[low.n] + '%</span>' : '<span class="hint">Chưa luyện âm này</span>') + '</div>' + ic('chev', 20) + '</a>' : '';
    return page(back('Lộ trình phát âm', url('pronunciation')) + title('Bảng 44 âm') + '<div class="s6-stats"><span><b class="num">' + done + '/44</b> <small class="hint">Đã luyện</small></span><span><b class="num">' + avg + '%</b> <small class="hint">Trung bình</small></span></div>' + state(q, next + tabs + secs), 'pc-page');
  }
  function prSound(n, q) {
    var s = sound(n), sc = pscores()[s.n];
    var video = q.novideo ? '' : '<div class="s6-video" role="img" aria-label="Video hướng dẫn âm ' + esc(s.ipa) + '"><span class="s6-vp">' + ic('play', 36) + '</span><small>Video bài ' + s.n + ' · ' + mmss(vdur(s.n)) + '</small></div>';
    return page(back('Bảng 44 âm', url('pronunciation/sounds')) + '<div class="s6-sound">' + video + '<div class="s6-sinfo"><b class="s6-ipa-xl">/' + esc(s.ipa) + '/</b><p class="desc">' + GLAB[s.g] + ' · ví dụ: <b>' + esc(s.eg) + '</b> · cách viết: ' + esc(s.sp) + (s.us ? ' · ' + esc(s.us) : '') + (sc != null ? ' · điểm tốt nhất ' + sc + '%' : '') + '</p>' +
      '<div class="card s6-tipc"><div class="cbody" style="padding-top:16px"><h2 class="s6-h">Mẹo khẩu hình</h2><p>' + esc(pTip(s.n)) + '</p></div></div>' +
      '<div class="card s6-cta"><div class="cbody" style="padding-top:16px"><div><b>Luyện âm này</b><p class="desc">Ghi âm và chấm từng từ.</p></div>' + btn('Luyện 10 từ', { kind: 'pri', icon: 'mic', href: url('pronunciation/sounds/' + s.n + '/practice') }) + '</div></div></div></div>');
  }
  function prInit(n, q) {
    var pr = { n: +n, i: Math.max(0, Math.min(9, (+q.w || 1) - 1)), st: 'ready', sum: !!q.sum, best: {}, tries: {}, pairs: !!q.hint };
    if (q.s === 'rec') pr.st = 'rec';
    if (q.s === 'silent') pr.st = 'silent';
    if (q.s === 'ok' || q.s === 'bad') { pr.st = 'res'; pr.cur = prResult(pr, q.s === 'ok'); }
    if (q.sum) { for (var k = 0; k < 10; k++) pr.best[k] = k === 2 || k === 6 ? { ok: false, score: 0, heard: pwFor(n).words[k][2] } : { ok: true, score: 70 + (k * 9) % 28, heard: pwFor(n).words[k][0] }; }
    return pr;
  }
  function prResult(pr, ok) {
    var w = pwFor(pr.n).words[pr.i], r = ok ? { ok: true, score: 72 + (pr.i * 7) % 24, heard: w[0] } : { ok: false, score: 0, heard: w[2] };
    return r;
  }
  function prAvg(pr) { var t = 0; for (var k = 0; k < 10; k++) t += pr.best[k] ? pr.best[k].score : 0; return Math.round(t / 10); }
  function prPractice(n, q) {
    if (ui.prHash !== location.hash || !ui.pr) { ui.pr = prInit(n, q); ui.prHash = location.hash; }
    var pr = ui.pr, s = sound(n), P = pwFor(n), bk = { label: 'Âm /' + s.ipa + '/', href: url('pronunciation/sounds/' + s.n) };
    if (pr.sum) {
      var avg = prAvg(pr), wrong = [];
      for (var k = 0; k < 10; k++) if (!pr.best[k] || !pr.best[k].ok) wrong.push(k);
      var wl = wrong.length ? wrong.map(function (k) { return '<li class="s6-wr"><div><b>' + esc(P.words[k][0]) + '</b> <span class="desc">' + P.words[k][1] + '</span><small class="hint">Máy nghe thành: ' + esc(pr.best[k] ? pr.best[k].heard : '—') + '</small></div>' + A.ui.iconBtn('volume', 'Nghe mẫu ' + P.words[k][0], { act: 's6:pr-say' }) + '</li>'; }).join('') : '<li class="desc">Bạn đọc đúng cả 10 từ.</li>';
      var body = '<div class="card s6-sum"><div class="cbody" style="padding-top:24px">' + A.ui.ring(avg, 96) + '<h2>Điểm phiên ' + avg + '%</h2><p class="desc">Âm /' + esc(s.ipa) + '/ · ' + (10 - wrong.length) + '/10 từ đạt</p></div></div>' +
        '<div class="card"><div class="chead"><div><h2>Từ cần nghe lại</h2></div></div><div class="cbody"><ul class="s6-wl">' + wl + '</ul></div></div>' +
        '<div class="s6-btns s6-btnrow">' + btn('Luyện lại', { kind: 'pri', icon: 'redo', act: 's6:pr-again' }) + btn('Âm khác', { kind: 'out', href: url('pronunciation/sounds') }) + '</div>';
      return A.ui.examFrame({ back: bk, title: 'Kết quả', q: { label: 'Xong 10/10', bar: 100 }, body: body });
    }
    var w = P.words[pr.i], r = pr.cur, tips = '<div class="card"><div class="chead"><span class="cic">' + ic('sparkles', 20) + '</span><div><h2>Cách phát âm /' + esc(s.ipa) + '/</h2></div></div><div class="cbody"><p>' + esc(pTip(s.n)) + '</p><div class="s6-btns">' + btn('Nghe âm', { kind: 'out', sm: true, icon: 'volume', act: 's6:pr-say' }) + '</div>' +
      '<p class="hint">Cặp từ dễ nhầm</p><div class="s6-pairs">' + P.pairs.map(function (p) { return '<button type="button" class="s6-pair" data-act="s6:pr-say">' + ic('volume', 14) + '<b>' + p[0] + '</b> / <b>' + p[1] + '</b></button>'; }).join('') + '</div></div></div>';
    var word = '<div class="card s6-word-c"><div class="cbody" style="padding-top:20px"><p class="hint">Đọc từ này</p><b class="s6-big">' + esc(w[0]) + '</b><span class="desc">' + w[1] + '</span>' + btn('Nghe mẫu', { kind: 'out', sm: true, icon: 'volume', act: 's6:pr-say' }) + '</div></div>';
    var action;
    if (pr.st === 'res') {
      action = '<div class="s6-pres ' + (r.ok ? 'ok' : 'bad') + '" role="status"><span class="s6-pi">' + ic(r.ok ? 'check' : 'x', 24) + '</span><div><b>' + (r.ok ? 'Đạt · ' + r.score + '%' : 'Chưa đạt · 0%') + '</b><p class="desc">Máy nghe thành: <b>' + esc(r.heard) + '</b></p></div></div>' +
        '<div class="s6-btns s6-btnrow">' + btn('Thử lại', { kind: 'out', icon: 'redo', act: 's6:pr-retry' }) + btn(pr.i >= 9 ? 'Xem kết quả' : 'Từ sau', { kind: 'pri', icon: 'chev', act: 's6:pr-next' }) + '</div>';
    } else {
      action = (pr.st === 'silent' ? '<div class="note warn" role="alert">' + ic('alert', 16) + '<span>Không nghe được giọng nói. Hãy nói rõ vào micro rồi thử lại.</span></div>' : '') +
        '<div class="s6-micw"><button type="button" class="s6-round rec' + (pr.st === 'rec' ? ' on' : '') + '" data-act="s6:pr-rec" aria-label="' + (pr.st === 'rec' ? 'Dừng ghi' : 'Ghi âm') + '">' + (pr.st === 'rec' ? '<span class="s6-stop"></span>' : ic('mic', 28)) + '</button>' +
        '<span class="hint">' + (pr.st === 'rec' ? 'Đang ghi — tự dừng khi bạn ngừng nói' : 'Bấm để ghi — tối đa 10 giây') + '</span></div>' +
        '<div class="s6-btnrow">' + btn('Bỏ qua', { kind: 'ghost', act: 's6:pr-skip' }) + '</div>';
    }
    return A.ui.examFrame({ back: bk, title: 'Luyện /' + s.ipa + '/', q: { label: 'Từ ' + (pr.i + 1) + '/10', bar: (pr.i + (pr.st === 'res' ? 1 : 0)) * 10 }, body: tips + word + action });
  }
  function prGo(i) { var pr = ui.pr; pr.i = i; pr.st = 'ready'; pr.cur = null; A.render(); }
  ACTS['pr-say'] = function () { A.toast('Đang phát giọng mẫu'); };
  ACTS['pr-rec'] = function () {
    var pr = ui.pr; if (pr.st !== 'rec') { pr.st = 'rec'; return A.render(); }
    var t = (pr.tries[pr.i] = (pr.tries[pr.i] || 0) + 1), ok = !(pr.i % 3 === 1 && t === 1);
    pr.cur = prResult(pr, ok); pr.st = 'res';
    var b = pr.best[pr.i]; if (!b || pr.cur.score > b.score) pr.best[pr.i] = pr.cur;
    A.render();
  };
  ACTS['pr-retry'] = function () { prGo(ui.pr.i); };
  ACTS['pr-skip'] = function () { var pr = ui.pr; if (pr.i >= 9) { pr.sum = true; return A.render(); } pr.best[pr.i] = pr.best[pr.i] || { ok: false, score: 0, heard: '—' }; prGo(pr.i + 1); };
  ACTS['pr-next'] = function () { var pr = ui.pr; if (pr.i >= 9) { pr.sum = true; var sc = store().get('pscore', {}); sc[pr.n] = Math.max(sc[pr.n] || 0, prAvg(pr)); store().set('pscore', sc); return A.render(); } prGo(pr.i + 1); };
  ACTS['pr-again'] = function () { ui.pr = prInit(ui.pr.n, {}); A.render(); };
  ROUTES.push(function (p, q) {
    if (p[0] !== 'ielts' || p[1] !== 'pronunciation' || p[2] !== 'sounds') return null;
    if (p[3] && p[4] === 'practice') return { full: true, html: prPractice(p[3], q) };
    if (p[3]) return { active: 'pronunciation', html: prSound(p[3], q) };
    return { active: 'pronunciation', html: prList(q) };
  });
  AFTERS.push(function () { if (ui.pr && !/pronunciation\/sounds\/\d+\/practice/.test(location.hash)) { ui.pr = null; ui.prHash = null; } });
  RESETS.push(function () { ui.pr = null; ui.prHash = null; });
  SCREENS.push(
    ['#/ielts/pronunciation/sounds', 'Phát âm · Bảng 44 âm'], ['#/ielts/pronunciation/sounds?family=vowel', 'Phát âm · tab Nguyên âm'], ['#/ielts/pronunciation/sounds?state=loading', 'Phát âm · đang tải'], ['#/ielts/pronunciation/sounds?state=error', 'Phát âm · lỗi tải'],
    ['#/ielts/pronunciation/sounds/9', 'Trang âm /θ/ (có video)'], ['#/ielts/pronunciation/sounds/9?novideo=1', 'Trang âm · không có video'], ['#/ielts/pronunciation/sounds/9/practice?w=3', 'Luyện · sẵn sàng'], ['#/ielts/pronunciation/sounds/9/practice?w=3&s=rec', 'Luyện · đang ghi'],
    ['#/ielts/pronunciation/sounds/9/practice?w=3&s=ok', 'Luyện · đạt'], ['#/ielts/pronunciation/sounds/9/practice?w=3&s=bad', 'Luyện · không đạt'], ['#/ielts/pronunciation/sounds/9/practice?w=4&s=silent', 'Luyện · im lặng'], ['#/ielts/pronunciation/sounds/9/practice?sum=1', 'Luyện · màn tổng']
  );
  // ═══════════════════════════════════════════════════════════════════
  // F4 · Gia sư AI  /ielts/tutor + nút nổi + panel (mọi trang, trừ màn làm bài toàn màn hình)
  //   trang: empty=1 (chưa có tin) · busy=1 (đang trả lời) · stopped=1 (đã dừng) · quota=0 (hết lượt) · err=1 (lỗi) · noai=1 (chưa cấu hình AI) · up=1 (nút "Tin mới nhất") · clear=1 (hỏi xoá)
  //   panel: tutor=open (hội thoại chính) | write | result | speak (panel ngữ cảnh: màn Viết · kết quả Đọc/Nghe · kết quả Nói) — ghép với bất kỳ route nào, vd #/ielts/dashboard?tutor=open
  // ═══════════════════════════════════════════════════════════════════
  var ACT_CARD = { 'mock-tests': ['Đề thi thử', 'Đề thi thử', 'ielts/mock-tests'], grammar: ['Ngữ pháp', 'Ngữ pháp', 'ielts/grammar'], vocab: ['Từ vựng', 'Từ vựng', 'ielts/vocab'], shadowing: ['Shadowing', 'Shadowing', 'ielts/shadowing'], pronunciation: ['Phát âm', 'Phát âm', 'ielts/pronunciation'],
    lessons: ['Bài học', 'Bài học', 'ielts/lessons'], 'error-log': ['Nhật ký lỗi', 'Nhật ký lỗi', 'ielts/error-log'], plan: ['Lộ trình', 'Lộ trình', 'ielts/plan'], tools: ['Công cụ', 'Công cụ', 'ielts/tools'], samples: ['Bài mẫu', 'Bài mẫu', 'ielts/samples'] };
  var TSUG = ['Cải thiện Writing Task 2', 'Luyện Speaking Part 2', 'Mẹo đọc nhanh hơn', 'Lập kế hoạch học', 'Ôn từ vựng IELTS'];
  function TM(r, text, o) { return Object.assign({ r: r, text: text, actions: [], suggest: [] }, o || {}); }
  var REPLY = {
    write: TM('t', 'Coherence & Cohesion thường mất điểm vì hai lý do: mỗi đoạn có nhiều ý, và liên từ dùng máy móc.\n\n**1.** Mỗi đoạn thân bài chỉ một ý chính + một ví dụ.\n**2.** Chọn liên từ theo quan hệ (However, As a result) thay vì "Firstly, Secondly".\n**3.** Gạch dưới câu đầu mỗi đoạn: nối lại có thành dàn ý không?\n\nVí dụ: "Remote work saves commuting time. As a result, employees can focus on their tasks."', { actions: ['lessons', 'error-log'], suggest: ['Cho mình bài tập về liên từ', 'Chữa giúp mình đoạn mở bài'] }),
    speak: TM('t', 'Part 2 cần một khung đơn giản để nói đủ 1–2 phút:\n\n**1.** Mở: nêu thứ bạn chọn trong 1 câu.\n**2.** Giữa: 2–3 chi tiết (ai, ở đâu, khi nào) — mỗi chi tiết 1–2 câu.\n**3.** Kết: cảm nhận + lý do bạn chọn.\n\nBạn thử nói 1 phút theo khung này, mình sẽ góp ý.', { actions: ['mock-tests?skill=speaking', 'shadowing'], suggest: ['Cho mình một đề Part 2', 'Làm sao nói trôi chảy hơn?'] }),
    vocab: TM('t', 'Với từ vựng IELTS, mỗi ngày học một nhóm nhỏ rồi dùng ngay trong câu của bạn:\n\n**1.** Chọn 6–8 từ cùng chủ đề hoặc cùng gốc.\n**2.** Viết 1 câu thật với mỗi từ.\n**3.** Ôn lại sau 1 ngày, 3 ngày, 7 ngày.', { actions: ['vocab'], suggest: ['Cho mình nhóm từ chủ đề Work', 'Cách nhớ từ lâu hơn'] }),
    plan: TM('t', 'Mục tiêu band 7.0, còn 42 ngày — mỗi tuần nên có:\n\n**•** 3 buổi Reading/Listening (1 đề + sửa lỗi).\n**•** 2 bài Writing, 2 buổi Speaking.\n**•** 20 phút từ vựng mỗi ngày.', { actions: ['plan'], suggest: ['Tuần này mình nên ưu tiên gì?', 'Cách chia thời gian khi đi làm'] }),
    other: TM('t', 'Mình hiểu rồi. Bạn cho mình thêm một chút bối cảnh: bạn đang ở band mấy và muốn cải thiện kỹ năng nào trước? Mình sẽ gợi ý bước đầu tiên và một bài tập ngắn.', { suggest: ['Mình đang band 6.0', 'Mình yếu Writing'] })
  };
  var CTX = {
    write: [TM('u', 'Cho mình cách làm đề Writing Task 2 này: "Some people think remote work benefits both employees and employers. To what extent do you agree?" — chỉ hướng dẫn, đừng viết hộ.'),
      TM('t', 'Đề dạng "To what extent": bạn cần nêu rõ quan điểm ngay từ mở bài.\n\n**1.** Mở bài: paraphrase đề + nêu quan điểm (vd: agree to a large extent).\n**2.** Thân bài 1: lợi ích cho nhân viên + ví dụ.\n**3.** Thân bài 2: lợi ích cho công ty và mặt hạn chế.\n**4.** Kết bài: khẳng định lại quan điểm.\n\nBạn thử viết câu mở bài, mình sẽ góp ý.', { actions: ['lessons', 'samples'], suggest: ['Cho mình gợi ý ý tưởng thân bài', 'Chấm giúp câu mở bài của mình'] })],
    result: [TM('u', 'Mình vừa làm bài Reading: 28/40, band 6.5. Sai nhiều ở True/False/Not Given và Matching Headings.'),
      TM('t', 'Hai dạng này đều cần đọc theo ý, không theo từ giống nhau.\n\n**True/False/Not Given** — hay nhầm giữa False và Not Given.\n1) Tìm câu chứa ý chính. 2) Hỏi: bài có nói ngược lại không (False) hay không nói gì (Not Given)? 3) Gạch từ khoá trước khi chọn.\nCâu hỏi kiểm tra: nếu bài chỉ nói "some students", câu "all students" là gì?\n\n**Matching Headings** — chọn theo ý cả đoạn.\n1) Đọc câu đầu và câu cuối. 2) Loại tiêu đề chỉ khớp một chi tiết. 3) Làm đoạn dễ trước.', { actions: ['mock-tests?skill=reading', 'error-log'], suggest: ['Cho mình 3 câu T/F/NG luyện thử', 'Mẹo đọc nhanh hơn'] })],
    speak: [TM('u', 'Mình vừa nói Part 2, band 6.0 (Fluency 5.5, Lexical 6.0, Grammar 6.0, Pronunciation 6.5). Giúp mình sửa.'),
      TM('t', '3 việc nên sửa trước:\n\n**1. Ngập ngừng nhiều ("um", dừng lâu)** — dùng cụm nối: "Let me think… well,".\nMẫu: "Well, one book I really enjoyed is…"\n**2. Từ vựng lặp lại ("good", "nice")** — thay bằng từ cụ thể.\nMẫu: "It was a gripping story."\n**3. Thiếu chi tiết ở phần giữa** — thêm ai/ở đâu/khi nào.\nMẫu: "I read it last summer, on a long train trip."', { actions: ['shadowing', 'pronunciation'], suggest: ['Cho mình bài tập luyện cụm nối', 'Chấm lại khi mình nói lần nữa'] })]
  };
  function cm(m) { return Object.assign({}, m, { actions: m.actions.slice(), suggest: m.suggest.slice() }); }
  function seedMain() { return [TM('u', 'Mình hay mất điểm Coherence ở Writing Task 2. Làm sao cải thiện?'), cm(REPLY.write)]; }
  function tuFresh() { return { msgs: seedMain(), ctxMsgs: {}, ctx: null, panel: false, draft: '', busy: false, mode: 'ok', speak: false, dlg: null, focus: false, scroll: false, up: false, hash: null, stoppedOn: false, timer: null }; }
  var tt = tuFresh();
  function tuPreview(q, onTutor) {
    if (!onTutor && q.tutor == null) return;
    if (tt.hash === location.hash) return; tt.hash = location.hash;
    var any = ['empty', 'busy', 'stopped', 'quota', 'err', 'noai', 'up', 'clear', 'tutor'].some(function (k) { return q[k] != null; });
    if (!any) return;
    var fresh = tuFresh(); tt.msgs = q.empty ? [] : fresh.msgs; tt.mode = 'ok'; tt.busy = false; tt.up = !!q.up; tt.dlg = q.clear ? 'clear' : null; tt.draft = '';
    if (q.busy) { tt.busy = true; }
    if (q.stopped) { tt.msgs = tt.msgs.concat([TM('u', 'Cho mình lịch học 4 tuần'), TM('t', 'Mục tiêu band 7.0, còn 42 ngày. Tuần 1 nên tập trung vào:\n\n**•** Reading: làm 2 đề, ghi lại lỗi theo dạng câu hỏi\n**•** Từ vựng: 20 phút mỗi', { stopped: true })]); }
    if (q.quota === '0') { tt.msgs = tt.msgs.concat([TM('u', 'Cho mình đề Writing Task 2 để luyện', { fail: 'quota' })]); tt.mode = 'quota'; }
    if (q.err) { tt.msgs = tt.msgs.concat([TM('u', 'Giải thích giúp mình cách dùng "whereas"', { fail: 'err' })]); tt.mode = 'err'; }
    if (q.noai) tt.mode = 'noai';
    tt.full = q.big != null; if (q.tutor) { tt.panel = true; tt.ctx = q.tutor === 'open' ? null : q.tutor; if (tt.ctx && !tt.ctxMsgs[tt.ctx]) tt.ctxMsgs[tt.ctx] = CTX[tt.ctx].map(cm); }
  }
  function curMsgs() { return tt.ctx ? (tt.ctxMsgs[tt.ctx] || []) : tt.msgs; }
  function fmt(t) { return esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
  function actCard(code) {
    var key = code.split('?')[0], c = ACT_CARD[key]; if (!c) return '';
    return '<a class="s6-act" href="#/' + c[2] + '"><span class="s6-actic">' + ic(c[1], 18) + '</span><span><b>' + esc(c[0]) + '</b><small>Mở trang này</small></span>' + ic('chev', 16) + '</a>';
  }
  function msgHtml(m, i, last) {
    if (m.r === 'u') {
      var fail = '';
      if (m.fail === 'quota') fail = '<div class="s6-fail" role="alert">' + ic('clock', 16) + '<span>Hết lượt AI hôm nay — gửi lại sau 0h</span>' + btn('Gửi lại', { kind: 'out', sm: true, icon: 'refresh', act: 's6:tt-resend', data: { i: i } }) + '</div>';
      return '<div class="s6-msg u"><div class="s6-b">' + fmt(m.text) + '</div>' + fail + '</div>';
    }
    var h = '<div class="s6-msg t nb"><div class="s6-bw"><div class="s6-b">' + fmt(m.text) + (m.stopped ? ' <em class="hint">(đã dừng)</em>' : '') + '</div>';
    if (!m.stopped) {
      h += '<div class="s6-tb">' + A.ui.iconBtn('check', 'Hữu ích', { act: 's6:tt-fb', data: { i: i, v: 'up' }, on: m.fb === 'up', size: 16 }).replace('class="ibtn', 'class="ibtn s6-sm') +
        A.ui.iconBtn('x', 'Chưa hữu ích', { act: 's6:tt-fb', data: { i: i, v: 'down' }, on: m.fb === 'down', size: 16 }).replace('class="ibtn', 'class="ibtn s6-sm') +
        A.ui.iconBtn('volume', 'Đọc to', { act: 's6:tt-say', size: 16 }).replace('class="ibtn', 'class="ibtn s6-sm') + A.ui.iconBtn('trash', 'Xoá tin', { act: 's6:tt-del', data: { i: i }, size: 16 }).replace('class="ibtn', 'class="ibtn s6-sm') + '</div>';
      if (m.actions.length) h += '<div class="s6-acts">' + m.actions.slice(0, 2).map(actCard).join('') + '</div>';
      if (last && m.suggest.length) h += '<div class="s6-sugg"><small class="hint">Gợi ý tiếp</small><div class="s6-chips">' + m.suggest.slice(0, 2).map(function (s) { return '<button type="button" class="s6-sg" data-act="s6:tt-sug" data-v="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div></div>';
    }
    return h + '</div></div>';
  }
  function chatBody() {
    var ms = curMsgs(), h = '';
    // No API key yet (rule v0.6.0): the chat area says so and links to Settings › API key; no composer.
    if (tt.mode === 'noai') return '<div class="s6-nokey">' + A.ui.empty({ icon: 'lock', title: 'Thêm API key để dùng', desc: 'Gia sư AI cần key của bạn. Thêm ở Cài đặt › API key.', action: A.ui.btn('Thêm API key', { kind: 'pri', href: '#/settings?tab=keys', icon: 'plus' }) }) + '</div>';
    if (!ms.length && !tt.busy) {
      h = '<div class="s6-empty"><span class="s6-av big">' + ic('Gia sư AI', 28) + '</span><h2>Chào ' + esc(A.S.user.name) + '! Mình là gia sư IELTS của bạn.</h2><p class="desc">Mục tiêu: band 7.0 · còn 42 ngày</p><div class="s6-chips c">' + TSUG.map(function (s) { return '<button type="button" class="s6-sg" data-act="s6:tt-sug" data-v="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div></div>';
    } else {
      ms.forEach(function (m, i) { h += msgHtml(m, i, i === ms.length - 1 && !tt.busy); });
      if (tt.busy) h += '<div class="s6-msg t nb"><div class="s6-bw"><div class="s6-b">Mình đang xem lại các lỗi gần đây của bạn<span class="s6-caret"></span></div></div></div>';
      var last = ms[ms.length - 1];
      if (tt.mode === 'err' && last && last.fail === 'err') h += '<div class="s6-fail err" role="alert">' + ic('alert', 16) + '<span>Chưa trả lời được. Thử lại — lượt AI chưa bị trừ.</span>' + btn('Thử lại', { kind: 'out', sm: true, icon: 'refresh', act: 's6:tt-resend' }) + '</div>';
    }
    return h;
  }
  function composer() {
    if (tt.mode === 'noai') return '';
    return '<div class="s6-comp">' + (tt.up ? '<button type="button" class="s6-down" data-act="s6:tt-down">' + ic('chevd', 14) + 'Tin mới nhất</button>' : '') +
      '<div class="s6-in"><textarea id="s6-tin" class="inp s6-ta" rows="1" maxlength="2000" placeholder="Hỏi gia sư về IELTS…" aria-label="Hỏi gia sư">' + esc(tt.draft) + '</textarea>' + A.ui.iconBtn('mic', 'Nói thành chữ', { act: 's6:tt-mic' }) +
      (tt.busy ? '<button type="button" class="s6-send stop" data-act="s6:tt-stop" aria-label="Dừng">' + '<span class="s6-stop"></span></button>' : '<button type="button" class="s6-send" data-act="s6:tt-send" aria-label="Gửi">' + ic('chev', 20) + '</button>') + '</div>' +
      '<small class="hint s6-cap">Gia sư là AI, có thể sai.</small></div>';
  }
  function chatHead(panel) {
    var ctxLab = { write: 'Đang xem: màn Viết', result: 'Đang xem: kết quả Đọc/Nghe', speak: 'Đang xem: kết quả Nói' }[tt.ctx];
    return '<header class="s6-ch"><div class="s6-chn"><b>Gia sư AI</b><small class="s6-goal"><i></i>' + (ctxLab || 'Mục tiêu band 7.0') + '</small></div><div class="s6-chb">' +
      A.ui.iconBtn('volume', 'Tự đọc câu trả lời', { act: 's6:tt-auto', on: tt.speak, size: 18 }) +
      A.ui.iconBtn('trash', 'Xoá hội thoại', { act: 's6:tt-clear', size: 18 }) + (function () { var w = panel ? tt.full : tt.wide; return A.ui.iconBtn(w ? 'minimize' : 'maximize', w ? 'Thu nhỏ khung chat' : 'Phóng to toàn màn hình', { act: panel ? 's6:tt-full' : 's6:tt-wide', size: 18 }); })() + (panel ? A.ui.iconBtn('external', 'Mở trang Gia sư', { act: 's6:tt-page', size: 18 }) + A.ui.iconBtn('x', 'Đóng', { act: 's6:tt-close', size: 18 }) : '') + '</div></header>';
  }
  function tutorPage(q) {
    tuPreview(q, true); tt.ctx = null;
    return page('<div class="ptitle"><h1>Gia sư AI</h1></div><section class="s6-chat card' + (tt.wide ? ' wide' : '') + '">' + chatHead(false) + '<div class="s6-msgs">' + chatBody() + '</div>' + composer() + '</section>', 's6-tpage');
  }
  function tutorPanel() {
    return '<aside class="s6-panel' + (tt.full ? ' full' : '') + '" role="dialog" aria-label="Gia sư AI">' + chatHead(true) + '<div class="s6-msgs">' + chatBody() + '</div>' + composer() + '</aside>';
  }
  function tutorFab(r) {
    // 2026-12-23 (owner): floating round button at the bottom right on every screen after login; opens the panel. Hidden by CSS on timed exam screens.
    if (tt.panel) return '';
    return '<button type="button" class="s6-fab" data-act="s6:tt-open" data-v="free" aria-label="Mở Gia sư AI"><span class="s6-fab-in">' + ic('Gia sư AI', 26) + '<i class="s6-fab-sp">' + ic('sparkles', 14) + '</i></span></button>';
  }
  function ttPush(m) { curMsgs().push(m); tt.scroll = true; }
  function ttReplyFor(text) { var t = plain(text); return t.match(/writing|viet|task|essay|coherence/) ? REPLY.write : t.match(/speak|noi|part|phat am/) ? REPLY.speak : t.match(/tu vung|vocab|word/) ? REPLY.vocab : t.match(/ke hoach|lap|plan|lich/) ? REPLY.plan : REPLY.other; }
  function ttSend(text) {
    text = (text || '').trim(); if (!text || tt.busy) return;
    if (tt.ctx && !tt.ctxMsgs[tt.ctx]) tt.ctxMsgs[tt.ctx] = [];
    ttPush(TM('u', text)); tt.draft = ''; tt.busy = true; tt.focus = true; A.render();
    if (tt.timer) clearTimeout(tt.timer);
    tt.timer = setTimeout(function () { tt.timer = null; if (!tt.busy) return; var r = ttReplyFor(text); tt.busy = false; ttPush(Object.assign({}, r, { actions: r.actions.slice(), suggest: r.suggest.slice() })); tt.focus = true; A.render(); }, 1500);
  }
  ACTS['tt-open'] = function (el) {
    var v = el.dataset.v; tt.panel = true; tt.ctx = v === 'free' || !v ? null : v; tt.busy = false;
    if (tt.ctx && !tt.ctxMsgs[tt.ctx]) tt.ctxMsgs[tt.ctx] = CTX[tt.ctx].map(cm);
    tt.scroll = true; A.render();
  };
  ACTS['tt-close'] = function () { tt.panel = false; tt.full = false; A.render(); };
  ACTS['tt-full'] = function () { tt.full = !tt.full; A.render(); };
  ACTS['tt-wide'] = function () { tt.wide = !tt.wide; A.render(); };
  ACTS['tt-page'] = function () { tt.panel = false; tt.ctx = null; A.go('/ielts/tutor'); };
  ACTS['tt-sug'] = function (el) { tt.draft = el.dataset.v; tt.focus = true; A.render(); };
  ACTS['tt-send'] = function () { var e = A.$('#s6-tin', A.frame); ttSend(e ? e.value : tt.draft); };
  ACTS['tt-stop'] = function () {
    if (tt.timer) { clearTimeout(tt.timer); tt.timer = null; }
    tt.busy = false; ttPush(TM('t', 'Mình đang xem lại các lỗi gần đây của bạn', { stopped: true })); A.render();
  };
  ACTS['tt-resend'] = function () { var ms = curMsgs(), last = ms.filter(function (m) { return m.r === 'u'; }).pop(); tt.mode = 'ok'; if (last) { delete last.fail; ms.splice(ms.indexOf(last), 1); ttSend(last.text); } };
  ACTS['tt-fb'] = function (el) { var m = curMsgs()[+el.dataset.i]; if (m) { m.fb = m.fb === el.dataset.v ? null : el.dataset.v; A.render(); } };
  ACTS['tt-del'] = function (el) { curMsgs().splice(+el.dataset.i, 1); A.render(); };
  ACTS['tt-say'] = function () { A.toast('Đang đọc câu trả lời'); };
  ACTS['tt-auto'] = function () { tt.speak = !tt.speak; A.toast(tt.speak ? 'Tự đọc: bật' : 'Tự đọc: tắt'); A.render(); };
  ACTS['tt-mic'] = function () { tt.draft = 'Làm sao để nói Part 2 trôi chảy hơn?'; tt.focus = true; A.toast('Đã chuyển giọng nói thành chữ'); A.render(); };
  ACTS['tt-clear'] = function () { tt.dlg = 'clear'; A.render(); };
  ACTS['tt-clearok'] = function () { if (tt.ctx) tt.ctxMsgs[tt.ctx] = []; else tt.msgs = []; tt.dlg = null; tt.mode = 'ok'; A.toast('Đã xoá hội thoại'); A.render(); };
  ACTS['tt-dlgclose'] = function () { tt.dlg = null; A.render(); };
  ACTS['tt-down'] = function () { tt.up = false; tt.scroll = true; A.render(); };
  CHANGE['s6-tin'] = function (el) { tt.draft = el.value; };
  INPUT['s6-tin'] = function (el) { tt.draft = el.value; el.style.height = 'auto'; el.style.height = Math.min(140, el.scrollHeight) + 'px'; };
  INPUT['key:s6-tin'] = function (el, ev) { if (ev.type === 'keydown' && ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); tt.draft = el.value; ttSend(el.value); } };
  ROUTES.push(function (p, q) { if (p[0] === 'ielts' && p[1] === 'tutor') return { active: '', title: 'Gia sư AI', sub: true, html: tutorPage(q) }; return null; });
  OVERLAYS.push(function (r) {
    if (r.parts[0] !== 'ielts') return '';
    tuPreview(r.q, r.parts[1] === 'tutor');
    var h = tutorFab(r);
    if (r.parts[1] !== 'tutor' && tt.panel) h += tutorPanel();
    if (tt.dlg === 'clear' && (tt.panel || r.parts[1] === 'tutor')) h += dlg('Xoá hội thoại?', '<p>Các tin nhắn trong hội thoại này sẽ bị xoá. Gia sư vẫn nhớ mục tiêu và lỗi của bạn.</p><div class="s6-btns">' + btn('Xoá hội thoại', { kind: 'dng', icon: 'trash', act: 's6:tt-clearok' }) + btn('Giữ lại', { kind: 'out', act: 's6:tt-dlgclose' }) + '</div>', { close: 'tt-dlgclose', closeLabel: 'Đóng' });
    return h;
  });
  AFTERS.push(function (api) {
    var fr = api.frame, ta = A.$('#s6-tin', fr);
    if (ta && tt.focus) { tt.focus = false; ta.focus({ preventScroll: true }); ta.setSelectionRange(ta.value.length, ta.value.length); }
    if (tt.scroll) { tt.scroll = false; var box = A.$('.s6-panel .s6-msgs', fr); if (box) box.scrollTop = box.scrollHeight; else { var sc = A.$('.scroll', fr); if (sc && /tutor/.test(location.hash)) sc.scrollTop = sc.scrollHeight; } }
    var pb = A.$('.s6-panel .s6-msgs', fr); if (pb && !tt.scrollInit) { tt.scrollInit = true; pb.scrollTop = pb.scrollHeight; }
    if (!pb) tt.scrollInit = false;
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && tt.panel && !tt.dlg) { tt.panel = false; tt.full = false; A.render(); } });
  RESETS.push(function () { if (tt.timer) clearTimeout(tt.timer); tt = tuFresh(); });
  SCREENS.push(
    ['#/ielts/tutor', 'Gia sư · trang (có hội thoại)'], ['#/ielts/tutor?empty=1', 'Gia sư · trống, 5 gợi ý'], ['#/ielts/tutor?busy=1', 'Gia sư · đang trả lời'], ['#/ielts/tutor?stopped=1', 'Gia sư · đã dừng'], ['#/ielts/tutor?quota=0', 'Gia sư · hết lượt AI'],
    ['#/ielts/tutor?err=1', 'Gia sư · lỗi, thử lại'], ['#/ielts/tutor?noai=1', 'Gia sư · chưa cấu hình AI'], ['#/ielts/tutor?up=1', 'Gia sư · cuộn lên, Tin mới nhất'], ['#/ielts/tutor?clear=1', 'Gia sư · hỏi xoá hội thoại'],
    ['#/ielts/dashboard', 'Nút Gia sư AI nổi (đóng)'], ['#/ielts/dashboard?tutor=open&empty=1', 'Panel nổi · trống'], ['#/ielts/dashboard?tutor=open&big=1', 'Panel nổi · toàn màn hình'], ['#/ielts/dashboard?tutor=open&noai=1', 'Panel nổi · chưa có API key'], ['#/ielts/dashboard?tutor=open', 'Panel nổi · hội thoại chính'], ['#/ielts/dashboard?tutor=write', 'Panel ngữ cảnh · màn Viết'], ['#/ielts/dashboard?tutor=result', 'Panel ngữ cảnh · kết quả Đọc/Nghe'], ['#/ielts/dashboard?tutor=speak', 'Panel ngữ cảnh · kết quả Nói'], ['#/ielts/plan?busy=1&tutor=open', 'Panel nổi · đang trả lời']
  );
  // ═══════════════════════════════════════════════════════════════════
  // F5 · Bài học dạng chat  /ielts/lessons[?tab=w2|a1|g1|speaking|reading|listening&criterion=coherence|lexical|fluency] · /ielts/lessons/<mã>
  //   danh sách: state=loading|error · empty=1 (tab chưa có bài)
  //   bài học: step=<0..7> (đang ở bước; bước trước coi như xong) · ex=wrong1|wrong2|ok|wait|quota|err (trạng thái bài tập hiện tại) · ask=1 (hỏi thêm) · outline=1 (dàn bài, màn nhỏ) · done=1 (tổng kết)
  // ═══════════════════════════════════════════════════════════════════
  var LTAB = [['w2', 'Writing Task 2', 'writing'], ['a1', 'Academic Task 1', 'writing'], ['g1', 'General Task 1', 'writing'], ['speaking', 'Speaking', 'speaking'], ['reading', 'Reading', 'mock-tests'], ['listening', 'Listening', 'mock-tests']];
  var CRIT = { coherence: 'Coherence & Cohesion', lexical: 'Lexical Resource', fluency: 'Fluency & Coherence' };
  function LS(code, tab, name, desc, lv, min, state, crit) { return { code: code, tab: tab, name: name, desc: desc, lv: lv, min: min, state: state, crit: crit || null }; }
  var LESSONS = [
    LS('w2-intro', 'w2', 'Mở bài Task 2: paraphrase đề', 'Biến đề bài thành câu mở bài rõ quan điểm, không chép lại đề.', 'Nền tảng', 15, 'doing'),
    LS('w2-body', 'w2', 'Đoạn thân bài chắc ý', 'Một ý chính, một ví dụ, một câu chốt cho mỗi đoạn.', 'Nền tảng', 18, 'done'),
    LS('w2-coherence', 'w2', 'Mạch lạc trong Task 2', 'Nối ý giữa các câu và các đoạn bằng liên từ đúng quan hệ.', 'Chuyên sâu', 20, 'new', 'coherence'),
    LS('w2-vocab', 'w2', 'Từ học thuật thay từ quen', 'Thay "good", "bad", "big" bằng từ chính xác hơn.', 'Chuyên sâu', 20, 'new', 'lexical'),
    LS('a1-trend', 'a1', 'Mô tả xu hướng biểu đồ đường', 'Dùng động từ và trạng từ chỉ tăng, giảm, giữ nguyên.', 'Nền tảng', 16, 'new'),
    LS('a1-overview', 'a1', 'Viết đoạn Overview', 'Chọn 2–3 đặc điểm nổi bật nhất để tóm tắt.', 'Chuyên sâu', 18, 'new'),
    LS('g1-tone', 'g1', 'Giọng văn thư trang trọng và thân mật', 'Chọn giọng văn đúng người nhận, đủ 3 ý của đề.', 'Nền tảng', 15, 'new'),
    LS('sp-p2', 'speaking', 'Part 2: khung nói 1–2 phút', 'Mở, giữa, kết — đủ ý mà không cần học thuộc.', 'Nền tảng', 15, 'new', 'fluency'),
    LS('sp-link', 'speaking', 'Cụm nối tự nhiên khi nói', 'Những cụm giúp bạn nối ý và câu giờ để nghĩ.', 'Chuyên sâu', 15, 'new', 'coherence'),
    LS('rd-tfng', 'reading', 'True / False / Not Given', 'Phân biệt False và Not Given bằng 3 bước.', 'Nền tảng', 18, 'new'),
    LS('ls-map', 'listening', 'Dạng bản đồ trong Listening', 'Theo dõi hướng đi và vị trí qua từ chỉ phương hướng.', 'Chuyên sâu', 17, 'new')
  ];
  function lsState(x) { var d = store().get('lsdone', []); return d.indexOf(x.code) >= 0 ? 'done' : x.state; }
  function lsCard(x) {
    var st = lsState(x), tabName = LTAB.filter(function (t) { return t[0] === x.tab; })[0][1];
    var stChip = st === 'done' ? chip('Đã xong', 'ok') : st === 'doing' ? chip('Đang học · Phần 2/3', 'warn') : chip('Chưa học', 'mut');
    var go = st === 'done' ? btn('Học lại', { kind: 'out', sm: true, icon: 'redo', act: 's6:ls-redo', data: { code: x.code } }) : btn(st === 'doing' ? 'Học tiếp' : 'Bắt đầu học', { kind: 'pri', sm: true, href: url('lessons/' + x.code) });
    return '<article class="card s6-lc"><div class="cbody" style="padding-top:16px"><div class="s6-lh"><b>' + esc(x.name) + '</b>' + stChip + '</div><p class="desc">' + esc(x.desc) + '</p><div class="s6-chips">' + chip(x.lv, x.lv === 'Nền tảng' ? '' : 'sk-r') + chip(tabName, 'mut') + chip(x.min + ' phút', 'mut') + '</div><div class="s6-btns">' + go + '</div></div></article>';
  }
  function lsList(q) {
    var tab = q.tab || 'w2', crit = q.criterion, list = LESSONS.filter(function (x) { return crit ? x.crit === crit : x.tab === tab; }), tinfo = LTAB.filter(function (t) { return t[0] === tab; })[0] || LTAB[0];
    if (q.empty === '1' && !crit) list = [];
    var doing = LESSONS.filter(function (x) { return lsState(x) === 'doing'; })[0];
    var cont = doing && !crit ? '<div class="s6-need card"><span class="s6-nic">' + ic('bookopen', 22) + '</span><div class="s6-nt"><small>Tiếp tục chỗ bạn dừng</small><b>' + esc(doing.name) + '</b><span class="hint">Phần 2/3</span></div>' + btn('Học tiếp', { kind: 'pri', sm: true, act: 's6:ls-continue', href: url('lessons/' + doing.code, { step: 3 }), data: { code: doing.code } }) + '</div>' : '';
    var tabs = '<div class="s6-scr"><span class="seg s6-tabs" role="tablist">' + LTAB.map(function (t) { return '<a class="segb' + (t[0] === tab && !crit ? ' on' : '') + '" role="tab" aria-selected="' + (t[0] === tab && !crit) + '" href="' + url('lessons', { tab: t[0] }) + '">' + t[1] + '</a>'; }).join('') + '</span></div>';
    var banner = crit ? '<div class="note info">' + ic('target', 16) + '<span>Bài cho tiêu chí <b>' + esc(CRIT[crit] || crit) + '</b></span>' + btn('Bỏ lọc', { kind: 'out', sm: true, href: url('lessons') }) + '</div>' : '';
    var body = list.length ? '<div class="s6-lgrid">' + list.map(lsCard).join('') + '</div>' + (crit ? '' : '<p class="s6-after">Học xong rồi — <a class="lnk" href="' + url(tinfo[2]) + '">thử một đề ' + (tinfo[0] === 'speaking' ? 'Speaking' : tinfo[0] === 'reading' ? 'Reading' : tinfo[0] === 'listening' ? 'Listening' : 'Writing') + ' →</a></p>')
      : A.ui.empty({ icon: 'bookopen', title: 'Chưa có bài học cho phần này', desc: 'Bài mới sẽ được thêm sớm.', action: btn('Xem phần khác', { kind: 'out', href: url('lessons') }) });
    return page(title('Bài học', 'Mỗi bài là một cuộc trò chuyện, gia sư dạy bạn từng phần.') + state(q, cont + tabs + banner + body));
  }
  // — Kịch bản bài học mẫu —
  var PARTS = ['Hiểu đề', 'Viết câu mở bài', 'Kiểm tra nhanh'];
  var STEPS = [
    { p: 0, k: 'intro' },
    { p: 0, k: 'teach', t: 'Một đề Task 2 thường có hai phần: **chủ đề** và **câu hỏi**. Câu mở bài tốt là paraphrase chủ đề rồi trả lời câu hỏi.\n\nVí dụ đề: "Many people think homework should be banned." → "It is argued by many that students should no longer be given homework."', more: ['Paraphrase nghĩa là diễn đạt lại cùng một ý bằng từ và cấu trúc khác, không thêm hay bớt ý.', 'Ví dụ khác: "Public transport should be free." → "It has been suggested that buses and trains ought to cost nothing."'] },
    { p: 0, k: 'choice', t: 'Câu nào paraphrase tốt nhất cho: "Many people believe that cities are too crowded"?', opts: ['Many people believe cities are too crowded.', 'A large number of individuals feel that urban areas are overpopulated.', 'Cities are crowded.'], ans: 1, hint: 'Gợi ý: đáp án đúng đổi từ chính và cấu trúc nhưng vẫn giữ nguyên nghĩa.', why: 'Đáp án B đổi "many people → a large number of individuals", "cities → urban areas", "crowded → overpopulated".' },
    { p: 1, k: 'teach', t: 'Bước 2: câu mở bài = paraphrase + quan điểm.\n\nCông thức: **It is argued that … ; I strongly agree/disagree because …**\n\nBạn hãy làm vài bài tập nhỏ để quen từ ngữ học thuật.' },
    { p: 1, k: 'short', t: 'Gõ một từ đồng nghĩa học thuật của "important".', ok: ['significant', 'essential', 'vital', 'crucial', 'key', 'major'], hint: 'Gợi ý: bắt đầu bằng chữ "s" hoặc "c".', why: 'Đáp án gợi ý: significant (cũng nhận essential, vital, crucial, key, major).' },
    { p: 1, k: 'dict', t: 'Nghe câu rồi gõ lại đúng từng từ.', sent: 'Many people believe that cities are too crowded.', hint: 'Gợi ý: nghe lại chậm hơn, chú ý "too crowded".', why: 'Câu đúng: "Many people believe that cities are too crowded."' },
    { p: 2, k: 'open', t: 'Viết 1–3 câu mở bài cho đề: "Some people think remote work is better than working in an office." Nhớ nêu quan điểm.', okfb: 'Câu mở bài đã paraphrase tốt và nêu rõ quan điểm.', badfb: 'Bạn đã paraphrase tốt nhưng chưa nêu quan điểm. Thêm một câu: "I strongly believe that…"', better: 'It is often argued that employees are more productive when they work from home. I strongly agree with this view because it saves time and improves focus.' }
  ];
  function lsInit(q, code) {
    var x = LESSONS.filter(function (l) { return l.code === code; })[0] || LESSONS[0], step = q.done ? STEPS.length : Math.max(0, Math.min(STEPS.length - 1, +q.step || 0));
    var o = { code: x.code, step: step, ans: {}, extra: {}, free: q.ask ? [{ u: 'Paraphrase khác gì với đổi vài từ?', t: 'Paraphrase đổi cả từ và cấu trúc câu nhưng giữ nguyên nghĩa. Chỉ thay vài từ đơn lẻ dễ bị coi là chép lại. Đây chỉ là giải thích thêm, không đổi tiến độ bài.' }] : [], outline: !!q.outline, busy: false, draft: '', first: 0 };
    for (var i = 0; i < Math.min(step, STEPS.length); i++) { var s = STEPS[i]; if (s.k === 'choice' || s.k === 'short' || s.k === 'dict' || s.k === 'open') { o.ans[i] = { st: 'ok', val: s.k === 'choice' ? s.ans : s.k === 'short' ? 'significant' : s.k === 'dict' ? s.sent : 'I strongly agree because it saves time.', tries: i === 4 ? 2 : 1, fb: s.k === 'open' ? s.okfb : null }; if (o.ans[i].tries === 1) o.first++; } }
    var ex = q.ex, cur = STEPS[step];
    if (ex && cur && cur.k !== 'intro' && cur.k !== 'teach') {
      var a = { st: 'none', val: '', tries: 0 };
      if (cur.k === 'choice') a.val = ex === 'ok' ? cur.ans : 0;
      if (cur.k === 'short') a.val = ex === 'ok' ? 'significant' : 'urgent';
      if (cur.k === 'dict') a.val = ex === 'ok' ? cur.sent : 'many people believe cities are crowded';
      if (cur.k === 'open') a.val = 'I think remote work is good because people save time and money.';
      if (ex === 'ok') { a.st = 'ok'; a.tries = 1; if (cur.k === 'open') a.fb = cur.okfb; }
      else if (ex === 'wrong1') { a.st = 'hint'; a.tries = 1; }
      else if (ex === 'wrong2') { a.st = 'reveal'; a.tries = 2; }
      else if (ex === 'wait') { a.st = 'wait'; a.tries = 1; }
      else if (ex === 'quota') { a.st = 'quota'; a.tries = 1; }
      else if (ex === 'err') { a.st = 'err'; a.tries = 1; }
      o.ans[step] = a;
    }
    return o;
  }
  function lsShape(x) { return x; }
  function lsPct() { var o = ui.ls, partNow = o.step >= STEPS.length ? 3 : STEPS[o.step].p; return Math.round(((o.step >= STEPS.length ? STEPS.length : o.step) / STEPS.length) * 100); }
  function lsOutline(x, o) {
    var pn = o.step >= STEPS.length ? 3 : STEPS[o.step].p;
    return '<div class="s6-ol"><b>Dàn bài</b><div><small class="hint">Mục tiêu</small><ul class="s6-goals"><li>Nhận ra 2 phần của đề Task 2</li><li>Paraphrase đề thành câu mở bài</li><li>Nêu quan điểm rõ ràng</li></ul></div><div><small class="hint">Các phần</small><ol class="s6-pl">' +
      PARTS.map(function (n, i) { var st = i < pn ? 'done' : i === pn ? 'cur' : 'todo'; return '<li class="' + st + '"><span class="s6-pi2">' + (st === 'done' ? ic('check', 14) : st === 'todo' ? ic('lock', 14) : i + 1) + '</span><span>' + n + '</span></li>'; }).join('') + '</ol></div>' +
      '<div class="s6-know"><small class="hint">Gia sư biết gì về bạn</small><p>Mục tiêu band 7.0 · hiện band 6.0. Hay mất điểm Coherence; lỗi lặp: mạo từ.</p></div></div>';
  }
  function exArea(i, s, a, cur) {
    a = a || { st: 'none', val: '', tries: 0 };
    var done = a.st === 'ok' || a.st === 'reveal', h = '';
    if (s.k === 'choice') {
      h = '<div class="s6-chips col">' + s.opts.map(function (o, k) { var on = a.val === k && a.st !== 'none'; return '<button type="button" class="s6-sg s6-opt' + (on ? (a.st === 'ok' || (a.st === 'reveal' && k === s.ans) ? ' ok' : ' no') : (a.st === 'reveal' && k === s.ans ? ' ok' : '')) + '" data-act="s6:ls-pick" data-v="' + k + '"' + (done || !cur ? ' disabled' : '') + '><b>' + 'ABC'[k] + '.</b> ' + esc(o) + '</button>'; }).join('') + '</div>';
    } else if (s.k === 'short' || s.k === 'dict') {
      h = (s.k === 'dict' ? '<div class="s6-btns">' + btn('Nghe câu', { kind: 'out', sm: true, icon: 'volume', act: 's6:ls-say' }) + btn('Nghe chậm', { kind: 'ghost', sm: true, act: 's6:ls-say' }) + '</div>' : '') +
        '<div class="s6-ans"><input class="inp"' + (cur ? ' id="s6-lsin"' : '') + ' type="text" autocomplete="off" placeholder="' + (s.k === 'short' ? 'Gõ câu trả lời…' : 'Gõ lại câu bạn nghe…') + '" value="' + esc(done || a.st === 'hint' ? a.val : '') + '"' + (done || !cur ? ' disabled' : '') + ' aria-label="Câu trả lời">' + (done || !cur ? '' : btn('Kiểm tra', { kind: 'pri', act: 's6:ls-check' })) + '</div>';
    } else if (s.k === 'open') {
      h = '<textarea class="inp s6-lta"' + (cur ? ' id="s6-lsin"' : '') + ' rows="3" placeholder="Viết 1–3 câu…" aria-label="Câu trả lời"' + (a.st === 'ok' || a.st === 'wait' || !cur ? ' disabled' : '') + '>' + esc(a.val) + '</textarea>' + (a.st === 'ok' || a.st === 'wait' || !cur ? '' : '<div class="s6-btns">' + btn('Gửi cho gia sư chấm', { kind: 'pri', icon: 'sparkles', act: 's6:ls-check' }) + '</div>');
    }
    var fb = '';
    if (a.st === 'ok') fb = '<div class="s6-fb ok">' + ic('check', 16) + '<span>' + (s.k === 'open' ? esc(a.fb || s.okfb) : (a.tries === 1 ? 'Chính xác!' : 'Đúng rồi.') + ' ' + esc(s.why || '')) + '</span></div>' + (s.k === 'open' && a.fb === s.badfb ? '<div class="s6-fb info">' + ic('sparkles', 16) + '<span><b>Bản gợi ý:</b> ' + esc(s.better) + '</span></div>' : '');
    if (a.st === 'ok' && s.k === 'open' && a.fb === s.okfb) fb += '<div class="s6-fb info">' + ic('sparkles', 16) + '<span><b>Bản gợi ý:</b> ' + esc(s.better) + '</span></div>';
    if (a.st === 'hint') fb = '<div class="s6-fb warn">' + ic('alert', 16) + '<span>Chưa đúng. ' + esc(s.hint) + ' Thử lại một lần nữa.</span></div>';
    if (a.st === 'reveal') fb = '<div class="s6-fb info">' + ic('info', 16) + '<span>Chưa đúng lần nữa. ' + esc(s.why) + ' Mình đi tiếp nhé.</span></div>';
    if (a.st === 'wait') fb = '<div class="s6-fb info" role="status">' + ic('sparkles', 16) + '<span>Gia sư đang đọc bài của bạn<span class="s6-caret"></span></span></div>';
    if (a.st === 'quota') fb = '<div class="s6-fb warn" role="alert">' + ic('clock', 16) + '<span>Hết lượt AI hôm nay — bài tập này sẽ chấm sau 0h.</span>' + btn('Bỏ qua bước này', { kind: 'out', sm: true, act: 's6:ls-skipopen' }) + '</div>';
    if (a.st === 'err') fb = '<div class="s6-fb err" role="alert">' + ic('alert', 16) + '<span>Chưa chấm được. Thử lại — lượt AI chưa bị trừ.</span>' + btn('Thử lại', { kind: 'out', sm: true, icon: 'refresh', act: 's6:ls-check' }) + '</div>';
    return '<div class="s6-ex">' + h + fb + '</div>';
  }
  function lsChat(x, o) {
    var h = '';
    STEPS.forEach(function (s, i) {
      if (i > o.step) return;
      var cur = i === o.step, a = o.ans[i];
      if (s.k === 'intro') {
        h += '<div class="card s6-intro"><div class="cbody" style="padding-top:16px"><b>Học xong bài này bạn sẽ:</b><ul class="s6-goals"><li>Nhận ra 2 phần của đề Task 2</li><li>Paraphrase đề thành câu mở bài</li><li>Nêu quan điểm rõ ràng</li></ul><p class="hint">' + x.min + ' phút · 3 phần</p></div></div>';
        if (cur) h += '<div class="s6-chips">' + chip('Gia sư sẽ dạy từng phần', 'mut') + '</div><div class="s6-chips"><button type="button" class="s6-sg pri" data-act="s6:ls-next">Bắt đầu</button></div>';
        return;
      }
      if (i > 0 && STEPS[i - 1].p !== s.p && (STEPS[i - 1].k !== 'intro')) h += '<div class="s6-ptag"><span>Phần ' + (s.p + 1) + ' · ' + PARTS[s.p] + '</span></div>';
      if (i === 1) h += '<div class="s6-ptag"><span>Phần 1 · ' + PARTS[0] + '</span></div>';
      h += '<div class="s6-msg t"><span class="s6-av">' + ic('Gia sư AI', 18) + '</span><div class="s6-bw"><div class="s6-b">' + fmt(s.t) + '</div>';
      if (s.k === 'dict' || s.k === 'choice' || s.k === 'short' || s.k === 'open') h += exArea(i, s, a, cur);
      h += '</div></div>';
      (o.extra[i] || []).forEach(function (t) { h += '<div class="s6-msg t"><span class="s6-av">' + ic('Gia sư AI', 18) + '</span><div class="s6-bw"><div class="s6-b">' + fmt(t) + '</div></div></div>'; });
      var fin = s.k === 'teach' || (a && (a.st === 'ok' || a.st === 'reveal'));
      if (cur && fin) {
        var nextPart = STEPS[i + 1] && STEPS[i + 1].p !== s.p;
        h += '<div class="s6-chips">' + (s.k === 'teach' ? '<button type="button" class="s6-sg pri" data-act="s6:ls-next">Mình sẵn sàng</button><button type="button" class="s6-sg" data-act="s6:ls-more">Giải thích thêm</button><button type="button" class="s6-sg" data-act="s6:ls-more">Cho ví dụ khác</button>' : '') +
          (s.k !== 'teach' ? '<button type="button" class="s6-sg pri" data-act="s6:ls-next">' + (i === STEPS.length - 1 ? 'Xem tổng kết' : nextPart ? 'Sang phần tiếp' : 'Tiếp tục') + '</button><button type="button" class="s6-sg" data-act="s6:ls-more">Cho ví dụ khác</button>' : '') + '</div>';
      }
    });
    o.free.forEach(function (f) { h += '<div class="s6-msg u"><div class="s6-b">' + esc(f.u) + '</div></div><div class="s6-msg t"><span class="s6-av">' + ic('Gia sư AI', 18) + '</span><div class="s6-bw"><div class="s6-b">' + esc(f.t) + '</div></div></div>'; });
    if (o.busy) h += '<div class="s6-msg t"><span class="s6-av">' + ic('Gia sư AI', 18) + '</span><div class="s6-bw"><div class="s6-b">Gia sư đang trả lời<span class="s6-caret"></span></div></div></div>';
    return h;
  }
  function lsScreen(q, code) {
    if (ui.lsHash !== location.hash || !ui.ls) { ui.ls = lsInit(q, code); ui.lsHash = location.hash; }
    var o = ui.ls, x = LESSONS.filter(function (l) { return l.code === code; })[0] || LESSONS[0], over = o.step >= STEPS.length;
    var pn = over ? 2 : STEPS[o.step].p, pTitle = over ? 'Tổng kết' : (STEPS[o.step].k === 'intro' ? 'Mở đầu' : PARTS[pn]);
    var top = '<header class="ex-top"><a class="ex-back" href="' + url('lessons') + '">' + ic('chevl', 18) + '<span>Bài học</span></a><span class="ex-title">Gia sư AI · ' + esc(x.name) + '</span><span class="ex-sp"></span><span class="chip s6-pchip">' + (over ? 'Xong bài' : (STEPS[o.step].k === 'intro' ? 'Mở đầu' : 'Phần ' + (pn + 1) + ' · ' + PARTS[pn])) + '</span><button type="button" class="ibtn s6-olbtn" data-act="s6:ls-outline" aria-label="Dàn bài">' + ic('list', 20) + '</button></header>';
    var qrow = '<div class="ex-q"><span class="ex-cnt">' + (over ? 'Hoàn thành' : 'Phần ' + (pn + 1) + '/3') + '</span>' + A.ui.bar(lsPct()) + '</div>';
    var main;
    if (over) {
      main = '<div class="card s6-sum"><div class="cbody" style="padding-top:24px">' + ic('party', 40) + '<h2>Hoàn thành bài!</h2><p class="desc">' + x.name + '</p><div class="s6-sumrow"><span><b class="num">' + o.first + ' / 4</b><small class="hint">câu đúng ngay lần đầu</small></span><span><b class="num">+30 XP</b><small class="hint">lần học đầu tiên</small></span></div><div class="s6-btns s6-btnrow">' +
        btn('Bài tiếp theo', { kind: 'pri', icon: 'chev', act: 's6:ls-finish' }) + btn('Luyện đề', { kind: 'out', href: url('writing') }) + '</div></div></div>';
    } else main = '<div class="s6-chatcol">' + lsChat(x, o) + '</div>';
    var comp = over ? '' : '<div class="s6-lcomp"><div class="s6-in"><input class="inp" id="s6-lask" type="text" autocomplete="off" placeholder="Hỏi thêm về bài này…" value="' + esc(o.draft) + '" aria-label="Hỏi thêm về bài này">' + '<button type="button" class="s6-send" data-act="s6:ls-ask" aria-label="Gửi">' + ic('chev', 20) + '</button></div></div>';
    return '<div class="exf s6-lesson">' + top + qrow + '<div class="ex-body s6-lbody"><div class="s6-lw"><div class="s6-lmain">' + main + comp + '</div><aside class="s6-lside" aria-label="Dàn bài">' + lsOutline(x, o) + '</aside></div></div></div>';
  }
  function lsAdvance() { var o = ui.ls; o.step++; if (o.step >= STEPS.length) { var d = store().get('lsdone', []); if (d.indexOf(o.code) < 0) { d.push(o.code); store().set('lsdone', d); } } o.scroll = true; A.render(); }
  ACTS['ls-next'] = function () { lsAdvance(); };
  ACTS['ls-more'] = function () { var o = ui.ls, s = STEPS[o.step], m = (s.more || ['Ví dụ khác: "Some people think that museums should be free." → "It is sometimes claimed that entry to museums ought to cost nothing."']); o.extra[o.step] = (o.extra[o.step] || []).concat([m[(o.extra[o.step] || []).length % m.length]]); A.render(); };
  ACTS['ls-pick'] = function (el) {
    var o = ui.ls, s = STEPS[o.step], a = o.ans[o.step] = o.ans[o.step] || { st: 'none', val: '', tries: 0 };
    if (a.st === 'ok' || a.st === 'reveal') return; a.val = +el.dataset.v; a.tries++;
    if (a.val === s.ans) { a.st = 'ok'; if (a.tries === 1) o.first++; } else a.st = a.tries >= 2 ? 'reveal' : 'hint';
    A.render();
  };
  ACTS['ls-check'] = function () {
    var o = ui.ls, s = STEPS[o.step], a = o.ans[o.step] = o.ans[o.step] || { st: 'none', val: '', tries: 0 }, e = A.$('#s6-lsin', A.frame), v = e ? e.value : '';
    if (!v.trim()) return A.toast('Hãy nhập câu trả lời trước', null, 'err');
    a.val = v; a.tries++; var ok = false;
    if (s.k === 'short') ok = s.ok.indexOf(v.trim().toLowerCase().replace(/[^a-z' ]/g, '')) >= 0;
    else if (s.k === 'dict') ok = grade(s.sent, v).pct >= 90;
    else if (s.k === 'open') {
      if (wc(v) < 3) { a.tries--; return A.toast('Viết ít nhất một câu', null, 'err'); }
      a.st = 'wait'; A.render();
      return setTimeout(function () { if (!ui.ls) return; a.st = 'ok'; a.fb = /agree|disagree|believe|think|argue|view|opinion/i.test(v) ? s.okfb : s.badfb; if (a.fb === s.okfb && a.tries === 1) o.first++; A.render(); }, 1300);
    }
    if (ok) { a.st = 'ok'; if (a.tries === 1) o.first++; } else a.st = a.tries >= 2 ? 'reveal' : 'hint';
    A.render();
  };
  ACTS['ls-skipopen'] = function () { var o = ui.ls; o.ans[o.step].st = 'reveal'; lsAdvance(); };
  ACTS['ls-say'] = function () { A.toast('Đang phát câu mẫu'); };
  ACTS['ls-outline'] = function () { ui.ls.outline = !ui.ls.outline; A.render(); };
  ACTS['ls-outclose'] = function () { ui.ls.outline = false; A.render(); };
  ACTS['ls-ask'] = function () {
    var o = ui.ls, e = A.$('#s6-lask', A.frame), v = e ? e.value.trim() : o.draft.trim(); if (!v || o.busy) return;
    o.free.push({ u: v, t: '' }); o.draft = ''; o.busy = true; o.scroll = true; var f = o.free[o.free.length - 1]; A.render();
    setTimeout(function () { if (!ui.ls) return; f.t = 'Câu hỏi hay! Trong phần này, hãy giữ nguyên nghĩa của đề và đổi từ khoá cùng cấu trúc câu. Đây là giải thích thêm, không đổi tiến độ bài (mỗi câu hỏi dùng 1 lượt AI).'; o.busy = false; o.scroll = true; A.render(); }, 1200);
  };
  ACTS['ls-finish'] = function () { A.go('/ielts/lessons/w2-coherence'); };
  ACTS['ls-redo'] = function (el) { var d = store().get('lsdone', []).filter(function (c) { return c !== el.dataset.code; }); store().set('lsdone', d); A.toast('Đã xoá tiến độ bài này', 'XP đã nhận vẫn được giữ'); A.go('/ielts/lessons/' + el.dataset.code); };
  ACTS['ls-continue'] = function (el) { A.go('/ielts/lessons/' + el.dataset.code + '?step=3'); };
  INPUT['s6-lask'] = function (el) { if (ui.ls) ui.ls.draft = el.value; };
  INPUT['key:s6-lask'] = function (el, ev) { if (ev.type === 'keydown' && ev.key === 'Enter') { ev.preventDefault(); if (ui.ls) ui.ls.draft = el.value; ACTS['ls-ask'](); } };
  INPUT['key:s6-lsin'] = function (el, ev) { if (ev.type === 'keydown' && ev.key === 'Enter' && el.tagName === 'INPUT') { ev.preventDefault(); ACTS['ls-check'](); } };
  ROUTES.push(function (p, q) {
    if (p[0] !== 'ielts' || p[1] !== 'lessons') return null;
    if (p[2]) return { full: true, html: state(q, lsScreen(q, p[2])) };
    return { active: 'lessons', html: lsList(q) };
  });
  OVERLAYS.push(function (r) {
    if (r.parts[1] !== 'lessons' || !r.parts[2] || !ui.ls || !ui.ls.outline) return '';
    var x = LESSONS.filter(function (l) { return l.code === r.parts[2]; })[0] || LESSONS[0];
    return dlg('Dàn bài', lsOutline(x, ui.ls), { close: 'ls-outclose', closeLabel: 'Đóng' });
  });
  AFTERS.push(function (api) {
    if (ui.ls && !/lessons\/./.test(location.hash)) { ui.ls = null; ui.lsHash = null; }
    if (ui.ls && ui.ls.scroll) { ui.ls.scroll = false; var b = A.$('.s6-lbody', api.frame); if (b) b.scrollTop = b.scrollHeight; }
  });
  RESETS.push(function () { ui.ls = null; ui.lsHash = null; });
  SCREENS.push(
    ['#/ielts/lessons', 'Bài học · danh sách (Writing Task 2)'], ['#/ielts/lessons?tab=speaking', 'Bài học · tab Speaking'], ['#/ielts/lessons?tab=listening&empty=1', 'Bài học · tab rỗng'], ['#/ielts/lessons?criterion=coherence', 'Bài học · lọc theo tiêu chí'], ['#/ielts/lessons?state=loading', 'Bài học · đang tải'], ['#/ielts/lessons?state=error', 'Bài học · lỗi tải'],
    ['#/ielts/lessons/w2-intro?step=0', 'Bài học · thẻ mở đầu'], ['#/ielts/lessons/w2-intro?step=1', 'Bài học · phần dạy'], ['#/ielts/lessons/w2-intro?step=2', 'Bài tập · chọn đáp án'], ['#/ielts/lessons/w2-intro?step=2&ex=wrong1', 'Bài tập · sai lần 1 (gợi ý)'], ['#/ielts/lessons/w2-intro?step=2&ex=wrong2', 'Bài tập · sai lần 2 (hiện đáp án)'], ['#/ielts/lessons/w2-intro?step=2&ex=ok', 'Bài tập · đúng'],
    ['#/ielts/lessons/w2-intro?step=4', 'Bài tập · gõ câu ngắn'], ['#/ielts/lessons/w2-intro?step=5', 'Bài tập · nghe và gõ lại'], ['#/ielts/lessons/w2-intro?step=6', 'Bài tập · viết mở (AI chấm)'], ['#/ielts/lessons/w2-intro?step=6&ex=wait', 'Bài tập mở · đang chấm'], ['#/ielts/lessons/w2-intro?step=6&ex=ok', 'Bài tập mở · phản hồi'],
    ['#/ielts/lessons/w2-intro?step=6&ex=quota', 'Bài tập mở · hết lượt AI'], ['#/ielts/lessons/w2-intro?step=6&ex=err', 'Bài tập mở · lỗi'], ['#/ielts/lessons/w2-intro?step=3&ask=1', 'Bài học · hỏi thêm'], ['#/ielts/lessons/w2-intro?step=3&outline=1', 'Bài học · dàn bài (màn nhỏ)'], ['#/ielts/lessons/w2-intro?done=1', 'Bài học · tổng kết'], ['#/ielts/lessons/w2-intro?state=loading', 'Bài học · đang tải'], ['#/ielts/lessons/w2-intro?state=error', 'Bài học · lỗi tải']
  );
  // ═══════════════════════════════════════════════════════════════════
  // F6 · Công cụ chấm / sinh mẫu  /ielts/tools · /ielts/tools/<công cụ> · /ielts/tools/history
  //   Máy tính band (S2) nằm ở /ielts/tools/band-total|band-listening|band-reading|band-writing|band-speaking: module này trả null cho các route đó.
  //   chấm Viết: w=short|ok (bài dán vào) · file=1 (đã gắn biểu đồ) · quota=0 (hết lượt AI) · prompt=1 · chấm Nói: mode=rec|file · rec=1 · done=1 · err=size|len
  //   bài mẫu: prompt=1 (đã nhập đề) · band=9|8|7 · busy=1 (đang viết) · result=1 · err=1 · noai=1 · quota=0 · history: tab=w|s · empty=1 · state=loading|error
  // ═══════════════════════════════════════════════════════════════════
  function T(id, group, name, o) { return Object.assign({ id: id, g: group, name: name }, o || {}); }
  var TOOLS = [
    T('wt2-check', 'w', 'Chấm Task 2', { m: 'check', ic: 'pen', d: 'Dán bài để chấm 4 tiêu chí.', kind: 'Viết · Task 2' }), T('wt1a-check', 'w', 'Chấm Academic Task 1', { m: 'check', ic: 'pen', chart: true, d: 'Dán bài, đính kèm biểu đồ.', kind: 'Viết · Academic Task 1' }), T('wt1g-check', 'w', 'Chấm thư General', { m: 'check', ic: 'mail', d: 'Chấm cả giọng văn và đủ 3 ý.', kind: 'Viết · General Task 1', letter: true }),
    T('wt2-sample', 'w', 'Bài mẫu Task 2', { m: 'sample', ic: 'bookopen', d: 'Bài mẫu theo đề và band bạn chọn.', kind: 'Viết · Task 2' }), T('wt1-sample', 'w', 'Bài mẫu Task 1', { m: 'sample', ic: 'bookopen', d: 'Bài mẫu Academic Task 1.', kind: 'Viết · Task 1' }), T('wt1g-sample', 'w', 'Thư mẫu General', { m: 'sample', ic: 'mail', d: 'Thư mẫu General Task 1.', kind: 'Viết · General Task 1', letter: true }),
    T('sp1-check', 's', 'Chấm Part 1', { m: 'check', ic: 'mic', part: 1, d: 'Ghi âm hoặc tải tệp để chấm.', kind: 'Nói · Part 1' }), T('sp2-check', 's', 'Chấm Part 2', { m: 'check', ic: 'mic', part: 2, d: 'Ghi âm hoặc tải tệp để chấm.', kind: 'Nói · Part 2' }), T('sp3-check', 's', 'Chấm Part 3', { m: 'check', ic: 'mic', part: 3, d: 'Ghi âm hoặc tải tệp để chấm.', kind: 'Nói · Part 3' }),
    T('sp1-sample', 's', 'Bài mẫu Part 1', { m: 'sample', ic: 'volume', part: 1, d: 'Câu trả lời mẫu, có giọng đọc.', kind: 'Nói · Part 1' }), T('sp2-sample', 's', 'Bài mẫu Part 2', { m: 'sample', ic: 'volume', part: 2, d: 'Bài nói mẫu theo thẻ đề.', kind: 'Nói · Part 2' }), T('sp3-sample', 's', 'Bài mẫu Part 3', { m: 'sample', ic: 'volume', part: 3, d: 'Câu trả lời mẫu cho Part 3.', kind: 'Nói · Part 3' })
  ];
  function tool(id) { return TOOLS.filter(function (x) { return x.id === id; })[0]; }
  var BANDC = [['band-total', 'Band tổng', 'target'], ['band-listening', 'Listening', 'headphones'], ['band-reading', 'Reading', 'bookopen'], ['band-writing', 'Writing', 'pen'], ['band-speaking', 'Speaking', 'mic']];
  // Tab strip Bài mẫu · Công cụ (as in the app)
  function toolTabs(on) {
    return '<span class="seg lt-tabs" role="tablist">' + [['samples', 'Bài mẫu'], ['tools', 'Công cụ']].map(function (t) {
      return '<a class="segb' + (t[0] === on ? ' on' : '') + '" role="tab" aria-selected="' + (t[0] === on) + '" href="#/ielts/' + t[0] + '">' + t[1] + '</a>';
    }).join('') + '</span>';
  }
  function tcard(x) { return '<a class="s6-tool card" href="' + url('tools/' + x.id) + '"><span class="s6-actic">' + ic(x.ic, 18) + '</span><span class="s6-tt"><b>' + esc(x.name) + '</b><small>' + esc(x.d) + '</small></span>' + chip(x.m === 'check' ? 'Chấm' : 'Mẫu', x.m === 'check' ? 'sk-w' : 'sk-r') + '</a>'; }
  function toolsHub(q) {
    var calc = '<div class="s6-tgrid">' + BANDC.map(function (c) { return '<a class="s6-tool card" href="' + url('tools/' + c[0]) + '"><span class="s6-actic">' + ic(c[2], 18) + '</span><span class="s6-tt"><b>' + c[1] + '</b><small>Tính band ngay</small></span>' + ic('chev', 16) + '</a>'; }).join('') + '</div>';
    var body = '<section class="s6-grp"><h2>Máy tính band</h2>' + calc + '</section><section class="s6-grp"><h2>Công cụ Viết</h2><div class="s6-tgrid">' + TOOLS.filter(function (x) { return x.g === 'w'; }).map(tcard).join('') + '</div></section>' +
      '<section class="s6-grp"><h2>Công cụ Nói</h2><div class="s6-tgrid">' + TOOLS.filter(function (x) { return x.g === 's'; }).map(tcard).join('') + '</div></section>';
    return page(toolTabs('tools') + title('Công cụ', null) + '<div class="s6-btns">' + btn('Lịch sử', { kind: 'out', sm: true, icon: 'clock', href: url('tools/history') }) + '</div>' + state(q, body));
  }
  var BASE_SENT = 'Many people believe that remote work benefits both employers and employees because it saves time and reduces costs. ';
  function fillWords(n) { var w = [], t = BASE_SENT.trim().split(/\s+/); while (w.length < n) w = w.concat(t); return w.slice(0, n).join(' ') + '.'; }
  function noteQuota(q) { return q.quota === '0' ? '<div class="note warn" role="alert">' + ic('clock', 16) + '<span>Hết lượt AI hôm nay. Bài sẽ được chấm vào ngày mai.</span></div>' : ''; }
  function toolCheckW(x, q) {
    var ess = ui.tl.essay[x.id]; if (ess == null) ess = q.w === 'short' ? fillWords(64) : q.w === 'ok' ? fillWords(132) : '';
    var n = wc(ess), ok = n >= 100 && q.quota !== '0';
    var chart = x.chart ? '<div class="fld"><span>Biểu đồ (nếu có)</span><div class="s6-drop' + (q.file ? ' has' : '') + '">' + ic('download', 22) + (q.file ? '<b>bieu-do-internet.png</b><small class="hint">412 KB</small>' : '<b>Đính kèm ảnh biểu đồ</b><small class="hint">PNG, JPG hoặc WebP · dưới 4 MB</small>') + btn(q.file ? 'Đổi ảnh' : 'Chọn ảnh', { kind: 'out', sm: true, act: 's6:noop' }) + '</div></div>' : '';
    var form = noteQuota(q) + A.ui.field({ label: x.letter ? 'Đề thư (nếu có)' : 'Đề bài (nếu có)', name: 's6-tprompt', multiline: true, value: q.prompt || q.w ? (x.letter ? 'You recently bought a laptop that arrived late. Write a letter to the company.' : 'Some people think remote work is better for both employees and employers. To what extent do you agree?') : '', hint: 'Có đề thì chấm tiêu chí Task đúng hơn.' }) + chart +
      '<label class="fld" for="s6-essay">Bài viết của bạn<textarea class="inp s6-essay" id="s6-essay" rows="9" placeholder="Dán bài vào đây…">' + esc(ess) + '</textarea></label>' +
      '<div class="s6-wcrow"><span class="s6-wc' + (n < 100 ? ' low' : '') + '" id="s6-twc">' + (n < 100 ? n + ' từ · tối thiểu 100' : n + ' từ') + '</span><button type="button" class="btn pri" id="s6-grade" data-act="s6:tl-grade" data-v="' + x.id + '"' + (ok ? '' : ' disabled') + '>' + ic('sparkles', 16) + '<span>Chấm bài</span></button></div>';
    return form;
  }
  function toolCheckS(x, q) {
    var mode = q.mode || ui.tl.mode, done = !!q.done || ui.tl.recorded, rec = !!q.rec || ui.tl.rec, er = q.err;
    var seg = A.ui.seg([['rec', 'Ghi âm'], ['file', 'Tải tệp']], mode, 's6:tl-mode');
    var pane;
    if (mode === 'file') pane = '<div class="s6-drop' + (done || ui.tl.file ? ' has' : '') + '">' + ic('download', 22) + (done || ui.tl.file ? '<b>noi-part-' + x.part + '.m4a</b><small class="hint">0:48 · 0,9 MB</small>' : '<b>Chọn tệp ghi âm</b><small class="hint">Tối đa 120 giây · 4 MB</small>') + btn(done || ui.tl.file ? 'Đổi tệp' : 'Chọn tệp', { kind: 'out', sm: true, act: 's6:tl-file' }) + '</div>' + (er ? '<p class="err" role="alert">' + (er === 'size' ? 'Tệp quá lớn: tối đa 4 MB.' : 'Bản ghi quá dài: tối đa 120 giây.') + '</p>' : '');
    else pane = '<div class="s6-micw"><button type="button" class="s6-round rec' + (rec ? ' on' : '') + '" data-act="s6:tl-rec" aria-label="' + (rec ? 'Dừng ghi' : 'Ghi âm') + '">' + (rec ? '<span class="s6-stop"></span>' : ic('mic', 28)) + '</button><span class="hint">' + (rec ? 'Đang ghi 0:31 / 2:00' : done ? 'Đã ghi 0:48' : 'Bấm để ghi — tối đa 120 giây') + '</span>' + (done && !rec ? '<div class="s6-btns">' + btn('Nghe lại', { kind: 'out', sm: true, icon: 'play', act: 's6:ls-say' }) + btn('Ghi lại', { kind: 'ghost', sm: true, act: 's6:tl-rec' }) + '</div>' : '') + '</div>';
    var ready = (done || ui.tl.file) && !rec && q.quota !== '0' && !er;
    return noteQuota(q) + A.ui.field({ label: 'Câu hỏi (nếu có)', name: 's6-tq', multiline: true, value: q.prompt ? (x.part === 2 ? 'Describe a book you enjoyed reading.' : 'What do you like most about your hometown?') : '' }) + '<div>' + seg + '</div>' + pane +
      '<div class="s6-wcrow"><span></span><button type="button" class="btn pri" data-act="s6:tl-grade" data-v="' + x.id + '"' + (ready ? '' : ' disabled') + '>' + ic('sparkles', 16) + '<span>Chấm bài</span></button></div>';
  }
  var SAMPLE_W = ['Remote working has moved from a pandemic stopgap to a permanent feature of modern employment, and I largely agree that it benefits both workers and their employers, although the arrangement is not without drawbacks.',
    'For employees, the most obvious gain is time. Eliminating a daily commute can free up several hours each week, which many people reinvest in exercise, family or further study. This, in turn, tends to improve well-being and, consequently, concentration at work. Employers also profit: reduced demand for office space lowers overheads, while access to a nationwide talent pool allows firms to recruit the best candidates rather than merely the closest. Moreover, studies of flexible working consistently report lower absenteeism, which translates into more reliable output. Such flexibility is also valuable for parents and carers, who might otherwise be excluded from full-time work.',
    'Nevertheless, remote work is not a universal solution. Collaboration can suffer when colleagues rarely meet, and junior staff in particular may miss the informal mentoring that happens naturally in an office. Another concern is that the boundary between home and work becomes blurred; employees who never fully leave the office risk burnout, and managers may inadvertently encourage overwork by expecting instant replies. Companies that ignore these risks may find that short-term savings are offset by higher staff turnover. These problems, however, can be mitigated through regular video meetings, clear working hours and occasional in-person days.',
    'In conclusion, the advantages of working from home outweigh its disadvantages for most organisations, provided that companies invest in communication, trust and sensible limits on availability.'];
  var SAMPLE_S = ['The book I want to talk about is "The Alchemist", which I read about two years ago, during a long train journey from Hanoi to Hue.',
    'It tells the story of a young shepherd who dreams of finding treasure and sets off across the desert to look for it. Along the way he meets people who teach him that the journey matters more than the destination, and that listening to your heart is not as easy as it sounds.',
    'What I enjoyed most was how simple the language was, yet every chapter left me thinking. At that time I was unsure about my career, so the shepherd\'s doubts felt very familiar. I finished it in two days and, honestly, I have reread several pages since then.',
    'I would recommend it to anyone who feels stuck, because it is short, gentle and surprisingly encouraging.'];
  var ANALYSIS = [['Cấu trúc', [['"I largely agree … although the arrangement is not without drawbacks."', 'Nêu rõ quan điểm ngay mở bài và báo trước phần phản biện.'], ['"For employees, the most obvious gain is time."', 'Câu chủ đề mở đầu mỗi đoạn: đọc câu đầu là nắm ý cả đoạn.']]], ['Từ vựng', [['"reinvest in exercise, family or further study"', 'Cụm cụ thể thay cho "use the time for".'], ['"mitigated"', 'Từ học thuật chính xác thay cho "reduced".']]],
    ['Ngữ pháp', [['"…, which many people reinvest in exercise…"', 'Mệnh đề quan hệ bổ sung thêm thông tin mà không cần câu mới.'], ['"provided that companies invest…"', 'Điều kiện trang trọng, thay cho "if".']]], ['Liên kết', [['"This, in turn, … consequently …"', 'Nối nhân – quả thành chuỗi.'], ['"Nevertheless … however …"', 'Đổi chiều ý rõ ràng mà không lặp một liên từ.']]]];
  var ANALYSIS_S = [['Cấu trúc', [['"The book I want to talk about is…"', 'Mở bằng một câu giới thiệu rõ chủ đề.'], ['"What I enjoyed most was…"', 'Cụm báo hiệu chuyển ý, giúp người nghe theo kịp.']]], ['Từ vựng', [['"left me thinking"', 'Cụm tự nhiên thay cho "was interesting".'], ['"gentle and surprisingly encouraging"', 'Tính từ cụ thể thay vì "good".']]],
    ['Ngữ pháp', [['"I finished it in two days and, honestly, I have reread several pages since then."', 'Quá khứ đơn và hiện tại hoàn thành dùng đúng chỗ.'], ['"I would recommend it to anyone who feels stuck"', 'Would + mệnh đề quan hệ trong lời khuyên.']]], ['Liên kết', [['"At that time … since then"', 'Nối các mốc thời gian mạch lạc.'], ['"…simple, yet every chapter left me thinking"', 'Nối ý tương phản bằng "yet".']]]];
  function analysisHtml(spk) { return (spk ? ANALYSIS_S : ANALYSIS).map(function (a) { return '<div class="card s6-an"><div class="cbody" style="padding-top:16px"><h3 class="s6-h">' + a[0] + '</h3>' + a[1].map(function (r) { return '<blockquote class="s6-q">' + esc(r[0]) + '</blockquote><p>' + esc(r[1]) + '</p>'; }).join('') + '</div></div>'; }).join(''); }
  function toolSample(x, q) {
    var spk = x.g === 's', band = q.band || ui.tl.band || (spk ? '8' : '7'), res = q.result === '1' || ui.tl.result === x.id, busy = q.busy === '1' || ui.tl.busy === x.id;
    var promptVal = q.prompt || res || busy ? (spk ? (x.part === 2 ? 'Describe a book you enjoyed reading.' : x.part === 3 ? 'How has reading habits changed in your country?' : 'What do you like most about your hometown?') : x.letter ? 'You recently bought a laptop that arrived late. Write a letter to the company.' : 'Some people think remote work is better for both employees and employers. To what extent do you agree?') : (ui.tl.prompt[x.id] || '');
    var ok = promptVal.trim().length >= 10 && q.quota !== '0' && q.noai !== '1';
    var form = noteQuota(q) + (q.noai === '1' ? '<div class="note warn" role="alert">' + ic('alert', 16) + '<span><b>Chưa cấu hình AI.</b> Nhờ quản trị viên bật AI ở Cài đặt → Quản trị.</span></div>' : '') +
      A.ui.field({ label: spk ? 'Câu hỏi' : 'Đề bài', name: 's6-sprompt', multiline: true, value: promptVal, placeholder: 'Dán đề vào đây (ít nhất 10 ký tự)' }) + A.ui.field({ label: 'Ý của bạn', name: 's6-sidea', multiline: true, placeholder: 'Ý chính bạn muốn dùng, nếu có' }) +
      '<div class="fld"><span>Band muốn học</span><div>' + A.ui.seg([['9', '9.0'], ['8', '8.0'], ['7', '7.0']], band, 's6:tl-band') + '</div><span class="hint" style="margin-top:6px;font-weight:400">Band để học cấu trúc, không phải điểm chính xác.</span></div>' +
      '<div class="s6-wcrow"><span></span><button type="button" class="btn pri" id="s6-grade" data-act="s6:tl-gen" data-v="' + x.id + '"' + (ok ? '' : ' disabled') + '>' + ic('sparkles', 16) + '<span>' + (spk ? 'Viết câu trả lời mẫu' : 'Viết bài mẫu') + '</span></button></div>';
    var out = '';
    if (busy) out = '<div class="card"><div class="cbody" style="padding-top:20px" role="status">' + A.ui.loading() + '<p class="desc" style="text-align:center">Đang viết bài mẫu…</p></div></div>';
    else if (q.err === '1') out = A.ui.error({ title: 'Chưa viết được', desc: 'Gia sư AI chưa phản hồi. Lượt AI chưa bị trừ.', act: 's6:tl-gen' });
    else if (res) {
      var text = (spk ? SAMPLE_S : SAMPLE_W), n = wc(text.join(' '));
      out = '<div class="card s6-sres"><div class="chead"><div><h2>Bài mẫu · nhắm tới band ' + band + '.0</h2><p class="desc num">' + n + ' từ</p></div>' + (spk ? A.ui.iconBtn('volume', 'Nghe bài mẫu', { act: 's6:ls-say' }) : '') + '</div><div class="cbody">' + text.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div></div>' +
        '<h2 class="s6-h2">Điều gì làm nên bài này</h2><div class="s6-agrid">' + analysisHtml(spk) + '</div>' + A.ui.note('Học cấu trúc và cách dùng từ — đừng học thuộc hay nộp bài này.', 'warn') +
        '<div class="s6-btns">' + btn('Viết lại với band khác', { kind: 'out', icon: 'refresh', act: 's6:tl-again' }) + btn('Xem lịch sử', { kind: 'ghost', href: url('tools/history') }) + '</div>';
    }
    return form + out;
  }
  function toolPage(x, q) {
    var body = x.m === 'check' ? (x.g === 's' ? toolCheckS(x, q) : toolCheckW(x, q)) : toolSample(x, q);
    return page(back('Công cụ', url('tools')) + '<div class="ptitle"><h1>' + esc(x.name) + '</h1></div>' + '<div class="s6-toolbody">' + state(q, body) + '</div>', 's6-tpg');
  }
  var HIST = [{ k: 'check', g: 'w', t: 'Viết · Task 2', b: '6.5', d: '18/11', to: '#/ielts/feedback/writing/f1' }, { k: 'sample', g: 'w', t: 'Viết · Task 2', b: '7', d: '17/11', to: url('tools/wt2-sample', { result: 1 }) }, { k: 'check', g: 'w', t: 'Viết · General Task 1', b: '6.0', d: '15/11', to: '#/ielts/feedback/writing/f1' }, { k: 'sample', g: 'w', t: 'Viết · Academic Task 1', b: '8', d: '12/11', to: url('tools/wt1-sample', { result: 1 }) },
    { k: 'check', g: 's', t: 'Nói · Part 2', b: '6.0', d: '18/11', to: '#/ielts/feedback/speaking/g1' }, { k: 'sample', g: 's', t: 'Nói · Part 2', b: '8', d: '16/11', to: url('tools/sp2-sample', { result: 1 }) }, { k: 'check', g: 's', t: 'Nói · Part 1', b: '6.5', d: '14/11', to: '#/ielts/feedback/speaking/g1' }];
  function toolHistory(q) {
    var tab = q.tab || 'w', list = q.empty ? [] : HIST.filter(function (h) { return h.g === tab; });
    var seg = '<div>' + A.ui.seg([['w', 'Viết'], ['s', 'Nói']], tab, 's6:th-tab') + '</div>';
    var body = list.length ? '<div class="card"><ul class="s6-hl">' + list.map(function (h) { return '<li><a class="s6-hr" href="' + h.to + '"><span class="s6-tt"><b>' + h.t + '</b><small>' + h.d + '/2026</small></span>' + (h.k === 'check' ? chip('Chấm · band ' + h.b, 'sk-w') : chip('Mẫu · band ' + h.b + '.0', 'sk-r')) + ic('chev', 16) + '</a></li>'; }).join('') + '</ul></div>'
      : A.ui.empty({ icon: 'inbox', title: 'Chưa có lần chạy nào', action: btn('Xem công cụ', { kind: 'out', href: url('tools') }) });
    return page(back('Công cụ', url('tools')) + '<div class="ptitle"><h1>Lịch sử</h1></div>' + seg + state(q, body));
  }
  function wcLive(el) {
    var id = el.dataset.tool || A.parse().parts[2], n = wc(el.value); ui.tl.essay[id] = el.value;
    var c = A.$('#s6-twc', A.frame), b = A.$('#s6-grade', A.frame); if (c) { c.textContent = n < 100 ? n + ' từ · tối thiểu 100' : n + ' từ'; c.classList.toggle('low', n < 100); } if (b) b.disabled = n < 100 || A.parse().q.quota === '0';
  }
  INPUT['s6-essay'] = wcLive;
  INPUT['f-s6-sprompt'] = function (el) { var id = A.parse().parts[2], b = A.$('#s6-grade', A.frame); ui.tl.prompt[id] = el.value; if (b) b.disabled = el.value.trim().length < 10 || A.parse().q.quota === '0'; };
  ACTS['tl-grade'] = function (el) {
    var x = tool(el.dataset.v), R = EP.s4Real;
    if (!R) { A.toast('Đang chấm bài…'); return setTimeout(function () { A.go(x.g === 's' ? '/ielts/feedback/speaking/g1' : '/ielts/feedback/writing/f1'); }, 600); }
    // Chấm thật: cùng bộ chấm với màn Viết/Nói (kết quả xác định theo bài), mở ở Nhận xét
    if (x.g === 's') {
      var qq = (ui.tl.prompt[x.id] || '').trim() || (x.part === 2 ? 'Describe a book you enjoyed reading.' : x.part === 3 ? 'How have reading habits changed in your country?' : 'What do you like most about your hometown?');
      var sid = R.gradeSpeaking('Công cụ · ' + x.name, x.part || 1, qq, x.part === 2 ? 75 : 25);
      A.toast('Đang chấm bài…'); return A.go('/ielts/feedback/speaking/rs-' + sid);
    }
    var essay = ui.tl.essay[x.id]; if (essay == null || wc(essay) < 100) return A.toast('Bài cần ít nhất 100 từ', null, 'err');
    var wid = R.gradeWriting('Công cụ · ' + x.name, /wt2/.test(x.id) ? 2 : 1, essay);
    A.toast('Đang chấm bài…'); A.go('/ielts/feedback/writing/r-' + wid);
  };
  ACTS['tl-mode'] = function (el) { ui.tl.mode = el.dataset.v; goHere({ mode: el.dataset.v }, ['rec', 'done', 'err']); };
  ACTS['tl-rec'] = function () { if (!ui.tl.rec) { ui.tl.rec = true; ui.tl.recorded = false; } else { ui.tl.rec = false; ui.tl.recorded = true; } goHere({}, ['rec', 'done']); };
  ACTS['tl-file'] = function () { ui.tl.file = true; goHere({}, ['err']); };
  ACTS['tl-band'] = function (el) { ui.tl.band = el.dataset.v; goHere({ band: el.dataset.v }); };
  ACTS['tl-gen'] = function (el) {
    var id = el ? el.dataset.v : A.parse().parts[2]; ui.tl.busy = id; ui.tl.result = null; goHere({}, ['result', 'err', 'busy']);
    setTimeout(function () { ui.tl.busy = null; ui.tl.result = id; A.render(); }, 1400);
  };
  ACTS['tl-again'] = function () { ui.tl.result = null; clearParam(['result']); };
  ACTS['th-tab'] = function (el) { goHere({ tab: el.dataset.v }, ['empty']); };
  ROUTES.push(function (p, q) {
    if (p[0] !== 'ielts' || p[1] !== 'tools') return null;
    if (!p[2]) return { active: 'tools', html: toolsHub(q) };
    if (/^band-/.test(p[2])) return null;
    if (p[2] === 'history') return { active: 'tools', html: toolHistory(q) };
    var x = tool(p[2]); if (!x) return { active: 'tools', html: page(back('Công cụ', url('tools')) + A.ui.empty({ title: 'Không tìm thấy công cụ' })) };
    return { active: 'tools', html: toolPage(x, q) };
  });
  RESETS.push(function () { ui.tl = { essay: {}, prompt: {}, mode: 'rec', rec: false, recorded: false, file: false, band: null, busy: null, result: null }; });
  ui.tl = { essay: {}, prompt: {}, mode: 'rec', rec: false, recorded: false, file: false, band: null, busy: null, result: null };
  SCREENS.push(
    ['#/ielts/tools', 'Công cụ · trang tổng'], ['#/ielts/tools?state=loading', 'Công cụ · đang tải'], ['#/ielts/tools/wt2-check', 'Chấm Task 2 · trống'], ['#/ielts/tools/wt2-check?w=short', 'Chấm Task 2 · dưới 100 từ'], ['#/ielts/tools/wt2-check?w=ok', 'Chấm Task 2 · đủ từ'], ['#/ielts/tools/wt2-check?w=ok&quota=0', 'Chấm Task 2 · hết lượt AI'],
    ['#/ielts/tools/wt1a-check?w=ok&file=1', 'Chấm Academic Task 1 · có biểu đồ'], ['#/ielts/tools/wt1g-check?w=ok', 'Chấm thư General'], ['#/ielts/tools/sp2-check', 'Chấm Part 2 · ghi âm'], ['#/ielts/tools/sp2-check?rec=1', 'Chấm Part 2 · đang ghi'], ['#/ielts/tools/sp2-check?done=1&prompt=1', 'Chấm Part 2 · đã ghi'], ['#/ielts/tools/sp2-check?mode=file', 'Chấm Part 2 · tải tệp'], ['#/ielts/tools/sp2-check?mode=file&err=size', 'Chấm Part 2 · tệp quá lớn'],
    ['#/ielts/tools/wt2-sample', 'Bài mẫu Task 2 · nhập đề'], ['#/ielts/tools/wt2-sample?prompt=1&band=7', 'Bài mẫu Task 2 · sẵn sàng'], ['#/ielts/tools/wt2-sample?busy=1', 'Bài mẫu · đang viết'], ['#/ielts/tools/wt2-sample?result=1&band=7', 'Bài mẫu Task 2 · kết quả'], ['#/ielts/tools/sp2-sample?result=1', 'Bài mẫu Part 2 · kết quả (có giọng đọc)'], ['#/ielts/tools/wt2-sample?prompt=1&err=1', 'Bài mẫu · lỗi'], ['#/ielts/tools/wt2-sample?noai=1', 'Bài mẫu · chưa cấu hình AI'],
    ['#/ielts/tools/history', 'Lịch sử · Viết'], ['#/ielts/tools/history?tab=s', 'Lịch sử · Nói'], ['#/ielts/tools/history?empty=1', 'Lịch sử · trống'], ['#/ielts/tools/history?state=error', 'Lịch sử · lỗi tải']
  );

  // ═══════════════════════════════════════════════════════════════════
  // F7 · Thư viện bài mẫu  /ielts/samples[?skill=w|s&type=t2|a1|g1&part=1|2|3&q=] · /ielts/samples/<mã>
  //   danh sách: state=loading|error · q=<từ> (không khớp → thông báo) · bài: open=1 (mở hết nghĩa cụm từ) · state=loading|error
  // ═══════════════════════════════════════════════════════════════════
  function SW(id, type, name, kw) { return { id: id, g: 'w', type: type, name: name, kw: kw }; }
  var SAMPLES = [
    SW('w1', 't2', 'Remote work: employees and employers', 'work, technology'), SW('w2', 't2', 'Public transport or private cars', 'transport, environment'), SW('w3', 't2', 'Should university education be free?', 'education, society'),
    SW('w4', 'a1', 'Line graph: internet use by age group', 'xu hướng, so sánh'), SW('w5', 'a1', 'Bar chart: household spending', 'số liệu, tỷ lệ'), SW('w6', 'g1', 'Letter: complaint about a late order', 'thư trang trọng'),
    { id: 's1', g: 's', part: 1, name: 'Part 1 · Your hometown', kw: 'quê hương, đời sống' }, { id: 's2', g: 's', part: 1, name: 'Part 1 · Daily routine', kw: 'thói quen' }, { id: 's3', g: 's', part: 2, name: 'Part 2 · Describe a book you enjoyed', kw: 'sách, cảm nhận', shadow: 'm1' },
    { id: 's4', g: 's', part: 2, name: 'Part 2 · Describe a place you want to visit', kw: 'du lịch', shadow: 'm1' }, { id: 's5', g: 's', part: 3, name: 'Part 3 · The role of books today', kw: 'xã hội, công nghệ' }
  ];
  var TYPELAB = { t2: 'Task 2', a1: 'Academic Task 1', g1: 'General Task 1' };
  function sById(id) { return SAMPLES.filter(function (x) { return x.id === id; })[0]; }
  function samCard(x) { return '<a class="s6-sam card" href="' + url('samples/' + x.id) + '"><span class="s6-sh6">' + chip(x.g === 'w' ? TYPELAB[x.type] : 'Part ' + x.part, x.g === 'w' ? 'sk-w' : 'sk-s') + chip('Band 9', 'ok') + '</span><b>' + esc(x.name) + '</b><span class="hint">' + esc(x.kw) + '</span><span class="lnk">Đọc bài →</span></a>'; }
  function samList(q) {
    var sk = q.skill || 'w', key = plain(q.q || ''), nw = SAMPLES.filter(function (x) { return x.g === 'w'; }).length, ns = SAMPLES.length - nw;
    var list = SAMPLES.filter(function (x) { return x.g === sk && (!q.type || x.type === q.type) && (!q.part || String(x.part) === q.part) && (!key || plain(x.name + ' ' + x.kw).indexOf(key) >= 0); });
    var tabs = '<div class="s6-frow">' + A.ui.seg([['w', 'Viết (' + nw + ')'], ['s', 'Nói (' + ns + ')']], sk, 's6:sm-skill') + '</div>';
    var flt = '<div class="s6-scr"><span class="s6-lvs">' + (sk === 'w' ? [['', 'Tất cả'], ['t2', 'Task 2'], ['a1', 'Academic Task 1'], ['g1', 'General Task 1']].map(function (f) { return '<a class="s6-lv' + ((q.type || '') === f[0] ? ' on' : '') + '" href="' + url('samples', { skill: 'w', type: f[0], q: q.q }) + '">' + f[1] + '</a>'; }).join('') : [['', 'Tất cả'], ['1', 'Part 1'], ['2', 'Part 2'], ['3', 'Part 3']].map(function (f) { return '<a class="s6-lv' + ((q.part || '') === f[0] ? ' on' : '') + '" href="' + url('samples', { skill: 's', part: f[0], q: q.q }) + '">' + f[1] + '</a>'; }).join('')) + '</span></div>';
    var cta = sk === 'w' ? btn('Chấm bài của bạn', { kind: 'out', sm: true, icon: 'pen', href: url('tools/wt2-check') }) : btn('Luyện đề Nói', { kind: 'out', sm: true, icon: 'mic', href: url('speaking') });
    var body = list.length ? '<div class="s6-sgrid2">' + list.map(samCard).join('') + '</div>' : A.ui.empty({ icon: 'search', title: 'Không có bài mẫu khớp "' + esc(q.q || '') + '"', action: btn('Xoá tìm kiếm', { kind: 'out', href: url('samples', { skill: sk }) }) });
    return page(toolTabs('samples') + title('Bài mẫu band 9', null) + '<div class="s6-search"><label class="s6-sf">' + ic('search', 18) + '<input class="inp" id="s6-sq" type="search" placeholder="Tìm theo tiêu đề hoặc từ khoá…" value="' + esc(q.q || '') + '" aria-label="Tìm bài mẫu"></label></div>' + tabs + flt + '<div>' + cta + '</div>' + state(q, body));
  }
  CHANGE['s6-sq'] = function (el) { goHere({ q: el.value.trim() }); };
  var PHR = [['a permanent feature of', 'một phần cố định của…', 'Remote work is now a permanent feature of many industries.'], ['reinvest … in', 'dành lại (thời gian, tiền) cho…', 'She reinvests the saved hours in her studies.'], ['a talent pool', 'nguồn nhân lực để tuyển dụng', 'Firms can reach a much wider talent pool.'], ['outweigh', 'lớn hơn, vượt trội hơn', 'The benefits outweigh the costs.'], ['mitigate', 'giảm nhẹ', 'Regular meetings can mitigate this problem.'], ['provided that', 'với điều kiện là', 'It works, provided that staff stay in touch.']];
  var PHR_S = [['left me thinking', 'khiến mình suy nghĩ mãi', 'The ending left me thinking for days.'], ['felt very familiar', 'nghe rất quen, rất giống mình', 'His doubts felt very familiar.'], ['I would recommend it to anyone who…', 'mình khuyên ai đó… nên đọc', 'I would recommend it to anyone who loves travel.'], ['honestly', 'thật lòng mà nói', 'Honestly, I did not expect to like it.'], ['at that time', 'vào lúc đó', 'At that time I was unsure about my career.'], ['gentle and encouraging', 'nhẹ nhàng và tiếp thêm động lực', 'It is a gentle and encouraging read.']];
  var FAQ = [['Có nên học thuộc bài mẫu không?', 'Không. Hãy học cách tổ chức ý và cách dùng từ, rồi viết bằng ý của riêng bạn.'], ['Bài mẫu này có đạt đúng band 9 không?', 'Đây là bài viết để học, không phải điểm chính xác. Giám khảo thật còn xét ý tưởng và độ phù hợp với đề.'], ['Nên đọc bài mẫu lúc nào?', 'Sau khi tự viết và nhận chấm, để so sánh cách bạn triển khai ý với bài mẫu.']];
  var SQA = {
    1: [['Where is your hometown?', 'I come from Hue, a quiet city in central Vietnam known for its old imperial citadel. It is about an hour\'s flight from Hanoi.', 'Trả lời ngay rồi bổ sung một chi tiết'], ['What do you like most about it?', 'What I like most is the relaxed pace of life. People rarely rush, and in the evenings families sit by the river and chat.', 'Nêu điều thích, mở rộng bằng cảnh cụ thể'], ['Has your hometown changed much?', 'Quite a lot, actually. New cafés and wider roads have appeared over the past decade, although the old streets in the centre are still protected.', 'Trả lời rồi so sánh trước – sau'], ['Would you like to live there in the future?', 'Probably, yes. I would like to raise a family there, as it feels safe and close to nature.', 'Nêu dự định kèm lý do'], ['Is it a good place for tourists?', 'Definitely. Visitors can explore the citadel, try local dishes such as bun bo Hue, and enjoy the countryside nearby.', 'Liệt kê 2–3 ví dụ']],
    2: [['Describe a book you enjoyed reading. You should say: what the book was, when you read it, what it was about, and explain why you enjoyed it.', SAMPLE_S.join(' '), 'Mở – giữa – kết theo gợi ý trên thẻ']],
    3: [['How have people\'s reading habits changed in your country?', 'Fewer people buy printed books than before; many now read on their phones or listen to audiobooks during their commute.', 'Trả lời rồi nêu nguyên nhân'], ['Do you think paper books will disappear?', 'I doubt it. Many readers value the feel of paper, and books are still popular as gifts, so I expect both formats to coexist.', 'Nêu quan điểm rồi phản biện nhẹ'], ['Why is reading important for children?', 'It builds vocabulary and imagination. Children who read regularly also tend to concentrate better at school.', 'Nêu lý do 1 – 2 ý'], ['Should schools give students more time to read?', 'Yes, to a degree. A short daily reading period would help, provided it does not replace other subjects.', 'Đồng ý có điều kiện']]
  };
  function samplePage(x, q) {
    if (ui.sp.hash !== location.hash) { ui.sp.hash = location.hash; ui.sp.open = q.open ? { all: true } : {}; ui.sp.faq = {}; }
    var others = SAMPLES.filter(function (y) { return y.g === x.g && y.id !== x.id; }).slice(0, 6);
    var PH = x.g === 's' ? PHR_S : PHR, phr = '<div class="card"><div class="chead"><span class="cic">' + ic('highlighter', 20) + '</span><div><h2>Cụm từ hữu ích</h2></div></div><div class="cbody">' + PH.map(function (p, i) {
      var op = ui.sp.open.all || ui.sp.open[i];
      return '<div class="s6-ph"><div class="s6-phh"><b>' + esc(p[0]) + '</b><span class="s6-btns">' + btn(op ? 'Ẩn' : 'Hiện', { kind: 'ghost', sm: true, act: 's6:sm-open', data: { i: i } }) + btn('Lưu từ', { kind: 'out', sm: true, icon: 'bookmark', act: 's6:sm-save', data: { v: p[0] } }) + '</span></div>' + (op ? '<p class="s6-phm">' + esc(p[1]) + '<br><em>' + esc(p[2]) + '</em></p>' : '') + '</div>';
    }).join('') + '</div></div>';
    var faq = '<div class="card"><div class="chead"><div><h2>Câu hỏi thường gặp</h2></div></div><div class="cbody">' + FAQ.map(function (f, i) { var op = ui.sp.faq[i] || q.open; return '<div class="s6-faq"><button type="button" class="s6-fq" aria-expanded="' + !!op + '" data-act="s6:sm-faq" data-i="' + i + '"><b>' + f[0] + '</b>' + ic(op ? 'chevu' : 'chevd', 16) + '</button>' + (op ? '<p>' + esc(f[1]) + '</p>' : '') + '</div>'; }).join('') + '</div></div>';
    var more = '<div class="card"><div class="chead"><div><h2>Bài mẫu khác</h2></div></div><div class="cbody"><div class="s6-sgrid2">' + others.map(samCard).join('') + '</div></div></div>';
    var head = '<div class="s6-hd">' + chip(x.g === 'w' ? TYPELAB[x.type] : 'Part ' + x.part, x.g === 'w' ? 'sk-w' : 'sk-s') + chip('Band 9', 'ok') + '</div><div class="ptitle"><h1>' + esc(x.name) + '</h1></div>';
    var main;
    if (x.g === 'w') {
      var promptTxt = x.type === 'a1' ? 'The graph below shows how the share of people using the internet changed in three age groups between 2000 and 2020. Summarise the information by selecting and reporting the main features.' : x.type === 'g1' ? 'You recently ordered a laptop online, but it arrived two weeks late. Write a letter to the company. Explain what happened, say how it affected you, and say what you want them to do.' : 'Some people think remote work is better for both employees and employers. To what extent do you agree or disagree?';
      var chart = x.type === 'a1' ? '<div class="s6-chart" role="img" aria-label="Biểu đồ minh hoạ">' + [30, 48, 66, 80, 91].map(function (v, i) { return '<span style="height:' + v + '%"><i>' + (2000 + i * 5) + '</i></span>'; }).join('') + '</div>' : '';
      var essay = SAMPLE_W, n = wc(essay.join(' '));
      main = '<div class="card"><div class="chead"><div><h2>Đề bài</h2></div></div><div class="cbody"><p>' + esc(promptTxt) + '</p>' + chart + '</div></div>' +
        '<div class="card"><div class="chead"><div><h2>Bài mẫu band 9</h2><p class="desc num">' + n + ' từ</p></div></div><div class="cbody s6-essay-v">' + essay.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div></div>' +
        '<h2 class="s6-h2">Vì sao band 9</h2><div class="s6-agrid">' + analysisHtml(false) + '</div>' + phr + faq +
        '<div class="s6-btns">' + btn('Chấm bài của bạn', { kind: 'pri', icon: 'pen', href: url('tools/wt2-check') }) + '</div>' + more;
    } else {
      var qa = SQA[x.part] || SQA[1];
      var qs = qa.map(function (r) { return '<div class="card s6-qa"><div class="cbody" style="padding-top:16px"><div class="s6-qh"><p class="s6-qq">' + esc(r[0]) + '</p>' + A.ui.iconBtn('volume', 'Nghe câu trả lời', { act: 's6:ls-say' }) + '</div>' + chip(r[2], 'mut') + '<p>' + esc(r[1]) + '</p></div></div>'; }).join('');
      main = '<div class="s6-btns">' + (x.shadow ? btn('Shadowing bài này', { kind: 'out', icon: 'headphones', href: url('shadowing/' + x.shadow) }) : '') + btn('Luyện đề Nói', { kind: 'pri', icon: 'mic', href: url('speaking') }) + '</div>' + '<h2 class="s6-h2">Câu hỏi và trả lời band 9</h2>' + qs + '<h2 class="s6-h2">Vì sao band 9</h2><div class="s6-agrid">' + analysisHtml(true) + '</div>' + phr + faq + more;
    }
    return page(back('Bài mẫu', url('samples', { skill: x.g })) + head + state(q, main), 's6-spg');
  }
  ACTS['sm-skill'] = function (el) { goHere({ skill: el.dataset.v }, ['type', 'part']); };
  ACTS['sm-open'] = function (el) { ui.sp.open[el.dataset.i] = !(ui.sp.open[el.dataset.i] || ui.sp.open.all); ui.sp.open.all = false; A.render(); };
  ACTS['sm-save'] = function (el) { A.toast('Đã lưu vào Từ của tôi', el.dataset.v); };
  ACTS['sm-faq'] = function (el) { ui.sp.faq[el.dataset.i] = !ui.sp.faq[el.dataset.i]; A.render(); };
  ui.sp = { hash: null, open: {}, faq: {} };
  RESETS.push(function () { ui.sp = { hash: null, open: {}, faq: {} }; });
  ROUTES.push(function (p, q) {
    if (p[0] !== 'ielts' || p[1] !== 'samples') return null;
    if (!p[2]) return { active: 'samples', html: samList(q) };
    var x = sById(p[2]); return { active: 'samples', html: x ? samplePage(x, q) : page(back('Bài mẫu', url('samples')) + A.ui.empty({ title: 'Không tìm thấy bài mẫu' })) };
  });
  SCREENS.push(
    ['#/ielts/samples', 'Bài mẫu · danh sách Viết'], ['#/ielts/samples?skill=s', 'Bài mẫu · danh sách Nói'], ['#/ielts/samples?skill=w&type=a1', 'Bài mẫu · lọc Academic Task 1'], ['#/ielts/samples?q=zzz', 'Bài mẫu · không khớp'], ['#/ielts/samples?state=loading', 'Bài mẫu · đang tải'], ['#/ielts/samples?state=error', 'Bài mẫu · lỗi tải'],
    ['#/ielts/samples/w1', 'Bài mẫu Viết · Task 2'], ['#/ielts/samples/w1?open=1', 'Bài mẫu Viết · cụm từ mở nghĩa'], ['#/ielts/samples/w4', 'Bài mẫu Viết · Academic Task 1'], ['#/ielts/samples/w6', 'Bài mẫu Viết · thư General'], ['#/ielts/samples/s3', 'Bài mẫu Nói · Part 2'], ['#/ielts/samples/s1', 'Bài mẫu Nói · Part 1'], ['#/ielts/samples/s5', 'Bài mẫu Nói · Part 3'], ['#/ielts/samples/w1?state=loading', 'Bài mẫu · đang tải bài'], ['#/ielts/samples/w1?state=error', 'Bài mẫu · lỗi tải bài']
  );
  // @@MORE

  // ═══ Đăng ký ═══
  EP.tutorOpen = function (kind) { if (ACTS['tt-open']) ACTS['tt-open']({ dataset: { v: kind || 'free' } }); };
  EP.register({
    id: ID, prefix: 's6', sprint: 'S6', title: 'Luyện thêm', screens: SCREENS,
    route: function (p, q, api) { A = api; var x = null; ROUTES.some(function (f) { x = f(p, q); return x; }); return x; },
    act: function (a, el, api, ev) { A = api; var f = ACTS[a]; if (f) return f(el, ev); },
    overlay: function (api) { A = api; var r = A.parse(); return OVERLAYS.map(function (f) { return f(r) || ''; }).join(''); },
    after: function (api) { A = api; AFTERS.forEach(function (f) { f(api); }); },
    reset: function () { var api = EP.api && EP.api(); if (api) api.store(ID).clear(); RESETS.forEach(function (f) { f(); }); }
  });
})();
