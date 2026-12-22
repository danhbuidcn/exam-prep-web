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
  var MODELS = { gemini: ['gemini-2.5-flash', 'gemini-2.5-pro'], openai: ['gpt-5-mini', 'gpt-5'], claude: ['claude-haiku-5-5', 'claude-sonnet-5-5'], other: [] };
  var store = function () { return A.store('topics'); };
  var keys = function () { return store().get('keys', [{ id: 'k1', provider: 'gemini', model: 'gemini-2.5-flash', last4: 'a9F2', active: true }]); };
  var setKeys = function (k) { store().set('keys', k); };

  function need() {
    if (D) return true;
    if (!busy) { busy = true; A.loadData('daily-topics').then(function (d) { D = d; busy = false; A.render(); }, function () { busy = false; failed = true; A.render(); }); }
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
    var head = A.ui.pageTitle('Hằng ngày') + '<p class="hint">Mỗi chủ đề có ' + (D ? D[0].sentences.length : 6) + ' câu ngắn: nghe, đọc theo, AI chấm giọng (cần key của bạn).</p>';
    if (failed) return '<div class="page tp-page">' + head + A.ui.error({ act: 'app:retry' }) + '</div>';
    if (!need()) return '<div class="page tp-page">' + head + A.ui.loading() + '</div>';
    var groups = {}; D.forEach(function (t) { groups[t.topic] = GROUP_VI[t.topic] || t.topic; });
    var items = D.map(function (t, i) { return { t: t, n: i, topic: t.topic, cefr: t.cefr }; });
    var cfg = { id: 'topics', kind: 'page', size: 12, items: items, layout: 'grid', cls: 'ls-g3', placeholder: 'Tìm chủ đề',
      text: function (it) { return it.t.title + ' ' + it.t.title_vi; },
      filters: [{ key: 'group', label: 'Nhóm', options: [['all', 'Mọi nhóm']].concat(Object.keys(groups).sort().map(function (k) { return [k, groups[k]]; })), test: function (it, v) { return it.topic === v; } },
        { key: 'cefr', label: 'Cấp', options: [['all', 'Mọi cấp'], ['A1', 'A1'], ['A2', 'A2']], test: function (it, v) { return it.cefr === v; } }],
      row: function (it) {
        var h = '#/ielts/topics/' + it.t.slug;
        return '<article class="card ls-card"><div class="ls-ck"><span class="ls-kick">' + esc(groups[it.topic]) + '</span><span class="chip mut">' + it.cefr + '</span></div>' +
          '<b class="ls-ct"><a href="' + h + '">' + esc(it.t.title_vi) + '</a></b><p class="ls-cs">' + esc(it.t.title) + '</p>' +
          '<div class="ls-cf"><span class="ls-meta"><span>' + it.t.sentences.length + ' câu</span></span><a class="btn out sm" href="' + h + '"><span>Luyện</span></a></div></article>';
      },
      empty: { title: 'Không có chủ đề nào', icon: 'headphones' } };
    return '<div class="page tp-page">' + head + EP.list.view(A, q, cfg) + '</div>';
  }

  // ── Practice screen ──
  function player(slug) {
    var t = D && D.filter(function (x) { return x.slug === slug; })[0];
    var back = { label: 'Chủ đề', href: '#/ielts/topics' };
    if (!need()) return A.ui.examFrame({ back: back, title: 'Chủ đề', body: A.ui.loading() });
    if (!t) return A.ui.examFrame({ back: back, title: 'Chủ đề', body: A.ui.empty({ title: 'Không tìm thấy chủ đề', icon: 'headphones', action: A.ui.btn('Về danh sách', { href: '#/ielts/topics' }) }) });
    var p = UI.pl && UI.pl.slug === slug ? UI.pl : (UI.pl = { slug: slug, at: 0, rec: {}, res: {} });
    var s = t.sentences[p.at], n = t.sentences.length, hasKey = keys().length > 0, res = p.res[p.at];
    var score = hasKey ? (res ? '<div class="note ' + (res >= 70 ? 'ok' : 'warn') + '" role="status">' + A.ic(res >= 70 ? 'check' : 'alert', 16) + '<span>Giọng đọc khớp ' + res + '%. ' + (res >= 70 ? 'Tốt, sang câu sau.' : 'Nghe lại rồi đọc thêm lần nữa.') + '</span></div>'
      : A.ui.btn('Chấm giọng đọc', { kind: 'pri', icon: 'check', act: 'tp:grade', disabled: !p.rec[p.at] }) + (p.rec[p.at] ? '' : '<p class="hint">Ghi âm trước, rồi bấm Chấm.</p>')) : noKey('topic');
    var body = '<div class="page tp-play"><div class="card tp-sent"><p class="tp-en">' + esc(s.text) + '</p><p class="tp-vi">' + esc(s.vi) + '</p>' +
      '<div class="tp-ctl">' + A.ui.btn('Nghe', { kind: 'out', icon: 'volume', act: 'tp:listen' }) +
      A.ui.btn(p.rec[p.at] === 'on' ? 'Dừng ghi âm' : p.rec[p.at] ? 'Ghi âm lại' : 'Ghi âm', { kind: p.rec[p.at] === 'on' ? 'dng' : 'out', icon: 'mic', act: 'tp:rec' }) + '</div></div>' +
      '<div class="tp-score">' + score + '</div>' +
      '<div class="tp-nav">' + A.ui.btn('Câu trước', { kind: 'ghost', icon: 'chevl', act: 'tp:go', data: { d: -1 }, disabled: p.at === 0 }) + A.ui.btn(p.at === n - 1 ? 'Xong' : 'Câu sau', { kind: 'pri', act: 'tp:go', data: { d: 1 } }) + '</div></div>';
    return A.ui.examFrame({ back: back, title: t.title_vi, q: { bar: Math.round((p.at + 1) / n * 100), label: 'Câu ' + (p.at + 1) + '/' + n }, body: body });
  }

  // ── Key management (Settings → API key) ──
  function readForm() {
    var f = UI.form; if (!f) return;
    ['model', 'base', 'key'].forEach(function (k) { var el = document.getElementById('f-' + k); if (el) f[k] = el.value; });
  }
  function keysPage() {
    var ks = keys(), full = ks.length >= MAX, f = UI.form, e = UI.err;
    var tabs = '<div class="seg s1-tabs" role="tablist">' + [['learn', 'Học tập'], ['ai', 'AI'], ['keys', 'API key'], ['admin', 'Quản trị']].map(function (t) {
      return '<a class="segb' + (t[0] === 'keys' ? ' on' : '') + '" role="tab" aria-selected="' + (t[0] === 'keys') + '" href="#/settings?tab=' + t[0] + '">' + t[1] + '</a>'; }).join('') + '</div>';
    var list = ks.length ? '<ul class="tp-keys">' + ks.map(function (k) {
      return '<li class="card tp-key"><div class="tp-km"><b>' + esc((PROV.filter(function (p) { return p[0] === k.provider; })[0] || [0, k.provider])[1]) + ' · ' + esc(k.model) + '</b>' +
        '<small>' + (k.base ? esc(k.base) + ' · ' : '') + '•••• ' + esc(k.last4) + '</small></div><div class="tp-ka">' +
        (k.active ? '<span class="chip ok">Đang dùng</span>' : A.ui.btn('Dùng', { kind: 'out', sm: true, act: 'tp:use', data: { id: k.id } })) +
        A.ui.btn('', { kind: 'ghost', sm: true, icon: 'trash', label: 'Xoá key ' + k.last4, act: 'tp:del', data: { id: k.id } }) + '</div></li>'; }).join('') + '</ul>'
      : A.ui.empty({ icon: 'lock', title: 'Chưa có key', desc: 'Thêm key của bạn để AI chấm bài Viết, Nói và giọng đọc.' });
    var form = '';
    if (full) form = A.ui.note('Đã đủ ' + MAX + ' key. Xoá bớt 1 key để thêm key mới.', 'warn');
    else if (!f) form = A.ui.btn('Thêm key', { kind: 'pri', icon: 'plus', act: 'tp:new' });
    else form = '<div class="card tp-form"><h2 class="tp-h">Thêm key</h2><div class="tp-prov"><span class="tp-lab">Nhà cung cấp</span>' + A.ui.seg(PROV, f.provider, 'tp:prov') + '</div>' +
      (f.provider === 'other' ? A.ui.field({ label: 'Địa chỉ API (https)', name: 'base', value: f.base, placeholder: 'https://api.example.com/v1', err: e.base }) : '') +
      '<label class="fld" for="f-model">Model<input class="inp" id="f-model" name="model" list="tp-models" value="' + esc(f.model) + '" placeholder="Chọn hoặc gõ tên model" autocomplete="off"><datalist id="tp-models">' + MODELS[f.provider].map(function (m) { return '<option value="' + m + '">'; }).join('') + '</datalist>' + (e.model ? '<span class="err" role="alert">' + esc(e.model) + '</span>' : '') + '</label>' +
      A.ui.field({ label: 'API key', name: 'key', type: UI.show ? 'text' : 'password', value: f.key, placeholder: 'Dán key vào đây', err: e.key, hint: 'Sau khi lưu, chỉ hiện 4 ký tự cuối.' }) +
      '<div class="tp-fa">' + A.ui.btn('Lưu key', { kind: 'pri', act: 'tp:save' }) + A.ui.btn(UI.show ? 'Ẩn key' : 'Hiện key', { kind: 'ghost', icon: 'eye', act: 'tp:show' }) + A.ui.btn('Huỷ', { kind: 'ghost', act: 'tp:cancel' }) + '</div></div>';
    return { active: 'settings', sub: true, title: 'Cài đặt', html: '<div class="page s1-page tp-page">' + A.ui.pageTitle('Cài đặt') + tabs +
      '<p class="hint">Tối đa ' + MAX + ' key (' + ks.length + '/' + MAX + '). Key chỉ dùng để gọi AI chấm bài cho bạn.</p>' + list + form + '</div>' };
  }

  function act(name, el, api) {
    A = api; var d = el.dataset, ks, p = UI.pl;
    switch (name) {
      case 'new': UI.form = { provider: 'gemini', model: MODELS.gemini[0], base: '', key: '' }; UI.err = {}; break;
      case 'cancel': UI.form = null; UI.err = {}; UI.show = false; break;
      case 'show': readForm(); UI.show = !UI.show; break;
      case 'prov': readForm(); UI.form.provider = d.v; UI.form.model = MODELS[d.v][0] || ''; UI.err = {}; break;
      case 'save':
        readForm(); var f = UI.form, er = {};
        if (f.provider === 'other' && !/^https:\/\/[^\s/]+/.test(f.base || '')) er.base = 'Nhập địa chỉ bắt đầu bằng https://';
        if (!(f.model || '').trim()) er.model = 'Chọn hoặc gõ tên model';
        if ((f.key || '').trim().length < 8) er.key = 'Key quá ngắn, kiểm tra lại';
        UI.err = er; if (Object.keys(er).length) break;
        ks = keys(); if (ks.length >= MAX) break;
        ks.forEach(function (k) { k.active = false; });
        ks.push({ id: 'k' + Date.now(), provider: f.provider, model: f.model.trim(), base: f.provider === 'other' ? f.base.trim() : '', last4: f.key.trim().slice(-4), active: true });
        setKeys(ks); UI.form = null; UI.show = false; A.toast('Đã lưu key'); break;
      case 'use': ks = keys(); ks.forEach(function (k) { k.active = k.id === d.id; }); setKeys(ks); A.toast('Đã chọn key này'); break;
      case 'del': ks = keys().filter(function (k) { return k.id !== d.id; }); if (ks.length && !ks.some(function (k) { return k.active; })) ks[0].active = true; setKeys(ks); A.toast('Đã xoá key'); break;
      case 'listen': A.toast('Đang phát mẫu', 'Nghe mp3 không cần key'); return;
      case 'rec': p.rec[p.at] = p.rec[p.at] === 'on' ? 'done' : 'on'; break;
      case 'grade': p.res[p.at] = 62 + (p.at * 9) % 34; break;
      case 'go': p.at = Math.max(0, Math.min(D[0].sentences.length - 1, p.at + (+d.d))); break;
    }
    A.render();
  }

  EP.register({
    id: 'topics', prefix: 'tp', sprint: 'Hằng ngày', title: 'Hằng ngày + API key',
    screens: [['#/ielts/topics', 'Danh sách chủ đề'], ['#/ielts/topics?page=2', 'Danh sách, trang 2'], ['#/ielts/topics/morning-routine', 'Màn luyện chủ đề'], ['#/settings?tab=keys', 'Cài đặt · API key'], ['#/ielts/nokey?from=writing', 'Chưa có key (chấm bài Viết)']],
    route: function (p, q, api) {
      A = api;
      if (p[0] === 'settings' && q.tab === 'keys') return keysPage();
      if (p[0] !== 'ielts') return null;
      if (p[1] === 'nokey') return { active: 'topics', sub: true, title: 'Cần API key', html: '<div class="page tp-page">' + noKey(q.from) + '</div>' };
      if (p[1] !== 'topics') return null;
      if (p[2]) return { full: true, html: player(p[2]) };
      return { active: 'topics', title: 'Hằng ngày', html: listPage(q) };
    },
    act: act
  });
})();
