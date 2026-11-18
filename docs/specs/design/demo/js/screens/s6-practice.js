/* Phân hệ S6 · Luyện thêm (docs/specs/sprint-6: F1 Thư viện Shadowing, F2 Trình phát, F3 Phát âm, F4 Gia sư AI, F5 Bài học, F6 Công cụ, F7 Bài mẫu).
   Route (đều dưới /ielts/): shadowing[/<id>] · pronunciation[/<n>[/practice]] · tutor · lessons[/<mã>] · tools[/<công cụ>|history] · samples[/<mã>].
   Chính tả (dictation) là của S3. Gia sư AI có nút nổi + panel ở mọi trang; module khác mở panel ngữ cảnh bằng EP.tutorOpen('write'|'result'|'speak').
   Class CSS bắt đầu bằng "s6-"; data-act = "s6:<tên>". Tham số xem trước (chụp ảnh) ghi ở đầu từng khối bên dưới. */
(function () {
  'use strict';
  var ID = 's6-practice', A = null;
  var ROUTES = [], ACTS = {}, SCREENS = [], OVERLAYS = [], AFTERS = [], RESETS = [];
  var ui = { sh: null, shHash: null, pr: null, prHash: null };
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
  function shById(id) { return SH.filter(function (x) { return x.id === id; })[0]; }
  function savedIds() { return store().get('saved', ['c1', 's1', 'm1']); }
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
    return page(title('Shadowing', 'Nghe từng câu, đọc theo, ghi âm để chấm — mỗi câu đạt từ 50% nhận +10 XP.') +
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
  function shInit(q, id) {
    var x = shById(id) || SH[4], at = Math.max(1, Math.min(TR.length, +q.at || 1)) - 1, o = shOpts();
    var sh = { id: x.id, at: at, mode: (q.mode === 'rec' || q.rec || q.r) ? 'rec' : 'listen', playing: !!q.play, hold: !!q.play, wi: q.w != null ? +q.w : -1, rec: !!q.rec, tr: !!q.tr, opts: !!q.opts, word: q.word || null, end: !!q.end, res: {}, tries: {}, trs: q.trs || (x.kind === 'user' ? 'none' : 'ok'), silent: q.r === 'silent', gerr: q.r === 'err', ipa: !!q.ipa };
    if (q.r === 'a' || q.r === 'b') { var tx = SAY[at] || [TR[at].t, TR[at].t]; sh.res[at] = grade(TR[at].t, tx[q.r === 'a' ? 0 : 1]); sh.tries[at] = q.r === 'a' ? 1 : 2; }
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
      var ip = isC && o.ipa ? '<p class="s6-ipa">' + esc(s.ipa) + '</p>' : '';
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
  function shNext(step) { var sh = ui.sh; sh.at = Math.max(0, Math.min(TR.length - 1, sh.at + step)); sh.rec = false; sh.playing = false; sh.wi = -1; sh.end = false; sh.silent = false; sh.gerr = false; A.render(); }
  ACTS['sh-opts'] = function () { if (ui.sh) { ui.sh.opts = !ui.sh.opts; A.render(); } };
  ACTS['sh-opt'] = function (el) { var o = shOpts(), v = el.dataset.v; o[el.dataset.k] = el.dataset.k === 'speed' ? +v : el.dataset.k === 'rep' ? +v : v; store().set('opts', o); A.render(); };
  ACTS['sh-ipa'] = function () { var o = shOpts(); o.ipa = !o.ipa; store().set('opts', o); A.render(); };
  ACTS['sh-tr'] = function () { ui.sh.tr = !ui.sh.tr; A.render(); };
  ACTS['sh-translate'] = function () { ui.sh.trs = 'busy'; A.render(); setTimeout(function () { if (ui.sh) { ui.sh.trs = 'ok'; ui.sh.tr = true; A.render(); } }, 900); };
  ACTS['sh-mode'] = function (el) { ui.sh.mode = el.dataset.v; ui.sh.rec = false; ui.sh.playing = false; A.render(); };
  ACTS['sh-sent'] = function (el) { var sh = ui.sh, i = +el.dataset.v; sh.at = i; sh.mode = 'listen'; sh.playing = true; sh.hold = false; sh.wi = -1; sh.end = false; A.render(); };
  ACTS['sh-play'] = function () { var sh = ui.sh; sh.playing = !sh.playing; sh.hold = false; sh.wi = sh.playing ? 0 : -1; A.render(); };
  ACTS['sh-replay'] = function () { var sh = ui.sh; sh.mode = 'listen'; sh.playing = true; sh.hold = false; sh.wi = 0; A.render(); };
  ACTS['sh-prev'] = function () { shNext(-1); };
  ACTS['sh-next'] = function () { if (ui.sh.at >= TR.length - 1) { ui.sh.end = true; ui.sh.playing = false; return A.render(); } shNext(1); };
  ACTS['sh-again'] = function () { ui.sh.at = 0; ui.sh.end = false; ui.sh.res = {}; ui.sh.tries = {}; A.render(); };
  ACTS['sh-rec'] = function () {
    var sh = ui.sh;
    if (!sh.rec) { sh.rec = true; sh.silent = false; sh.gerr = false; return A.render(); }
    sh.rec = false; var at = sh.at, t = (sh.tries[at] = (sh.tries[at] || 0) + 1), tx = SAY[at] || [TR[at].t, TR[at].t];
    sh.res[at] = grade(TR[at].t, tx[Math.min(t, tx.length) - 1]);
    if (sh.res[at].pct >= 50 && !store().get('xpday', false)) { store().set('xpday', true); A.toast('+10 XP', 'Câu đạt từ 50% lần đầu trong ngày', 'award'); }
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
  // F3 · Phát âm 42 âm  /ielts/pronunciation[?family=cons|vowel|diph] · /<n> · /<n>/practice
  //   danh sách: state=loading|error · trang âm: novideo=1 (ẩn video)
  //   luyện: w=<từ 1..10> · s=rec|ok|bad|silent (đang ghi · đạt · không đạt · im lặng) · sum=1 (màn tổng) · hint=1 (mở sẵn cặp từ dễ nhầm)
  // ═══════════════════════════════════════════════════════════════════
  var SND = [];
  function addS(arr, g) { arr.forEach(function (x) { SND.push({ n: SND.length + 1, ipa: x[0], eg: x[1], g: g }); }); }
  addS([['p', 'pen'], ['b', 'bag'], ['t', 'tea'], ['d', 'dog'], ['k', 'cat'], ['g', 'go'], ['f', 'fish'], ['v', 'very'], ['θ', 'think'], ['ð', 'this'], ['s', 'sun'], ['z', 'zoo'], ['ʃ', 'she'], ['ʒ', 'vision'], ['h', 'hat'], ['tʃ', 'chair'], ['dʒ', 'job'], ['m', 'man'], ['n', 'no'], ['ŋ', 'sing'], ['l', 'look'], ['r', 'red'], ['w', 'we'], ['j', 'yes']], 'cons');
  addS([['iː', 'see'], ['ɪ', 'sit'], ['e', 'bed'], ['æ', 'cat'], ['ʌ', 'cup'], ['ɑː', 'car'], ['ɒ', 'hot'], ['ɔː', 'door'], ['ʊ', 'book'], ['uː', 'blue'], ['ɜː', 'bird']], 'vowel');
  addS([['eɪ', 'day'], ['aɪ', 'my'], ['ɔɪ', 'boy'], ['əʊ', 'go'], ['aʊ', 'now'], ['ɪə', 'ear'], ['eə', 'air']], 'diph');
  var GLAB = { cons: 'Phụ âm', vowel: 'Nguyên âm', diph: 'Nguyên âm đôi' };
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
    var cnt = { all: 42, cons: 24, vowel: 11, diph: 7 };
    var tabs = '<div class="s6-scr"><span class="seg s6-tabs" role="tablist">' + [['all', 'Tất cả'], ['cons', 'Phụ âm'], ['vowel', 'Nguyên âm'], ['diph', 'Nguyên âm đôi']].map(function (i) {
      return '<a class="segb' + (i[0] === fam ? ' on' : '') + '" role="tab" aria-selected="' + (i[0] === fam) + '" href="' + url('pronunciation', { family: i[0] === 'all' ? '' : i[0] }) + '">' + i[1] + ' <small class="s6-n">' + cnt[i[0]] + '</small></a>';
    }).join('') + '</span></div>';
    var tiles = SND.filter(function (s) { return fam === 'all' || s.g === fam; }).map(function (s) {
      var v = sc[s.n];
      return '<a class="s6-snd card" href="' + url('pronunciation/' + s.n) + '"><b class="s6-ipa-big">/' + esc(s.ipa) + '/</b><span class="hint">Bài ' + s.n + ' · ' + mmss(vdur(s.n)) + '</span>' +
        (v != null ? '<span class="chip ' + (v >= 70 ? 'ok' : 'warn') + '">' + v + '%</span>' : '<span class="chip mut">Chưa luyện</span>') + '</a>';
    }).join('');
    var next = low ? '<a class="s6-need card" href="' + url('pronunciation/' + low.n + '/practice') + '"><span class="s6-nic">' + ic('target', 22) + '</span><div class="s6-nt"><small>Âm cần luyện</small><b>/' + esc(low.ipa) + '/ · ' + esc(low.eg) + '</b>' + (sc[low.n] != null ? '<span class="hint">Điểm tốt nhất của âm này: ' + sc[low.n] + '%</span>' : '<span class="hint">Chưa luyện âm này</span>') + '</div>' + ic('chev', 20) + '</a>' : '';
    return page(title('Phát âm', 'Học từng nguyên âm, phụ âm qua video.') + '<div class="s6-stats"><span><b class="num">' + done + '/42</b> <small class="hint">Đã luyện</small></span><span><b class="num">' + avg + '%</b> <small class="hint">Trung bình</small></span></div>' + state(q, next + tabs + '<div class="s6-sgrid">' + tiles + '</div>'));
  }
  function prSound(n, q) {
    var s = sound(n), sc = pscores()[s.n];
    var video = q.novideo ? '' : '<div class="s6-video" role="img" aria-label="Video hướng dẫn âm ' + esc(s.ipa) + '"><span class="s6-vp">' + ic('play', 36) + '</span><small>Video bài ' + s.n + ' · ' + mmss(vdur(s.n)) + '</small></div>';
    return page(back('Tất cả âm', url('pronunciation')) + '<div class="s6-sound">' + video + '<div class="s6-sinfo"><b class="s6-ipa-xl">/' + esc(s.ipa) + '/</b><p class="desc">' + GLAB[s.g] + ' · ví dụ: <b>' + esc(s.eg) + '</b>' + (sc != null ? ' · điểm tốt nhất ' + sc + '%' : '') + '</p>' +
      '<div class="card s6-tipc"><div class="cbody" style="padding-top:16px"><h2 class="s6-h">Mẹo khẩu hình</h2><p>' + esc(pTip(s.n)) + '</p></div></div>' +
      '<div class="card s6-cta"><div class="cbody" style="padding-top:16px"><div><b>Luyện âm này</b><p class="desc">Ghi âm và chấm từng từ.</p></div>' + btn('Luyện 10 từ', { kind: 'pri', icon: 'mic', href: url('pronunciation/' + s.n + '/practice') }) + '</div></div></div></div>');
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
    var pr = ui.pr, s = sound(n), P = pwFor(n), bk = { label: 'Âm /' + s.ipa + '/', href: url('pronunciation/' + s.n) };
    if (pr.sum) {
      var avg = prAvg(pr), wrong = [];
      for (var k = 0; k < 10; k++) if (!pr.best[k] || !pr.best[k].ok) wrong.push(k);
      var wl = wrong.length ? wrong.map(function (k) { return '<li class="s6-wr"><div><b>' + esc(P.words[k][0]) + '</b> <span class="desc">' + P.words[k][1] + '</span><small class="hint">Máy nghe thành: ' + esc(pr.best[k] ? pr.best[k].heard : '—') + '</small></div>' + A.ui.iconBtn('volume', 'Nghe mẫu ' + P.words[k][0], { act: 's6:pr-say' }) + '</li>'; }).join('') : '<li class="desc">Bạn đọc đúng cả 10 từ.</li>';
      var body = '<div class="card s6-sum"><div class="cbody" style="padding-top:24px">' + A.ui.ring(avg, 96) + '<h2>Điểm phiên ' + avg + '%</h2><p class="desc">Âm /' + esc(s.ipa) + '/ · ' + (10 - wrong.length) + '/10 từ đạt</p></div></div>' +
        '<div class="card"><div class="chead"><div><h2>Từ cần nghe lại</h2></div></div><div class="cbody"><ul class="s6-wl">' + wl + '</ul></div></div>' +
        '<div class="s6-btns s6-btnrow">' + btn('Luyện lại', { kind: 'pri', icon: 'redo', act: 's6:pr-again' }) + btn('Âm khác', { kind: 'out', href: url('pronunciation') }) + '</div>';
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
    if (p[0] !== 'ielts' || p[1] !== 'pronunciation') return null;
    if (p[2] && p[3] === 'practice') return { full: true, html: prPractice(p[2], q) };
    if (p[2]) return { active: 'pronunciation', html: prSound(p[2], q) };
    return { active: 'pronunciation', html: prList(q) };
  });
  AFTERS.push(function () { if (ui.pr && !/pronunciation\/\d+\/practice/.test(location.hash)) { ui.pr = null; ui.prHash = null; } });
  RESETS.push(function () { ui.pr = null; ui.prHash = null; });
  SCREENS.push(
    ['#/ielts/pronunciation', 'Phát âm · danh sách 42 âm'], ['#/ielts/pronunciation?family=vowel', 'Phát âm · tab Nguyên âm'], ['#/ielts/pronunciation?state=loading', 'Phát âm · đang tải'], ['#/ielts/pronunciation?state=error', 'Phát âm · lỗi tải'],
    ['#/ielts/pronunciation/9', 'Trang âm /θ/ (có video)'], ['#/ielts/pronunciation/9?novideo=1', 'Trang âm · không có video'], ['#/ielts/pronunciation/9/practice?w=3', 'Luyện · sẵn sàng'], ['#/ielts/pronunciation/9/practice?w=3&s=rec', 'Luyện · đang ghi'],
    ['#/ielts/pronunciation/9/practice?w=3&s=ok', 'Luyện · đạt'], ['#/ielts/pronunciation/9/practice?w=3&s=bad', 'Luyện · không đạt'], ['#/ielts/pronunciation/9/practice?w=4&s=silent', 'Luyện · im lặng'], ['#/ielts/pronunciation/9/practice?sum=1', 'Luyện · màn tổng']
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
    if (q.tutor) { tt.panel = true; tt.ctx = q.tutor === 'open' ? null : q.tutor; if (tt.ctx && !tt.ctxMsgs[tt.ctx]) tt.ctxMsgs[tt.ctx] = CTX[tt.ctx].map(cm); }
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
    var h = '<div class="s6-msg t"><span class="s6-av">' + ic('Gia sư AI', 18) + '</span><div class="s6-bw"><div class="s6-b">' + fmt(m.text) + (m.stopped ? ' <em class="hint">(đã dừng)</em>' : '') + '</div>';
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
    if (!ms.length && !tt.busy) {
      h = '<div class="s6-empty"><span class="s6-av big">' + ic('Gia sư AI', 28) + '</span><h2>Chào ' + esc(A.S.user.name) + '! Mình là gia sư IELTS của bạn.</h2><p class="desc">Mục tiêu: band 7.0 · còn 42 ngày</p><div class="s6-chips c">' + TSUG.map(function (s) { return '<button type="button" class="s6-sg" data-act="s6:tt-sug" data-v="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div></div>';
    } else {
      ms.forEach(function (m, i) { h += msgHtml(m, i, i === ms.length - 1 && !tt.busy); });
      if (tt.busy) h += '<div class="s6-msg t"><span class="s6-av">' + ic('Gia sư AI', 18) + '</span><div class="s6-bw"><div class="s6-b">Mình đang xem lại các lỗi gần đây của bạn<span class="s6-caret"></span></div></div></div>';
      var last = ms[ms.length - 1];
      if (tt.mode === 'err' && last && last.fail === 'err') h += '<div class="s6-fail err" role="alert">' + ic('alert', 16) + '<span>Chưa trả lời được. Thử lại — lượt AI chưa bị trừ.</span>' + btn('Thử lại', { kind: 'out', sm: true, icon: 'refresh', act: 's6:tt-resend' }) + '</div>';
    }
    return h;
  }
  function composer() {
    if (tt.mode === 'noai') return '<div class="s6-comp"><div class="note warn" role="alert">' + ic('alert', 16) + '<span><b>Chưa cấu hình AI.</b> Nhờ quản trị viên bật AI ở Cài đặt → Quản trị.</span></div></div>';
    return '<div class="s6-comp">' + (tt.up ? '<button type="button" class="s6-down" data-act="s6:tt-down">' + ic('chevd', 14) + 'Tin mới nhất</button>' : '') +
      '<div class="s6-in"><textarea id="s6-tin" class="inp s6-ta" rows="1" maxlength="2000" placeholder="Hỏi gia sư về IELTS…" aria-label="Hỏi gia sư">' + esc(tt.draft) + '</textarea>' + A.ui.iconBtn('mic', 'Nói thành chữ', { act: 's6:tt-mic' }) +
      (tt.busy ? '<button type="button" class="s6-send stop" data-act="s6:tt-stop" aria-label="Dừng">' + '<span class="s6-stop"></span></button>' : '<button type="button" class="s6-send" data-act="s6:tt-send" aria-label="Gửi">' + ic('chev', 20) + '</button>') + '</div>' +
      '<small class="hint s6-cap">Gia sư là AI, có thể sai.</small></div>';
  }
  function chatHead(panel) {
    var ctxLab = { write: 'Đang xem: màn Viết', result: 'Đang xem: kết quả Đọc/Nghe', speak: 'Đang xem: kết quả Nói' }[tt.ctx];
    return '<header class="s6-ch"><div class="s6-chn"><b>Gia sư AI</b><small class="s6-goal"><i></i>' + (ctxLab || 'Mục tiêu band 7.0') + '</small></div><div class="s6-chb">' +
      A.ui.iconBtn('volume', 'Tự đọc câu trả lời', { act: 's6:tt-auto', on: tt.speak, size: 18 }) +
      A.ui.iconBtn('trash', 'Xoá hội thoại', { act: 's6:tt-clear', size: 18 }) + (panel ? A.ui.iconBtn('external', 'Mở trang Gia sư', { act: 's6:tt-page', size: 18 }) + A.ui.iconBtn('x', 'Đóng', { act: 's6:tt-close', size: 18 }) : '') + '</div></header>';
  }
  function tutorPage(q) {
    tuPreview(q, true); tt.ctx = null;
    return page('<div class="ptitle"><h1>Gia sư AI</h1></div><section class="s6-chat card">' + chatHead(false) + '<div class="s6-msgs">' + chatBody() + '</div>' + composer() + '</section>', 's6-tpage');
  }
  function tutorPanel() {
    return '<aside class="s6-panel" role="dialog" aria-label="Gia sư AI">' + chatHead(true) + '<div class="s6-msgs">' + chatBody() + '</div>' + composer() + '</aside>';
  }
  function tutorFab(r) {
    var p = r.parts; if (p[0] !== 'ielts' || p[1] === 'tutor' || tt.panel) return '';
    return '<button type="button" class="s6-fab" data-act="s6:tt-open" data-v="free" aria-label="Mở Gia sư AI">' + ic('Gia sư AI', 24) + '</button>';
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
  ACTS['tt-close'] = function () { tt.panel = false; A.render(); };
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
  RESETS.push(function () { if (tt.timer) clearTimeout(tt.timer); tt = tuFresh(); });
  SCREENS.push(
    ['#/ielts/tutor', 'Gia sư · trang (có hội thoại)'], ['#/ielts/tutor?empty=1', 'Gia sư · trống, 5 gợi ý'], ['#/ielts/tutor?busy=1', 'Gia sư · đang trả lời'], ['#/ielts/tutor?stopped=1', 'Gia sư · đã dừng'], ['#/ielts/tutor?quota=0', 'Gia sư · hết lượt AI'],
    ['#/ielts/tutor?err=1', 'Gia sư · lỗi, thử lại'], ['#/ielts/tutor?noai=1', 'Gia sư · chưa cấu hình AI'], ['#/ielts/tutor?up=1', 'Gia sư · cuộn lên, Tin mới nhất'], ['#/ielts/tutor?clear=1', 'Gia sư · hỏi xoá hội thoại'],
    ['#/ielts/dashboard?tutor=open&empty=1', 'Panel nổi · trống'], ['#/ielts/dashboard?tutor=open', 'Panel nổi · hội thoại chính'], ['#/ielts/dashboard?tutor=write', 'Panel ngữ cảnh · màn Viết'], ['#/ielts/dashboard?tutor=result', 'Panel ngữ cảnh · kết quả Đọc/Nghe'], ['#/ielts/dashboard?tutor=speak', 'Panel ngữ cảnh · kết quả Nói'], ['#/ielts/plan?busy=1&tutor=open', 'Panel nổi · đang trả lời']
  );
  // @@MORE

  // ═══ Đăng ký ═══
  EP.tutorOpen = function (kind) { if (ACTS['tutor-open']) ACTS['tutor-open']({ dataset: { v: kind || 'free' } }); };
  EP.register({
    id: ID, prefix: 's6', sprint: 'S6', title: 'Luyện thêm', screens: SCREENS,
    route: function (p, q, api) { A = api; var x = null; ROUTES.some(function (f) { x = f(p, q); return x; }); return x; },
    act: function (a, el, api, ev) { A = api; var f = ACTS[a]; if (f) return f(el, ev); },
    overlay: function (api) { A = api; var r = A.parse(); return OVERLAYS.map(function (f) { return f(r) || ''; }).join(''); },
    after: function (api) { A = api; AFTERS.forEach(function (f) { f(api); }); },
    reset: function () { var api = EP.api && EP.api(); if (api) api.store(ID).clear(); RESETS.forEach(function (f) { f(); }); }
  });
})();
