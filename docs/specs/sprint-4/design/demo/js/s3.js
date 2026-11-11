/* Màn Sprint 3 cho demo: Từ vựng (6 tab, phiên ôn), Ngữ pháp (bài học, luyện, tìm lỗ hổng, lỗi sai), Chính tả.
   Khung (menu, header, thiết bị, màu) lấy từ app.js; file này chỉ trả HTML và xử lý thao tác data-act="s3:...". */
(function () {
  'use strict';
  var D = window.DATA, T = D.S3, A;
  var u = { page: 1, lv: 'all', topic: 'all', q: null, deckLv: 'all', phT: 'all', phBy: 'pt', phUse: 'all', ideaKind: 't2', src: 'all', kind: 'all', group: null,
    add: null, sess: null, gp: null, chk: null, dt: null, lessonAns: null, open: {} };
  var LV_ON = { A1: 1, A2: 1, B1: 1 };
  var KIND_LABEL = { word: 'Từ', collocation: 'Collocation', phrasal: 'Phrasal verb' };

  // ── Tiện ích ──
  function esc(s) { return A.esc(s); }
  function ic(n, s) { return A.ic(n, s); }
  function st() { return A.S.s3; }
  function lib(id) { return T.WORDS.filter(function (w) { return w.id === id; })[0]; }
  function mine(id) { return st().mine.filter(function (m) { return m.id === id; })[0]; }
  function info(m) {
    var l = m.lib ? lib(m.lib) : null;
    return { w: l ? l.w : m.text, vi: m.m || (l && l.vi) || null, def: l && l.def, ex: l && l.ex, pos: l ? l.pos : KIND_LABEL[m.kind].toLowerCase(), ipa: l && l.ipa, f: l ? l.f : [], lv: l && l.lv };
  }
  function chip(txt, cls) { return '<span class="chip ' + (cls || '') + '">' + txt + '</span>'; }
  function page(title, actions, body) {
    return '<div class="page s2page s3page"><div class="ptitle s2ptitle"><h1>' + title + '</h1>' + (actions ? '<div class="s2acts">' + actions + '</div>' : '') + '</div>' + body + '</div>';
  }
  function seg(items, on, mk) { return '<span class="seg s3seg" role="radiogroup">' + items.map(function (i) { return mk(i, i[0] === on); }).join('') + '</span>'; }
  function actSeg(items, on, act, k) {
    return seg(items, on, function (i, o) { return '<button type="button" role="radio" aria-checked="' + o + '" class="' + (o ? 'on' : '') + '" data-act="s3:' + act + '" data-k="' + (k || '') + '" data-v="' + i[0] + '">' + i[1] + '</button>'; });
  }
  function chips(items, on, act, label) {
    return '<div class="s2chips s3chips" role="group" aria-label="' + label + '">' + items.map(function (i) {
      return '<button type="button" class="fchip' + (i[0] === on ? ' on' : '') + '"' + (i[2] === false ? ' disabled' : '') + ' data-act="s3:' + act + '" data-v="' + i[0] + '">' + i[1] + '</button>';
    }).join('') + '</div>';
  }
  // Danh sách ngắn: hiện hết. Danh sách dài (Thư viện, Từ của tôi, Lỗi sai): hiện 30, nút "Xem thêm 30" cuối danh sách.
  var STEP = 30;
  function all(list) { return { items: list, bar: '' }; }
  function more(list, key) {
    if (u.moreKey !== key) { u.moreKey = key; u.shown = STEP; } // đổi bộ lọc hoặc tab → về 30 mục đầu
    var n = Math.min(u.shown, list.length), left = list.length - n;
    var bar = left > 0 ? '<div class="s3more"><button type="button" class="btn out" data-act="s3:more">Xem thêm ' + Math.min(STEP, left) + '</button></div>' : '';
    return { items: list.slice(0, n), bar: bar };
  }
  function dlg(title, body) {
    return '<div class="scrim" data-act="s3:close"></div><div class="bsheet s2dlg s3dlg" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><span class="grab" aria-hidden="true"></span>' +
      '<div class="bshead"><button type="button" class="lnkbtn" data-act="s3:close">Đóng</button><b>' + esc(title) + '</b><span class="lnkbtn ghost"></span></div><div class="bsbody">' + body + '</div></div>';
  }
  function bar3(known, learning, total) {
    var k = Math.round(known / total * 100), l = Math.round(learning / total * 100);
    return '<span class="s3prog" aria-hidden="true"><i class="k" style="width:' + k + '%"></i><i class="l" style="width:' + l + '%"></i></span>';
  }
  function empty(txt, btn) { return '<div class="card s2empty"><p>' + txt + '</p>' + (btn || '') + '</div>'; }
  function closeDlg() { A.go(A.parse().path + keepQ(['tab', 'topic'])); }
  function keepQ(keys) {
    var q = A.parse().q, out = keys.filter(function (k) { return q[k]; }).map(function (k) { return k + '=' + q[k]; });
    return out.length ? '?' + out.join('&') : '';
  }
  function dueCount() { return st().mine.filter(function (m) { return m.due === 0 && info(m).vi; }).length; }
  function newCount() { return st().mine.filter(function (m) { return m.due == null && info(m).vi; }).length; }
  function nextTxt(m) {
    if (!info(m).vi) return 'Chưa học được';
    if (m.due == null) return 'Mới';
    if (m.due === 0) return 'Đến hạn hôm nay';
    return 'Ôn sau ' + m.due + ' ngày';
  }

  // ── Điều hướng chính ──
  function route(p, q, api) {
    A = api;
    var path = A.parse().path + (q.dd ? '?dd' : '') + (q.set ? '?set' : '');
    if (u.lastPath !== path) { if (u.lastPath && u.lastPath.indexOf('/ielts/dictation/') === 0) stopPlay(); u.dd = q.dd || null; u.dsetOpen = q.set === '1'; u.lastPath = path; } // đổi màn → đóng ô chọn, dừng phát
    var s = p[1];
    if (p[0] === 'toeic' && (s === 'vocab' || s === 'grammar' || s === 'dictation')) return { active: s, html: toeicEmpty(s) };
    if (p[0] !== 'ielts') return null;
    if (s === 'vocab') {
      if (p[2] === 'review') return { full: true, html: review(q) };
      return { active: 'vocab', html: vocab(q) };
    }
    if (s === 'grammar') {
      if (p[2] === 'check') {
        if (p[3] === 'run') return { full: true, html: checkRun(q) };
        if (p[3] === 'result') return { active: 'grammar', html: checkResult() };
        return { active: 'grammar', html: checkIntro() };
      }
      if (p[2] === 'mistakes') {
        if (p[3] === 'practice') return { full: true, html: practice('mist', q) };
        return { active: 'grammar', html: mistakes(q) };
      }
      if (p[2] && p[4] === 'practice') return { full: true, html: practice(p[2] + '/' + p[3], q) };
      if (p[2] && p[3]) return { active: 'grammar', html: lesson(p[2], +p[3]) };
      if (p[2]) return { active: 'grammar', html: topicPage(p[2]) };
      return { active: 'grammar', html: grammar() };
    }
    if (s === 'dictation') {
      if (p[2]) return { full: true, html: dictRun(p[2], q) };
      return { active: 'dictation', html: dictList() };
    }
    return null;
  }
  function toeicEmpty(s) {
    var name = { vocab: 'Từ vựng', grammar: 'Ngữ pháp', dictation: 'Chính tả' }[s];
    return page(name, '', '<div class="card s2soon"><div class="soon">' + ic('book', 40) + '<h2>' + name + ' TOEIC</h2><p class="desc">Nội dung TOEIC sẽ có ở bản sau</p><a class="btn out" href="#/ielts/' + s + '">Mở ' + name + ' IELTS</a></div></div>');
  }

  // ═══ F1 · Trang Từ vựng ═══
  // 3 tab nhóm; route giữ 6 giá trị ?tab= (công tắc con chỉ đổi giá trị đó)
  var TABS = [['library', 'Thư viện', ['library', 'decks']], ['phrases', 'Cụm & ý tưởng', ['colloc', 'phrasal', 'ideas']], ['mine', 'Từ của tôi', ['mine']]];
  var SUBS = { library: 'Từ', decks: 'Bộ từ', colloc: 'Collocations', phrasal: 'Phrasal verbs', ideas: 'Ý tưởng' };
  function vocab(q) {
    var tab = q.tab || 'library';
    if (q.q != null && u.qFrom !== q.q) { u.qFrom = q.q; u.q = q.q; }
    var nNew = newCount(), nDue = dueCount(), pre = tab !== 'library' ? 'tab=' + tab + '&' : '';
    var today = '<section class="card s3review"><div class="s3rv"><b>Hôm nay</b><span class="hint">' + nDue + ' thẻ đến hạn · ' + nNew + ' mục mới</span></div>' +
      '<div class="s3rva">' + (nDue || !nNew
        ? '<a class="btn pri sm' + (nDue ? '' : ' dis') + '" href="#/ielts/vocab/review">Bắt đầu ôn (' + nDue + ')</a>'
        : '<a class="btn pri sm" href="#/ielts/vocab/review?kind=new">Học từ mới (' + nNew + ')</a>') +
      '<a class="ibtn s3ib" href="#/ielts/vocab?' + pre + 'srs=set" aria-label="Cài đặt ôn tập">' + ic('sliders', 18) + '</a>' +
      '<a class="ibtn s3ib" href="#/ielts/vocab?' + pre + 'srs=help" aria-label="Ôn tập là gì">?</a></div></section>';
    var grp = TABS.filter(function (t) { return t[2].indexOf(tab) >= 0; })[0];
    var tabs = '<nav class="seg s3tabs" aria-label="Từ vựng">' + TABS.map(function (t) { return '<a class="segb ' + (t === grp ? 'on' : '') + '"' + (t === grp ? ' aria-current="page"' : '') + ' href="#/ielts/vocab' + (t[2][0] === 'library' ? '' : '?tab=' + t[2][0]) + '">' + t[1] + (t[0] === 'mine' ? ' <small>' + st().mine.length + '</small>' : '') + '</a>'; }).join('') + '</nav>';
    var sub = grp[2].length > 1 ? '<nav class="seg s3sub" aria-label="' + grp[1] + '">' + grp[2].map(function (k) { return '<a class="segb ' + (k === tab ? 'on' : '') + '" href="#/ielts/vocab' + (k === 'library' ? '' : '?tab=' + k) + '">' + SUBS[k] + '</a>'; }).join('') + '</nav>' : '';
    var body = tab === 'decks' ? decks() : tab === 'colloc' ? colloc(q) : tab === 'phrasal' ? phrasal() : tab === 'mine' ? myWords(q) : tab === 'ideas' ? ideas() : library();
    return page('Từ vựng', '', today + '<div class="s3tabwrap">' + tabs + '</div>' + sub + body);
  }
  function wordCard(w) {
    var sid = st().saved[w.id];
    return '<article class="card s3word"><div class="s3wh"><b class="s3w">' + esc(w.w) + '</b>' + chip(w.lv, 'new') + '<span class="hint">' + w.pos + ' · ' + w.ipa + '</span>' +
      '<button type="button" class="ibtn s3save' + (sid ? ' on' : '') + '" data-act="s3:save" data-v="' + w.id + '" aria-pressed="' + !!sid + '" aria-label="' + (sid ? 'Bỏ lưu ' : 'Lưu ') + esc(w.w) + '">' + ic('flag', 16) + '</button></div>' +
      '<div class="s3say"><button type="button" class="btn ghost sm" data-act="s3:say" data-v="' + esc(w.w) + '" data-k="UK">' + ic('play', 12) + 'UK</button><button type="button" class="btn ghost sm" data-act="s3:say" data-v="' + esc(w.w) + '" data-k="US">' + ic('play', 12) + 'US</button></div>' +
      '<p>' + esc(w.def) + '</p><p class="s3ex">' + esc(w.ex) + '</p><p class="s3vi">' + esc(w.vi) + '</p><span class="hint">' + w.tp + '</span></article>';
  }
  function libFiltered() {
    var term = (u.q || '').trim().toLowerCase();
    return T.WORDS.filter(function (w) {
      if (u.lv !== 'all' && w.lv !== u.lv) return false;
      if (u.topic !== 'all' && w.tp !== u.topic) return false;
      if (term && w.w.indexOf(term) < 0 && !w.f.some(function (f) { return f.indexOf(term) >= 0; })) return false;
      return true;
    });
  }
  function library() {
    var list = libFiltered();
    var lv = chips([['all', 'Tất cả cấp']].concat(T.LEVELS.map(function (l) { return [l[0], l[1] ? l[0] + ' · ' + l[1].toLocaleString('vi-VN') : l[0] + ' · Sắp có', !!l[1]]; })), u.lv, 'lv', 'Cấp');
    var tp = chips([['all', 'Tất cả chủ đề']].concat(T.TOPICS.map(function (t) { return [t, t]; })), u.topic, 'topic', 'Chủ đề');
    var search = '<label class="s3search"><input class="inp" type="search" placeholder="Tìm từ" value="' + esc(u.q || '') + '" data-sact="search" aria-label="Tìm từ"></label>';
    var pg = more(list, 'lib' + u.lv + u.topic + u.q);
    var nf = (u.lv !== 'all' ? 1 : 0) + (u.topic !== 'all' ? 1 : 0), fopen = u.fopen || nf > 0;
    var menu = '<span class="s3morewrap"><button type="button" class="ibtn s3ib" data-act="s3:vmenu" aria-haspopup="menu" aria-expanded="' + !!u.vmenu + '" aria-label="Thêm">' + ic('more', 18) + '</button>' +
      (u.vmenu ? '<div class="s3menu" role="menu"><button type="button" role="menuitem" data-act="s3:learn10"' + (list.length ? '' : ' disabled') + '>Học 10 từ đang lọc</button><button type="button" role="menuitem" data-act="s3:rand10"' + (list.length ? '' : ' disabled') + '>Ngẫu nhiên 10</button></div>' : '') + '</span>';
    var bar = '<div class="s3toolbar">' + search + '<button type="button" class="btn out sm" data-act="s3:fopen" aria-expanded="' + fopen + '">' + ic('sliders', 16) + 'Lọc' + (nf ? ' · ' + nf : '') + '</button>' + menu + '</div>';
    var acts = '';
    var grid = list.length ? '<div class="s2grid3 s3grid">' + pg.items.map(wordCard).join('') + '</div>' + pg.bar
      : empty('Không có từ nào khớp', '<button type="button" class="btn out" data-act="s3:clearf">Xoá bộ lọc</button>');
    return bar + (fopen ? lv + tp : '') + grid;
  }
  function decks() {
    var list = T.DECKS.filter(function (d) { return u.deckLv === 'all' || d.lv === u.deckLv; });
    var sug = T.DECKS.filter(function (d) { return d.known + d.learning < d.n; })[0];
    var pg = all(list);
    return '<section class="card s3sug"><span>Bắt đầu với <b>' + sug.lv + ' · ' + sug.tp + '</b> — 10 từ mới</span><button type="button" class="btn pri sm" data-act="s3:learn10">Học 10</button></section>' +
      chips([['all', 'Tất cả cấp'], ['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1']], u.deckLv, 'decklv', 'Cấp') +
      '<div class="s2grid3">' + pg.items.map(function (d) {
        var fin = d.known === d.n;
        return '<article class="card s3deck"><div class="s3wh"><b>' + d.lv + ' · ' + d.tp + '</b>' + (fin ? chip('✓ Đã thuộc', 'ok') : '') + '</div><span class="hint">' + d.n + ' từ</span>' + bar3(d.known, d.learning, d.n) +
          '<span class="hint">' + d.known + ' thuộc · ' + d.learning + ' đang học · ' + (d.n - d.known - d.learning) + ' mới</span>' +
          '<div class="s2pa"><button type="button" class="btn out sm" data-act="s3:deckview" data-v="' + d.tp + '" data-k="' + d.lv + '">Xem từ</button><button type="button" class="btn pri sm" data-act="s3:learn10"' + (fin ? ' disabled' : '') + '>Học 10</button></div></article>';
      }).join('') + '</div>' + pg.bar;
  }
  function colloc(q) {
    if (q.topic) {
      var t = T.COLLOC.filter(function (c) { return c.id === q.topic; })[0] || T.COLLOC[0];
      var items = T.COLLOC_ITEMS[t.id] || T.COLLOC_ITEMS.env;
      var pg = all(items);
      return '<a class="lnk s3back" href="#/ielts/vocab?tab=colloc">' + ic('chevl', 16) + 'Collocations</a><h2 class="s3h2">' + t.name + ' · ' + t.n + ' cụm</h2>' +
        '<div class="s2grid3">' + pg.items.map(function (c) {
          var on = st().savedColloc[c[0]];
          return '<article class="card s3word"><div class="s3wh"><b class="s3w">' + c[0] + '</b><button type="button" class="ibtn s3save' + (on ? ' on' : '') + '" data-act="s3:savecol" data-v="' + esc(c[0]) + '" aria-pressed="' + !!on + '" aria-label="Lưu ' + esc(c[0]) + '">' + ic('flag', 16) + '</button></div><p class="s3vi">' + c[1] + '</p><p class="s3ex">' + c[2] + '</p></article>';
        }).join('') + '</div>' + pg.bar;
    }
    var pgT = all(T.COLLOC);
    return '<div class="s2grid3">' + pgT.items.map(function (c) {
      return '<a class="card s3deck" href="#/ielts/vocab?tab=colloc&topic=' + c.id + '"><b>' + c.name + '</b><span class="hint">' + c.keys.join(' · ') + '</span><span class="hint">' + c.n + ' cụm</span>' + bar3(c.known, c.learning, c.n) + '<span class="hint">' + c.known + ' thuộc · ' + c.learning + ' đang học · ' + (c.n - c.known - c.learning) + ' mới</span></a>';
    }).join('') + '</div>' + pgT.bar;
  }
  function phrasal() {
    var TY = { sep: 'Tách được', insep: 'Không tách được', intr: 'Không tân ngữ' };
    var list = T.PHRASAL.filter(function (x) { return (u.phT === 'all' || x.t === u.phT) && (u.phUse === 'all' || x.use === u.phUse); });
    var groups = {};
    list.forEach(function (x) { var g = u.phBy === 'pt' ? x.pt : x.tp; (groups[g] = groups[g] || []).push(x); });
    var html = Object.keys(groups).map(function (g) {
      return '<h3 class="s3gh">' + (u.phBy === 'pt' ? '… ' + g : g) + '</h3><div class="s2grid3">' + groups[g].map(function (x) {
        var tag = x.use === 'write' ? '<span class="s3tag ok">Dùng được trong Task 2</span>' : '<span class="s3tag warn">Chỉ dùng khi nói — khi viết dùng <b>' + x.formal + '</b></span>';
        var on = st().savedColloc[x.p];
        return '<article class="card s3word"><div class="s3wh"><b class="s3w">' + x.p + '</b><span class="hint">' + TY[x.t] + '</span><button type="button" class="ibtn s3save' + (on ? ' on' : '') + '" data-act="s3:savecol" data-v="' + x.p + '" aria-pressed="' + !!on + '" aria-label="Lưu ' + x.p + '">' + ic('flag', 16) + '</button></div><p class="s3vi">' + x.vi + '</p><p class="s3ex">' + x.ex + '</p>' + tag + '</article>';
      }).join('') + '</div>';
    }).join('');
    return '<div class="s3filters">' + actSeg([['all', 'Tất cả'], ['sep', 'Tách được'], ['insep', 'Không tách được'], ['intr', 'Không tân ngữ']], u.phT, 'pht') +
      actSeg([['pt', 'Theo tiểu từ'], ['tp', 'Theo chủ đề']], u.phBy, 'phby') + '</div>' +
      '<div class="s3filters"><span class="name">Dùng trong</span>' + actSeg([['all', 'Tất cả'], ['write', 'An toàn khi viết'], ['speak', 'Chỉ khi nói']], u.phUse, 'phuse') + '</div>' +
      (html || empty('Không có cụm nào khớp'));
  }
  function ideas() {
    var list = T.IDEAS.filter(function (t) { return t.kind === u.ideaKind; });
    var body = list.map(function (t) {
      var col = function (side, name) {
        return '<div class="s3icol"><h3 class="s3gh">' + name + '</h3>' + t.items.filter(function (i) { return i.side === side; }).map(function (i) {
          return '<article class="card s3idea"><b>' + esc(i.claim) + '</b>' + chip('Band ' + i.band, 'new') + '<p><b>Vì sao:</b> ' + i.why + '</p><p class="s3ex">' + i.ex + '</p><p class="s3vi">' + i.vi + '</p>' +
            '<a class="btn out sm" href="#/ielts/vocab?tab=ideas&rewrite=' + i.id + '">Viết lại theo ý tôi</a></article>';
        }).join('') + '</div>';
      };
      return '<section class="card s2c"><div class="s2ch"><h2>' + t.name + '</h2></div><div class="s2cb"><p class="s3ex">' + t.q + '</p><div class="s3icols">' + col('for', 'Ủng hộ') + col('against', 'Phản đối') + '</div></div></section>';
    }).join('');
    var my = st().myIdeas;
    var bank = '<section class="card s2c"><div class="s2ch"><h2>Kho ý của tôi · ' + my.length + '</h2></div><div class="s2cb">' +
      '<textarea class="inp s3ta" maxlength="600" data-s3in="idea" aria-label="Ý của tôi" placeholder="Viết ý của bạn"></textarea><div class="s3row"><span class="hint" id="s3ideacnt">0/600</span><button type="button" class="btn pri sm" data-act="s3:ideasave">Lưu</button></div>' +
      my.map(function (x) { return '<p class="s3mine">' + esc(x) + '</p>'; }).join('') + '</div></section>';
    return actSeg([['t2', 'Writing Task 2'], ['p3', 'Speaking Part 3']], u.ideaKind, 'ideakind') + body + bank;
  }

  // ═══ F2 · Từ của tôi ═══
  function myWords(q) {
    var all = q.empty ? [] : st().mine;
    var head = '<div class="s3row"><h2 class="s3h2">Từ của tôi · ' + all.length + '</h2><a class="btn pri sm" href="#/ielts/vocab?tab=mine&add=one">+ Thêm từ</a></div>';
    if (!all.length) return head + empty('Chưa lưu từ nào. Lưu từ ở Thư viện, Bộ từ hoặc khi đọc, nghe.', '<a class="btn pri" href="#/ielts/vocab">Mở Thư viện</a>');
    var list = all.filter(function (m) { return (u.src === 'all' || m.src === u.src || (u.src === 'manual' && m.src === 'import')) && (u.kind === 'all' || m.kind === u.kind) && (!u.group || m.srcTitle === u.group); });
    var groups = {};
    all.filter(function (m) { return u.src === 'all' || m.src === u.src || (u.src === 'manual' && m.src === 'import'); }).forEach(function (m) { (groups[m.srcTitle] = groups[m.srcTitle] || []).push(m); });
    var gcards = Object.keys(groups).map(function (g) {
      var ms = groups[g], due = ms.filter(function (m) { return m.due === 0; }).length, nw = ms.filter(function (m) { return m.due == null && info(m).vi; }).length;
      return '<article class="card s3grp' + (u.group === g ? ' on' : '') + '"><b>' + g + '</b><span class="hint">' + ms.length + ' từ đã lưu</span><span class="hint">' + due + ' đến hạn · ' + nw + ' mới · ' + ms.length + ' tổng</span>' +
        '<div class="s2pa"><button type="button" class="btn out sm" data-act="s3:group" data-v="' + esc(g) + '">' + (u.group === g ? 'Bỏ lọc' : 'Xem từ') + '</button>' +
        (nw ? '<a class="btn pri sm" href="#/ielts/vocab/review?kind=new">Học ' + nw + '</a>' : '<span class="chip ok">✓ Đã xong</span>') + '</div></article>';
    }).join('');
    var pg = more(list, 'mine' + u.src + u.kind + u.group);
    var rows = pg.items.map(function (m) {
      var i = info(m);
      return '<div class="s3wrow"><div class="s3wcol"><b>' + esc(i.w) + '</b><span class="hint">' + KIND_LABEL[m.kind] + ' · ' + m.srcTitle + '</span></div>' +
        '<div class="s3wcol">' + (i.vi ? '<span>' + esc(i.vi) + '</span>' : chip('Thiếu nghĩa', 'warn')) + '<span class="hint">' + nextTxt(m) + '</span></div>' +
        '<div class="s2pa"><a class="btn ghost sm" href="#/ielts/vocab?tab=mine&edit=' + m.id + '">Sửa</a><a class="btn ghost sm s3dng" href="#/ielts/vocab?tab=mine&del=' + m.id + '">Xoá</a></div></div>';
    }).join('');
    return head + chips(T.SOURCES, u.src, 'src', 'Nguồn') + actSeg([['all', 'Tất cả loại'], ['word', 'Từ'], ['collocation', 'Collocation'], ['phrasal', 'Phrasal verb']], u.kind, 'kind') +
      '<div class="s2grid3">' + gcards + '</div>' +
      (list.length ? '<section class="card s3list">' + rows + '</section>' + pg.bar : empty('Không có từ nào khớp bộ lọc', '<button type="button" class="btn out" data-act="s3:clearf">Xoá bộ lọc</button>'));
  }
  function addDlg(mode) {
    var a = u.add || (u.add = { mode: mode });
    if (a.mode !== mode) u.add = a = { mode: mode };
    var tabs = '<nav class="seg s3seg" aria-label="Cách thêm">' + [['one', 'Một từ'], ['list', 'Một danh sách'], ['file', 'Tải file']].map(function (t) {
      return '<a class="segb ' + (t[0] === mode ? 'on' : '') + '" href="#/ielts/vocab?tab=mine&add=' + t[0] + '">' + t[1] + '</a>';
    }).join('') + '</nav>';
    var body = '';
    if (mode === 'one') {
      body = '<div class="s3row"><input class="inp full" data-s3in="addw" value="' + esc(a.w || '') + '" placeholder="Nhập từ hoặc cụm từ" aria-label="Từ"><button type="button" class="btn pri" data-act="s3:lookup">Tra</button></div>' +
        '<label class="fld"><span class="name">Bạn gặp nó ở đâu</span><input class="inp full" data-s3in="ctx" placeholder="Ví dụ: câu trong bài đọc" aria-label="Bạn gặp nó ở đâu"></label>' +
        '<p class="hint">Mẹo: nên lưu cả collocation, ví dụ "reduce pollution" thay vì chỉ "pollution".</p>';
      if (a.found) {
        body += '<div class="card s3found"><b>' + a.found.w + '</b> ' + chip(a.found.lv, 'new') + '<p>' + a.found.vi + ' · ' + a.found.def + '</p>' +
          '<span class="name">Lưu kèm collocation</span>' + ['reduce ' + a.found.w, a.found.w + ' levels'].map(function (c) { return '<label class="s3chk"><input type="checkbox" data-s3in="col"> ' + c + '</label>'; }).join('') + '</div>' +
          '<div class="s2dact"><button type="button" class="btn pri" data-act="s3:addsave">Lưu vào Từ của tôi</button></div>';
      } else if (a.missing) {
        body += '<div class="card s3found"><p>Không có trong thư viện. Nhập nghĩa hoặc tra bằng AI.</p><input class="inp full" data-s3in="addm" value="' + esc(a.m || '') + '" placeholder="Nghĩa tiếng Việt" aria-label="Nghĩa">' +
          '<button type="button" class="btn out sm" data-act="s3:ailookup">' + ic('sparkles', 14) + 'Tra bằng AI</button><p class="hint">Bỏ trống nghĩa → từ được lưu với nhãn "Thiếu nghĩa", chưa vào phiên học.</p></div>' +
          '<div class="s2dact"><button type="button" class="btn pri" data-act="s3:addsave">Lưu vào Từ của tôi</button></div>';
      }
    } else if (mode === 'list') {
      body = '<textarea class="inp s3ta" data-s3in="addlist" aria-label="Danh sách từ" placeholder="Mỗi dòng 1 từ hoặc từ - nghĩa">' + esc(a.text || 'pollution\nresilient - kiên cường\nbenefit\nhabitat') + '</textarea><div class="s2dact"><button type="button" class="btn pri" data-act="s3:preview">Kiểm tra</button></div>';
      if (a.prev) body += preview(a.prev);
    } else {
      body = '<p class="desc">File .txt hoặc .csv, tối đa 500 dòng, 1 MB. Cột 1 = từ, cột 2 = nghĩa; cột cách nhau bằng tab, dấu phẩy hoặc chấm phẩy.</p>' +
        '<div class="s3files">' + Object.keys(T.FILES).map(function (k) { var f = T.FILES[k]; return '<button type="button" class="btn out sm' + (a.file === k ? ' on' : '') + '" data-act="s3:file" data-v="' + k + '">' + ic('note', 14) + f.name + '</button>'; }).join('') + '</div><p class="hint">Mẫu: bấm 1 file để giả lập chọn file.</p>';
      if (a.err) body += '<p class="err" role="alert">' + a.err + '</p>';
      if (a.prev) body += preview(a.prev);
    }
    return dlg('Thêm từ', tabs + '<div class="s3dlgb">' + body + '</div>');
  }
  function preview(pv) {
    var grp = function (name, arr, cls) { return '<div class="s3pv"><b>' + name + ' · ' + arr.length + '</b>' + (arr.length ? '<p class="hint">' + arr.map(esc).join(', ') + '</p>' : '') + '</div>'; };
    return '<div class="card s3found">' + grp('Có trong thư viện', pv.lib) + grp('Không có (lưu là Tự thêm)', pv.none) + grp('Đã lưu (bỏ qua)', pv.dup) + '</div>' +
      '<div class="s2dact"><button type="button" class="btn pri" data-act="s3:listsave"' + (pv.lib.length + pv.none.length ? '' : ' disabled') + '>Lưu ' + (pv.lib.length + pv.none.length) + ' từ</button></div>';
  }
  function parseLines(lines) {
    var head = lines.filter(function (l) { return l && l.charAt(0) !== '#'; })[0] || '';
    var sep = head.indexOf('\t') >= 0 ? '\t' : head.indexOf(';') >= 0 ? ';' : head.indexOf(',') >= 0 ? ',' : ' - ';
    var pv = { lib: [], none: [], dup: [] };
    lines.forEach(function (l) {
      l = l.replace(/<[^>]+>/g, '').trim(); if (!l || l.charAt(0) === '#') return;
      var w = l.split(sep)[0].trim().toLowerCase(); if (!w) return;
      var L = T.WORDS.filter(function (x) { return x.w === w; })[0];
      var dup = st().mine.some(function (m) { return info(m).w === w; });
      (dup ? pv.dup : L ? pv.lib : pv.none).push(w);
    });
    return pv;
  }

  // ═══ F3 · Phiên học / ôn ═══
  var EX = { flip: 'Thẻ lật', mc: 'Trắc nghiệm', type: 'Gõ từ', sentence: 'Đặt câu' };
  var MODE = { recog: 'Nhận diện', prod: 'Vận dụng', mix: 'Kết hợp' };
  function buildSession(q) {
    if (q.empty) return { items: [], i: 0 };
    var order = q.ex ? [q.ex] : [];
    var base = [['w1', 'flip', 'recog'], ['w2', 'mc', 'recog'], ['w4', 'type', 'prod'], ['w7', 'mc', 'prod'], ['w8', 'sentence', 'prod'], ['w13', 'type', 'prod']];
    if (q.kind === 'new') base = [['w5', 'mc', 'recog'], ['w6', 'type', 'prod'], ['w9', 'mc', 'recog'], ['w14', 'type', 'prod']];
    var enabled = st().srs.ex;
    base = base.filter(function (b) { var m = mine(b[0]); return m && info(m).vi; }); // từ đã xoá hoặc thiếu nghĩa không vào phiên
    base = base.filter(function (b) { return enabled.indexOf(b[1]) >= 0 || order.indexOf(b[1]) >= 0; });
    if (order.length) base.sort(function (a, b) { return (b[1] === order[0]) - (a[1] === order[0]); });
    return { items: base.map(function (b) { return { id: b[0], ex: b[1], dir: b[2], back: false }; }), i: 0, fb: null, flip: false, firstRight: 0, answered: 0, newN: q.kind === 'new' ? base.length : 1, hint: 0, key: JSON.stringify(q) };
  }
  function review(q) {
    var key = JSON.stringify({ ex: q.ex, kind: q.kind, empty: q.empty });
    if (!u.sess || u.sess.key !== key) { u.sess = buildSession(q); u.sess.key = key; }
    var s = u.sess, total = s.items.length;
    var hdr = function (n) {
      var mode = dropdown('srsmode', 'Chế độ', [['recog', 'Nhận diện'], ['prod', 'Vận dụng'], ['mix', 'Kết hợp']], st().srs.mode, function (v) { st().srs.mode = v; A.save(); }, 's4mode');
      var parts = n.split('/'), pct = +parts[1] ? Math.round(+parts[0] / +parts[1] * 100) : 0;
      return '<header class="s2th s3th"><a class="s2x" href="#/ielts/vocab" data-act="s3:sessexit" aria-label="Danh sách">' + ic('chevl', 18) + '<span>Danh sách</span></a><span class="s2tt">Ôn từ</span>' +
        '<span class="s3sp"></span>' + mode + '</header>' +
        '<nav class="s3snav s4prog" aria-label="Tiến độ"><span class="s2cnt">' + n + '</span><span class="s4pbar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + pct + '%"></i></span></nav>';
    };
    if (!total) return '<div class="s2take">' + hdr('0/0') + '<div class="s3center">' + empty('Hôm nay đã xong. Lưu thêm từ ở Thư viện hoặc Bộ từ.', '<a class="btn pri" href="#/ielts/vocab">Về trang từ vựng</a>') + '</div></div>';
    if (q.done || s.i >= total) return '<div class="s2take">' + hdr(total + '/' + total) + '<div class="s3center">' + sessDone(q.done ? { answered: 12, firstRight: 10, newN: 4, total: 12 } : { answered: s.answered, firstRight: s.firstRight, newN: s.newN, total: total }) + '</div></div>';
    var it = s.items[s.i], m = mine(it.id), w = info(m);
    var body = it.ex === 'flip' ? exFlip(s, it, w) : it.ex === 'mc' ? exMc(s, it, w) : it.ex === 'type' ? exType(s, it, w) : exSentence(s, it, w);
    return '<div class="s2take">' + hdr((s.i + 1) + '/' + total) + '<div class="s3center"><div class="s3card card"><span class="hint s3exk">' + EX[it.ex] + ' · ' + (it.dir === 'recog' ? 'Nhận diện' : 'Vận dụng') + (it.back ? ' · làm lại' : '') + '</span>' + body + (s.fb ? feedback(s.fb, w) : '') + '</div></div></div>';
  }
  function exFlip(s, it, w) {
    var front = '<p class="s3big">' + esc(w.w) + '</p><p class="hint">' + w.pos + (w.ipa ? ' · ' + w.ipa : '') + '</p>';
    if (!s.flip) return front + '<div class="s3acts"><button type="button" class="btn pri" data-act="s3:flip">Lật</button></div>';
    return front + '<p class="s3vi">' + esc(w.vi) + '</p>' + (w.def ? '<p>' + esc(w.def) + '</p>' : '') + (w.ex ? '<p class="s3ex">' + esc(w.ex) + '</p>' : '') +
      (s.fb ? '' : '<div class="s3rate">' + [['again', 'Quên', '1 ngày'], ['hard', 'Khó', '2 ngày'], ['good', 'Nhớ', '4 ngày'], ['easy', 'Dễ', '9 ngày']].map(function (r) { return '<button type="button" class="btn out s3r-' + r[0] + '" data-act="s3:rate" data-v="' + r[0] + '"><b>' + r[1] + '</b><small>' + r[2] + '</small></button>'; }).join('') + '</div>');
  }
  function mcOptions(it, w) {
    var pool = T.WORDS.filter(function (x) { return x.vi !== w.vi; });
    var same = pool.filter(function (x) { return x.pos === w.pos; });
    var pick = (same.length >= 3 ? same : pool).slice((w.w.length * 3) % 5, (w.w.length * 3) % 5 + 3);
    var right = it.dir === 'recog' ? w.vi : w.w;
    var opts = pick.map(function (x) { return it.dir === 'recog' ? x.vi : x.w; });
    var pos = w.w.length % 4; opts.splice(pos, 0, right);
    return { opts: opts, right: pos };
  }
  function exMc(s, it, w) {
    var o = s.mc || (s.mc = mcOptions(it, w));
    var prompt = it.dir === 'recog' ? '<p class="s3big">' + esc(w.w) + '</p><p class="hint">Chọn nghĩa đúng</p>'
      : (w.ex ? '<p class="s3q">' + esc(w.ex.replace(new RegExp('\\b' + w.w + '\\w*', 'i'), '_____')) + '</p><p class="hint">Chọn từ hợp chỗ trống</p>' : '<p class="s3q">' + esc(w.vi) + '</p><p class="hint">Thấy nghĩa, chọn từ</p>');
    return prompt + '<div class="s3opts">' + o.opts.map(function (x, i) {
      var cls = s.fb ? (i === o.right ? ' ok' : i === s.pick ? ' bad' : '') : '';
      return '<button type="button" class="s3opt' + cls + '" data-act="s3:mc" data-v="' + i + '"' + (s.fb ? ' disabled' : '') + '><kbd>' + (i + 1) + '</kbd>' + esc(x) + '</button>';
    }).join('') + '</div>';
  }
  function exType(s, it, w) {
    var letters = w.w.replace(/[^a-z]/gi, '').length;
    var hint = s.hint ? '<p class="hint">Gợi ý: <b>' + w.w.slice(0, s.hint) + '</b>' + '·'.repeat(Math.max(0, w.w.length - s.hint)) + '</p>' : '';
    return (w.def ? '<p>' + esc(w.def) + '</p>' : '') + '<p class="s3vi">' + esc(w.vi) + '</p><p class="hint">' + w.pos + ' · ' + letters + ' chữ cái</p>' + hint +
      '<input class="inp full s3type' + (s.fb ? (s.fb.ok ? ' ok' : ' bad') : '') + '" data-s3in="type" autocomplete="off" aria-label="Gõ từ" value="' + esc(s.typed || '') + '"' + (s.fb ? ' disabled' : '') + '>' +
      (s.fb ? '' : '<div class="s3acts"><button type="button" class="btn ghost sm" data-act="s3:hint">Xem gợi ý</button><button type="button" class="btn ghost sm" data-act="s3:dunno">Mình không biết</button><button type="button" class="btn pri" data-act="s3:typecheck">Kiểm tra</button></div>');
  }
  function exSentence(s, it, w) {
    return '<p class="s3q">Viết 1 câu dùng <b>' + esc(w.w) + '</b></p><p class="hint">' + esc(w.vi) + '</p><textarea class="inp s3ta" data-s3in="sent" aria-label="Câu của bạn"' + (s.fb ? ' disabled' : '') + '>' + esc(s.sent || '') + '</textarea>' +
      (s.fb ? '' : '<div class="s3acts"><button type="button" class="btn ghost sm" data-act="s3:dunno">Bỏ qua</button><button type="button" class="btn pri" data-act="s3:sentcheck">' + ic('sparkles', 14) + 'Chấm</button></div>');
  }
  function feedback(fb, w) {
    return '<div class="s3fb ' + (fb.ok ? 'ok' : 'bad') + '" role="status"><b>' + (fb.ok ? (fb.hint ? 'Chính xác — có dùng gợi ý · lần này không tăng bậc' : 'Chính xác') : 'Chưa đúng') + '</b>' +
      (fb.msg ? '<p>' + fb.msg + '</p>' : '') + (!fb.ok ? '<p>Đáp án: <b>' + esc(w.w) + '</b></p>' : '') + '<p>' + esc(w.vi) + (w.ex ? ' · <span class="s3ex">' + esc(w.ex) + '</span>' : '') + '</p>' +
      '<p class="hint">Lần ôn tới: sau ' + fb.next + ' ngày' + (!fb.ok ? ' · từ này quay lại cuối lượt 1 lần' : '') + '</p>' +
      '<div class="s3acts"><button type="button" class="btn pri" data-act="s3:next" id="s3next">Tiếp · Enter</button></div></div>';
  }
  function sessDone(r) {
    var acc = r.total ? Math.round(r.firstRight / r.total * 100) : 0;
    return '<div class="card s3done"><h2>Hoàn thành</h2><p>Bạn đã ôn ' + (r.total - r.newN) + ' mục và học ' + r.newN + ' mục mới</p>' + (r.answered ? '<p class="s3xp">+25 XP</p>' : '') +
      '<div class="s3stats"><div><b>' + r.newN + '</b><span class="hint">Mục mới</span></div><div><b>' + (r.total - r.newN) + '</b><span class="hint">Đã ôn</span></div><div><b>' + acc + '%</b><span class="hint">Độ chính xác (lần đầu)</span></div></div>' +
      '<div class="s3acts"><a class="btn out" href="#/ielts/vocab">Về trang từ vựng</a><button type="button" class="btn pri" data-act="s3:again">Ôn lại</button></div></div>';
  }
  function answer(ok, opts) {
    var s = u.sess, it = s.items[s.i]; opts = opts || {};
    s.answered++;
    if (ok && !it.back) s.firstRight++;
    if (!ok && !it.back) s.items.push({ id: it.id, ex: it.ex, dir: it.dir, back: true });
    s.fb = { ok: ok, next: opts.next || (ok ? (opts.hint ? 1 : 4) : 1), hint: opts.hint, msg: opts.msg };
    A.render(); focusSoon('#s3next');
  }
  function focusSoon(sel) { setTimeout(function () { var e = A.frame.querySelector(sel); if (e) e.focus({ preventScroll: true }); }, 0); }
  function srsSetDlg() {
    var c = st().srs, ok = c.ex.length > 0;
    var exs = Object.keys(EX).map(function (k) {
      var dis = c.mode === 'recog' && (k === 'type' || k === 'sentence');
      var on = c.ex.indexOf(k) >= 0 && !dis;
      return '<label class="s3chk' + (dis ? ' dis' : '') + '"><input type="checkbox" data-sact="srsex" value="' + k + '"' + (on ? ' checked' : '') + (dis ? ' disabled' : '') + '> ' + EX[k] + (k === 'sentence' ? ' (AI)' : '') + '</label>';
    }).join('');
    return dlg('Cài đặt ôn tập', '<div class="s3dlgb"><span class="name">Chế độ</span>' + actSeg([['recog', 'Nhận diện'], ['prod', 'Vận dụng'], ['mix', 'Kết hợp']], c.mode, 'srsmode') +
      '<span class="name">Số mục mỗi lượt</span>' + actSeg([[20, '20'], [40, '40'], [50, '50'], [0, 'Tất cả']], c.size, 'srssize') +
      '<span class="name">Bài tập</span>' + exs + (ok ? '' : '<p class="err" role="alert">Bật ít nhất 1 loại bài tập</p>') +
      '<p class="hint">Nhận diện chỉ có Thẻ lật và Trắc nghiệm. Đổi được giữa phiên.</p></div>');
  }
  function srsHelpDlg() {
    return dlg('Ôn tập là gì?', '<div class="s3dlgb"><p>Mỗi từ có 2 thẻ: <b>Nhận diện</b> (thấy từ → nhớ nghĩa) và <b>Vận dụng</b> (thấy nghĩa → viết ra từ).</p><p>Nhớ tốt → lần ôn sau xa hơn. Quên → ôn lại sớm. Từ ôn ổn định, hẹn từ 21 ngày trở lên là <b>Thuộc</b>.</p><p><b>Học từ mới</b>: từ đã lưu, chưa học. <b>Bắt đầu ôn</b>: thẻ đến hạn hôm nay.</p></div>');
  }

  // ═══ F4 · Ngữ pháp ═══
  function allTopics() { var a = []; T.TIERS.forEach(function (t) { t.topics.forEach(function (x) { a.push(x); }); }); return a; }
  function topicById(id) { return allTopics().filter(function (x) { return x.id === id; })[0]; }
  function grammar() {
    var tps = allTopics(), total = tps.reduce(function (s, x) { return s + x.lessons; }, 0), done = tps.reduce(function (s, x) { return s + x.done; }, 0);
    var nMist = T.MISTAKES.filter(function (m, i) { return !st().fixed[i]; }).length;
    var nextT = tps.filter(function (x) { return x.lessons && x.done < x.lessons; })[0];
    var top = (done === 0 || !nextT
      ? '<a class="card s3feat" href="#/ielts/grammar/check"><b>' + ic('target', 18) + 'Tiếp theo: Tìm lỗ hổng</b><span class="hint">Mỗi bài 1 câu hỏi, biết ngay cần học bài nào</span></a>'
      : '<a class="card s3feat" href="#/ielts/grammar/' + nextT.id + '/' + (nextT.done + 1) + '"><b>' + ic('play', 18) + 'Tiếp theo: ' + nextT.en + ' · bài ' + (nextT.done + 1) + '</b><span class="hint">' + nextT.vi + ' · ' + nextT.done + '/' + nextT.lessons + ' bài đã xong</span></a>') +
      '<p class="hint s3links"><a class="lnk" href="#/ielts/grammar/mistakes">Lỗi sai của tôi · ' + nMist + '</a> · <a class="lnk" href="#/ielts/grammar/check">Tìm lỗ hổng</a> · <button type="button" class="lnk" data-act="s3:gf" aria-expanded="' + !!u.gf + '">Lọc kỹ năng' + ((u.gskill || 'all') !== 'all' ? ' · 1' : '') + '</button></p>' +
      (u.gf || (u.gskill || 'all') !== 'all' ? actSeg([['all', 'Tất cả'], ['t1', 'Writing Task 1'], ['t2', 'Writing Task 2'], ['sp', 'Speaking']], u.gskill || 'all', 'gskill') : '');
    var curTier = Math.max(0, T.TIERS.findIndex(function (t) { return t.topics.some(function (x) { return x.lessons && x.done < x.lessons; }); }));
    var tiers = T.TIERS.map(function (t) {
      var cards = t.topics.map(function (x) {
        if (!x.lessons) return '<div class="card s3topic soon" aria-disabled="true"><b>' + x.en + '</b><span class="hint">' + x.vi + '</span>' + chip('Sắp có', '') + '</div>';
        return '<a class="card s3topic" href="#/ielts/grammar/' + x.id + '"><b>' + x.en + '</b><span class="hint">' + x.vi + ' · band ' + t.band + '</span>' + bar3(x.done, 0, x.lessons) + '<span class="hint">' + x.done + '/' + x.lessons + ' bài</span>' + (x.mastered ? chip('✓ Đã nắm', 'ok') : '') + '</a>';
      }).join('');
      var ti = T.TIERS.indexOf(t), isOpen = u.gtier == null ? ti === curTier : u.gtier === ti;
      var nDone = t.topics.filter(function (x) { return x.mastered; }).length;
      var head = '<button type="button" class="s3tierbtn" data-act="s3:gtier" data-v="' + ti + '" aria-expanded="' + isOpen + '"><h2 class="s3h2">' + t.name + ' <span class="hint s3inline">band ' + t.band + '</span></h2><span class="hint">' + t.topics.length + ' chủ đề · ' + nDone + ' ✓</span>' + ic(isOpen ? 'chevu' : 'chevd', 18) + '</button>';
      if (!isOpen) return '<section class="s3tier">' + head + '</section>';
      return '<section class="s3tier">' + head + '<div class="s2grid4 s3tgrid">' + cards + '</div>' +
        '<div class="card s3sets"><b>Luyện tập tổng hợp</b><span class="hint">' + t.sets + ' bộ · mỗi bộ 12 câu trộn 3–4 bài · mở khi xong hết bài nguồn</span><div class="s2pa">' +
        Array.apply(null, Array(t.sets)).map(function (_, i) { return '<span class="chip">' + ic('lock', 12) + 'Bộ ' + (i + 1) + '</span>'; }).join('') + '</div></div></section>';
    }).join('');
    return page('Ngữ pháp', '<span class="chip ok">' + done + '/' + total + ' bài đã xong</span>', top + tiers);
  }
  function topicPage(id) {
    var x = topicById(id) || topicById('present-simple');
    var ls = T.LESSONS[x.id] || [{ n: 1, en: x.en, vi: x.vi, focus: '', state: 'new' }];
    return page(x.en, '', '<a class="lnk s3back" href="#/ielts/grammar">' + ic('chevl', 16) + 'Ngữ pháp</a><p class="desc">' + x.vi + ' · ' + x.done + '/' + x.lessons + ' bài đã xong</p><section class="card s3list">' + ls.map(function (l) {
      var stt = l.state === 'soon' ? chip('Sắp có') : l.state === 'doing' ? chip('Đang học · Câu ' + l.at + '/20', 'warn') : l.state === 'done' ? chip('✓ Xong', 'ok') : chip('Mới', 'new');
      var inner = '<span class="s3num">' + l.n + '</span><div class="s3wcol"><b>' + l.en + '</b><span class="hint">' + l.vi + '</span></div>' + stt;
      return l.state === 'soon' ? '<div class="s3wrow soon">' + inner + '</div>' : '<a class="s3wrow" href="#/ielts/grammar/' + x.id + '/' + l.n + '">' + inner + '</a>';
    }).join('') + '</section>');
  }
  function lesson(id, n) {
    var x = topicById(id) || topicById('present-simple'), l = (T.LESSONS[x.id] || [])[n - 1] || T.LESSONS['present-simple'][0];
    var vi = st().lang === 'vi';
    var sec = function (k, title, body) { return '<section class="card s2c"><div class="s2ch"><h2>' + k + '. ' + title + '</h2></div><div class="s2cb">' + body + '</div></section>'; };
    var A1 = sec('A', vi ? 'Thói quen hằng ngày' : 'Daily habits',
      '<p class="s3ex">I usually walk to work, but on rainy days I take the bus.</p><table class="s3tbl"><tr><th>' + (vi ? 'Chủ ngữ' : 'Subject') + '</th><th>' + (vi ? 'Động từ' : 'Verb') + '</th></tr><tr><td>I / you / we / they</td><td>work</td></tr><tr><td>he / she / it</td><td>works</td></tr></table>' +
      '<p class="s3no"><b>' + (vi ? 'Không nói:' : "Don't say:") + '</b> ✗ She work in a bank. → ✓ She works in a bank.</p><p><b>' + (vi ? 'Vì sao:' : 'Why:') + '</b> ' + (vi ? 'Ngôi thứ ba số ít cần đuôi -s.' : 'Third person singular needs -s.') + '</p>');
    var B = sec('B', vi ? 'Sự thật chung' : 'General facts', '<p class="s3ex">Most people in my country eat rice every day.</p><p><b>' + (vi ? 'Mẹo lấy band:' : 'Band tip:') + '</b> ' + (vi ? 'Writing Task 2: dùng Present Simple cho nhận định chung, tránh lạm dụng thì tiếp diễn.' : 'Task 2: use Present Simple for general claims.') + '</p>');
    var C = sec('C', vi ? 'Lịch trình' : 'Timetables', '<p class="s3ex">The library opens at 8 a.m. and closes at 9 p.m.</p>');
    var ex = '<section class="card s2c"><div class="s2ch"><h2>Ví dụ band cao</h2></div><div class="s2cb">' + ['Many young people rely on social media for news.', 'Public transport reduces traffic in large cities.', 'This chart shows how much water each country uses.', 'In my hometown, people usually celebrate Tet with family.'].map(function (s) { return '<p class="s3ex">' + s + '</p>'; }).join('') + '</div></section>';
    var path = '#/ielts/grammar/' + x.id + '/' + n + '/practice';
    var prac = '<section class="card s3prac"><div><b>Luyện bài này · 20 câu</b><span class="hint">5 Nhận diện · 5 Điền từ · 5 Sửa lỗi · 5 Biến đổi câu</span></div><div class="s2pa">' +
      (l.state === 'doing' ? '<a class="btn pri" href="' + path + '?at=' + l.at + '">Tiếp tục · Câu ' + l.at + '/20</a><a class="btn out" href="' + path + '">Bắt đầu lại</a>' : '<a class="btn pri" href="' + path + '">Bắt đầu</a>') +
      '<a class="btn ghost" href="' + path + '?done=1">Xem lại đáp án</a></div></section>';
    var mine = '<section class="card s2c"><div class="s2ch"><h2>Viết câu của bạn</h2></div><div class="s2cb"><textarea class="inp s3ta" data-s3in="mysent" aria-label="Câu của bạn" placeholder="Viết 1 câu dùng Present Simple"></textarea>' +
      '<div class="s3row"><span class="hint">AI chấm lỗi, không cộng XP</span><button type="button" class="btn pri sm" data-act="s3:mysent">' + ic('sparkles', 14) + 'Chấm</button></div>' + (u.lessonAns ? '<div class="s3fb ' + (u.lessonAns.ok ? 'ok' : 'bad') + '"><b>' + u.lessonAns.title + '</b><p>' + u.lessonAns.msg + '</p></div>' : '') + '</div></section>';
    return page(l.en + ' <span class="hint s3inline">' + l.vi + '</span>', actSeg([['vi', 'Tiếng Việt'], ['en', 'English']], st().lang, 'lang'),
      '<a class="lnk s3back" href="#/ielts/grammar/' + x.id + '">' + ic('chevl', 16) + x.en + '</a><p class="s3focus"><b>Trọng tâm:</b> ' + l.focus + '</p>' + A1 + B + C + ex + prac + mine);
  }

  // Chấm câu tự nhập (F4): chuẩn hoá → khớp → sai chính tả 1 ký tự → (AI) → sai
  var CONTR = { "don't": 'do not', "doesn't": 'does not', "isn't": 'is not', "aren't": 'are not', "can't": 'cannot', "won't": 'will not', "i'm": 'i am', "didn't": 'did not' };
  function norm(s) {
    s = String(s || '').toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '').trim();
    return s.split(' ').map(function (w) { return CONTR[w] || w; }).join(' ');
  }
  function lev(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) { d[i] = [i]; } for (j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function grade(item, val) {
    if (item.k === 'pick') return { ok: val === item.a };
    var answers = item.a, v = norm(val);
    if (answers.indexOf('__ok__') >= 0) return { ok: val === '__ok__' };
    if (val === '__ok__') return { ok: false };
    for (var i = 0; i < answers.length; i++) if (norm(answers[i]) === v) return { ok: true };
    for (i = 0; i < answers.length; i++) {
      var a = norm(answers[i]).split(' '), b = v.split(' ');
      if (a.length !== b.length) continue;
      var diff = a.map(function (w, j) { return w === b[j] ? 0 : lev(w, b[j]); }).filter(Boolean);
      if (diff.length === 1 && diff[0] === 1) return { ok: false, typo: true };
    }
    return { ok: false };
  }
  var MIST_MAP = [8, 11, 3, -1, 18];
  function practiceItems(key) {
    if (key !== 'mist') return T.PRACTICE;
    return T.MISTAKES.map(function (m, i) { return { m: i, item: MIST_MAP[i] >= 0 ? T.PRACTICE[MIST_MAP[i]] : { k: 'pick', q: m.q, a: 'B', opts: ['is', 'are', 'be', 'been'], ex: m.ex } }; })
      .filter(function (x) { return !st().fixed[x.m]; }).map(function (x) { return Object.assign({ mistake: x.m }, x.item); });
  }
  function practice(key, q) {
    var items = practiceItems(key);
    if (!u.gp || u.gp.key !== key + (q.at || '') + (q.done || '')) u.gp = { key: key + (q.at || '') + (q.done || ''), i: Math.max(0, (+q.at || 1) - 1), right: {}, fb: null, val: '', typoUsed: false };
    var g = u.gp, N = items.length, back = key === 'mist' ? '#/ielts/grammar/mistakes' : '#/ielts/grammar/' + key;
    var hdr = '<header class="s2th s3th"><a class="s2x" href="' + back + '" data-act="s3:gpexit" aria-label="Danh sách">' + ic('chevl', 18) + '<span>Danh sách</span></a><span class="s2tt">' + (key === 'mist' ? 'Lỗi sai của tôi' : 'Present Simple · Bài 1') + '</span></header>' + (q.done || g.i >= N || !N ? '' : gpNav(g, N));
    if (q.done || g.i >= N || !N) {
      var right = q.done ? 16 : Object.keys(g.right).length;
      var rows = items.map(function (it, i) { var ok = q.done ? [2, 8, 10, 14].indexOf(i) < 0 : g.right[i]; return '<div class="s3wrow"><span class="s3num ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✓' : '✕') + '</span><div class="s3wcol"><span>' + esc(it.q) + '</span><span class="hint">Đáp án: ' + esc(ansText(it)) + '</span></div></div>'; }).join('');
      return '<div class="s2take">' + hdr + '<div class="s3scroll"><div class="card s3done"><h2>Tổng kết</h2><p class="s3big">' + right + '/' + N + ' đúng</p>' + (key === 'mist' ? '<p class="desc">Câu làm đúng đã được đánh dấu đã sửa.</p>' : '') +
        '<div class="s3acts"><button type="button" class="btn out" data-act="s3:toggle" data-v="review">Xem lại đáp án</button>' + (key === 'mist' ? '<a class="btn pri" href="#/ielts/grammar/mistakes">Về Lỗi sai</a>' : '<a class="btn pri" href="#/ielts/grammar/present-simple/2">Bài tiếp →</a>') + '</div>' +
        (u.open.review ? '<section class="s3list">' + rows + '</section>' : '') + '</div></div></div>';
    }
    var it = items[g.i], fb = g.fb, ans;
    if (it.k === 'pick') {
      ans = '<div class="s3opts">' + it.opts.map(function (o, i) {
        var L = 'ABCD'.charAt(i), cls = fb ? (L === it.a ? ' ok' : L === g.val ? ' bad' : '') : (L === g.val ? ' sel' : '');
        return '<button type="button" class="s3opt' + cls + '" data-act="s3:gpick" data-v="' + L + '"' + (fb && fb.final ? ' disabled' : '') + '><kbd>' + L + '</kbd>' + esc(o) + '</button>';
      }).join('') + '</div>';
    } else {
      ans = '<input class="inp full s3type' + (fb && fb.final ? (fb.ok ? ' ok' : ' bad') : '') + '" data-s3in="gp" autocomplete="off" aria-label="Câu trả lời" value="' + esc(g.val === '__ok__' ? '' : g.val) + '"' + (fb && fb.final ? ' disabled' : '') + '>' +
        (it.k === 'fix' && !(fb && fb.final) ? '<button type="button" class="btn out sm" data-act="s3:gok">Câu đã đúng</button>' : '');
    }
    var fbh = '';
    if (fb) {
      if (fb.typo) fbh = '<div class="s3fb warn" role="status"><b>Ngữ pháp đã đúng, có 1 từ sai chính tả.</b><p>Sửa rồi kiểm tra lại.</p></div>';
      else fbh = '<div class="s3fb ' + (fb.ok ? 'ok' : 'bad') + '" role="status"><b>' + (fb.ok ? '✓ Chính xác' : '✕ Chưa đúng') + '</b>' + (fb.ok && fb.xp ? ' <span class="s3xpc">+10 XP</span>' : '') +
        (!fb.ok ? '<p>Đáp án: <b>' + esc(ansText(it)) + '</b></p>' : '') + '<p>' + esc(it.ex) + '</p><div class="s3acts"><button type="button" class="btn pri" data-act="s3:gnext" id="s3next">' + (g.i + 1 >= N ? 'Xem tổng kết' : 'Câu tiếp · Enter') + '</button></div></div>';
    }
    return '<div class="s2take">' + hdr + '<div class="s3center"><div class="card s3card"><span class="hint s3exk">' + T.KIND[it.k] + '</span><p class="s3q">' + esc(it.q) + '</p>' + ans + fbh +
      (fb && fb.final ? '' : '<div class="s3acts"><button type="button" class="btn pri" data-act="s3:gcheck">Kiểm tra · Enter</button></div>') + '</div></div></div>';
  }
  // Hàng chuyển câu luyện ngữ pháp: chỉ nhảy về câu đã làm (xem lại), không nhảy tới câu chưa làm
  function gpNav(g, N) {
    var b = '', top = Math.max(g.max || 0, g.i);
    for (var k = 0; k < N; k++) {
      var cur = k === g.i, done = k < top;
      b += '<button type="button" class="s3sn' + (cur ? ' on' : done ? ' done' : '') + '" data-act="s3:gpgo" data-v="' + k + '"' + (cur ? ' aria-current="step"' : '') + (!done && !cur ? ' disabled' : '') + ' aria-label="Câu ' + (k + 1) + '">' + (k + 1) + '</button>';
    }
    return '<nav class="s3snav" aria-label="Chuyển câu"><span class="s2cnt">Câu ' + (g.i + 1) + '/' + N + '</span>' +
      '<button type="button" class="ibtn" data-act="s3:gpgo" data-v="' + (g.i - 1) + '"' + (g.i === 0 ? ' disabled' : '') + ' aria-label="Câu trước">' + ic('chevl', 18) + '</button>' +
      '<span class="s3snl">' + b + '</span>' +
      '<button type="button" class="ibtn" data-act="s3:gpgo" data-v="' + (g.i + 1) + '"' + (g.i + 1 > top ? ' disabled' : '') + ' aria-label="Câu sau">' + ic('chev', 18) + '</button></nav>';
  }
  function ansText(it) { if (it.k === 'pick') return it.a + '. ' + it.opts['ABCD'.indexOf(it.a)]; return it.a[0] === '__ok__' ? 'Câu đã đúng' : it.a[0]; }

  // ═══ F5 · Tìm lỗ hổng ═══
  function checkIntro() {
    return page('Tìm lỗ hổng ngữ pháp', '', '<a class="lnk s3back" href="#/ielts/grammar">' + ic('chevl', 16) + 'Ngữ pháp</a><section class="card s2c"><div class="s2cb s3intro">' +
      '<p>Mỗi bài học 1 câu hỏi. Không hiện đáp án, chỉ có bản đồ ở cuối.</p><ul class="s3ul"><li>Bắt đầu ở tầng <b>Nền tảng</b> (theo band hiện tại)</li><li>Đúng từ 80% → mở tầng sau</li><li>~20 giây/câu · thoát giữa chừng vẫn làm tiếp được</li><li>Không cộng XP, không đổi tiến độ bài</li></ul>' +
      '<div class="s2pa"><a class="btn pri" href="#/ielts/grammar/check/run">Bắt đầu</a><a class="btn out" href="#/ielts/grammar/check/result?id=c1">Xem bản đồ lần trước</a></div></div></section>');
  }
  function checkRun(q) {
    if (!u.chk) u.chk = { i: 0, ans: {} };
    var c = u.chk, N = T.CHECK.length;
    var strip = '<div class="s3tiers" aria-label="Tầng">' + T.TIERS.map(function (t, i) { return '<span class="' + (i === 0 ? 'on' : i === 1 ? 'next' : '') + '">' + t.name + '</span>'; }).join('') + '</div>';
    var hdr = '<header class="s2th s3th"><a class="s2x" href="#/ielts/grammar/check" aria-label="Danh sách">' + ic('chevl', 18) + '<span>Danh sách</span></a><span class="s2tt">Tìm lỗ hổng</span><span class="s3sp"></span><span class="s2cnt">' + Math.min(c.i + 1, N) + '/' + N + '</span></header>';
    if (q.tierdone || c.i >= N) {
      var right = q.tierdone ? 9 : T.CHECK.filter(function (x, i) { return c.ans[i] === x[3]; }).length, pct = Math.round(right / N * 100);
      return '<div class="s2take">' + hdr + strip + '<div class="s3center"><div class="card s3done"><h2>Xong tầng A1–A2</h2><p class="s3big">' + right + '/' + N + ' · ' + pct + '%</p>' +
        (pct >= 80 ? '<p>Đủ 80% để mở tầng Nền tảng.</p><div class="s3acts"><a class="btn out" href="#/ielts/grammar/check/result?id=c1">Dừng, xem bản đồ</a><button type="button" class="btn pri" data-act="s3:chknext">Tiếp tục tầng Nền tảng</button></div>'
          : '<p>Chưa đủ 80%, dừng ở tầng này.</p><div class="s3acts"><a class="btn pri" href="#/ielts/grammar/check/result?id=c1">Xem bản đồ</a></div>') + '</div></div></div>';
    }
    var x = T.CHECK[c.i], sel = c.ans[c.i];
    return '<div class="s2take">' + hdr + strip + '<div class="s3center"><div class="card s3card"><span class="hint s3exk">' + x[0] + '</span><p class="s3q">' + esc(x[1]) + '</p><div class="s3opts">' +
      x[2].map(function (o, i) { return '<button type="button" class="s3opt' + (sel === i ? ' sel' : '') + '" data-act="s3:chkpick" data-v="' + i + '"><kbd>' + 'ABCD'.charAt(i) + '</kbd>' + esc(o) + '</button>'; }).join('') +
      '<button type="button" class="s3opt' + (sel === -1 ? ' sel' : '') + '" data-act="s3:chkpick" data-v="-1">Tôi không biết</button></div><div class="s3acts"><button type="button" class="btn pri" data-act="s3:chknext"' + (sel === undefined ? ' disabled' : '') + '>Tiếp</button></div></div></div></div>';
  }
  function checkResult() {
    var r = T.CHECK_RESULT;
    var tiles = [['Cấp độ', r.tier], ['Đúng', r.right + '/' + r.total], ['Bài cần sửa', r.fix], ['Chủ đề đã nắm', r.mastered]].map(function (t) { return '<div class="card s3tile"><span class="hint">' + t[0] + '</span><b>' + t[1] + '</b></div>'; }).join('');
    var rows = r.rows.map(function (x) { return '<div class="s3dotrow"><span>' + x[0] + '</span><span class="s3dots">' + x[1].map(function (d) { return '<i class="' + (d === 1 ? 'ok' : d === 0 ? 'bad' : 'na') + '" title="' + (d === 1 ? 'Đúng' : d === 0 ? 'Sai' : 'Chưa kiểm tra') + '"></i>'; }).join('') + '</span></div>'; }).join('');
    var ans = T.CHECK.map(function (x, i) { var ok = i !== 1 && i !== 3; return '<div class="s3wrow"><span class="s3num ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✓' : '✕') + '</span><div class="s3wcol"><span>' + esc(x[1]) + '</span><span class="hint">Đáp án: ' + x[2][x[3]] + '</span></div></div>'; }).join('');
    return page('Bản đồ ngữ pháp', '<a class="btn out sm" href="#/ielts/grammar/check/run" data-act="s3:chkreset">Làm lại</a>', '<a class="lnk s3back" href="#/ielts/grammar">' + ic('chevl', 16) + 'Ngữ pháp</a><div class="s2grid4">' + tiles + '</div>' +
      '<section class="card s3start"><div><b>🎯 Bắt đầu tại đây</b><span class="hint">' + r.start[0] + ' · ' + r.start[1] + '</span></div><a class="btn pri" href="#/ielts/grammar/' + r.start[2] + '/2">Học bài này</a></section>' +
      '<section class="card s2c"><div class="s2ch"><h2>Theo chủ đề</h2><span class="s3leg"><i class="ok"></i>Đúng <i class="bad"></i>Sai <i class="na"></i>Chưa kiểm tra</span></div><div class="s2cb">' + rows + '</div></section>' +
      '<section class="card s2c"><button type="button" class="s2ch s3fold" data-act="s3:toggle" data-v="chkans" aria-expanded="' + !!u.open.chkans + '"><h2>Xem câu trả lời · ' + T.CHECK.length + '</h2>' + ic(u.open.chkans ? 'chevd' : 'chev', 16) + '</button>' + (u.open.chkans ? '<div class="s2cb">' + ans + '</div>' : '') + '</section>');
  }

  // ═══ F6 · Lỗi sai ═══
  function mistakes(q) {
    var list = q.empty ? [] : T.MISTAKES.map(function (m, i) { return Object.assign({ i: i }, m); }).filter(function (m) { return !st().fixed[m.i]; });
    var back = '<a class="lnk s3back" href="#/ielts/grammar">' + ic('chevl', 16) + 'Ngữ pháp</a>';
    if (!list.length) return page('Lỗi sai của tôi', '', back + empty('Chưa có lỗi sai nào', '<a class="btn out" href="#/ielts/grammar">Về Ngữ pháp</a>'));
    var pg = more(list, 'mist');
    var groups = {}; pg.items.forEach(function (m) { var g = m.tp + ' › ' + m.lesson; (groups[g] = groups[g] || []).push(m); });
    var html = Object.keys(groups).map(function (g) {
      return '<div class="s3row"><h3 class="s3gh">' + g + '</h3><a class="btn out sm" href="#/ielts/grammar/mistakes/practice">Luyện ' + groups[g].length + ' câu</a></div>' + groups[g].map(function (m) {
        return '<article class="card s3mist"><span class="hint">' + T.KIND[m.k] + (m.times > 1 ? ' · sai ' + m.times + ' lần' : '') + '</span><p class="s3q">' + esc(m.q) + '</p><p><span class="hint">Bạn trả lời</span><s class="s3bad">' + esc(m.you) + '</s></p><p><span class="hint">Đáp án đúng</span><b class="s3good">' + esc(m.a) + '</b></p><p class="desc">' + esc(m.ex) + '</p></article>';
      }).join('');
    }).join('');
    return page('Lỗi sai của tôi', '', back + '<section class="card s3prac"><div><b>' + list.length + ' câu vẫn còn sai</b></div><a class="btn pri" href="#/ielts/grammar/mistakes/practice">Luyện các câu này (' + list.length + ')</a></section>' + html + pg.bar);
  }

  // ═══ F7 · Chính tả ═══
  function dictList() {
    var list = T.DICT.filter(function (d) { return (u.dlv || 'all') === 'all' || d.lv === u.dlv; }).filter(function (d) { return (u.dtp || 'all') === 'all' || d.tp === u.dtp; });
    var tp = chips([['all', 'Tất cả chủ đề']].concat(T.TOPICS.map(function (t) { return [t, t]; })), u.dtp || 'all', 'dtp', 'Chủ đề');
    var pg = all(list);
    var cards = pg.items.map(function (d) {
      var prog = st().dict[d.id], at = prog ? prog.at : d.done, started = at > 0 && at < d.n;
      return '<article class="card s3deck"><div class="s3wh"><b>' + d.name + '</b>' + chip(d.lv, 'new') + '</div><span class="hint">' + d.n + ' câu · ' + Math.floor(d.dur / 60) + ':' + ('0' + d.dur % 60).slice(-2) + ' · ' + d.tp + '</span><span class="hint">Chép câu · Điền từ</span>' +
        bar3(at, 0, d.n) + '<span class="hint">' + at + '/' + d.n + ' câu' + (d.last ? ' · lần trước ' + d.last + '%' : '') + '</span>' +
        '<div class="s2pa"><a class="btn ' + (started ? 'pri' : 'out') + ' sm" href="#/ielts/dictation/' + d.id + '?mode=full">' + (started ? 'Tiếp tục' : 'Bắt đầu') + '</a></div></article>';
    }).join('');
    return page('Chính tả', '', actSeg([['all', 'Tất cả cấp'], ['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1']], u.dlv || 'all', 'dlv') + tp + (cards ? '<div class="s2grid3">' + cards + '</div>' + pg.bar : empty('Không có bài nào khớp bộ lọc')));
  }
  function words(s) { return s.split(' '); }
  function bare(w) { return w.replace(/[^\w']/g, ''); }
  function dnorm(w) { w = bare(w).toLowerCase(); return T.NUM[w] || w; }
  function dictRun(id, q) {
    var d = T.DICT.filter(function (x) { return x.id === id; })[0] || T.DICT[0];
    var mode = q.mode === 'blanks' ? 'blanks' : 'full';
    var start = (st().dict[d.id] && st().dict[d.id].at) || d.done || 0;
    if (!u.dt || u.dt.id !== d.id || u.dt.mode !== mode) u.dt = { id: d.id, mode: mode, i: Math.min(start, 7), vals: {}, hints: 0, totalHints: 0, graded: null, xp: 0, right: 0, all: 0, wrong: [], playing: false };
    if (!u.dspeed || u.dspeed.id !== d.id) u.dspeed = { id: d.id, v: '1' }; // mở bài khác → về 1×
    var t = u.dt;
    var hdr = '<header class="s2th s3th"><a class="s2x" href="#/ielts/dictation">' + ic('chevl', 18) + '<span>Danh sách</span></a><span class="s2tt">' + d.name + '</span><span class="s3sp"></span>' +
      '<span class="pickwrap s3dset"><button type="button" class="ibtn" data-act="s3:dset" aria-haspopup="dialog" aria-expanded="' + !!u.dsetOpen + '" aria-label="Cài đặt">' + ic('sliders', 18) + '</button>' + setPop()  + '</span>' + seg([['full', 'Chép câu'], ['blanks', 'Điền từ']], mode, function (i, o) { return '<a role="radio" aria-checked="' + o + '" class="segb ' + (o ? 'on' : '') + '" href="#/ielts/dictation/' + d.id + '?mode=' + i[0] + '">' + i[1] + '</a>'; }) + '</header>';
    if (q.done || t.i >= T.SENT.length) return '<div class="s2take">' + hdr + '<div class="s3scroll">' + dictDone(d, q.done ? { acc: 88, hints: 2, xp: 66, wrong: ['ingredients', 'discount', 'basket'] } : { acc: t.all ? Math.round(t.right / t.all * 100) : 0, hints: t.totalHints, xp: t.xp, wrong: t.wrong }) + '</div></div>';
    var S = T.SENT[t.i], ws = words(S.s);
    var player = q.audio === 'err' && !t.retried
      ? '<div class="s3fb bad" role="alert"><b>Không phát được âm thanh</b><div class="s3acts"><button type="button" class="btn out sm" data-act="s3:dretry">Thử lại</button><button type="button" class="btn ghost sm" data-act="s3:dshow">Xem câu</button></div>' + (t.show ? '<p>' + esc(S.s) + '</p>' : '') + '</div>'
      : '<div class="s3player"><button type="button" class="btn pri s3play" id="s3play" data-plays="' + (t.plays || 0) + '" data-act="s3:dplay" aria-label="' + (t.playing ? 'Dừng' : 'Phát') + '">' + playLabel(t.playing) + '</button></div>';
    var gr = t.graded, boxes = ws.map(function (w, j) {
      var blank = mode === 'full' || S.k.indexOf(j) >= 0, b = bare(w), punct = w.slice(b.length);
      if (!blank) return '<span class="s3dw">' + esc(w) + '</span>';
      var cls = gr ? (gr[j] ? ' ok' : ' bad') : '';
      return '<span class="s3dbox"><input class="inp s3din' + cls + '" data-s3d="' + j + '" style="width:' + Math.max(3, b.length + 1) + 'ch" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Từ ' + (j + 1) + '" value="' + esc(t.vals[j] || '') + '"' + (gr ? ' readonly' : '') + '>' + (punct ? '<span class="s3dw">' + punct + '</span>' : '') +
        (gr && !gr[j] ? '<small class="s3dans">' + esc(b) + '</small>' : '') + '</span>';
    }).join('');
    var blanks = ws.filter(function (w, j) { return mode === 'full' || S.k.indexOf(j) >= 0; }).length, filled = Object.keys(t.vals).filter(function (k) { return t.vals[k]; }).length;
    var foot = gr ? '<div class="s3fb ' + (gr.allOk ? 'ok' : 'bad') + '"><b>' + esc(S.s) + '</b><p>' + esc(S.vi) + '</p><p class="hint">Đúng ' + gr.right + '/' + gr.n + ' từ · +' + gr.xp + ' XP' + (gr.allOk ? '' : ' · sửa ô đỏ rồi chấm lại được, điểm tính lần đầu') + '</p>' +
        '<div class="s3acts">' + (gr.allOk ? '' : '<button type="button" class="btn out" data-act="s3:dfix">Sửa lại</button>') + '<button type="button" class="btn pri" data-act="s3:dnext" id="s3next">' + (t.i >= 7 ? 'Xem tổng kết' : 'Câu tiếp') + '</button></div></div>'
      : '<div class="s3row"><span class="hint" id="s3filled">Đã điền ' + filled + '/' + blanks + ' từ</span><span class="s2pa"><button type="button" class="btn out" data-act="s3:dhint">Gợi ý</button><button type="button" class="btn pri" data-act="s3:dcheck">Chấm</button></span></div>';
    return '<div class="s2take">' + hdr + sentNav(t, d) + '<div class="s3center"><div class="card s3card s3dict">' + player + '<div class="s3dline">' + boxes + '</div>' + foot +
      '<p class="hint s3keys"><span><kbd>Space</kbd> ô sau</span><span><kbd>Alt+K</kbd> phát/dừng</span><span><kbd>Enter</kbd> chấm</span></p></div></div></div>';
  }
  function dictDone(d, r) {
    return '<div class="card s3done"><h2>Tổng kết · ' + d.name + '</h2><div class="s3stats"><div><b>' + r.acc + '%</b><span class="hint">Độ chính xác</span></div><div><b>' + r.hints + '</b><span class="hint">Gợi ý đã dùng</span></div><div><b>+' + r.xp + '</b><span class="hint">XP</span></div></div>' +
      (r.wrong.length ? '<div class="s3pv"><b>Từ sai</b><p>' + r.wrong.map(esc).join(', ') + '</p><button type="button" class="btn out sm" data-act="s3:dsavewrong">Lưu từ sai vào Từ của tôi</button></div>' : '<p>Không sai từ nào.</p>') +
      '<div class="s3acts"><button type="button" class="btn out" data-act="s3:dredo">Làm lại</button><a class="btn pri" href="#/ielts/dictation/d2?mode=full">Bài tiếp</a></div></div>';
  }
  function dictGrade() {
    var t = u.dt, S = T.SENT[t.i], ws = words(S.s), res = {}, right = 0, n = 0;
    ws.forEach(function (w, j) { if (t.mode === 'full' || S.k.indexOf(j) >= 0) { n++; var ok = dnorm(t.vals[j] || '') === dnorm(w); res[j] = ok; if (ok) right++; else if (!t.firstDone && t.wrong.indexOf(bare(w).toLowerCase()) < 0) t.wrong.push(bare(w).toLowerCase()); } });
    var xp = Math.round(10 * (right / n) * Math.max(0, 1 - 0.15 * t.hints) + 1e-9);
    if (!t.firstDone) { t.xp += xp; t.right += right; t.all += n; t.firstDone = { xp: xp }; }
    res.right = right; res.n = n; res.allOk = right === n; res.xp = t.firstDone.xp;
    t.graded = res;
  }
  var SPEEDS = ['0.5', '0.75', '1', '1.25', '1.5', '1.75', '2', '2.25', '2.5', '2.75', '3'];
  var REPLAYS = [['0', 'Không']].concat([1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return [String(n), n + ' lần']; }), [['inf', 'Liên tục']]);
  var GAPS = [['0.5', '0.5 giây'], ['1', '1 giây'], ['2', '2 giây'], ['3', '3 giây']];
  function playLabel(on) { return ic(on ? 'pause' : 'play', 18) + (on ? 'Dừng' : 'Phát'); }
  function dset() { return st().dictSet || (st().dictSet = { replay: '0', gap: '0.5' }); }
  // ── Ô chọn thả xuống dùng chung (tốc độ, cỡ trang…) ──
  // Máy tính/tablet: danh sách ngay dưới nút. Điện thoại: hộp thoại giữa màn (overlay). Esc / bấm ra ngoài → đóng.
  var DD = {};
  // Dùng đúng class của ô chọn S1 (.pickwrap/.pick/.plist/.po trong app.css), không thêm CSS riêng
  function ddList(key, kind) {
    var c = DD[key];
    return '<div class="plist ' + kind + '" role="listbox" aria-label="' + esc(c.label) + '">' + c.opts.map(function (o) {
      var on = o[0] === c.cur;
      return '<button type="button" role="option" aria-selected="' + on + '" class="po' + (on ? ' on' : '') + '" data-act="s3:ddpick" data-k="' + key + '" data-v="' + o[0] + '"><span class="pl">' + o[1] + '</span>' + (on ? ic('check', 18) : '') + '</button>';
    }).join('') + '</div>';
  }
  function dropdown(key, label, opts, cur, onPick, cls) {
    DD[key] = { label: label, opts: opts, cur: cur, pick: onPick };
    var shown = (opts.filter(function (o) { return o[0] === cur; })[0] || opts[0])[1];
    return '<span class="pickwrap s3dd ' + (cls || '') + '"><button type="button" class="pick" data-act="s3:ddopen" data-k="' + key + '" aria-haspopup="listbox" aria-expanded="' + (u.dd === key) + '" aria-label="' + esc(label) + ': ' + shown + '"><span class="pv">' + shown + '</span>' + ic('chevd', 16) + '</button>' +
      (u.dd === key && !A.isPhone() ? ddList(key, 'drop') : '') + '</span>';
  }
  function speedPicker() {
    return dropdown('speed', 'Tốc độ', SPEEDS.map(function (v) { return [v, v + '×']; }), u.dspeed.v, function (v) { u.dspeed.v = v; }, 's3setdd');
  }
  function setPlaying(on) {
    var t = u.dt; if (!t) return; t.playing = on;
    var b = A.frame.querySelector('#s3play'); if (b) { b.innerHTML = playLabel(on); b.setAttribute('aria-label', on ? 'Dừng' : 'Phát'); b.dataset.plays = t.plays || 0; }
  }
  function stopPlay() { var t = u.dt; if (!t) return; clearTimeout(t.timer); t.left = 0; try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* bỏ qua */ } setPlaying(false); }
  // Phát câu hiện tại; xong thì tự phát lại theo Cài đặt (nghỉ giữa các lần)
  function playSentence() {
    var t = u.dt; if (!t || t.i >= T.SENT.length) return;
    stopPlay();
    var c = dset(); t.left = c.replay === 'inf' ? Infinity : +c.replay;
    var once = function () {
      var text = T.SENT[t.i].s, rate = +u.dspeed.v;
      t.plays = (t.plays || 0) + 1; speak(text, rate); setPlaying(true);
      t.timer = setTimeout(function () {
        if (t.left > 0) { t.left--; t.timer = setTimeout(once, +c.gap * 1000); }
        else setPlaying(false);
      }, Math.max(800, words(text).length * 380 / rate));
    };
    once();
  }
  // Thanh chuyển câu: ‹ 1 2 … 8 ›, câu hiện tại nổi bật, câu đã làm có dấu
  function sentNav(t, d) {
    var n = T.SENT.length, reached = (st().dict[d.id] || {}).at || 0, b = '';
    for (var k = 0; k < n; k++) {
      var cur = k === t.i;
      b += '<button type="button" class="s3sn' + (cur ? ' on' : k < reached ? ' done' : '') + '" data-act="s3:dgo" data-v="' + k + '"' + (cur ? ' aria-current="step"' : '') + ' aria-label="Câu ' + (k + 1) + (k < reached && !cur ? ' (đã làm)' : '') + '">' + (k + 1) + '</button>';
    }
    return '<nav class="s3snav" aria-label="Chuyển câu"><span class="s2cnt">Câu ' + (t.i + 1) + '/' + n + '</span>' +
      '<button type="button" class="ibtn" data-act="s3:dgo" data-v="' + (t.i - 1) + '"' + (t.i === 0 ? ' disabled' : '') + ' aria-label="Câu trước">' + ic('chevl', 18) + '</button>' +
      '<span class="s3snl">' + b + '</span>' +
      '<button type="button" class="ibtn" data-act="s3:dgo" data-v="' + (t.i + 1) + '"' + (t.i >= n - 1 ? ' disabled' : '') + ' aria-label="Câu sau">' + ic('chev', 18) + '</button></nav>';
  }
  function setPop() {
    if (!u.dsetOpen) return '';
    var c = dset();
    var row = function (label, key, items, cur, set, dis) {
      return '<div class="s3setrow' + (dis ? ' dis' : '') + '"><span class="name">' + label + '</span>' + dropdown(key, label, items, cur, set, 's3setdd') + '</div>';
    };
    return '<div class="card s3pop" role="dialog" aria-label="Cài đặt">' +
      '<div class="s3setrow"><span class="name">Tốc độ</span>' + speedPicker() + '</div>' +
      row('Tự phát lại', 'dreplay', REPLAYS, c.replay, function (v) { c.replay = v; A.save(); }) +
      row('Nghỉ giữa các lần', 'dgap', GAPS, c.gap, function (v) { c.gap = v; A.save(); }, c.replay === '0') + '</div>';
  }
  function speak(text, rate, lang) {
    try { var sy = window.speechSynthesis; if (!sy) return; sy.cancel(); var m = new SpeechSynthesisUtterance(text); m.lang = lang || 'en-GB'; m.rate = +rate || 1; sy.speak(m); } catch (e) { /* trình duyệt không hỗ trợ */ }
  }

  // ═══ Hộp thoại (overlay) ═══
  function overlay(api) {
    A = api; var r = A.parse(), q = r.q, p = r.parts;
    if (p[0] !== 'ielts') return '';
    if (u.dd && DD[u.dd] && A.isPhone()) return dlg(DD[u.dd].label, ddList(u.dd, 'sheetlist'));
    if (p[1] === 'vocab' && q.srs === 'set') return srsSetDlg();
    if (p[1] === 'vocab' && q.srs === 'help') return srsHelpDlg();
    if (p[1] === 'vocab' && q.add) return addDlg(q.add);
    if (p[1] === 'vocab' && q.edit) {
      var m = mine(q.edit); if (!m) return '';
      var i = info(m);
      return dlg('Sửa nghĩa', '<div class="s3dlgb"><b class="s3big">' + esc(i.w) + '</b>' + (m.lib ? '<p class="hint">Nghĩa thư viện: ' + esc(lib(m.lib).vi) + '. Nghĩa bạn sửa chỉ dùng cho bạn.</p>' : '') +
        '<input class="inp full" data-s3in="editm" value="' + esc(i.vi || '') + '" aria-label="Nghĩa tiếng Việt" placeholder="Nghĩa tiếng Việt"><div class="s2dact"><button type="button" class="btn out" data-act="s3:close">Huỷ</button><button type="button" class="btn pri" data-act="s3:editsave" data-v="' + m.id + '">Lưu</button></div></div>');
    }
    if (p[1] === 'vocab' && q.del) {
      var md = mine(q.del); if (!md) return '';
      return dlg('Xoá từ?', '<div class="s3dlgb"><p>Xoá <b>' + esc(info(md).w) + '</b> khỏi Từ của tôi? Tiến độ ôn của từ này sẽ mất.</p><div class="s2dact"><button type="button" class="btn out" data-act="s3:close">Huỷ</button><button type="button" class="btn dng" data-act="s3:delyes" data-v="' + md.id + '">Xoá</button></div></div>');
    }
    if (p[1] === 'vocab' && q.rewrite) {
      var idea = null; T.IDEAS.forEach(function (t) { t.items.forEach(function (x) { if (x.id === q.rewrite) idea = x; }); });
      if (!idea) return '';
      return dlg('Viết lại theo ý tôi', '<div class="s3dlgb"><p class="hint">Sửa luận điểm theo cách bạn nghĩ, rồi lưu vào Kho ý.</p><textarea class="inp s3ta" maxlength="600" data-s3in="rewrite" aria-label="Ý của tôi">' + esc(idea.claim) + '</textarea><div class="s2dact"><button type="button" class="btn out" data-act="s3:close">Huỷ</button><button type="button" class="btn pri" data-act="s3:rewritesave">Lưu vào Kho ý</button></div></div>');
    }
    return '';
  }

  // ═══ Thao tác ═══
  function act(a, el, api) {
    A = api; var v = el.dataset.v, k = el.dataset.k, r = A.parse(), q = r.q, S3 = st();
    switch (a) {
      case 'close': u.add = null; if (u.dd || u.dsetOpen) { u.dd = null; u.dsetOpen = false; return A.render(); } return closeDlg();
      case 'more': u.shown += STEP; return A.render();
      // Thư viện
      case 'search': u.q = el.value; u.qFrom = q.q; return A.render();
      case 'fopen': u.fopen = !(u.fopen || u.lv !== 'all' || u.topic !== 'all'); return A.render();
      case 'gf': u.gf = !u.gf; return A.render();
      case 'gtier': u.gtier = u.gtier === +v ? -1 : +v; return A.render();
      case 'vmenu': u.vmenu = !u.vmenu; return A.render();
      case 'topic': u.topic = v; return A.render();
      case 'lv': u.lv = v; return A.render();
      case 'clearf': u.q = ''; u.lv = 'all'; u.topic = 'all'; u.src = 'all'; u.kind = 'all'; u.group = null; if (q.q) return A.go('/ielts/vocab' + (q.tab ? '?tab=' + q.tab : '')); return A.render();
      case 'save': {
        var sid = S3.saved[v];
        if (sid) { S3.mine = S3.mine.filter(function (m) { return m.id !== sid; }); delete S3.saved[v]; A.save(); A.render(); return A.toast('Đã bỏ lưu'); }
        var nid = 'n' + Date.now(); S3.mine.unshift({ id: nid, lib: v, kind: 'word', src: 'library', srcTitle: 'Thư viện', due: null }); S3.saved[v] = nid; A.save(); A.render(); return A.toast('Đã lưu vào Từ của tôi');
      }
      case 'savecol': S3.savedColloc[v] = !S3.savedColloc[v]; A.save(); A.render(); return A.toast(S3.savedColloc[v] ? 'Đã lưu vào Từ của tôi' : 'Đã bỏ lưu');
      case 'say': return speak(v, 1, k === 'US' ? 'en-US' : 'en-GB');
      case 'learn10': case 'rand10': {
        u.vmenu = false;
        var pick = (a === 'rand10' ? libFiltered().filter(function (w) { return !S3.saved[w.id]; }).sort(function () { return 0.5 - Math.random(); }) : libFiltered()).slice(0, 10);
        pick.forEach(function (w) { if (!S3.saved[w.id]) { var id = 'n' + w.id; S3.mine.unshift({ id: id, lib: w.id, kind: 'word', src: 'library', srcTitle: 'Thư viện', due: null }); S3.saved[w.id] = id; } });
        A.save(); A.toast('Đã lưu ' + pick.length + ' từ, bắt đầu học'); u.sess = null; return A.go('/ielts/vocab/review?kind=new');
      }
      case 'decklv': u.deckLv = v; return A.render();
      case 'deckview': u.lv = k; u.topic = v; return A.go('/ielts/vocab');
      case 'pht': u.phT = v; return A.render();
      case 'phby': u.phBy = v; return A.render();
      case 'phuse': u.phUse = v; return A.render();
      case 'ideakind': u.ideaKind = v; return A.render();
      case 'ideasave': {
        var ta = A.frame.querySelector('[data-s3in="idea"]'); if (!ta || !ta.value.trim()) return A.toast('Viết ý trước khi lưu');
        S3.myIdeas.unshift(ta.value.trim()); A.save(); A.render(); return A.toast('Đã lưu vào Kho ý');
      }
      case 'rewritesave': { var rw = A.frame.querySelector('[data-s3in="rewrite"]'); S3.myIdeas.unshift(rw.value.trim()); A.save(); A.toast('Đã lưu vào Kho ý'); return A.go('/ielts/vocab?tab=ideas'); }
      // Từ của tôi
      case 'src': u.src = v; u.group = null; return A.render();
      case 'kind': u.kind = v; return A.render();
      case 'group': u.group = u.group === v ? null : v; return A.render();
      case 'lookup': {
        var w = (A.frame.querySelector('[data-s3in="addw"]').value || '').trim().toLowerCase(); if (!w) return A.toast('Nhập từ trước');
        var L = T.WORDS.filter(function (x) { return x.w === w; })[0];
        u.add = { mode: 'one', w: w, found: L || null, missing: !L }; return A.render();
      }
      case 'ailookup': {
        if (!(A.S.ai && A.S.ai.used < A.S.ai.limit)) return A.toast('AI chưa sẵn sàng — nhập nghĩa tay');
        u.add.m = u.add.w === 'sustainable' ? 'bền vững' : 'nghĩa do AI gợi ý (mẫu)'; A.render(); return A.toast('AI đã gợi ý nghĩa, kiểm tra trước khi lưu');
      }
      case 'addsave': {
        var ad = u.add, mi = A.frame.querySelector('[data-s3in="addm"]'), mm = mi ? mi.value.trim() : null;
        if (S3.mine.some(function (m) { return info(m).w === ad.w; })) { A.toast('Đã có trong Từ của tôi, đã thêm câu ngữ cảnh'); u.add = null; return closeDlg(); }
        var item = ad.found ? { id: 'n' + Date.now(), lib: ad.found.id, kind: 'word', src: 'manual', srcTitle: 'Tự thêm', due: null } : { id: 'n' + Date.now(), text: ad.w, m: mm || null, kind: ad.w.indexOf(' ') > 0 ? 'collocation' : 'word', src: 'manual', srcTitle: 'Tự thêm', due: null };
        S3.mine.unshift(item); if (ad.found) S3.saved[ad.found.id] = item.id; A.save(); u.add = null; A.toast(item.lib || item.m ? 'Đã lưu vào Từ của tôi' : 'Đã lưu · thiếu nghĩa, chưa vào phiên học'); return closeDlg();
      }
      case 'preview': { var txt = A.frame.querySelector('[data-s3in="addlist"]').value; u.add = { mode: 'list', text: txt, prev: parseLines(txt.split('\n')) }; return A.render(); }
      case 'file': {
        var f = T.FILES[v];
        if (f.count > 500) { u.add = { mode: 'file', file: v, err: 'Tối đa 500 từ mỗi lần. File này có ' + f.count + ' dòng.' }; return A.render(); }
        u.add = { mode: 'file', file: v, prev: parseLines(f.lines) }; return A.render();
      }
      case 'listsave': {
        var pv = u.add.prev, n = 0;
        pv.lib.concat(pv.none).forEach(function (w) { var L2 = T.WORDS.filter(function (x) { return x.w === w; })[0]; var it = L2 ? { id: 'n' + w, lib: L2.id, kind: 'word', src: 'import', srcTitle: 'Tự thêm', due: null } : { id: 'n' + w, text: w, m: null, kind: 'word', src: 'import', srcTitle: 'Tự thêm', due: null }; S3.mine.unshift(it); if (L2) S3.saved[L2.id] = it.id; n++; });
        A.save(); u.add = null; A.toast('Đã lưu ' + n + ' từ'); return closeDlg();
      }
      case 'editsave': { var me = mine(v), val = A.frame.querySelector('[data-s3in="editm"]').value.trim(); me.m = val || null; A.save(); A.toast('Đã lưu nghĩa'); return closeDlg(); }
      case 'delyes': { var md = mine(v); S3.mine = S3.mine.filter(function (m) { return m.id !== v; }); if (md && md.lib) delete S3.saved[md.lib]; A.save(); A.toast('Đã xoá ' + info(md).w); return closeDlg(); }
      // Cài đặt ôn tập
      case 'srsmode': S3.srs.mode = v; if (v === 'recog') S3.srs.ex = S3.srs.ex.filter(function (x) { return x === 'flip' || x === 'mc'; }); A.save(); return A.render();
      case 'srssize': S3.srs.size = +v; A.save(); return A.render();
      case 'srsex': { var arr = S3.srs.ex, ix = arr.indexOf(el.value); if (el.checked && ix < 0) arr.push(el.value); if (!el.checked && ix >= 0) arr.splice(ix, 1); A.save(); return A.render(); }
      // Phiên ôn
      case 'flip': u.sess.flip = true; return A.render();
      case 'rate': return answer(v !== 'again', { next: { again: 1, hard: 2, good: 4, easy: 9 }[v] });
      case 'mc': { var s = u.sess; s.pick = +v; return answer(+v === s.mc.right); }
      case 'hint': { var s2 = u.sess, w2 = info(mine(s2.items[s2.i].id)); s2.hint = Math.min(w2.w.length, (s2.hint || 0) + 2); s2.usedHint = true; s2.typed = (A.frame.querySelector('[data-s3in="type"]') || {}).value || ''; return A.render(); }
      case 'dunno': return answer(false);
      case 'typecheck': {
        var s3 = u.sess, w3 = info(mine(s3.items[s3.i].id)), tv = (A.frame.querySelector('[data-s3in="type"]').value || '').trim().toLowerCase();
        s3.typed = tv; var okT = tv === w3.w.toLowerCase() || w3.f.indexOf(tv) >= 0;
        return answer(okT, okT && s3.usedHint ? { hint: true, next: 1 } : null);
      }
      case 'sentcheck': {
        var s4 = u.sess, w4 = info(mine(s4.items[s4.i].id)), sv = (A.frame.querySelector('[data-s3in="sent"]').value || '').trim(); s4.sent = sv;
        if (sv.split(/\s+/).length < 3) return A.toast('Viết 1 câu đủ ý trước khi chấm');
        var used = sv.toLowerCase().indexOf(w4.w.split(' ')[0].toLowerCase()) >= 0;
        return answer(used, used ? { msg: 'AI: câu dùng đúng từ, không lỗi ngữ pháp.' } : { msg: 'AI: câu chưa dùng "' + w4.w + '".' });
      }
      case 'next': { var s5 = u.sess; s5.i++; s5.fb = null; s5.flip = false; s5.mc = null; s5.pick = null; s5.hint = 0; s5.usedHint = false; s5.typed = ''; s5.sent = ''; A.render(); return focusSoon('[data-s3in]'); }
      case 'again': u.sess = null; return A.go('/ielts/vocab/review');
      case 'sessexit': if (u.sess && u.sess.answered) A.toast('Đã lưu phần đã làm'); u.sess = null; return;
      // Ngữ pháp
      case 'gskill': u.gskill = v; return A.render();
      case 'lang': S3.lang = v; A.save(); return A.render();
      case 'mysent': {
        var ms = (A.frame.querySelector('[data-s3in="mysent"]').value || '').trim(); if (!ms) return A.toast('Viết 1 câu trước khi chấm');
        u.lessonAns = /\b(he|she|it)\s+\w+[^s]\b/i.test(ms) && !/\b(he|she|it)\s+(is|has|does|can|will|was)\b/i.test(ms) ? { ok: false, title: 'Có 1 lỗi', msg: 'Ngôi thứ ba số ít cần thêm -s vào động từ.' } : { ok: true, title: 'Không có lỗi', msg: 'Câu đúng ngữ pháp.' };
        return A.render();
      }
      case 'gpick': u.gp.val = v; return A.render();
      case 'gok': u.gp.val = '__ok__'; return act('gcheck', el, api);
      case 'gcheck': {
        var g = u.gp, items = practiceItems(A.parse().parts[2] === 'mistakes' ? 'mist' : 'x'), it2 = items[g.i];
        if (it2.k !== 'pick' && g.val !== '__ok__') g.val = (A.frame.querySelector('[data-s3in="gp"]') || {}).value || '';
        if (!g.val) return A.toast(it2.k === 'pick' ? 'Chọn 1 đáp án' : 'Nhập câu trả lời');
        var res = grade(it2, g.val);
        if (res.typo && !g.typoUsed) { g.typoUsed = true; g.fb = { typo: true }; return A.render(); }
        var key = r.path + ':' + g.i, first = res.ok && !S3.gdone[key];
        if (res.ok) { g.right[g.i] = true; if (first) { S3.gdone[key] = 1; A.S.xp += 10; } if (it2.mistake != null) S3.fixed[it2.mistake] = 1; }
        A.save(); g.fb = { ok: res.ok, final: true, xp: first }; A.render(); return focusSoon('#s3next');
      }
      case 'gpgo': { var g3 = u.gp, to = +v; if (!(to >= 0) || to > (g3.max || 0) || to === g3.i) return; g3.i = to; g3.fb = null; g3.val = ''; g3.typoUsed = false; A.render(); return focusSoon('[data-s3in="gp"]'); }
      case 'gnext': { var g2 = u.gp; g2.i++; g2.max = Math.max(g2.max || 0, g2.i); g2.fb = null; g2.val = ''; g2.typoUsed = false; A.render(); return focusSoon('[data-s3in="gp"]'); }
      case 'gpexit': return A.toast('Đã lưu tiến độ');
      case 'toggle': u.open[v] = !u.open[v]; return A.render();
      case 'chkpick': u.chk.ans[u.chk.i] = +v; return A.render();
      case 'chknext': u.chk.i++; if (q.tierdone) return A.go('/ielts/grammar/check/result?id=c1'); return A.render();
      case 'chkreset': u.chk = null; return;
      // Chính tả
      case 'dlv': u.dlv = v; return A.render();
      case 'dtp': u.dtp = v; return A.render();
      case 'ddopen': u.dd = u.dd === k ? null : k; return A.render();
      case 'ddpick': DD[k].pick(v); u.dd = null; return A.render();
      case 'dset': u.dsetOpen = !u.dsetOpen; u.dd = null; return A.render();
      case 'dreplayset': dset().replay = v; A.save(); return A.render();
      case 'dgapset': dset().gap = v; A.save(); return A.render();
      case 'dplay': if (u.dt.playing) return stopPlay(); return playSentence();
      case 'dretry': u.dt.retried = true; return A.render();
      case 'dshow': u.dt.show = !u.dt.show; return A.render();
      case 'dhint': {
        var t2 = u.dt, S1 = T.SENT[t2.i], ws1 = words(S1.s), j = u.lastBox;
        if (j == null || !(t2.mode === 'full' || S1.k.indexOf(j) >= 0)) j = ws1.map(function (w, x) { return x; }).filter(function (x) { return (t2.mode === 'full' || S1.k.indexOf(x) >= 0) && !t2.vals[x]; })[0];
        if (j == null) return A.toast('Bấm vào 1 ô trước');
        t2.vals[j] = bare(ws1[j]).charAt(0); t2.hints++; t2.totalHints++; A.render(); return focusSoon('[data-s3d="' + j + '"]');
      }
      case 'dcheck': dictGrade(); A.render(); return focusSoon('#s3next');
      case 'dfix': { var t3 = u.dt; Object.keys(t3.graded).forEach(function (x) { if (t3.graded[x] === false) t3.vals[x] = ''; }); t3.graded = null; A.render(); return focusSoon('.s3din'); }
      case 'dnext': {
        stopPlay(); var t4 = u.dt; t4.i++; t4.vals = {}; t4.hints = 0; t4.graded = null; t4.firstDone = null; u.lastBox = null;
        S3.dict[t4.id] = { at: Math.min(t4.i, 8) }; A.save(); A.render(); return focusSoon('.s3din');
      }
      case 'dgo': {
        var gi = +v, t5 = u.dt; if (!(gi >= 0 && gi < T.SENT.length) || gi === t5.i) return;
        stopPlay(); t5.i = gi; t5.vals = {}; t5.hints = 0; t5.graded = null; t5.firstDone = null; u.lastBox = null;
        var pr = S3.dict[t5.id] || { at: 0 }; S3.dict[t5.id] = { at: Math.max(pr.at || 0, gi) }; A.save(); A.render(); return focusSoon('.s3din');
      }
      case 'dredo': S3.dict[u.dt.id] = { at: 0 }; A.save(); u.dt = null; return A.go(r.path + '?mode=full');
      case 'dsavewrong': A.toast('Đã lưu từ sai vào Từ của tôi'); return;
    }
  }

  // Gõ: ghi nhận ngay, không vẽ lại (giữ con trỏ)
  var fr = document.getElementById('frame');
  fr.addEventListener('input', function (ev) {
    var el = ev.target;
    if (!el.dataset) return;
    if (el.dataset.s3in === 'idea') { var c = document.getElementById('s3ideacnt'); if (c) c.textContent = el.value.length + '/600'; }
    if (el.dataset.s3in === 'gp' && u.gp) u.gp.val = el.value;
    if (el.dataset.s3d != null && u.dt) {
      u.dt.vals[el.dataset.s3d] = el.value.trim(); u.dt.left = 0;
      var f = document.getElementById('s3filled'); if (f) { var S = T.SENT[u.dt.i], tot = u.dt.mode === 'full' ? words(S.s).length : S.k.length; f.textContent = 'Đã điền ' + Object.keys(u.dt.vals).filter(function (k) { return u.dt.vals[k]; }).length + '/' + tot + ' từ'; }
    }
  });
  fr.addEventListener('focusin', function (ev) { if (ev.target.dataset && ev.target.dataset.s3d != null) u.lastBox = +ev.target.dataset.s3d; });
  fr.addEventListener('keydown', function (ev) {
    var p = A && A.parse().parts; if (!p) return;
    var t = ev.target, q = A.parse().q;
    if (q.srs || q.add || q.edit || q.del || q.rewrite) return;
    var click = function (sel) { var b = A.frame.querySelector(sel); if (b && !b.disabled) { ev.preventDefault(); b.click(); return true; } return false; };
    // Chính tả: Space = ô sau · Alt+K = phát/dừng · Enter = chấm
    if (p[1] === 'dictation' && p[2]) {
      if (ev.altKey && (ev.key === 'k' || ev.key === 'K')) return click('[data-act="s3:dplay"]');
      if (ev.key === 'Enter') return click('#s3next') || click('[data-act="s3:dcheck"]');
      if (ev.key === ' ' && t.dataset && t.dataset.s3d != null) {
        ev.preventDefault(); var boxes = Array.prototype.slice.call(A.frame.querySelectorAll('.s3din')), i = boxes.indexOf(t);
        if (boxes[i + 1]) boxes[i + 1].focus();
      }
      return;
    }
    // Phiên ôn: phím 1–4 chọn đáp án, Enter = kiểm tra / tiếp
    if (p[1] === 'vocab' && p[2] === 'review') {
      if (/^[1-4]$/.test(ev.key) && t.tagName !== 'INPUT' && t.tagName !== 'TEXTAREA') return click('[data-act="s3:mc"][data-v="' + (+ev.key - 1) + '"]');
      if (ev.key === 'Enter' && t.tagName !== 'TEXTAREA') return click('#s3next') || click('[data-act="s3:typecheck"]');
      return;
    }
    if (p[1] === 'grammar' && (p[4] === 'practice' || p[3] === 'practice') && ev.key === 'Enter') return click('#s3next') || click('[data-act="s3:gcheck"]');
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && (u.dd || u.dsetOpen)) { u.dd = null; u.dsetOpen = false; A.render(); }
  }, true);
  // Bấm ra ngoài danh sách tốc độ → đóng
  fr.addEventListener('click', function (ev) {
    if (u.dd && !A.isPhone() && !ev.target.closest('.s3dd')) { u.dd = null; A.render(); }
    else if (u.dsetOpen && !u.dd && !ev.target.closest('.s3dset')) { u.dsetOpen = false; A.render(); }
  });
  function after(api) {
    A = api;
    // Mở ô chọn → cuộn tới mục đang chọn
    var on = A.frame.querySelector('.plist .po.on');
    if (on && u.dd) { var l = on.parentNode; l.scrollTop = on.offsetTop - l.clientHeight / 2 + on.offsetHeight / 2; }
  }
  window.S3 = { route: route, overlay: overlay, act: act, after: after };
})();
