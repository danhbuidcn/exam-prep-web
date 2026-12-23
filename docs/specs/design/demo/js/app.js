/* Demo chung toàn project: khung app + bộ định tuyến + registry. Màn của từng phân hệ nằm ở js/screens/<module>.js (EP.register).
   Link: #/path?k=v. Tham số khung: d=desktop|tablet|mobile (thiết bị), t=light|dark, menu=1 (mở sheet "Thêm"),
   shot=1 (ẩn thanh công cụ, dùng khi chụp ảnh), full=1 (shot: chụp cả trang), check=1 (in kết quả đo tràn ngang và vùng bấm).
   Điện thoại (< 768px): thanh tab dưới + sheet "Thêm". Tablet (768–1023): thanh tab dưới. Máy tính (≥ 1024): menu bên 256px. */
(function () {
  'use strict';
  var D = window.DATA, IC = window.ICONS, UI = EP.ui, KEY = 'ep-demo-v1', VKEY = 'ep-demo-view';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var frame = $('#frame');
  // Bộ máy dùng chung (js/engine.js): tiến độ, XP, chuỗi, ôn lặp lại… Ngày hôm nay của demo = D.TODAY + số lần bấm "Sang ngày mai".
  var ENG = EP.Engine.create({ storage: localStorage, today: D.TODAY, baseStreak: D.USER.streak, baseXp: D.USER.xp });
  EP.engine = ENG; EP.on = ENG.on;
  function syncToday() { D.TODAY = ENG.today(); }
  syncToday();
  var loaded = {};   // A.loadData: nạp lười data/<tên>.js (thẻ <script>, chạy được qua file://)
  function loadData(name) {
    window.REAL = window.REAL || {};
    if (window.REAL[name]) return Promise.resolve(window.REAL[name]);
    if (loaded[name]) return loaded[name];
    loaded[name] = new Promise(function (ok, bad) {
      var s = document.createElement('script'); s.src = 'data/' + name + '.js';
      s.onload = function () { window.REAL[name] ? ok(window.REAL[name]) : bad(new Error('data/' + name + '.js không gán REAL.' + name)); };
      s.onerror = function () { delete loaded[name]; bad(new Error('Không nạp được data/' + name + '.js')); };
      document.head.appendChild(s);
    });
    return loaded[name];
  }
  frame.innerHTML = '<div id="view"></div><div class="toasts" aria-live="polite"></div>';

  var S = load();
  var view = Object.assign({ device: 'desktop' }, safeJson(localStorage.getItem(VKEY)) || {});
  var ui = { more: false, acct: false, notif: false, dialog: null };
  var DEFAULT_ROUTE = '/ielts/plan';
  var KEEP = ['d', 't', 'shot', 'check', 'full'];

  function safeJson(s) { try { return JSON.parse(s); } catch (e) { return null; } }
  function load() { return safeJson(localStorage.getItem(KEY)) || { theme: 'system', locale: 'vi', user: clone(D.USER) }; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* bỏ qua */ } }
  function saveView() { try { localStorage.setItem(VKEY, JSON.stringify(view)); } catch (e) { /* bỏ qua */ } }
  function en() { return S.locale === 'en'; }
  function t(s) { return en() ? (D.EN[s] || s) : s; }
  var esc = UI.esc, ic = UI.ic;
  function isDark() { return S.theme === 'dark' || (S.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches); }
  function isPhone() { return view.device === 'mobile' || (view.device === 'desktop' && !parse().q.shot && window.innerWidth < 768); }
  function xpNow() { return ENG.xpTotal(); }
  function level(xp) { return Math.min(99, Math.floor(Math.sqrt(xp / 7)) + 1); }
  function levelPct(xp) { var l = level(xp), a = Math.pow(l - 1, 2) * 7, b = Math.pow(l, 2) * 7; return Math.round((xp - a) / (b - a) * 100); }
  function initials(n) { return (n || '?').trim().charAt(0).toUpperCase(); }

  // Kho dữ liệu mẫu riêng của từng phân hệ: A.store('s3-vocab').get('known', [])
  function store(id) {
    var p = 'ep-demo:' + id + ':';
    return {
      get: function (k, def) { var v = safeJson(localStorage.getItem(p + k)); return v == null ? def : v; },
      set: function (k, v) { try { localStorage.setItem(p + k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } },
      clear: function () { Object.keys(localStorage).filter(function (k) { return k.indexOf(p) === 0; }).forEach(function (k) { localStorage.removeItem(k); }); }
    };
  }

  // ── Link ──
  function parse() {
    var h = location.hash.replace(/^#/, '') || DEFAULT_ROUTE;
    var i = h.indexOf('?'), path = i < 0 ? h : h.slice(0, i), q = {};
    (i < 0 ? '' : h.slice(i + 1)).split('&').forEach(function (kv) { if (kv) { var p = kv.split('='); q[p[0]] = decodeURIComponent(p[1] || ''); } });
    return { path: path, parts: path.split('/').filter(Boolean), q: q };
  }
  function go(path) {
    var q = parse().q, keep = [];
    KEEP.forEach(function (k) { if (q[k]) keep.push(k + '=' + q[k]); });
    location.hash = path + (keep.length ? (path.indexOf('?') < 0 ? '?' : '&') + keep.join('&') : '');
  }
  function redirect(path) { history.replaceState(null, '', '#' + path); render(); }

  // ── Khung ngoài: thiết bị, màu, thu nhỏ cho vừa màn hình ──
  function applyFrame(q) {
    if (q.d && D.DEVICES[q.d]) { view.device = q.d; saveView(); }
    if (q.t === 'light' || q.t === 'dark') { S.theme = q.t; save(); }
    var dev = D.DEVICES[view.device], full = view.device === 'desktop' && !q.shot;
    frame.classList.toggle('full', full);
    frame.style.setProperty('--w', full ? '100%' : dev.w + 'px');
    frame.style.setProperty('--h', full ? (window.innerHeight - $('.tool').offsetHeight) + 'px' : dev.h + 'px');
    frame.classList.toggle('dark', isDark());
    document.body.classList.toggle('shot', !!q.shot);
    document.body.classList.toggle('vp', !!q.shot && !q.full);
    var avail = window.innerWidth - 48;
    frame.style.zoom = q.shot || full ? 1 : Math.min(1, avail / dev.w);
    $('#dev').value = view.device; $('#thm').value = isDark() ? 'dark' : 'light';
  }

  // ── Khung app: menu bên, thanh XP, thanh tab dưới ──
  function onItem(it, active) { return it[0] === active || (it[3] || []).some(function (m) { return m[0] === active; }) || (it[4] || []).indexOf(active) >= 0; }
  function navItems() { var a = []; D.NAV.forEach(function (g) { g[1].forEach(function (it) { a.push(it); }); }); return a; }
  function navLabel(slug) {
    if (slug === 'settings') return 'Cài đặt'; if (slug === 'account') return 'Tài khoản';
    var l = null; navItems().forEach(function (it) { if (onItem(it, slug)) l = it[1]; }); return l || slug;
  }
  function groupTabs(active) {
    var it = navItems().filter(function (x) { return onItem(x, active) && x[3] && x[3].length > 1; })[0];
    if (!it || parse().parts.length > 2) return '';
    return '<div class="seg gtabs" role="tablist">' + it[3].map(function (m) {
      var on = m[0] === active || (active === 'mistakes' && m[0] === 'error-log');
      return '<a class="segb' + (on ? ' on' : '') + '" role="tab" aria-selected="' + on + '" href="#/ielts/' + m[0] + '">' + t(m[1]) + '</a>';
    }).join('') + '</div>';
  }
  function withTabs(strip, content) {
    if (!strip) return content;
    if (!/^<div class="page/.test(content)) return strip + content;
    return content.replace(/^<div class="page/, '<div class="page gt').replace(/^(<div class="page[^>]*>)/, function (m) { return m + strip; });
  }
  function navHtml(active) {
    // 2026-12-08: "Tôi" is not in the side menu; the account block in the sidebar footer leads there (phone tab bar keeps it).
    return D.NAV.map(function (g) {
      return (g[0] ? '<p class="grp">' + t(g[0]) + '</p>' : '') + g[1].filter(function (it) { return it[0] !== 'me'; }).map(function (it) {
        var on = onItem(it, active);
        return '<a href="#/ielts/' + it[0] + '" class="' + (on ? 'on' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + ic(it[2] || it[1], 16) + '<span>' + t(it[1]) + '</span></a>';
      }).join('');
    }).join('');
  }
  function streakNow() {
    var v = null;
    EP.modules.some(function (m) { v = m.streak ? m.streak(parse(), API()) : null; return v != null; });
    return v == null ? ENG.streak() : v;
  }
  function statsHtml() {
    return '<span class="stat fl" title="' + t('Chuỗi ngày học') + '">' + ic('flame', 16) + streakNow() + '</span>' +
      '<span class="stat xp">' + ic('xp', 16) + xpNow() + ' XP</span><span class="chip">' + t('Cấp') + ' ' + level(xpNow()) + '</span>';
  }
  function whoHtml() {
    return '<div class="who"><span class="avatar sm" aria-hidden="true">' + initials(S.user.name) + '</span><span class="wt"><b>' + esc(S.user.name) + '</b><small>' + esc(S.user.email) + '</small></span></div>';
  }
  // Thanh trên (< 1024): chuỗi ngày · "Hôm nay x/y việc" (cùng nguồn với Hôm nay) · tiến độ tới band mục tiêu, có nhãn
  function topInfo() {
    var A = API(), r = null;
    EP.modules.some(function (m) { r = m.topbar ? m.topbar(parse(), A) : null; return r; });
    return r || { done: 0, total: 3, pct: 0, target: '7.0' };
  }
  function xpbar() {
    var i = topInfo();
    return '<div class="xpbar"><span class="stat fl" title="' + t('Chuỗi ngày học') + '">' + ic('flame', 18) + streakNow() + '</span>' +
      '<div class="xpt">' + UI.bar(i.pct) + '<small>' + t('Tới band') + ' ' + i.target + ' · ' + i.pct + '%</small></div>' +
      '<a class="tdchip' + (i.done >= i.total ? ' ok' : '') + '" href="#/ielts/plan/today">' + t('Hôm nay') + ' ' + i.done + '/' + i.total + ' ' + t('việc') + '</a>' +
      '<button type="button" class="ibtn tdai" data-act="s6:tt-open" data-v="free" aria-label="' + t('Mở Gia sư AI') + '">' + ic('Gia sư AI', 22) + '</button></div>';
  }
  // Thông báo thuộc về người dùng: số chưa đọc + hộp danh sách do phân hệ cung cấp (module.notifs(A) → { unread, html })
  function notifInfo() {
    var A = API(), r = null;
    EP.modules.some(function (m) { r = m.notifs ? m.notifs(A) : null; return r; });
    return r || { unread: 0, html: '' };
  }
  function badge(n) { return n ? '<i class="nbadge" aria-hidden="true">' + (n > 9 ? '9+' : n) + '</i>' : ''; }
  function unreadLabel(n) { return n ? ', ' + n + ' ' + t('chưa đọc') : ''; }
  function moreSheet(active) {
    var NI = notifInfo();
    var body = '<div class="macct">' + whoHtml() + '<div class="mstats">' + statsHtml() + '</div></div>' +
      D.NAV.map(function (g) {
        return '<p class="mgrp">' + t(g[0]) + '</p><div class="mgrid">' + g[1].map(function (it) {
          var on = onItem(it, active);
          return '<a class="mtile' + (on ? ' on' : '') + '" href="#/ielts/' + it[0] + '"' + (on ? ' aria-current="page"' : '') + '><span class="mic">' + ic(it[2] || it[1], 22) + '</span><span>' + t(it[1]) + '</span></a>';
        }).join('') + '</div>';
      }).join('') +
      '<p class="mgrp">' + t('Tài khoản') + '</p><div class="mgrid">' +
      '<a class="mtile' + (active === 'guide' ? ' on' : '') + '" href="#/guide"><span class="mic">' + ic('info', 22) + '</span><span>' + t('Hướng dẫn sử dụng') + '</span></a>' +
      '<button type="button" class="mtile" data-act="app:notif" aria-label="' + t('Thông báo') + unreadLabel(NI.unread) + '"><span class="mic mbell">' + ic('bell', 22) + badge(NI.unread) + '</span><span>' + t('Thông báo') + '</span></button>' +
      '<a class="mtile' + (active === 'account' ? ' on' : '') + '" href="#/account"><span class="mic">' + ic('user', 22) + '</span><span>' + t('Tài khoản') + '</span></a>' +
      '<a class="mtile' + (active === 'settings' ? ' on' : '') + '" href="#/settings"><span class="mic">' + ic('gear', 22) + '</span><span>' + t('Cài đặt') + '</span></a>' +
      '<button type="button" class="mtile dng" data-act="app:logout"><span class="mic">' + ic('logout', 22) + '</span><span>' + t('Đăng xuất') + '</span></button></div>';
    return dialogHtml({ title: t('Tất cả mục'), body: body, closeLabel: t('Đóng') });
  }
  // x = { active, html, sub } ; sub = màn phụ (Cài đặt, Tài khoản): điện thoại có hàng ‹ + tên màn
  function shell(x) {
    var active = x.active || '';
    render.active = active;
    var NI = notifInfo();
    // Q36b: the account block is one link to "Tôi" (which lists guide, notifications, account, settings, sign out). No popover menu.
    var onMe = active === 'me';
    var meItem = navItems().filter(function (i) { return i[0] === 'me'; })[0];
    var inMe = !!meItem && onItem(meItem, active);
    var ti = topInfo();
    // Same as the web footer: streak + "Hôm nay x/y việc", progress to the target band, the AI tutor row (opens the side panel), the account block.
    var sfoot = '<div class="sfoot"><div class="sstats"><span class="stat fl" title="' + t('Chuỗi ngày học') + '">' + ic('flame', 16) + streakNow() + '</span>' +
      '<a class="tdchip' + (ti.done >= ti.total ? ' ok' : '') + '" href="#/ielts/plan/today">' + t('Hôm nay') + ' ' + ti.done + '/' + ti.total + ' ' + t('việc') + '</a></div>' +
      '<small class="sband">' + t('Tới band') + ' ' + ti.target + ' · ' + ti.pct + '%</small>' +
      '<button type="button" class="srow" data-act="s6:tt-open" data-v="free">' + ic('Gia sư AI', 16) + '<span>' + t('Gia sư AI') + '</span></button>' +
      '<a class="acctbtn' + (inMe ? ' on' : '') + '"' + (inMe ? ' aria-current="page"' : '') + ' href="#/ielts/me"' + (NI.unread && !onMe ? ' aria-label="' + t('Tôi') + unreadLabel(NI.unread) + '"' : '') + '><span class="avatar sm" aria-hidden="true">' + initials(S.user.name) + (NI.unread && !onMe ? '<i class="adot" aria-hidden="true">' + (NI.unread > 9 ? '9+' : NI.unread) + '</i>' : '') + '</span><span class="wt"><b>' + esc(S.user.name) + '</b><small>' + esc(S.user.email) + '</small></span>' + ic('chev', 16) + '</a></div>';
    var side = '<aside class="side"><p class="logo">Exam Prep <span class="chip">IELTS</span></p><nav class="nav" aria-label="Menu">' + navHtml(active) + '</nav>' + sfoot + '</aside>';
    var sub = x.sub || active === 'settings' || active === 'account';
    var subhead = sub ? '<div class="subhead"><a class="ibtn" href="#/ielts/me" aria-label="' + t('Quay lại') + '">' + ic('chevl', 22) + '</a><b>' + t(x.title || navLabel(active)) + '</b></div>' : '';
    var inTabs = D.TABS.some(function (tb) { return onItem(navItems().filter(function (i) { return i[0] === tb[0]; })[0] || [tb[0]], active); });
    var tabbar = '<nav class="tabbar" aria-label="' + t('Thanh tab') + '">' + D.TABS.map(function (tb) {
      var on = onItem(navItems().filter(function (i) { return i[0] === tb[0]; })[0] || [tb[0]], active);
      return '<a href="#/ielts/' + tb[0] + '" class="' + (on ? 'on' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + ic(tb[1], 22) + '<span>' + t(tb[1]) + '</span></a>';
    }).join('') + '</nav>';
    return '<div class="shell">' + side + '<div class="col">' + (x.noxp ? '' : xpbar()) + '<main class="scroll">' + subhead + withTabs(groupTabs(active), x.html) + '</main>' + tabbar + '</div></div>';
  }

  // ── Hộp thoại giữa màn: A.openDialog({ title, body, closeLabel, doneLabel, onDone }) ──
  function dialogHtml(o) {
    return '<div class="scrim" data-act="app:dialogclose"></div><div class="bsheet' + (o.cls ? ' ' + o.cls : '') + '" role="dialog" aria-modal="true" tabindex="-1" aria-label="' + esc(o.title) + '">' +
      '<div class="bshead"><button type="button" class="lnkbtn" data-act="app:dialogclose">' + (o.closeLabel || t('Huỷ')) + '</button><b>' + esc(o.title) + '</b>' +
      (o.doneLabel ? '<button type="button" class="lnkbtn strong" data-act="app:dialogdone">' + o.doneLabel + '</button>' : '<span class="lnkbtn ghost"></span>') + '</div>' +
      '<div class="bsbody">' + (typeof o.body === 'function' ? o.body() : o.body) + '</div></div>';
  }
  function openDialog(o) {
    ui.dialog = o; render();
    // Focus ô nhập đầu hoặc nút chính; không focus nút Huỷ/Đóng (tránh khung đen quanh "Huỷ")
    var b = $('.bsheet .bsbody input, .bsheet .bsbody textarea, .bsheet .lnkbtn.strong, .bsheet .bsbody .btn.pri', frame) || $('.bsheet', frame);
    if (b) b.focus({ preventScroll: true });
  }
  function closeDialog() { ui.dialog = null; render(); }

  function overlays(active) {
    if (ui.dialog) return dialogHtml(ui.dialog);
    if (ui.notif) return '<div class="nsheet">' + dialogHtml({ title: t('Thông báo'), body: notifInfo().html, closeLabel: t('Đóng') }) + '</div>';
    if (ui.more) return moreSheet(active);
    return '';
  }

  // ── Toast: A.toast('Đã lưu', 'phụ đề', 'award|err|…') ──
  function toast(msg, sub, kind) {
    setTimeout(function () {
      var box = $('.toasts', frame); if (!box) return;
      var el = document.createElement('div'); el.className = 'toast ' + (kind || ''); el.setAttribute('role', 'status');
      el.innerHTML = '<span class="ti">' + ic(kind === 'award' ? 'award' : kind === 'lock' ? 'lock' : kind === 'err' ? 'alert' : 'check', 18) + '</span><div><b>' + esc(msg) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>';
      box.appendChild(el); setTimeout(function () { el.remove(); }, 4000);
    }, 30);
  }

  // ── Màn ──
  function render() {
    var r = parse(), p = r.parts, q = r.q;
    applyFrame(q);
    var keepScroll = render.last === r.path && $('.scroll', frame) ? $('.scroll', frame).scrollTop : 0;
    if (render.last !== r.path) { ui.more = false; ui.acct = false; ui.notif = false; ui.dialog = null; }
    render.last = r.path;
    if (q.menu === '1' && !render.menuDone) { render.menuDone = true; ui.more = true; }
    if (q.acct === '1' && !render.acctDone) { render.acctDone = true; ui.acct = true; }
    if (q.bell === '1' && !render.bellDone) { render.bellDone = true; ui.notif = true; }
    var A = API(), x = null;
    EP.modules.some(function (m) { x = m.route ? m.route(p, q, A) : null; return x; });
    if (x && x.redirect) return redirect(x.redirect);
    if (!x) x = { active: p[0] === 'ielts' ? (p[1] || 'dashboard') : '', title: p[0] === 'ielts' ? null : 'Không tìm thấy', html: UI.soon(p[0] === 'ielts' ? navLabel(p[1] || 'dashboard') : 'Không tìm thấy màn này', p[1] === 'dashboard' ? '' : '#/ielts/dashboard') };
    var html = x.full ? x.html : shell(x);
    if (x.full) render.active = x.active || '';
    $('#view', frame).innerHTML = html + overlays(render.active) + EP.modules.map(function (m) { return m.overlay ? m.overlay(A) || '' : ''; }).join('');
    var sb = $('.subhead b', frame), h1 = sb && $('.scroll h1', frame);   // hàng ‹ tên màn đã có tên → ẩn h1 trùng (< 1024)
    if (h1 && h1.textContent.trim() === sb.textContent.trim()) h1.classList.add('dup');
    $$(STRIPS, frame).forEach(fades);
    var sc = $('.scroll', frame); if (sc) sc.scrollTop = keepScroll;
    EP.modules.forEach(function (m) { if (m.after) m.after(A); });
    $('#scr').value = matchScreen(r);
    if (q.check) setTimeout(check, 300);
  }
  // Dải chip/tab cuộn ngang: mờ dần mép còn nội dung ẩn (gợi ý cuộn)
  var STRIPS = '.s6-scr, .qgrid, .s4-scrollx, .s2-hubnav, .seg, .s3v-tabs, .s5-filter, .s6-row, .s3v-filt, .gtabs, .s2-scrollx';
  function fades(el) {
    var more = el.scrollWidth > el.clientWidth + 2;
    el.classList.toggle('fade-r', more && el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
    el.classList.toggle('fade-l', more && el.scrollLeft > 2);
  }
  frame.addEventListener('scroll', function (ev) { if (ev.target.matches && ev.target.matches(STRIPS)) fades(ev.target); }, true);
  function matchScreen(r) {
    var qs = Object.keys(r.q).filter(function (k) { return KEEP.indexOf(k) < 0; }).map(function (k) { return k + '=' + r.q[k]; }).join('&');
    var h = '#' + r.path + (qs ? '?' + qs : '');
    var hit = EP.screens().filter(function (s) { return s.hash === h; })[0];
    return hit ? hit.hash : '';
  }

  // ── Đo kiểm (check=1): tràn ngang + vùng bấm nhỏ ──
  function check() {
    var fr = frame.getBoundingClientRect(), z = parseFloat(frame.style.zoom) || 1;
    var over = $$('*', frame).filter(function (el) { var r = el.getBoundingClientRect(); return r.width && r.right > fr.right + 1 && !el.closest('.gtabs, .qgrid, .ex-q, .seg'); }).length;
    var mobile = view.device === 'mobile';
    var small = $$('button, a.btn, .nav a, .tabbar a, input, .seg button', frame).filter(function (el) {
      if (!el.offsetParent || el.type === 'checkbox' || el.classList.contains('sw')) return false;
      return el.getBoundingClientRect().height / z < (mobile ? 44 : 30) - 0.5;
    }).map(function (el) { return (el.className || el.tagName) + ':' + (el.textContent || '').trim().slice(0, 12); });
    var out = document.getElementById('check') || document.body.appendChild(Object.assign(document.createElement('pre'), { id: 'check' }));
    out.textContent = 'CHECK ' + location.hash + ' scrollW=' + frame.scrollWidth + ' clientW=' + frame.clientWidth + ' overflowEls=' + over + ' smallTargets=' + small.length + (small.length ? ' [' + small.slice(0, 6).join(' | ') + ']' : '');
  }

  // ── Sự kiện: data-act="app:<tên>" do khung xử lý; "<tiền tố>:<tên>" chuyển cho phân hệ có prefix (mặc định = id) đó ──
  frame.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-act]');
    if (!el) {
      if (ev.target.closest('.mtile')) { ui.more = false; }
      if ((ui.notif || ui.acct) && (ev.target.closest('.notifpop a, .nsheet a') || !ev.target.closest('.notifpop, .nsheet, .acctmenu, .acctbtn'))) { ui.notif = false; ui.acct = false; render(); }
      return;
    }
    if ((ui.notif || ui.acct) && !el.closest('.notifpop, .nsheet, .acctmenu, .acctbtn')) { ui.notif = false; ui.acct = false; }
    var a = el.dataset.act, i = a.indexOf(':'), pre = a.slice(0, i), name = a.slice(i + 1);
    if (el.tagName === 'A') ev.preventDefault(); // link có data-act: phân hệ tự điều hướng (giữ kịch bản, tham số)
    if (pre === 'app') return appAct(name, el);
    var m = EP.modules.filter(function (x) { return (x.prefix || x.id) === pre; })[0];
    if (m && m.act) return m.act(name, el, API(), ev);
  });
  function appAct(a, el) {
    if (a === 'more') { ui.more = true; return render(); }
    if (a === 'acct') { ui.acct = !ui.acct; ui.notif = false; return render(); }
    if (a === 'notif') { ui.notif = !ui.notif; ui.acct = false; ui.more = false; return render(); }
    if (a === 'dialogclose') { ui.dialog = null; ui.more = false; ui.notif = false; return render(); }
    if (a === 'dialogdone') { var d = ui.dialog; ui.dialog = null; render(); return d && d.onDone && d.onDone(API()); }
    if (a === 'logout') { ui.more = false; ui.acct = false; ui.notif = false; return go('/login'); }
    if (a === 'retry') { return render(); }
    // 'noop': chỉ để nút trong mockup bấm được mà chưa làm gì
  }
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && (ui.dialog || ui.more || ui.notif || ui.acct)) { ui.dialog = null; ui.more = false; ui.notif = false; ui.acct = false; render(); }
  });

  // ── Thanh công cụ ──
  function fillScreens() {
    var groups = {}, order = [];
    EP.screens().forEach(function (s) { var g = (s.sprint ? s.sprint + ' · ' : '') + s.title; if (!groups[g]) { groups[g] = []; order.push(g); } groups[g].push(s); });
    $('#scr').innerHTML = '<option value="">— chọn màn —</option>' + order.map(function (g) {
      return '<optgroup label="' + esc(g) + '">' + groups[g].map(function (s) { return '<option value="' + esc(s.hash) + '">' + esc(s.label) + '</option>'; }).join('') + '</optgroup>';
    }).join('');
  }
  fillScreens();
  $('#scr').addEventListener('change', function () {
    var h = this.value; if (!h) return;
    if (h.indexOf('menu=1') >= 0 && view.device === 'desktop') { view.device = 'tablet'; saveView(); }
    go(h.slice(1));
  });
  $('#dev').addEventListener('change', function () { view.device = this.value; saveView(); ui.more = false; ui.notif = false; ui.dialog = null; var r = parse(); delete r.q.d; go(r.path + qs(r.q)); render(); });
  $('#thm').addEventListener('change', function () { S.theme = this.value; save(); render(); });
  $('#reset').addEventListener('click', function () {
    Object.keys(localStorage).filter(function (k) { return k.indexOf('ep-demo') === 0 && k !== VKEY; }).forEach(function (k) { localStorage.removeItem(k); });
    S = load(); ui = { more: false, acct: false, notif: false, dialog: null };
    ENG.reset(); syncToday();
    EP.modules.forEach(function (m) { if (m.reset) m.reset(); });
    go(DEFAULT_ROUTE); render();
  });
  $('#nextday').addEventListener('click', function () { ENG.nextDay(); toast('Sang ngày mai', ENG.today() + ' · chuỗi ' + ENG.streak() + ' ngày'); });
  // Mỗi lần có tiến độ mới (xong bài, ôn từ, sang ngày): vẽ lại để thanh XP/chuỗi/vòng mục tiêu và các màn đọc từ engine đổi theo
  ENG.on('progress', function () { syncToday(); $('#nextday').textContent = 'Sang ngày mai (' + ENG.today().slice(5) + ')'; if (!ui.dialog) render(); });
  document.addEventListener('visibilitychange', function () { document.hidden ? ENG.timer.pauseAll() : ENG.timer.resumeAll(); });
  function qs(q) { var a = Object.keys(q).filter(function (k) { return KEEP.indexOf(k) < 0; }).map(function (k) { return k + '=' + q[k]; }); return a.length ? '?' + a.join('&') : ''; }

  // API đưa cho module: A.S (trạng thái chung) · A.D (dữ liệu chung) · A.ui (component) · A.store(id) · A.go/render/toast/openDialog…
  function API() {
    return { S: S, D: D, t: t, esc: esc, ic: ic, ui: UI, go: go, redirect: redirect, parse: parse, render: render, save: save, toast: toast, isPhone: isPhone, view: view,
      $: $, $$: $$, frame: frame, clone: clone, store: store, engine: ENG, loadData: loadData, xp: xpNow, openDialog: openDialog, closeDialog: closeDialog, setDialog: function (o) { ui.dialog = o; }, dialogOpen: function () { return !!ui.dialog; }, level: level, shell: shell, active: function () { return render.active; } };
  }
  EP.api = API;
  window.addEventListener('hashchange', render);
  var lastPhone = isPhone();
  window.addEventListener('resize', function () { applyFrame(parse().q); if (isPhone() !== lastPhone) { lastPhone = isPhone(); render(); } });
  render();
})();
