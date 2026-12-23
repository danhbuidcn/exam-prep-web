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
  var MODELS = { gemini: ['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash'], openai: ['gpt-6-luna', 'gpt-6.2-sol', 'gpt-6.3-astra'], claude: ['claude-haiku-5-5', 'claude-sonnet-5-5', 'claude-opus-5-5'], other: [] };
  var MANUAL = '__manual';
  var store = function () { return A.store('topics'); };
  var keys = function () { return store().get('keys', [{ id: 'k1', provider: 'gemini', model: 'gemini-3.6-flash', last4: 'a9F2', active: true }]); };
  var setKeys = function (k) { store().set('keys', k); };
  // Practised sentences per topic (sample: first 4 topics have progress). Stored in A.store('topics').
  var SEED = [6, 4, 2, 1];
  var prog = function (slug, i) { var m = store().get('prog', {}); return m[slug] != null ? m[slug] : (i < SEED.length ? SEED[i] : 0); };
  var setProg = function (slug, n) { var m = store().get('prog', {}); m[slug] = n; store().set('prog', m); };
  var MODES = [['listen', 'Nghe'], ['repeat', 'Nhắc lại'], ['speak', 'Nói']];
  var MODE_HINT = { listen: 'Nghe câu mẫu, nhìn chữ để làm quen.', repeat: 'Nghe xong, đọc theo to. Không chấm, không cần key.', speak: 'Chữ được ẩn. Nhớ câu và nói, rồi AI chấm giọng.' };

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
    var head = A.ui.pageTitle('Hằng ngày') + '<p class="hint">Mỗi chủ đề có ' + (D ? D[0].sentences.length : 6) + ' câu ngắn. Nghe, nhắc lại, rồi nói; AI chấm giọng cần key của bạn.</p>';
    if (failed) return '<div class="page tp-page">' + head + A.ui.error({ act: 'app:retry' }) + '</div>';
    if (!need()) return '<div class="page tp-page">' + head + A.ui.loading() + '</div>';
    var groups = {}; D.forEach(function (t) { groups[t.topic] = GROUP_VI[t.topic] || t.topic; });
    var items = D.map(function (t, i) { var d = prog(t.slug, i), n = t.sentences.length; return { t: t, n: i, topic: t.topic, cefr: t.cefr, done: d, st: d >= n ? 'done' : d > 0 ? 'doing' : 'new' }; });
    var pick = items.filter(function (it) { return it.st === 'doing'; })[0] || items.filter(function (it) { return it.st === 'new'; })[0];
    var hero = pick ? '<section class="card tp-hero" aria-label="Gợi ý hôm nay"><div class="tp-hm"><span class="ls-kick">' + (pick.st === 'doing' ? 'Tiếp tục hôm nay' : 'Gợi ý hôm nay') + ' · ' + esc(groups[pick.topic]) + '</span>' +
      '<b class="tp-ht">' + esc(pick.t.title_vi) + '</b><span class="tp-hs">' + esc(pick.t.title) + ' · ' + pick.done + '/' + pick.t.sentences.length + ' câu</span>' + A.ui.bar(pick.done / pick.t.sentences.length * 100) + '</div>' +
      A.ui.btn(pick.st === 'doing' ? 'Tiếp tục' : 'Bắt đầu', { kind: 'pri', icon: 'headphones', href: '#/ielts/topics/' + pick.t.slug }) + '</section>' : '';
    var nDone = items.filter(function (it) { return it.st === 'done'; }).length;
    var cfg = { id: 'topics', kind: 'page', size: 12, items: items, layout: 'grid', cls: 'ls-g3', placeholder: 'Tìm chủ đề',
      text: function (it) { return it.t.title + ' ' + it.t.title_vi; },
      filters: [{ key: 'status', label: 'Trạng thái', options: [['all', 'Tất cả'], ['new', 'Chưa luyện'], ['doing', 'Đang luyện'], ['done', 'Xong']], test: function (it, v) { return it.st === v; } },
        { key: 'group', label: 'Nhóm', options: [['all', 'Mọi nhóm']].concat(Object.keys(groups).sort().map(function (k) { return [k, groups[k]]; })), test: function (it, v) { return it.topic === v; } },
        { key: 'cefr', label: 'Cấp', options: [['all', 'Mọi cấp'], ['A1', 'A1'], ['A2', 'A2']], test: function (it, v) { return it.cefr === v; } }],
      row: function (it) {
        var h = '#/ielts/topics/' + it.t.slug;
        return '<article class="card ls-card"><div class="ls-ck"><span class="ls-kick">' + esc(groups[it.topic]) + '</span><span class="chip mut">' + it.cefr + '</span></div>' +
          '<b class="ls-ct"><a href="' + h + '">' + esc(it.t.title_vi) + '</a></b><p class="ls-cs">' + esc(it.t.title) + '</p>' +
          A.ui.bar(it.done / it.t.sentences.length * 100) +
          '<div class="ls-cf"><span class="ls-meta">' + (it.st === 'done' ? '<span class="chip ok">Xong</span>' : '<span>' + it.done + '/' + it.t.sentences.length + ' câu</span>') + '</span><a class="btn out sm" href="' + h + '"><span>' + (it.st === 'doing' ? 'Tiếp tục' : it.st === 'done' ? 'Ôn lại' : 'Luyện') + '</span></a></div></article>';
      },
      empty: { title: 'Không có chủ đề nào', icon: 'headphones' } };
    return '<div class="page tp-page">' + head + hero + '<p class="hint tp-sum">Đã xong ' + nDone + '/' + items.length + ' chủ đề</p>' + EP.list.view(A, q, cfg) + '</div>';
  }

  // ── Practice screen ──
  function player(slug, q) {
    var t = D && D.filter(function (x) { return x.slug === slug; })[0];
    var back = { label: 'Chủ đề', href: '#/ielts/topics' };
    if (!need()) return A.ui.examFrame({ back: back, title: 'Chủ đề', body: A.ui.loading() });
    if (!t) return A.ui.examFrame({ back: back, title: 'Chủ đề', body: A.ui.empty({ title: 'Không tìm thấy chủ đề', icon: 'headphones', action: A.ui.btn('Về danh sách', { href: '#/ielts/topics' }) }) });
    var p = UI.pl && UI.pl.slug === slug ? UI.pl : (UI.pl = { slug: slug, at: 0, rec: {}, res: {}, mode: q && q.mode === 'speak' || q && q.mode === 'repeat' ? q.mode : 'listen' });
    var s = t.sentences[p.at], n = t.sentences.length, hasKey = keys().length > 0, res = p.res[p.at];
    var mode = p.mode, canRec = mode !== 'listen', canGrade = mode === 'speak';
    var score = !canGrade ? '' : hasKey ? (res ? '<div class="note ' + (res >= 70 ? 'ok' : 'warn') + '" role="status">' + A.ic(res >= 70 ? 'check' : 'alert', 16) + '<span>Giọng đọc khớp ' + res + '%. ' + (res >= 70 ? 'Tốt, sang câu sau.' : 'Nghe lại rồi đọc thêm lần nữa.') + '</span></div>'
      : A.ui.btn('Chấm giọng đọc', { kind: 'pri', icon: 'check', act: 'tp:grade', disabled: !p.rec[p.at] }) + (p.rec[p.at] ? '' : '<p class="hint">Ghi âm trước, rồi bấm Chấm.</p>')) : noKey('topic');
    var hidden = mode === 'speak' && !p.rec[p.at];
    var done = prog(t.slug, D.indexOf(t)), dots = '<div class="tp-dots" role="group" aria-label="Chọn câu">' + t.sentences.map(function (_, i) {
      return '<button type="button" class="tp-dot' + (i === p.at ? ' on' : '') + (i < done ? ' ok' : '') + '" data-act="tp:at" data-i="' + i + '" aria-label="Câu ' + (i + 1) + '"' + (i === p.at ? ' aria-current="step"' : '') + '>' + (i + 1) + '</button>'; }).join('') + '</div>';
    var body = '<div class="page tp-play"><div class="tp-top">' + A.ui.seg(MODES, mode, 'tp:mode') + A.ui.btn('Nghe cả bài', { kind: 'out', sm: true, icon: 'volume', act: 'tp:all' }) + '</div><p class="hint tp-mh">' + MODE_HINT[mode] + '</p>' + dots +
      '<div class="card tp-sent"><p class="tp-en' + (hidden ? ' tp-blur' : '') + '"' + (hidden ? ' aria-label="Chữ đang ẩn"' : '') + '>' + esc(s.text) + '</p><p class="tp-vi">' + esc(s.vi) + '</p>' +
      '<div class="tp-ctl">' + A.ui.btn('Nghe', { kind: 'out', icon: 'volume', act: 'tp:listen' }) + (!canRec ? '' :
      A.ui.btn(p.rec[p.at] === 'on' ? 'Dừng ghi âm' : p.rec[p.at] ? 'Ghi âm lại' : 'Ghi âm', { kind: p.rec[p.at] === 'on' ? 'dng' : 'out', icon: 'mic', act: 'tp:rec' })) + '</div></div>' +
      '<div class="tp-score">' + score + '</div>' +
      '<div class="tp-nav">' + A.ui.btn('Câu trước', { kind: 'ghost', icon: 'chevl', act: 'tp:go', data: { d: -1 }, disabled: p.at === 0 }) + A.ui.btn(p.at === n - 1 ? 'Xong' : 'Câu sau', { kind: 'pri', act: 'tp:go', data: { d: 1 } }) + '</div></div>';
    return A.ui.examFrame({ back: back, title: t.title_vi, q: { bar: Math.round((p.at + 1) / n * 100), label: 'Câu ' + (p.at + 1) + '/' + n }, body: body });
  }

  // ── Key management (Settings → API key) ──
  function readForm() {
    var f = UI.form; if (!f) return;
    ['base', 'key'].forEach(function (k) { var el = document.getElementById('f-' + k); if (el) f[k] = el.value; });
    readModel(f);
  }
  function readModel(f) {
    var t = document.getElementById('f-model-text'); if (t) f.model = t.value;
  }
  // Model picker: a list of the provider's models + "Nhập tay…" (shows a text box). "Khác" has no list: text box only.
  function modelField(f, err) {
    var list = MODELS[f.provider] || [], only = !list.length, manual = only || f.manual, id = f.id || 'new';
    var sel = only ? '' : '<label class="fld" for="f-model">Model<select class="inp tp-sel" id="f-model" name="model" data-for="' + id + '">' +
      list.map(function (m) { return '<option value="' + m + '"' + (!manual && f.model === m ? ' selected' : '') + '>' + m + '</option>'; }).join('') +
      '<option value="' + MANUAL + '"' + (manual ? ' selected' : '') + '>Nhập tay…</option></select></label>';
    var hint = !only && f.model && list.indexOf(f.model) < 0 && f.old ? 'Model đã lưu không có trong danh sách. Giữ nguyên hoặc chọn model khác ở trên.' : 'Gõ đúng tên model của nhà cung cấp.';
    var txt = manual ? A.ui.field({ label: only ? 'Model' : 'Tên model', name: 'model-text', value: f.model, placeholder: 'ví dụ: my-model-v1', err: err, hint: hint }) : (err ? '<span class="err" role="alert">' + esc(err) + '</span>' : '');
    return '<div class="tp-model">' + sel + txt + '</div>';
  }
  document.addEventListener('change', function (ev) {
    var el = ev.target; if (!el || el.id !== 'f-model' || !A) return;
    var f = el.dataset['for'] === 'new' ? UI.form : UI.edit; if (!f) return;
    if (el.value === MANUAL) { f.manual = true; if (MODELS[f.provider].indexOf(f.model) >= 0) f.model = ''; } else { f.manual = false; f.model = el.value; }
    f.old = false; A.render();
  });
  // Screenshot/demo seed: ?form=pick|manual opens the add form in that state (applied once per value).
  function seedForm(q) {
    if (q.form === UI.seed) return;
    UI.seed = q.form; UI.err = {};
    if (q.form === 'pick') UI.form = { provider: 'gemini', model: 'gemini-3.6-flash', base: '', key: '' };
    if (q.form === 'manual') UI.form = { provider: 'claude', model: 'claude-sonnet-4-20250514', manual: true, base: '', key: '' };
    if (q.form === 'old') UI.edit = { id: 'k1', provider: 'gemini', model: 'gemini-2.5-flash', manual: true, old: true };
  }
  function editBox(ed) {
    return '<div class="tp-edit">' + modelField(ed, UI.err.edit) + '<div class="tp-fa">' + A.ui.btn('Lưu model', { kind: 'pri', act: 'tp:saveedit' }) + A.ui.btn('Huỷ', { kind: 'ghost', act: 'tp:canceledit' }) + '</div></div>';
  }
  function keysPage() {
    var ks = keys(), full = ks.length >= MAX, f = UI.form, e = UI.err;
    var tabs = '<div class="seg s1-tabs" role="tablist">' + [['learn', 'Học tập'], ['ai', 'AI'], ['keys', 'API key'], ['admin', 'Quản trị']].map(function (t) {
      return '<a class="segb' + (t[0] === 'keys' ? ' on' : '') + '" role="tab" aria-selected="' + (t[0] === 'keys') + '" href="#/settings?tab=' + t[0] + '">' + t[1] + '</a>'; }).join('') + '</div>';
    var list = ks.length ? '<ul class="tp-keys">' + ks.map(function (k) {
      return '<li class="card tp-key"><div class="tp-km"><b>' + esc((PROV.filter(function (p) { return p[0] === k.provider; })[0] || [0, k.provider])[1]) + ' · ' + esc(k.model) + '</b>' +
        '<small>' + (k.base ? esc(k.base) + ' · ' : '') + '•••• ' + esc(k.last4) + '</small></div><div class="tp-ka">' +
        (k.active ? '<span class="chip ok">Đang dùng</span>' : A.ui.btn('Dùng', { kind: 'out', sm: true, act: 'tp:use', data: { id: k.id } })) +
        A.ui.btn('Đổi model', { kind: 'ghost', sm: true, act: 'tp:edit', data: { id: k.id } }) +
        A.ui.btn('', { kind: 'ghost', sm: true, icon: 'trash', label: 'Xoá key ' + k.last4, act: 'tp:del', data: { id: k.id } }) + '</div>' + (UI.edit && UI.edit.id === k.id ? editBox(UI.edit) : '') + '</li>'; }).join('') + '</ul>'
      : A.ui.empty({ icon: 'lock', title: 'Chưa có key', desc: 'Thêm key của bạn để AI chấm bài Viết, Nói và giọng đọc.' });
    var form = '';
    if (full) form = A.ui.note('Đã đủ ' + MAX + ' key. Xoá bớt 1 key để thêm key mới.', 'warn');
    else if (!f) form = A.ui.btn('Thêm key', { kind: 'pri', icon: 'plus', act: 'tp:new' });
    else form = '<div class="card tp-form"><h2 class="tp-h">Thêm key</h2><div class="tp-prov"><span class="tp-lab">Nhà cung cấp</span>' + A.ui.seg(PROV, f.provider, 'tp:prov') + '</div>' +
      (f.provider === 'other' ? A.ui.field({ label: 'Địa chỉ API (https)', name: 'base', value: f.base, placeholder: 'https://api.example.com/v1', err: e.base }) : '') +
      modelField(f, e.model) +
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
      case 'edit': var kk = keys().filter(function (x) { return x.id === d.id; })[0]; UI.err = {};
        UI.edit = { id: kk.id, provider: kk.provider, model: kk.model, manual: MODELS[kk.provider].indexOf(kk.model) < 0, old: MODELS[kk.provider].indexOf(kk.model) < 0 }; break;
      case 'canceledit': UI.edit = null; UI.err = {}; break;
      case 'saveedit': readModel(UI.edit);
        if (!(UI.edit.model || '').trim()) { UI.err = { edit: 'Chọn hoặc gõ tên model' }; break; }
        ks = keys(); ks.forEach(function (k) { if (k.id === UI.edit.id) k.model = UI.edit.model.trim(); }); setKeys(ks); UI.edit = null; UI.err = {}; A.toast('Đã đổi model'); break;
      case 'show': readForm(); UI.show = !UI.show; break;
      case 'prov': readForm(); UI.form.provider = d.v; UI.form.model = MODELS[d.v][0] || ''; UI.form.manual = false; UI.err = {}; break;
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
      case 'mode': p.mode = d.v; break;
      case 'at': p.at = +d.i; break;
      case 'all': A.toast('Đang phát cả bài', D[0].sentences.length + ' câu liên tiếp, không cần key'); return;
      case 'listen': A.toast('Đang phát mẫu', 'Nghe mp3 không cần key'); return;
      case 'rec': p.rec[p.at] = p.rec[p.at] === 'on' ? 'done' : 'on'; break;
      case 'grade': p.res[p.at] = 62 + (p.at * 9) % 34; break;
      case 'go': var nn = D[0].sentences.length, from = p.at; p.at = Math.max(0, Math.min(nn - 1, p.at + (+d.d)));
        if (+d.d > 0) { var ti = D.filter(function (x) { return x.slug === p.slug; })[0]; setProg(p.slug, Math.max(prog(p.slug, D.indexOf(ti)), from + 1)); } break;
    }
    A.render();
  }

  EP.register({
    id: 'topics', prefix: 'tp', sprint: 'Hằng ngày', title: 'Hằng ngày + API key',
    screens: [['#/ielts/topics', 'Danh sách chủ đề'], ['#/ielts/topics?page=2', 'Danh sách, trang 2'], ['#/ielts/topics/morning-routine', 'Màn luyện chủ đề'], ['#/ielts/topics/morning-routine?mode=repeat', 'Màn luyện · Nhắc lại'], ['#/ielts/topics/morning-routine?mode=speak', 'Màn luyện · Nói (chữ ẩn)'], ['#/settings?tab=keys', 'Cài đặt · API key'], ['#/settings?tab=keys&form=pick', 'Cài đặt · Thêm key (chọn sẵn)'], ['#/settings?tab=keys&form=manual', 'Cài đặt · Thêm key (nhập tay)'], ['#/settings?tab=keys&form=old', 'Cài đặt · Đổi model (model cũ)'], ['#/ielts/nokey?from=writing', 'Chưa có key (chấm bài Viết)']],
    route: function (p, q, api) {
      A = api;
      if (p[0] === 'settings' && q.tab === 'keys') { seedForm(q); return keysPage(); }
      if (p[0] !== 'ielts') return null;
      if (p[1] === 'nokey') return { active: 'topics', sub: true, title: 'Cần API key', html: '<div class="page tp-page">' + noKey(q.from) + '</div>' };
      if (p[1] !== 'topics') return null;
      if (p[2]) return { full: true, html: player(p[2], q) };
      return { active: 'topics', title: 'Hằng ngày', html: listPage(q) };
    },
    act: act
  });
})();
