/* Danh sách dài (Q21): mockup bấm được của EP.list cho từng danh sách trong docs/specs/completeness.md §2, dữ liệu thật của repo.
   Route: #/kit/lists (mục lục) · #/kit/lists/<mã> (1 danh sách) · thêm ?state=loading|error|empty · ?moreerr=1 (lỗi khi "Xem thêm") · ?q= &page= &<khoá lọc>=.
   Danh sách nào ít mục thật hơn 21 (đề thi, đề Viết/Nói, mẫu bài…) thì nhân bản mục thật lên để thấy phân trang; dòng ghi chú trên đầu trang nói rõ.
   Dữ liệu của riêng người dùng (Từ của tôi, Lịch sử, Nhật ký lỗi, Nhận xét, Thông báo, Lỗi sai) là mẫu dựng từ tiêu đề/từ thật, xếp theo ngày gần đây. */
(function () {
  'use strict';
  var ID = 'lists', D = {}, busy = {}, failed = false;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var vn = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };

  // ── Tải dữ liệu thật (lười) ──
  function need(A, names) {
    var miss = names.filter(function (n) { return !D[n]; });
    if (!miss.length) return true;
    miss.forEach(function (n) {
      if (busy[n]) return; busy[n] = true;
      var p = n === 'vocab-all' ? A.loadData('vocab').then(function (m) {
        return Promise.all(m.parts.map(function (x) { return A.loadData(x); })).then(function (parts) {
          var all = { groups: [], entries: {} };
          parts.forEach(function (x) { all.groups = all.groups.concat(x.groups); Object.assign(all.entries, x.entries); });
          return all;
        });
      }) : A.loadData(n);
      p.then(function (d) { D[n] = d; delete busy[n]; A.render(); }, function () { delete busy[n]; failed = true; A.render(); });
    });
    return false;
  }
  var NEEDS = {
    groups: ['vocab-all'], roots: ['vocab'], words: ['vocab-all'], mine: ['vocab-all'], colloc: ['vocab'], phrasal: ['vocab'],
    mistakes: ['grammar'], grammar: ['grammar'], dictation: ['dictation'], shadowing: ['dictation'],
    tests: ['tests'], history: ['tests'], writing: ['writing'], speaking: ['speaking'], feedback: ['writing', 'speaking'], errors: ['writing', 'speaking'],
    samples: ['writing', 'speaking'], notifications: ['tests'], sounds: []
  };

  // ── Hàm dựng ──
  function dayAgo(A, i) { var d = new Date(A.engine.today() + 'T00:00:00'); d.setDate(d.getDate() - i); return d.toISOString().slice(0, 10); }
  function dm(s) { return s.slice(8, 10) + '/' + s.slice(5, 7); }
  function rep(arr, n, label) { var out = []; for (var i = 0; i < n; i++) { var x = Object.assign({}, arr[i % arr.length]); x._i = i; x.lap = Math.floor(i / arr.length) + 1; x.label = label ? label(x, i) : x.title; out.push(x); } return out; }
  function opts(items, key, labels, all) { var seen = {}; items.forEach(function (x) { seen[x[key]] = 1; }); return [['all', all || 'Tất cả']].concat(Object.keys(seen).sort().map(function (k) { return [k, labels && labels[k] || k]; })); }
  function card(o) {
    return '<article class="card ls-card"><div class="ls-ck"><span class="ls-kick">' + esc(o.kick || '') + '</span>' + (o.chip ? '<span class="chip ' + (o.chip[1] || '') + '">' + esc(o.chip[0]) + '</span>' : '') + '</div>' +
      '<b class="ls-ct">' + (o.href ? '<a href="' + o.href + '">' + esc(o.title) + '</a>' : esc(o.title)) + '</b>' + (o.sub ? '<p class="ls-cs">' + esc(o.sub) + '</p>' : '') +
      '<div class="ls-cf"><span class="ls-meta">' + (o.meta || []).map(function (m) { return '<span>' + esc(m) + '</span>'; }).join('') + '</span>' + (o.btn ? '<a class="btn ' + (o.btn[2] || 'out') + ' sm" href="' + (o.btn[1] || '#') + '"><span>' + esc(o.btn[0]) + '</span></a>' : '') + '</div></article>';
  }
  function line(o) {
    return '<div class="card ls-row"><div class="ls-rm"><b>' + (o.href ? '<a href="' + o.href + '">' + esc(o.title) + '</a>' : esc(o.title)) + '</b>' + (o.sub ? '<small>' + esc(o.sub) + '</small>' : '') + '</div>' +
      '<div class="ls-rr">' + (o.tags || []).map(function (t) { return '<span class="chip ' + (t[1] || 'mut') + '">' + esc(t[0]) + '</span>'; }).join('') + (o.right || '') + '</div></div>';
  }
  var CEFR = [['all', 'Mọi cấp'], ['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1'], ['B2', 'B2'], ['C1', 'C1']];
  var cefrF = function (levels) { return { key: 'cefr', label: 'Cấp', options: CEFR.filter(function (o) { return o[0] === 'all' || levels.indexOf(o[0]) >= 0; }), test: function (it, v) { return it.cefr === v; } }; };
  var TYPE_VI = { topic: 'Chủ đề', root: 'Gốc từ', family: 'Họ từ', collocation: 'Collocation', synonym: 'Đồng nghĩa' };
  var TOPIC_VI = { family: 'Gia đình', shopping: 'Mua sắm', work: 'Công việc', environment: 'Môi trường', travel: 'Du lịch', education: 'Giáo dục', food: 'Thực phẩm', sports: 'Thể thao', society: 'Xã hội', health: 'Sức khoẻ', technology: 'Công nghệ', housing: 'Nhà ở', culture: 'Văn hoá', media: 'Truyền thông', crime: 'Tội phạm', transport: 'Giao thông', weather: 'Thời tiết', money: 'Tiền bạc', time: 'Thời gian', people: 'Con người', nature: 'Thiên nhiên' };
  var tVi = function (t) { return TOPIC_VI[t] || (t ? t.charAt(0).toUpperCase() + t.slice(1) : '—'); };
  var SOURCES = { library: 'Thư viện', deck: 'Bộ từ', group: 'Nhóm từ', reading: 'Đọc', listening: 'Nghe', writing: 'Viết', speaking: 'Nói', dictation: 'Chính tả', manual: 'Tự thêm' };
  var SKILL_VI = { listening: 'Nghe', reading: 'Đọc', writing: 'Viết', speaking: 'Nói' };
  var SK_CHIP = { listening: 'sk-l', reading: 'sk-r', writing: 'sk-w', speaking: 'sk-s' };
  var SOUNDS = [
    ['Nguyên âm đơn', 'iː see', 'ɪ sit', 'e bed', 'æ cat', 'ɑː car', 'ɒ hot', 'ɔː saw', 'ʊ put', 'uː blue', 'ʌ cup', 'ɜː bird', 'ə about'],
    ['Nguyên âm đôi', 'eɪ day', 'aɪ my', 'ɔɪ boy', 'əʊ go', 'aʊ now', 'ɪə here', 'eə hair', 'ʊə tour'],
    ['Phụ âm', 'p pen', 'b bad', 't tea', 'd dog', 'k cat', 'g go', 'tʃ chair', 'dʒ jam', 'f fish', 'v van', 'θ think', 'ð this', 's sun', 'z zoo', 'ʃ she', 'ʒ vision', 'h hat', 'm man', 'n no', 'ŋ sing', 'l leg', 'r red', 'j yes', 'w we']
  ];

  // ── Cấu hình từng danh sách: build(A) → cfg cho EP.list.view ──
  var LISTS = [
    { id: 'groups', code: 'L1', name: 'Nhóm từ', kind: 'page', size: 12, build: function (A) {
      var G = D['vocab-all'].groups, done = function (g) { return A.engine.progress.isDone('vocab_group', g.slug); };
      var topics = {}; G.forEach(function (g) { if (g.topic) topics[g.topic] = tVi(g.topic); });
      var items = G.map(function (g, i) { return { g: g, slug: g.slug, type: g.type, cefr: g.cefr, topic: g.topic || '', n: i, words: g.words.length }; });
      var rank = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4 }; items.sort(function (a, b) { return (rank[a.cefr] - rank[b.cefr]) || (a.n - b.n); });
      return { items: items, placeholder: 'Tìm nhóm hoặc từ trong nhóm', layout: 'grid', cls: 'ls-g3',
        text: function (it) { return it.g.title_vi + ' ' + it.g.title_en + ' ' + it.g.words.map(function (w) { return w.split(':')[0]; }).join(' '); },
        filters: [{ key: 'type', label: 'Loại', options: [['all', 'Tất cả']].concat(Object.keys(TYPE_VI).map(function (k) { return [k, TYPE_VI[k]]; })), test: function (it, v) { return it.type === v; } },
          cefrF(['A2', 'B1', 'B2']),
          { key: 'topic', label: 'Chủ đề', options: [['all', 'Mọi chủ đề']].concat(Object.keys(topics).sort().map(function (k) { return [k, topics[k]]; })), test: function (it, v) { return it.topic === v; } },
          { key: 'status', label: 'Trạng thái', options: [['all', 'Tất cả'], ['new', 'Chưa học'], ['done', 'Đã học']], test: function (it, v) { return (v === 'done') === done(it.g); } }],
        row: function (it) { var d = done(it.g); return card({ kick: TYPE_VI[it.type] || it.type, chip: d ? ['Đã học', 'ok'] : null, title: it.g.title_vi, sub: it.g.title_en, meta: [it.cefr, it.words + ' từ', it.g.minutes + ' phút'], href: '#/ielts/vocab/group/' + it.slug + '?step=hook', btn: [d ? 'Học lại' : 'Học', '#/ielts/vocab/group/' + it.slug + '?step=hook', d ? 'ghost' : 'out'] }); },
        empty: { title: 'Chưa có nhóm từ', icon: 'layers' } };
    } },
    { id: 'roots', code: 'L2', name: 'Gốc từ', kind: 'page', size: 12, build: function (A) {
      var done = function (r) { return r.groups.filter(function (s) { return A.engine.progress.isDone('vocab_group', s); }).length; };
      var items = D.vocab.roots.map(function (r) { return Object.assign({ nDone: done(r) }, r); }).sort(function (a, b) { return (a.cefr < b.cefr ? -1 : a.cefr > b.cefr ? 1 : 0) || (a.form < b.form ? -1 : 1); });
      return { items: items, placeholder: 'Tìm gốc, dạng khác hoặc nghĩa', layout: 'grid', cls: 'ls-g3',
        text: function (it) { return it.form + ' ' + (it.alt || '') + ' ' + it.meaning_vi; },
        filters: [cefrF(['B1', 'B2', 'C1']), { key: 'status', label: 'Trạng thái', options: [['all', 'Tất cả'], ['new', 'Chưa học'], ['doing', 'Đang học'], ['done', 'Đã học']], test: function (it, v) { var s = it.nDone === 0 ? 'new' : it.nDone >= it.groups.length ? 'done' : 'doing'; return s === v; } }],
        row: function (it) { return card({ kick: 'Gốc từ', chip: [it.cefr, ''], title: it.form + (it.alt ? ' / ' + it.alt : ''), sub: it.meaning_vi, meta: [it.groups.length + ' nhóm', it.nDone + '/' + it.groups.length + ' đã học'], href: '#/ielts/vocab/root/' + it.id, btn: ['Xem gốc', '#/ielts/vocab/root/' + it.id, 'out'] }); },
        empty: { title: 'Chưa có gốc từ', icon: 'layers' } };
    } },
    { id: 'words', code: 'L3', name: 'Thư viện từ', kind: 'more', size: 30, build: function () {
      var E = D['vocab-all'].entries, topicOf = {};
      D['vocab-all'].groups.forEach(function (g) { g.words.forEach(function (w) { if (!topicOf[w] && g.topic) topicOf[w] = g.topic; }); });
      var items = Object.keys(E).map(function (k) { var e = E[k]; return { id: k, lemma: e.lemma, pos: e.pos, cefr: e.cefr, ipa: e.ipa_uk, vi: (e.senses[0] || {}).meaning_vi || '', topic: topicOf[k] || '' }; })
        .sort(function (a, b) { return a.lemma < b.lemma ? -1 : a.lemma > b.lemma ? 1 : a.id < b.id ? -1 : 1; });
      var tp = {}; items.forEach(function (x) { if (x.topic) tp[x.topic] = tVi(x.topic); });
      return { items: items, placeholder: 'Tìm từ hoặc nghĩa (' + vn(items.length) + ' mục từ)', layout: 'grid', cls: 'ls-g4',
        text: function (it) { return it.lemma + ' ' + it.vi; },
        filters: [cefrF(['A1', 'A2', 'B1', 'B2', 'C1']), { key: 'topic', label: 'Chủ đề', options: [['all', 'Mọi chủ đề']].concat(Object.keys(tp).sort().map(function (k) { return [k, tp[k]]; })), test: function (it, v) { return it.topic === v; } }],
        row: function (it) { return '<a class="card ls-word" href="#/ielts/vocab/word/' + encodeURIComponent(it.id) + '"><span class="ls-w1"><b>' + esc(it.lemma) + '</b><span class="chip">' + esc(it.cefr) + '</span></span><small>' + esc(it.pos) + ' · ' + esc(it.ipa) + '</small><span class="ls-w2">' + esc(it.vi) + '</span></a>'; },
        empty: { title: 'Chưa có từ nào', icon: 'book' } };
    } },
    { id: 'mine', code: 'L4', name: 'Từ của tôi', kind: 'more', size: 30, demo: 'Mẫu: 150 từ rút từ thư viện thật, xếp theo ngày thêm.', build: function (A) {
      var E = D['vocab-all'].entries, keys = Object.keys(E), sk = Object.keys(SOURCES), kinds = ['word', 'word', 'word', 'collocation', 'phrasal'];
      var items = []; for (var i = 0; i < 150; i++) { var e = E[keys[(i * 47 + 5) % keys.length]]; items.push({ lemma: e.lemma, vi: (e.senses[0] || {}).meaning_vi || '', source: sk[i % sk.length], kind: kinds[i % kinds.length], added: dayAgo(A, i % 60), n: i }); }
      return { items: items, placeholder: 'Tìm từ hoặc nghĩa', layout: 'rows',
        text: function (it) { return it.lemma + ' ' + it.vi; },
        filters: [{ key: 'source', label: 'Nguồn', options: [['all', 'Tất cả']].concat(sk.map(function (k) { return [k, SOURCES[k]]; })), test: function (it, v) { return it.source === v; } },
          { key: 'kind', label: 'Loại', options: [['all', 'Tất cả'], ['word', 'Từ'], ['collocation', 'Collocation'], ['phrasal', 'Phrasal']], test: function (it, v) { return it.kind === v; } }],
        row: function (it) { return line({ title: it.lemma, sub: it.vi, tags: [[SOURCES[it.source], 'mut']], right: '<small class="ls-date">' + dm(it.added) + '</small>' }); },
        empty: { title: 'Chưa có từ nào', desc: 'Lưu từ khi đọc, nghe hoặc học nhóm để ôn ở đây.', icon: 'bookmark', action: '<a class="btn pri" href="#/ielts/vocab"><span>Học nhóm mới</span></a>' } };
    } },
    { id: 'colloc', code: 'L5', name: 'Collocations', kind: 'page', size: 10, build: function () {
      var items = D.vocab.collocations.map(function (c, i) { return Object.assign({ n: i }, c); }).sort(function (a, b) { return (a.topic < b.topic ? -1 : a.topic > b.topic ? 1 : 0) || (a.phrase < b.phrase ? -1 : 1); });
      var tp = {}; items.forEach(function (x) { tp[x.topic] = tVi(x.topic); });
      return { items: items, placeholder: 'Tìm cụm hoặc nghĩa', layout: 'rows',
        text: function (it) { return it.phrase + ' ' + it.meaning_vi; },
        filters: [{ key: 'topic', label: 'Chủ đề', options: [['all', 'Mọi chủ đề']].concat(Object.keys(tp).sort().map(function (k) { return [k, tp[k]]; })), test: function (it, v) { return it.topic === v; } }, cefrF(['A1', 'A2', 'B1', 'B2'])],
        row: function (it) { return line({ title: it.phrase, sub: it.meaning_vi + ' · ' + it.example, tags: [[tVi(it.topic), 'mut'], [it.cefr, '']] }); },
        empty: { title: 'Chưa có collocation', icon: 'book' } };
    } },
    { id: 'phrasal', code: 'L6', name: 'Phrasal verbs', kind: 'page', size: 10, build: function () {
      var items = D.vocab.phrasal.map(function (p) { return { phrase: p.phrase, type: p.type, register: p.register, topic: p.topic, band: p.band, vi: (p.senses[0] || {}).meaning_vi || '', ex: (p.senses[0] || {}).example || '' }; }).sort(function (a, b) { return a.phrase < b.phrase ? -1 : 1; });
      var TV = { separable: 'Tách được', inseparable: 'Không tách', intransitive: 'Không tân ngữ' }, RV = { writing_ok: 'Dùng được khi viết', speaking_only: 'Chỉ khi nói' };
      return { items: items, placeholder: 'Tìm cụm hoặc nghĩa', layout: 'rows',
        text: function (it) { return it.phrase + ' ' + it.vi; },
        filters: [{ key: 'type', label: 'Loại', options: [['all', 'Tất cả']].concat(Object.keys(TV).map(function (k) { return [k, TV[k]]; })), test: function (it, v) { return it.type === v; } },
          { key: 'use', label: 'Dùng', options: [['all', 'Tất cả']].concat(Object.keys(RV).map(function (k) { return [k, RV[k]]; })), test: function (it, v) { return it.register === v; } }],
        row: function (it) { return line({ title: it.phrase, sub: it.vi + ' · ' + it.ex, tags: [[TV[it.type], 'mut'], [RV[it.register], it.register === 'writing_ok' ? 'ok' : 'warn']] }); },
        empty: { title: 'Chưa có phrasal verb', icon: 'book' } };
    } },
    { id: 'mistakes', code: 'L7', name: 'Lỗi sai ngữ pháp', kind: 'more', size: 30, demo: 'Mẫu: 120 lỗi dựng từ 40 chủ điểm và 55 bài thật.', build: function (A) {
      var les = []; D.grammar.forEach(function (t) { t.topics.forEach(function (tp) { tp.lessons.forEach(function (l) { les.push({ topic: tp.slug, topicVi: tp.nameVi, lesson: l }); }); }); });
      var items = []; for (var i = 0; i < 120; i++) { var x = les[(i * 7 + 3) % les.length]; items.push({ topic: x.topic, topicVi: x.topicVi, title: x.lesson.nameEn, focus: x.lesson.focus, when: dayAgo(A, i % 45), n: i }); }
      var tp = {}; items.forEach(function (x) { tp[x.topic] = x.topicVi; });
      return { items: items, placeholder: 'Tìm câu hoặc chủ điểm', layout: 'rows',
        text: function (it) { return it.title + ' ' + it.topicVi + ' ' + it.focus; },
        filters: [{ key: 'topic', label: 'Chủ điểm', options: [['all', 'Mọi chủ điểm']].concat(Object.keys(tp).sort().map(function (k) { return [k, tp[k]]; })), test: function (it, v) { return it.topic === v; } }],
        row: function (it) { return line({ title: it.title, sub: it.focus, tags: [[it.topicVi, 'mut']], right: '<small class="ls-date">' + dm(it.when) + '</small>' }); },
        empty: { title: 'Chưa có lỗi nào', desc: 'Câu sai khi luyện ngữ pháp sẽ hiện ở đây.', icon: 'check' } };
    } },
    { id: 'grammar', code: 'L8', name: 'Chủ điểm ngữ pháp', kind: 'page', size: 12, build: function () {
      var items = []; D.grammar.forEach(function (t) { t.topics.forEach(function (tp) { items.push({ tier: t.code, tierName: t.nameVi, nameEn: tp.nameEn, nameVi: tp.nameVi, slug: tp.slug, lessons: tp.lessons.length, planned: tp.planned }); }); });
      var tiers = {}; D.grammar.forEach(function (t) { tiers[t.code] = t.nameVi + ' · ' + t.bandLabel; });
      return { items: items, placeholder: 'Tìm chủ điểm', layout: 'grid', cls: 'ls-g3',
        text: function (it) { return it.nameEn + ' ' + it.nameVi; },
        filters: [{ key: 'tier', label: 'Cấp', options: [['all', 'Mọi cấp']].concat(Object.keys(tiers).map(function (k) { return [k, tiers[k]]; })), test: function (it, v) { return it.tier === v; } }],
        row: function (it) { return card({ kick: it.tierName, title: it.nameEn, sub: it.nameVi, meta: [it.lessons + ' bài'], href: '#/ielts/grammar/' + it.slug, btn: ['Vào học', '#/ielts/grammar/' + it.slug, 'out'] }); },
        empty: { title: 'Chưa có chủ điểm', icon: 'book' } };
    } },
    { id: 'dictation', code: 'L9', name: 'Chính tả', kind: 'page', size: 12, build: function () {
      var items = D.dictation.map(function (d, i) { return { id: d.id, title: d.title, vi: d.titleVi, cefr: d.cefr, topic: d.topic, sec: d.seconds, n: i }; });
      var tp = {}; items.forEach(function (x) { tp[x.topic] = tVi(x.topic); });
      return { items: items, placeholder: 'Tìm bài hoặc chủ đề', layout: 'grid', cls: 'ls-g3',
        text: function (it) { return it.title + ' ' + it.vi + ' ' + tVi(it.topic); },
        filters: [cefrF(['A1', 'A2', 'B1']), { key: 'topic', label: 'Chủ đề', options: [['all', 'Mọi chủ đề']].concat(Object.keys(tp).sort().map(function (k) { return [k, tp[k]]; })), test: function (it, v) { return it.topic === v; } }],
        row: function (it) { return card({ kick: tVi(it.topic), chip: [it.cefr, ''], title: it.title, sub: it.vi, meta: [it.sec + ' giây'], href: '#/ielts/dictation/' + it.id, btn: ['Nghe và chép', '#/ielts/dictation/' + it.id, 'out'] }); },
        empty: { title: 'Chưa có bài chính tả', icon: 'headphones' } };
    } },
    { id: 'shadowing', code: 'L10', name: 'Shadowing · Xem tất cả', kind: 'more', size: 24, demo: 'Mẫu: 60 bài, tiêu đề lấy từ 30 bài chính tả thật × 2 nguồn.', build: function (A) {
      var src = { news: 'Bản tin', conversation: 'Hội thoại', story: 'Truyện', lesson: 'Bài học' }, sk = Object.keys(src), base = D.dictation, items = [];
      for (var i = 0; i < 60; i++) { var d = base[i % base.length]; items.push({ id: 'sh' + i, title: d.title + (i >= base.length ? ' (2)' : ''), cefr: d.cefr, topic: d.topic, source: sk[i % sk.length], sec: d.seconds + 30, n: i }); }
      var tp = {}; items.forEach(function (x) { tp[x.topic] = tVi(x.topic); });
      return { items: items, placeholder: 'Tìm bài shadowing', layout: 'grid', cls: 'ls-g4',
        text: function (it) { return it.title; },
        filters: [cefrF(['A1', 'A2', 'B1']), { key: 'source', label: 'Nguồn', options: [['all', 'Tất cả']].concat(sk.map(function (k) { return [k, src[k]]; })), test: function (it, v) { return it.source === v; } },
          { key: 'topic', label: 'Chủ đề', options: [['all', 'Mọi chủ đề']].concat(Object.keys(tp).sort().map(function (k) { return [k, tp[k]]; })), test: function (it, v) { return it.topic === v; } }],
        row: function (it) { return card({ kick: src[it.source], chip: [it.cefr, ''], title: it.title, meta: [it.sec + ' giây', tVi(it.topic)], btn: ['Luyện', '#/ielts/shadowing', 'out'] }); },
        empty: { title: 'Chưa có bài shadowing', icon: 'headphones' } };
    } },
    { id: 'tests', code: 'L11', name: 'Đề thi thử', kind: 'page', size: 12, demo: 'Mẫu: 5 đề thật (2 Nghe, 3 Đọc) nhân lên 36 đề, xếp theo bộ đề.', build: function () {
      var T = D.tests, items = rep(T, 36, function (x) { return x.lap > 1 ? x.title.replace('Bộ mẫu A', 'Bộ mẫu ' + String.fromCharCode(64 + x.lap)) : x.title; });
      items.forEach(function (x) { x.series = x.lap > 1 ? 'Bộ mẫu ' + String.fromCharCode(64 + x.lap) : x.series; x.title = x.label; });
      var ser = {}; items.forEach(function (x) { ser[x.series] = x.series; });
      return { items: items, placeholder: 'Tìm tên đề hoặc bộ đề', layout: 'grid', cls: 'ls-g3',
        text: function (it) { return it.title + ' ' + it.series; },
        filters: [{ key: 'skill', label: 'Kỹ năng', options: [['all', 'Tất cả'], ['listening', 'Nghe'], ['reading', 'Đọc']], test: function (it, v) { return it.kind === v; } },
          { key: 'series', label: 'Bộ đề', options: [['all', 'Mọi bộ đề']].concat(Object.keys(ser).map(function (k) { return [k, k]; })), test: function (it, v) { return it.series === v; } }],
        row: function (it) { return card({ kick: it.series, chip: [SKILL_VI[it.kind], SK_CHIP[it.kind]], title: it.title, meta: [it.questionCount + ' câu', it.module ? it.module : 'Nghe'], btn: ['Làm bài', '#/ielts/mock-tests', 'out'] }); },
        empty: { title: 'Chưa có đề thi', icon: 'inbox' } };
    } },
    { id: 'history', code: 'L12', name: 'Lịch sử làm bài', kind: 'page', size: 10, demo: 'Mẫu: 60 lượt làm bài dựng từ đề thật, mới nhất trước.', build: function (A) {
      var T = D.tests, modes = ['exam', 'practice', 'full'], MV = { exam: 'Chế độ thi', practice: 'Luyện theo phần', full: 'Cả đề' }, items = [];
      for (var i = 0; i < 60; i++) { var t = T[i % T.length], b = 4.5 + ((i * 7) % 9) * 0.5; items.push({ title: t.title, kind: t.kind, mode: modes[i % 3], band: b, sec: 1500 + (i * 137) % 2100, date: dayAgo(A, i), n: i }); }
      return { items: items, placeholder: 'Tìm theo tên đề', layout: 'rows',
        text: function (it) { return it.title; },
        filters: [{ key: 'mode', label: 'Chế độ', options: [['all', 'Tất cả']].concat(modes.map(function (m) { return [m, MV[m]]; })), test: function (it, v) { return it.mode === v; } },
          { key: 'skill', label: 'Kỹ năng', options: [['all', 'Tất cả'], ['listening', 'Nghe'], ['reading', 'Đọc']], test: function (it, v) { return it.kind === v; } }],
        row: function (it) { return line({ title: it.title, sub: dm(it.date) + ' · ' + MV[it.mode] + ' · ' + Math.round(it.sec / 60) + ' phút', tags: [[SKILL_VI[it.kind], SK_CHIP[it.kind]]], right: '<b class="ls-band">Band ' + it.band.toFixed(1) + '</b>' }); },
        empty: { title: 'Chưa làm bài nào', desc: 'Kết quả mỗi lần làm bài hiện ở đây.', icon: 'clock', action: '<a class="btn pri" href="#/ielts/mock-tests"><span>Làm đề đầu tiên</span></a>' } };
    } },
    { id: 'writing', code: 'L13', name: 'Viết · danh sách đề', kind: 'page', size: 12, demo: 'Mẫu: 9 đề Viết thật nhân lên 30 đề.', build: function () {
      var W = D.writing.tests, TY = { line: 'Biểu đồ đường', bar: 'Biểu đồ cột', pie: 'Biểu đồ tròn', table: 'Bảng', map: 'Bản đồ', process: 'Quy trình', mixed: 'Kết hợp', letter: 'Thư' };
      var items = rep(W, 30, function (x) { return x.lap > 1 ? x.name + ' · bản ' + x.lap : x.name; });
      items.forEach(function (x) { x.t1 = x.task1.type; x.t2 = x.task2.type; });
      var tp = {}; items.forEach(function (x) { tp[x.topic] = tVi(x.topic); });
      return { items: items, placeholder: 'Tìm đề Viết', layout: 'grid', cls: 'ls-g3',
        text: function (it) { return it.label + ' ' + it.task1.prompt + ' ' + (it.task2.prompt || ''); },
        filters: [{ key: 'type', label: 'Dạng Task 1', options: [['all', 'Tất cả']].concat(Object.keys(TY).map(function (k) { return [k, TY[k]]; })), test: function (it, v) { return it.t1 === v; } },
          { key: 'topic', label: 'Chủ đề', options: [['all', 'Mọi chủ đề']].concat(Object.keys(tp).sort().map(function (k) { return [k, tp[k]]; })), test: function (it, v) { return it.topic === v; } }],
        row: function (it) { return card({ kick: tVi(it.topic), chip: [it.variant === 'general' ? 'General' : 'Academic', ''], title: it.label, sub: TY[it.t1] || it.t1, meta: ['Task 1 + 2'], btn: ['Luyện đề này', '#/ielts/writing', 'out'] }); },
        empty: { title: 'Chưa có đề Viết', icon: 'pen' } };
    } },
    { id: 'speaking', code: 'L14', name: 'Nói · danh sách đề', kind: 'page', size: 12, demo: 'Mẫu: 6 đề Nói thật nhân lên 24 đề.', build: function () {
      var S = D.speaking.tests, items = rep(S, 24, function (x) { return x.lap > 1 ? x.name + ' · bản ' + x.lap : x.name; });
      items.forEach(function (x) { x.p1 = (x.part1 && x.part1[0] && x.part1[0].topic) || '—'; x.part = ['1', '2', '3'][x._i % 3]; });
      var p1 = {}; items.forEach(function (x) { p1[x.p1] = x.p1; });
      return { items: items, placeholder: 'Tìm đề hoặc chủ đề Nói', layout: 'grid', cls: 'ls-g3',
        text: function (it) { return it.label + ' ' + it.p1; },
        filters: [{ key: 'part', label: 'Part', options: [['all', 'Mọi part'], ['1', 'Part 1'], ['2', 'Part 2'], ['3', 'Part 3']], test: function (it, v) { return it.part === v; } },
          { key: 'topic', label: 'Chủ đề Part 1', options: [['all', 'Mọi chủ đề']].concat(Object.keys(p1).sort().map(function (k) { return [k, k]; })), test: function (it, v) { return it.p1 === v; } }],
        row: function (it) { return card({ kick: 'Part ' + it.part, title: it.label, sub: it.p1, meta: ['11–14 phút'], btn: ['Luyện đề này', '#/ielts/speaking', 'out'] }); },
        empty: { title: 'Chưa có đề Nói', icon: 'mic' } };
    } },
    { id: 'feedback', code: 'L15', name: 'Nhận xét Viết/Nói', kind: 'page', size: 10, demo: 'Mẫu: 45 bài đã chấm dựng từ đề Viết/Nói thật.', build: function (A) {
      var W = D.writing.tests, S = D.speaking.tests, items = [];
      for (var i = 0; i < 45; i++) { var w = i % 3 !== 2; var t = w ? W[i % W.length] : S[i % S.length]; items.push({ title: t.name, skill: w ? 'writing' : 'speaking', band: 5 + ((i * 3) % 7) * 0.5, date: dayAgo(A, i * 2 % 90), n: i }); }
      return { items: items, placeholder: 'Tìm theo tên đề', layout: 'rows',
        text: function (it) { return it.title; },
        filters: [{ key: 'skill', label: 'Kỹ năng', options: [['all', 'Tất cả'], ['writing', 'Viết'], ['speaking', 'Nói']], test: function (it, v) { return it.skill === v; } }],
        row: function (it) { return line({ title: it.title, sub: dm(it.date), tags: [[SKILL_VI[it.skill], SK_CHIP[it.skill]]], right: '<b class="ls-band">Band ' + it.band.toFixed(1) + '</b>' }); },
        empty: { title: 'Chưa có bài nào được chấm', icon: 'pen', action: '<a class="btn pri" href="#/ielts/writing"><span>Viết bài đầu tiên</span></a>' } };
    } },
    { id: 'errors', code: 'L16', name: 'Nhật ký lỗi', kind: 'page', size: 10, demo: 'Mẫu: 80 lỗi dựng từ câu mẫu của đề Viết/Nói thật.', build: function (A) {
      var KIND = { grammar: 'Ngữ pháp', vocab: 'Từ vựng', coherence: 'Mạch lạc', pron: 'Phát âm' }, ks = Object.keys(KIND), items = [];
      var W = D.writing.tests, S = D.speaking.tests;
      for (var i = 0; i < 80; i++) { var sk = i % 2 ? 'speaking' : 'writing'; var t = sk === 'writing' ? W[i % W.length] : S[i % S.length]; items.push({ title: 'Lỗi ' + ks[i % 4] + ' #' + (i + 1), src: t.name, skill: sk, kind: ks[i % 4], date: dayAgo(A, i), n: i }); }
      return { items: items, placeholder: 'Tìm lỗi hoặc đề', layout: 'rows',
        text: function (it) { return it.title + ' ' + it.src; },
        filters: [{ key: 'skill', label: 'Kỹ năng', options: [['all', 'Tất cả'], ['writing', 'Viết'], ['speaking', 'Nói']], test: function (it, v) { return it.skill === v; } },
          { key: 'kind', label: 'Loại lỗi', options: [['all', 'Tất cả']].concat(ks.map(function (k) { return [k, KIND[k]]; })), test: function (it, v) { return it.kind === v; } }],
        row: function (it) { return line({ title: it.title, sub: it.src + ' · ' + dm(it.date), tags: [[SKILL_VI[it.skill], SK_CHIP[it.skill]], [KIND[it.kind], 'mut']] }); },
        empty: { title: 'Chưa có lỗi nào', desc: 'Lỗi lặp trong bài Viết, Nói sẽ gom ở đây.', icon: 'check' } };
    } },
    { id: 'samples', code: 'L17', name: 'Mẫu bài', kind: 'page', size: 12, demo: 'Mẫu: bài mẫu theo từng đề thật × band 6.0 / 7.0 / 8.0.', build: function () {
      var items = []; D.writing.tests.forEach(function (t) { [6, 7, 8].forEach(function (b) { items.push({ skill: 'writing', title: t.name + ' · mẫu Band ' + b + '.0', band: b, type: t.task1.type }); }); });
      D.speaking.tests.forEach(function (t) { [6, 7, 8].forEach(function (b) { items.push({ skill: 'speaking', title: t.name + ' · mẫu Band ' + b + '.0', band: b, type: 'part2' }); }); });
      return { items: items, placeholder: 'Tìm bài mẫu', layout: 'grid', cls: 'ls-g3',
        text: function (it) { return it.title; },
        filters: [{ key: 'skill', label: 'Kỹ năng', options: [['all', 'Tất cả'], ['writing', 'Viết'], ['speaking', 'Nói']], test: function (it, v) { return it.skill === v; } },
          { key: 'band', label: 'Band', options: [['all', 'Mọi band'], ['6', '6.0'], ['7', '7.0'], ['8', '8.0']], test: function (it, v) { return String(it.band) === v; } }],
        row: function (it) { return card({ kick: SKILL_VI[it.skill], chip: ['Band ' + it.band + '.0', SK_CHIP[it.skill]], title: it.title, btn: ['Đọc bài mẫu', '#/ielts/samples', 'out'] }); },
        empty: { title: 'Chưa có bài mẫu', icon: 'book' } };
    } },
    { id: 'notifications', code: 'L18', name: 'Thông báo', kind: 'more', size: 20, demo: 'Mẫu: 70 thông báo; số đã đọc/chưa đọc xen kẽ.', build: function (A) {
      var KIND = [['Đến giờ học hôm nay', 'Còn 2 việc trong Hôm nay.'], ['Từ cần ôn', 'Có từ đến hạn ôn hôm nay.'], ['Đã chấm xong bài Viết', 'Xem nhận xét và band dự kiến.'], ['Chuỗi ngày học', 'Giữ chuỗi bằng 1 việc hôm nay.'], ['Mốc mới', 'Bạn vừa mở bài kiểm tra mốc.']], items = [];
      for (var i = 0; i < 70; i++) { var k = KIND[i % KIND.length]; items.push({ title: k[0], body: k[1], unread: i % 3 === 0, date: dayAgo(A, Math.floor(i / 2)), n: i }); }
      return { items: items, placeholder: 'Tìm thông báo', layout: 'rows',
        text: function (it) { return it.title + ' ' + it.body; },
        filters: [{ key: 'unread', label: 'Trạng thái', options: [['all', 'Tất cả'], ['1', 'Chưa đọc']], test: function (it, v) { return it.unread === (v === '1'); } }],
        row: function (it) { return line({ title: it.title, sub: it.body, tags: it.unread ? [['Mới', '']] : [], right: '<small class="ls-date">' + dm(it.date) + '</small>' }); },
        empty: { title: 'Chưa có thông báo', icon: 'bell' } };
    } },
    { id: 'sounds', code: 'L20', name: 'Bảng 44 âm', kind: 'more', size: 48, build: function () {
      var items = []; SOUNDS.forEach(function (g) { g.slice(1).forEach(function (s) { var p = s.split(' '); items.push({ ipa: p[0], ex: p[1], fam: g[0] }); }); });
      return { items: items, placeholder: 'Tìm âm hoặc từ ví dụ', layout: 'grid', cls: 'ls-g4',
        text: function (it) { return it.ipa + ' ' + it.ex; },
        filters: [{ key: 'fam', label: 'Họ âm', options: [['all', 'Tất cả']].concat(SOUNDS.map(function (g) { return [g[0], g[0]]; })), test: function (it, v) { return it.fam === v; } }],
        row: function (it) { return '<a class="card ls-snd" href="#/ielts/pronunciation/sounds"><b>/' + esc(it.ipa) + '/</b><span>' + esc(it.ex) + '</span><small>' + esc(it.fam) + '</small></a>'; },
        empty: { title: 'Chưa có âm nào', icon: 'mic' } };
    } }
  ];
  var BY = {}; LISTS.forEach(function (l) { BY[l.id] = l; });

  function indexPage(A) {
    var U = A.ui;
    return '<div class="page ls-page">' + U.pageTitle('Danh sách dài') +
      '<p class="hint">Mỗi mục mở một danh sách bấm được: tìm, lọc, phân trang hoặc "Xem thêm". Thêm <code>?state=loading</code>, <code>error</code> hoặc <code>empty</code> để xem ba trạng thái còn lại; <code>?moreerr=1</code> để xem lỗi khi "Xem thêm". Chuẩn: docs/specs/design/lists.md.</p>' +
      '<div class="ls-grid ls-g3">' + LISTS.map(function (l) {
        return '<a class="card ls-card ls-idx" href="#/kit/lists/' + l.id + '"><div class="ls-ck"><span class="ls-kick">' + l.code + '</span><span class="chip">' + (l.kind === 'page' ? 'Trang · ' + l.size : 'Thêm · ' + l.size) + '</span></div><b class="ls-ct">' + esc(l.name) + '</b></a>';
      }).join('') + '</div></div>';
  }
  function listPage(A, def, q) {
    var U = A.ui, back = '<a class="lnk" href="#/kit/lists">' + A.ic('chevl', 16) + ' Mọi danh sách</a>';
    var head = U.pageTitle(def.name) + '<p class="hint">' + def.code + ' · kiểu ' + (def.kind === 'page' ? 'Trang' : 'Thêm') + ' · ' + def.size + ' mục' + (def.kind === 'page' ? '/trang' : ' mỗi lần') + (def.demo ? ' · ' + def.demo : '') + '</p>';
    if (failed) return '<div class="page ls-page">' + back + head + U.error({ act: 'app:retry' }) + '</div>';
    if (!need(A, NEEDS[def.id])) return '<div class="page ls-page">' + back + head + U.loading() + '</div>';
    var cfg = def.build(A); cfg.id = def.id; cfg.kind = def.kind; cfg.size = def.size;
    return '<div class="page ls-page">' + back + head + EP.list.view(A, q, cfg) + '</div>';
  }

  EP.register({
    id: ID, prefix: 'lsx', sprint: 'Nền', title: 'Danh sách dài',
    screens: [['#/kit/lists', 'Mục lục danh sách dài']].concat(LISTS.map(function (l) { return ['#/kit/lists/' + l.id, l.code + ' · ' + l.name]; }))
      .concat([['#/kit/lists/groups?state=loading', 'L1 · đang tải'], ['#/kit/lists/groups?state=error', 'L1 · lỗi'], ['#/kit/lists/groups?q=zzzz', 'L1 · lọc không ra'], ['#/kit/lists/mine?state=empty', 'L4 · rỗng'],
        ['#/kit/lists/groups?cefr=B1&type=root&page=2', 'L1 · đang lọc, trang 2'], ['#/kit/lists/words?moreerr=1', 'L3 · lỗi khi Xem thêm']]),
    route: function (p, q, A) {
      if (p[0] !== 'kit' || p[1] !== 'lists') return null;
      if (!p[2]) return { active: '', title: 'Danh sách dài', sub: true, html: indexPage(A) };
      var def = BY[p[2]]; if (!def) return { redirect: '/kit/lists' };
      return { active: '', title: def.name, sub: true, html: listPage(A, def, q) };
    },
    act: function () {}
  });
})();
