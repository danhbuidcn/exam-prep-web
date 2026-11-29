/* Danh sách dài dùng chung: ô tìm + bộ lọc + phân trang ("Trang") hoặc "Xem thêm" ("Thêm"). Chuẩn: docs/specs/design/lists.md.
   Dùng: EP.list.view(A, q, cfg) trả HTML của cả khối (công cụ + kết quả + chân). Mỗi route chỉ 1 danh sách.
   cfg = { id, items, kind: 'page'|'more', size, placeholder, text(item) → chuỗi để tìm, layout: 'grid'|'rows', cls,
           filters: [{ key, label, options: [[giá trị, nhãn]…], test(item, giá trị) }], row(item, A) → HTML,
           empty: { title, desc, icon, action } }
   Trạng thái nằm ở URL (q, <khoá lọc>, page, size) — đổi bằng history.replaceState, không vẽ lại cả trang qua hashchange.
   ?state=loading|error|empty để xem 3 trạng thái còn lại. Mọi class bắt đầu bằng "ls-" (css/lists.css). */
(function () {
  'use strict';
  window.EP = window.EP || {};
  var S = {};            // id → { q, f, page, shown, hash, busy, moreErr }
  var MULT_KEY = 'ep-demo:list-mult';
  var LAG = 280;         // độ trễ giả lập của server khi đổi trang/lọc (để thấy trạng thái "đang tải trang khác")

  function norm(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase(); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mult() { try { return [1, 2, 4].indexOf(+localStorage.getItem(MULT_KEY)) >= 0 ? +localStorage.getItem(MULT_KEY) : 1; } catch (e) { return 1; } }
  function setMult(m) { try { localStorage.setItem(MULT_KEY, String(m)); } catch (e) { /* bỏ qua */ } }
  function vn(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  var CFG = {};          // id → cfg gần nhất (để act biết số mục, cỡ…)

  function hashParts() { var h = location.hash.slice(1), i = h.indexOf('?'); return { path: i < 0 ? h : h.slice(0, i), params: new URLSearchParams(i < 0 ? '' : h.slice(i + 1)) }; }
  function seed(id, cfg, q) {
    var st = { q: String(q.q || '').slice(0, 60), f: {}, page: Math.max(1, parseInt(q.page, 10) || 1), shown: 0, hash: location.hash, busy: false, moreErr: false };
    (cfg.filters || []).forEach(function (f) { st.f[f.key] = q[f.key] != null && f.options.some(function (o) { return o[0] === q[f.key]; }) ? q[f.key] : 'all'; });
    st.shown = cfg.kind === 'more' ? Math.max(1, parseInt(q.shown, 10) || 1) * cfg.size : 0;
    S[id] = st; return st;
  }
  // Ghi trạng thái vào URL (giá trị mặc định không ghi).
  function sync(id) {
    var st = S[id], cfg = CFG[id], hp = hashParts(), p = hp.params;
    ['q', 'page', 'size', 'shown'].concat((cfg.filters || []).map(function (f) { return f.key; })).forEach(function (k) { p.delete(k); });
    if (st.q) p.set('q', st.q);
    (cfg.filters || []).forEach(function (f) { if (st.f[f.key] !== 'all') p.set(f.key, st.f[f.key]); });
    if (cfg.kind === 'page' && st.page > 1) p.set('page', st.page);
    if (cfg.kind === 'page' && mult() > 1) p.set('size', cfg.size * mult());
    var s = p.toString();
    history.replaceState(null, '', '#' + hp.path + (s ? '?' + s : ''));
    st.hash = location.hash;
  }
  function size(cfg) { return cfg.kind === 'page' ? cfg.size * mult() : cfg.size; }
  function applyFilters(cfg, st, items, skip) {
    var qs = norm(st.q).trim();
    return items.filter(function (it) {
      if (qs && norm(cfg.text(it)).indexOf(qs) < 0) return false;
      return (cfg.filters || []).every(function (f) { return f.key === skip || st.f[f.key] === 'all' || f.test(it, st.f[f.key]); });
    });
  }

  function pageNums(cur, pages) {
    var set = {}, out = [], last = 0;
    [1, pages, cur - 1, cur, cur + 1].forEach(function (n) { if (n >= 1 && n <= pages) set[n] = 1; });
    Object.keys(set).map(Number).sort(function (a, b) { return a - b; }).forEach(function (n) { if (last && n - last > 1) out.push('…'); out.push(n); last = n; });
    return out;
  }
  function pager(A, id, cfg, st, total, sz) {
    var pages = Math.max(1, Math.ceil(total / sz)), cur = Math.min(st.page, pages), phone = A.isPhone();
    var btn = function (label, v, o) { o = o || {}; return '<button type="button" class="ls-pn' + (o.on ? ' on' : '') + '" data-act="list:page" data-id="' + id + '" data-v="' + v + '" aria-label="' + o.aria + '"' + (o.on ? ' aria-current="page"' : '') + (o.off ? ' disabled' : '') + '>' + label + '</button>'; };
    var prev = btn('‹', cur - 1, { aria: 'Trang trước', off: cur <= 1 }), next = btn('›', cur + 1, { aria: 'Trang sau', off: cur >= pages });
    if (pages <= 1) return '';
    var mid = phone ? '<span class="ls-pc">Trang ' + cur + '/' + pages + '</span>'
      : pageNums(cur, pages).map(function (n) { return n === '…' ? '<span class="ls-pe" aria-hidden="true">…</span>' : btn(n, n, { on: n === cur, aria: 'Trang ' + n }); }).join('');
    var opts = [1, 2, 4].map(function (m) { var n = cfg.size * m; return '<option value="' + m + '"' + (m === mult() ? ' selected' : '') + '>' + n + ' / trang</option>'; }).join('');
    return '<nav class="ls-pager" aria-label="Phân trang">' + (phone ? '' : '<span class="hint ls-pt">' + vn(total) + ' mục</span>') + '<span class="ls-pnums">' + prev + mid + next + '</span>' +
      (phone ? '' : '<select class="ls-psz" data-lsize data-id="' + id + '" aria-label="Số mục mỗi trang">' + opts + '</select>') + '</nav>';
  }
  function more(A, id, cfg, st, total, shown) {
    if (total <= cfg.size) return '';
    var left = total - shown;
    return '<div class="ls-more"><span class="hint">Đang hiện ' + vn(shown) + '/' + vn(total) + '</span>' +
      (left > 0 ? A.ui.btn(st.moreErr ? 'Thử lại' : 'Xem thêm ' + Math.min(cfg.size, left), { kind: 'out', act: 'list:more', data: { id: id }, icon: st.moreErr ? 'refresh' : null }) : '') +
      (st.moreErr ? '<span class="ls-merr" role="alert">Không tải thêm được. Các mục đã hiện vẫn giữ nguyên.</span>' : '') + '</div>';
  }

  function toolbar(A, id, cfg, st, items, off) {
    var phone = A.isPhone(), dis = off ? ' disabled' : '';
    var search = '<label class="ls-search" role="search"><span class="ls-sr">Tìm</span>' + A.ic('search', 18) + '<input type="search" class="ls-q" data-lsq data-id="' + id + '" value="' + esc(st.q) + '" placeholder="' + esc(cfg.placeholder || 'Tìm') + '" maxlength="60" autocomplete="off"' + dis + '>' +
      (st.q ? '<button type="button" class="ls-x" data-act="list:clearq" data-id="' + id + '" aria-label="Xoá ô tìm">' + A.ic('x', 16) + '</button>' : '') + '</label>';
    var filters = (cfg.filters || []).map(function (f) {
      var rest = applyFilters(cfg, st, items, f.key);
      var opts = f.options.map(function (o) {
        var n = o[0] === 'all' ? rest.length : rest.filter(function (it) { return f.test(it, o[0]); }).length;
        return { v: o[0], label: o[1], n: n, off: n === 0 && o[0] !== st.f[f.key] };
      });
      var chars = opts.reduce(function (n, o) { return n + o.label.length; }, 0);
      if (phone || opts.length > 5 || chars > 30) {
        return '<label class="ls-fg"><span class="ls-fl">' + esc(f.label) + '</span><select class="ls-sel" data-lsel data-id="' + id + '" data-k="' + f.key + '" aria-label="' + esc(f.label) + '"' + dis + '>' +
          opts.map(function (o) { return '<option value="' + esc(o.v) + '"' + (o.v === st.f[f.key] ? ' selected' : '') + (o.off ? ' disabled' : '') + '>' + esc(o.label) + ' (' + vn(o.n) + ')</option>'; }).join('') + '</select></label>';
      }
      return '<div class="ls-fg" role="group" aria-label="' + esc(f.label) + '"><span class="ls-fl">' + esc(f.label) + '</span><span class="seg ls-seg">' + opts.map(function (o) {
        return '<button type="button" class="' + (o.v === st.f[f.key] ? 'on' : '') + '" data-act="list:f" data-id="' + id + '" data-k="' + f.key + '" data-v="' + esc(o.v) + '" aria-pressed="' + (o.v === st.f[f.key]) + '"' + (o.off || off ? ' disabled' : '') + '>' + esc(o.label) + ' <small>' + vn(o.n) + '</small></button>';
      }).join('') + '</span></div>';
    }).join('');
    return '<div class="ls-bar">' + search + (filters ? '<div class="ls-filters">' + filters + '</div>' : '') + '</div>';
  }
  function summary(A, id, cfg, st, total) {
    var chips = (cfg.filters || []).filter(function (f) { return st.f[f.key] !== 'all'; }).map(function (f) {
      var o = f.options.filter(function (x) { return x[0] === st.f[f.key]; })[0];
      return '<span class="chip ls-chip">' + esc(f.label) + ': ' + esc(o ? o[1] : st.f[f.key]) + '<button type="button" data-act="list:f" data-id="' + id + '" data-k="' + f.key + '" data-v="all" aria-label="Bỏ lọc ' + esc(f.label) + '">' + A.ic('x', 12) + '</button></span>';
    }).join('');
    var any = st.q || chips;
    return '<div class="ls-sum"><span class="ls-n" aria-live="polite"><b>' + vn(total) + '</b> kết quả</span>' + chips + (any ? '<button type="button" class="lnkbtn ls-clear" data-act="list:clear" data-id="' + id + '">Xoá bộ lọc</button>' : '') + '</div>';
  }

  function view(A, q, cfg) {
    var id = cfg.id; CFG[id] = cfg;
    var st = S[id];
    if (!st || st.hash !== location.hash) st = seed(id, cfg, q);
    var items = cfg.items, state = q.state;
    if (state === 'empty' || !items.length) {
      return '<div class="ls ' + (cfg.cls || '') + '">' + A.ui.empty(cfg.empty || { title: 'Chưa có mục nào', icon: 'inbox' }) + '</div>';
    }
    if (state === 'loading') {
      var sk = new Array(Math.min(cfg.size, 8) + 1).join('<div class="ls-skc card"><i></i><i></i><i></i></div>');
      return '<div class="ls ' + (cfg.cls || '') + '" aria-busy="true">' + toolbar(A, id, cfg, st, items, true) + '<div class="ls-sum"><span class="ls-n">Đang tải…</span></div><div class="ls-' + (cfg.layout === 'rows' ? 'rows' : 'grid') + ' ls-skel" role="status" aria-label="Đang tải">' + sk + '</div></div>';
    }
    if (state === 'error') {
      return '<div class="ls ' + (cfg.cls || '') + '">' + toolbar(A, id, cfg, st, items, false) + A.ui.error({ title: 'Không tải được danh sách', act: 'list:retry' }) + '</div>';
    }
    var all = applyFilters(cfg, st, items), total = all.length, sz = size(cfg), body, foot, shown = 0;
    if (cfg.kind === 'page') {
      var pages = Math.max(1, Math.ceil(total / sz)); st.page = Math.min(st.page, pages);
      body = all.slice((st.page - 1) * sz, st.page * sz); foot = pager(A, id, cfg, st, total, sz);
    } else {
      if (!st.shown) st.shown = cfg.size;
      shown = Math.min(st.shown, total); body = all.slice(0, shown); foot = more(A, id, cfg, st, total, shown);
    }
    var list = !total ? '<div class="ls-none">' + A.ui.empty({ icon: 'search', title: st.q ? 'Không có kết quả cho "' + esc(st.q) + '"' : 'Không có kết quả', desc: 'Thử từ khác hoặc bỏ bớt bộ lọc.', action: A.ui.btn('Xoá bộ lọc', { kind: 'out', act: 'list:clear', data: { id: id } }) }) + '</div>'
      : cfg.layout === 'rows' ? '<ul class="ls-rows">' + body.map(function (it) { return '<li>' + cfg.row(it, A) + '</li>'; }).join('') + '</ul>'
        : '<div class="ls-grid">' + body.map(function (it) { return cfg.row(it, A); }).join('') + '</div>';
    return '<div class="ls ' + (cfg.cls || '') + (st.busy ? ' busy' : '') + '"' + (st.busy ? ' aria-busy="true"' : '') + ' id="ls-' + id + '">' + toolbar(A, id, cfg, st, items, false) + summary(A, id, cfg, st, total) + list + foot + '</div>';
  }

  // Giả lập server: đánh dấu "đang tải" rồi vẽ lại sau LAG ms.
  function lag(A, id, fn, scrollTop) {
    var st = S[id]; fn(st); sync(id); st.busy = true; A.render();
    setTimeout(function () { st.busy = false; A.render(); if (scrollTop) { var el = A.$('#ls-' + id, A.frame); if (el) el.scrollIntoView({ block: 'start' }); } }, LAG);
  }
  function resetPaging(cfg, st) { st.page = 1; st.shown = cfg.kind === 'more' ? cfg.size : 0; st.moreErr = false; }

  var timer = null, refocus = null;
  EP.register({
    id: 'list', prefix: 'list', sprint: 'Nền', title: 'Danh sách dài', screens: [],
    route: function () { return null; },
    act: function (a, el, A) {
      var id = el.dataset.id, st = S[id], cfg = CFG[id];
      if (a === 'retry') { var hp = hashParts(); hp.params.delete('state'); return A.go(hp.path + (hp.params.toString() ? '?' + hp.params.toString() : '')); }
      if (!st || !cfg) return;
      if (a === 'f') return lag(A, id, function (s) { s.f[el.dataset.k] = el.dataset.v; resetPaging(cfg, s); });
      if (a === 'page') return lag(A, id, function (s) { s.page = Math.max(1, +el.dataset.v); }, true);
      if (a === 'clear') return lag(A, id, function (s) { s.q = ''; Object.keys(s.f).forEach(function (k) { s.f[k] = 'all'; }); resetPaging(cfg, s); });
      if (a === 'clearq') { st.q = ''; resetPaging(cfg, st); sync(id); refocus = id; return A.render(); }
      if (a === 'more') {
        if (st.moreErr) { st.moreErr = false; }
        else if (new URLSearchParams(location.hash.split('?')[1] || '').get('moreerr') === '1' && !st.triedErr) { st.triedErr = true; st.moreErr = true; return A.render(); }
        st.busy = false; st.shown += cfg.size; sync(id); return A.render();
      }
    },
    after: function (A) {
      var fr = A.frame;
      if (!fr.__lsBound) {
        fr.__lsBound = true;
        fr.addEventListener('input', function (ev) {
          var t = ev.target; if (!t.matches || !t.matches('[data-lsq]')) return;
          var id = t.dataset.id, st = S[id], cfg = CFG[id]; if (!st) return;
          st.q = t.value.slice(0, 60); clearTimeout(timer);
          timer = setTimeout(function () { resetPaging(cfg, st); sync(id); refocus = id; EP.api().render(); }, 250);
        });
        fr.addEventListener('keydown', function (ev) {
          var t = ev.target; if (ev.key !== 'Enter' || !t.matches || !t.matches('[data-lsq]')) return;
          clearTimeout(timer); var id = t.dataset.id, st = S[id], cfg = CFG[id]; st.q = t.value.slice(0, 60); resetPaging(cfg, st); sync(id); refocus = id; EP.api().render();
        });
        fr.addEventListener('change', function (ev) {
          var t = ev.target; if (!t.matches) return;
          if (t.matches('[data-lsel]')) { var id = t.dataset.id; lag(EP.api(), id, function (s) { s.f[t.dataset.k] = t.value; resetPaging(CFG[id], s); }); }
          else if (t.matches('[data-lsize]')) { setMult(+t.value); var id2 = t.dataset.id; lag(EP.api(), id2, function (s) { s.page = 1; }); }
        });
      }
      if (refocus) { var qi = A.$('[data-lsq][data-id="' + refocus + '"]', fr); refocus = null; if (qi) { qi.focus(); qi.setSelectionRange(qi.value.length, qi.value.length); } }
    },
    reset: function () { S = {}; }
  });

  EP.list = { view: view, norm: norm };
})();
