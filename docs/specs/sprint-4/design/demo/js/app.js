/* Demo S4 bấm được (copy từ demo S3: màn S3 ở s3.js giữ nguyên; màn S4 ở s4*.js): chuyển màn bằng #/..., dữ liệu mẫu lưu trong localStorage.
   Tham số trên link: d=desktop|tablet|mobile (thiết bị), t=light|dark, menu=1 (mở menu),
   shot=1 (ẩn thanh công cụ để chụp ảnh), check=1 (in kết quả đo cuộn ngang và vùng bấm).
   Điện thoại (< 768px): thanh tab dưới, menu "Thêm", Cài đặt/Tài khoản dạng danh sách + hộp thoại giữa màn. */
(function () {
  'use strict';
  var D = window.DATA, IC = window.ICONS, KEY = 'ep-demo-s4-v1', VKEY = 'ep-demo-s4-view';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var frame = $('#frame');
  frame.innerHTML = '<div id="view"></div><div class="toasts" aria-live="polite"></div>';

  var S = load();
  var view = Object.assign({ device: 'desktop' }, JSON.parse(localStorage.getItem(VKEY) || '{}'));
  var ui = freshUi();
  var BANDS = []; for (var b = 4; b <= 9; b += 0.5) BANDS.push(b.toFixed(1));
  var TABS = [['dashboard', 'Tổng quan'], ['roadmap', 'Lộ trình'], ['mock-tests', 'Đề thi thử'], ['vocab', 'Từ vựng']];

  function EXT() { return [window.S4, window.S3].filter(Boolean); }
  function freshUi() {
    return { menu: false, more: false, pop: false, draft: null, errs: {}, pw: {}, pwErr: {}, auth: {}, authErr: {}, mail: null, showPw: false,
      picker: null, edit: null, editVal: null, editErr: null, delAsk: false };
  }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.settings) return s; } catch (e) { /* bỏ qua */ }
    return clone(D.SEED);
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
  function saveView() { localStorage.setItem(VKEY, JSON.stringify(view)); }
  function t(s) { return S.locale === 'en' ? (D.EN[s] || s) : s; }
  function en() { return S.locale === 'en'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ic(n, sz) {
    sz = sz || 16;
    return '<svg class="ic" width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>';
  }
  function isDark() { return S.theme === 'dark' || (S.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches); }
  function isPhone() { return view.device === 'mobile' || (view.device === 'desktop' && !parse().q.shot && window.innerWidth < 768); }
  function dmy(iso) { var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function addDays(iso, n) { var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function daysBetween(a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5); }
  function level(xp) { return Math.min(99, Math.floor(Math.sqrt(xp / 7)) + 1); }
  function initials(n) { return (n || '?').trim().charAt(0).toUpperCase(); }
  function validTime(v) { return /^([01]\d|2[0-3]):[0-5]\d$/.test(v || '') && v >= '08:00' && v <= '22:00'; }
  function timeErr() { return en() ? 'Reminder must be HH:MM between 08:00 and 22:00' : 'Giờ nhắc dạng HH:MM, từ 08:00 đến 22:00'; }

  // ── Link: #/path?k=v ──
  function parse() {
    var h = location.hash.replace(/^#/, '') || '/ielts/dashboard';
    var i = h.indexOf('?'), path = i < 0 ? h : h.slice(0, i), q = {};
    (i < 0 ? '' : h.slice(i + 1)).split('&').forEach(function (kv) { if (kv) { var p = kv.split('='); q[p[0]] = decodeURIComponent(p[1] || ''); } });
    return { path: path, parts: path.split('/').filter(Boolean), q: q };
  }
  function go(path) { var q = parse().q, keep = []; ['d', 't', 'shot', 'check'].forEach(function (k) { if (q[k]) keep.push(k + '=' + q[k]); }); location.hash = path + (keep.length ? (path.indexOf('?') < 0 ? '?' : '&') + keep.join('&') : ''); }
  function redirect(path) { history.replaceState(null, '', '#' + path); render(); }

  // ── Khung ngoài: thiết bị, màu, phóng nhỏ cho vừa màn hình ──
  function applyFrame(q) {
    if (q.d && D.DEVICES[q.d]) { view.device = q.d; saveView(); }
    if (q.t === 'light' || q.t === 'dark') { S.theme = q.t; save(); }
    var dev = D.DEVICES[view.device], full = view.device === 'desktop' && !q.shot;
    frame.classList.toggle('full', full);
    frame.style.setProperty('--w', full ? '100%' : dev.w + 'px');
    frame.style.setProperty('--h', full ? (window.innerHeight - $('.tool').offsetHeight) + 'px' : dev.h + 'px');
    frame.classList.toggle('dark', isDark());
    document.body.classList.toggle('shot', !!q.shot);
    var avail = window.innerWidth - 48;
    frame.style.zoom = q.shot || full ? 1 : Math.min(1, avail / dev.w);
    $('#dev').value = view.device; $('#thm').value = isDark() ? 'dark' : 'light';
  }

  // ── Màn ──
  function render() {
    var r = parse(), p = r.parts, q = r.q;
    applyFrame(q);
    if (q.guest && S.session) { S.session = null; save(); }
    if (q.new && S.onboarded) { S.session = S.session || D.DEMO_USER.email; S.onboarded = false; S.survey = {}; save(); }
    var keepScroll = render.last === r.path && $('.scroll', frame) ? $('.scroll', frame).scrollTop : 0;
    if (render.last !== r.path) { ui.pop = false; ui.errs = {}; ui.picker = null; ui.edit = null; ui.more = false; ui.cal = null; }
    render.last = r.path;
    if (q.menu === '1' && !render.menuDone) { render.menuDone = true; if (isPhone()) ui.more = true; else ui.menu = true; }

    var pub = ['login', 'signup', 'forgot', 'check-email', 'reset', 'privacy', 'terms'];
    var html;
    if (pub.indexOf(p[0]) >= 0) {
      if (S.session && p[0] === 'login') return redirect('/' + S.program + '/dashboard');
      html = authScreen(p[0]);
    } else if (!S.session) {
      return redirect('/login');
    } else if (p[0] === 'onboarding') {
      if (S.onboarded) return redirect('/' + S.program + '/dashboard');
      html = onboarding(Math.min(10, Math.max(1, +p[1] || 1)));
    } else if (!S.onboarded) {
      return redirect('/onboarding/1');
    } else if (p[0] === 'settings') {
      if (!ui.draft) ui.draft = clone(S.settings);
      html = shell('settings', isPhone() ? settingsList() : settingsPage());
    } else if (p[0] === 'account') {
      html = shell('account', accountPage());
    } else if (p[0] === 'ielts' || p[0] === 'toeic') {
      if (S.program !== p[0]) { S.program = p[0]; save(); }
      var x = null; EXT().some(function (m) { x = m.route && m.route(p, r.q, API()); return x; }); // S4 trước, không có thì S3
      if (x && x.redirect) return redirect(x.redirect);
      html = x ? (x.full ? x.html : shell(x.active, x.html)) : shell(p[1] || 'dashboard', soon(p[1] || 'dashboard'));
    } else {
      return redirect('/login');
    }
    if (p[0] !== 'settings') ui.draft = null;
    $('#view', frame).innerHTML = html + overlays() + (p[0] !== 'settings' ? EXT().map(function (m) { return m.overlay ? m.overlay(API()) : ''; }).join('') : '');
    EXT().forEach(function (m) { if (m.after) m.after(API()); });
    var sc = $('.scroll', frame); if (sc) sc.scrollTop = keepScroll;
    focusPicker();
    $('#scr').value = matchScreen(r);
    toolbar(p[0]);
    if (q.check) setTimeout(check, 300);
  }

  function matchScreen(r) {
    var qs = Object.keys(r.q).filter(function (k) { return ['d', 't', 'shot', 'check'].indexOf(k) < 0; }).map(function (k) { return k + '=' + r.q[k]; }).join('&');
    var h = '#' + r.path + (qs ? '?' + qs : '');
    var hit = D.SCREENS.filter(function (s) { return s[0] === h; })[0];
    return hit ? hit[0] : '';
  }

  function toolbar(page) {
    var sim = $('#sim');
    sim.hidden = page !== 'check-email';
    if (!sim.hidden) sim.textContent = ui.mail && ui.mail.kind === 'reset' ? 'Mô phỏng: bấm link đặt lại trong email' : 'Mô phỏng: bấm link xác nhận trong email';
    $('#acct').textContent = 'Tài khoản mẫu: ' + D.DEMO_USER.email + ' / ' + D.DEMO_USER.password;
  }

  // ── Ô chọn tự vẽ: máy tính/tablet thả xuống, điện thoại hộp thoại giữa màn ──
  // scope: draft (Cài đặt máy tính) · sv (khảo sát) · set (Cài đặt điện thoại, lưu ngay) · program · pause
  function optsFor(k) {
    if (k === 'band' || /^sk[LRWS]$/.test(k)) return BANDS.map(function (x) { return [x, x]; });
    if (k === 'current') return [['', en() ? 'Not sure' : 'Không nhớ']].concat(BANDS.slice(0, 9).map(function (x) { return [x, x]; }));
    if (k === 'tz') return D.TIMEZONES;
    if (k === 'module') return [['academic', 'Academic', t('Du học, làm việc chuyên môn')], ['general', 'General', t('Định cư, làm việc phổ thông')]];
    if (k === 'theme') return [['system', t('Hệ thống')], ['light', t('Sáng')], ['dark', t('Tối')]];
    if (k === 'locale') return [['vi', 'Tiếng Việt'], ['en', 'English']];
    if (k === 'program') return [['ielts', 'IELTS'], ['toeic', 'TOEIC']];
    if (k === 'pause') return [['0', t('Không tạm dừng')], ['1', t('1 ngày')], ['7', t('7 ngày')], ['30', t('30 ngày')]];
    return [];
  }
  var TITLES = { band: 'Band tổng', skL: 'Nghe', skR: 'Đọc', skW: 'Viết', skS: 'Nói', current: 'Band gần nhất', tz: 'Múi giờ', module: 'Loại IELTS',
    theme: 'Chế độ màu', locale: 'Ngôn ngữ', program: 'Chương trình', pause: 'Tạm dừng' };
  function valFor(scope, k) {
    if (scope === 'draft') return ui.draft[k];
    if (scope === 'sv') return S.survey[k] || '';
    if (scope === 'program') return S.program;
    if (scope === 'pause') return S.settings.pausedUntil && S.settings.pausedUntil > D.TODAY ? '' : '0';
    if (k === 'theme' || k === 'locale') return S[k];
    return S.settings[k];
  }
  function labelFor(k, v) { var o = optsFor(k).filter(function (x) { return x[0] === String(v); })[0]; return o ? o[1] : v; }
  function pickBtn(scope, k, cls) {
    var v = valFor(scope, k), open = ui.picker && ui.picker.scope === scope && ui.picker.k === k;
    return '<span class="pickwrap ' + (cls || '') + '"><button type="button" class="pick" data-act="pick" data-scope="' + scope + '" data-k="' + k + '" aria-haspopup="listbox" aria-expanded="' + !!open + '" aria-label="' + t(TITLES[k] || k) + '">' +
      '<span class="pv">' + esc(labelFor(k, v)) + '</span>' + ic('chevd', 16) + '</button>' + (open && !isPhone() ? listbox(scope, k, 'drop') : '') + '</span>';
  }
  function listbox(scope, k, kind) {
    var v = String(valFor(scope, k));
    return '<div class="plist ' + kind + '" role="listbox" aria-label="' + t(TITLES[k] || k) + '">' + optsFor(k).map(function (o) {
      var on = o[0] === v;
      return '<button type="button" role="option" aria-selected="' + on + '" class="po' + (on ? ' on' : '') + '" data-act="pickset" data-scope="' + scope + '" data-k="' + k + '" data-v="' + o[0] + '">' +
        '<span><span class="pl">' + esc(o[1]) + '</span>' + (o[2] ? '<small>' + esc(o[2]) + '</small>' : '') + '</span>' + (on ? ic('check', 18) : '') + '</button>';
    }).join('') + '</div>';
  }
  function focusPicker() {
    if (ui.cal && ui.cal.refocus) { var rf = $(ui.cal.refocus, frame); ui.cal.refocus = null; if (rf) rf.focus({ preventScroll: true }); return; }
    if (!ui.picker && !ui.edit) return;
    var el = $('.plist .po.on', frame) || $('.plist .po', frame) || $('.bsheet input', frame);
    if (el) el.focus({ preventScroll: !!ui.picker && !isPhone() ? false : true });
  }
  function setPicked(scope, k, v) {
    if (scope === 'draft') {
      ui.draft[k] = v;
      if (k === 'band') { var sk = defaultSkills(+v); ['L', 'R', 'W', 'S'].forEach(function (x) { ui.draft['sk' + x] = sk[x].toFixed(1); }); }
    } else if (scope === 'sv') { S.survey[k] = v; save(); }
    else if (scope === 'program') { S.program = v; save(); ui.picker = null; return go('/' + v + '/dashboard'); }
    else if (scope === 'pause') {
      S.settings.pausedUntil = v === '0' ? null : addDays(D.TODAY, +v); save();
      if (v !== '0') toast((en() ? 'Paused until ' : 'Đã tạm dừng đến ') + dmy(S.settings.pausedUntil), en() ? 'Your streak is kept.' : 'Chuỗi ngày học được giữ nguyên.');
    } else {
      if (k === 'theme' || k === 'locale') S[k] = v; else S.settings[k] = v;
      if (k === 'band') { var s2 = defaultSkills(+v); ['L', 'R', 'W', 'S'].forEach(function (x) { S.settings['sk' + x] = s2[x].toFixed(1); }); }
      save(); toast(t('Đã lưu'));
    }
    ui.picker = null; render();
  }
  function timeInput(attrs, value, bad) {
    return '<input class="inp m' + (bad ? ' bad' : '') + '" type="text" inputmode="numeric" autocomplete="off" placeholder="HH:MM" maxlength="5" data-time="1" value="' + esc(value || '') + '" ' + attrs + '>';
  }

  // ── Ô chọn ngày + bảng lịch tự vẽ (giá trị luôn là yyyy-mm-dd) ──
  var MONTHS_VI = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
  var MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function monthName(m, short) { var n = (en() ? MONTHS_EN : MONTHS_VI)[m]; return short && en() ? n.slice(0, 3) : n; }
  function isoOf(y, m, d) { return new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10); }
  function dateField(kind, key, value, o) {
    o = o || {};
    var id = kind + ':' + key, open = ui.cal && ui.cal.id === id;
    return '<span class="datewrap' + (o.full ? ' full' : '') + '"><button type="button" class="inp datebtn' + (o.full ? ' full' : '') + (o.bad ? ' bad' : '') + (value ? '' : ' empty') +
      '" data-act="cal" data-id="' + id + '" aria-haspopup="dialog" aria-expanded="' + !!open + '" aria-label="' + esc(o.label || '') + (value ? ': ' + dmy(value) : '') + '"' + (o.disabled ? ' disabled' : '') + '>' +
      '<span>' + (value ? dmy(value) : (en() ? 'dd/mm/yyyy' : 'dd/mm/yyyy')) + '</span>' + ic('calendar', 18) + '</button>' + (open ? calendar(value, o.label) : '') + '</span>';
  }
  function calendar(value, label) {
    var c = ui.cal, min = D.TODAY, head, body;
    if (c.mode === 'months') {
      head = '<button type="button" class="ibtn" data-act="calnav" data-v="-12" aria-label="' + t('Năm trước') + '">' + ic('chev', 16) + '</button>' +
        '<b class="ctitle">' + c.y + '</b>' +
        '<button type="button" class="ibtn" data-act="calnav" data-v="12" aria-label="' + t('Năm sau') + '">' + ic('chev', 16) + '</button>';
      body = '<div class="cmonths">' + MONTHS_VI.map(function (x, i) {
        var dis = c.y < +min.slice(0, 4) || (c.y === +min.slice(0, 4) && i < +min.slice(5, 7) - 1);
        return '<button type="button" class="cm' + (i === c.m ? ' on' : '') + '" data-act="calmonth" data-v="' + i + '"' + (dis ? ' disabled' : '') + '>' + monthName(i, true) + '</button>';
      }).join('') + '</div>';
    } else {
      head = '<button type="button" class="ibtn" data-act="calnav" data-v="-1" aria-label="' + t('Tháng trước') + '">' + ic('chev', 16) + '</button>' +
        '<button type="button" class="ctitle btn-t" data-act="calmode" aria-label="' + t('Chọn tháng, năm') + '">' + monthName(c.m) + ' ' + c.y + ic('chevd', 14) + '</button>' +
        '<button type="button" class="ibtn" data-act="calnav" data-v="1" aria-label="' + t('Tháng sau') + '">' + ic('chev', 16) + '</button>';
      var wd = en() ? ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] : ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
      var off = (new Date(Date.UTC(c.y, c.m, 1)).getUTCDay() + 6) % 7, cells = '';
      for (var i = 0; i < 42; i++) {
        var iso = isoOf(c.y, c.m, 1 - off + i), dm = +iso.slice(5, 7) - 1, dis = iso < min;
        cells += '<button type="button" class="cday' + (dm !== c.m ? ' out' : '') + (iso === value ? ' on' : '') + (iso === D.TODAY ? ' today' : '') + '" data-act="calpick" data-v="' + iso + '"' +
          ' tabindex="' + (iso === c.focus ? 0 : -1) + '"' + (dis ? ' disabled' : '') + (iso === value ? ' aria-pressed="true"' : '') + ' aria-label="' + dmy(iso) + '">' + +iso.slice(8) + '</button>';
      }
      body = '<div class="cwd" aria-hidden="true">' + wd.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div><div class="cgrid">' + cells + '</div>';
    }
    return '<div class="calpop" role="dialog" aria-label="' + esc(label || t('Chọn ngày')) + '"><div class="calhead">' + head + '</div>' + body +
      '<div class="cfoot"><button type="button" class="lnkbtn" data-act="calpick" data-v="' + D.TODAY + '">' + t('Hôm nay') + '</button>' +
      '<button type="button" class="lnkbtn" data-act="calpick" data-v=""' + (value ? '' : ' disabled') + '>' + t('Xoá') + '</button></div></div>';
  }
  function openCal(id, value) {
    var base = value || D.TODAY; if (base < D.TODAY) base = D.TODAY;
    ui.cal = { id: id, y: +base.slice(0, 4), m: +base.slice(5, 7) - 1, mode: 'days', focus: base, refocus: '.cday[tabindex="0"]' };
    ui.pop = false; ui.picker = null; render();
  }
  function calMove(y, m, mode, refocus) {
    var c = ui.cal; while (m < 0) { m += 12; y--; } while (m > 11) { m -= 12; y++; }
    c.y = y; c.m = m; c.mode = mode || c.mode;
    var f = c.focus; if (+f.slice(0, 4) !== y || +f.slice(5, 7) - 1 !== m) c.focus = isoOf(y, m, 1);
    if (c.focus < D.TODAY) c.focus = D.TODAY;
    if (+c.focus.slice(0, 4) !== y || +c.focus.slice(5, 7) - 1 !== m) { var t0 = D.TODAY; c.y = +t0.slice(0, 4); c.m = +t0.slice(5, 7) - 1; }
    c.refocus = refocus; render();
  }
  function setDate(v) {
    var id = ui.cal.id, kind = id.split(':')[0], key = id.slice(kind.length + 1);
    if (kind === 'k') ui.draft[key] = v;
    else if (kind === 'ev') ui.editVal = v;
    else if (kind === 'sv') { S.survey[key] = v; save(); }
    ui.cal = null; render();
    var b = $('.datebtn[data-id="' + id + '"]', frame); if (b) b.focus({ preventScroll: true });
  }

  // ── Hộp thoại giữa màn (điện thoại; tablet/máy tính rộng 480) ──
  function bsheet(title, body, opts) {
    opts = opts || {};
    return '<div class="scrim" data-act="sheetclose"></div><div class="bsheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><span class="grab" aria-hidden="true"></span>' +
      '<div class="bshead"><button type="button" class="lnkbtn" data-act="sheetclose">' + t(opts.done ? 'Huỷ' : 'Đóng') + '</button><b>' + esc(title) + '</b>' +
      (opts.done ? '<button type="button" class="lnkbtn strong" data-act="editdone">' + t('Xong') + '</button>' : '<span class="lnkbtn ghost"></span>') + '</div>' +
      '<div class="bsbody">' + body + '</div></div>';
  }
  function overlays() {
    if (ui.picker && isPhone()) return bsheet(t(TITLES[ui.picker.k] || ''), listbox(ui.picker.scope, ui.picker.k, 'sheetlist'));
    if (ui.delAsk) return delDialog();
    if (ui.edit) return editSheet();
    if (ui.more) return moreSheet();
    return '';
  }

  // ── Khung app: menu bên + header + thanh tab dưới (điện thoại) ──
  // Mục menu có thể gom nhiều trang: it = [slug, nhãn, icon, [[slug, nhãn]…] (tab nhóm), [slug phụ]…]
  function onItem(it, active) { return it[0] === active || (it[3] || []).some(function (m) { return m[0] === active; }) || (it[4] || []).indexOf(active) >= 0; }
  function navItems() { var a = []; D.NAV[S.program].forEach(function (g) { g[1].forEach(function (it) { a.push(it); }); }); return a; }
  function groupTabs(active) {
    var it = navItems().filter(function (x) { return onItem(x, active) && x[3] && x[3].length > 1; })[0];
    if (!it || parse().parts.length > 2) return '';
    return '<div class="seg gtabs" role="tablist">' + it[3].map(function (m) {
      var on = m[0] === active || (active === 'mistakes' && m[0] === 'error-log');
      return '<a class="segb' + (on ? ' on' : '') + '" role="tab" aria-selected="' + on + '" href="#/' + S.program + '/' + m[0] + '">' + t(m[1]) + '</a>';
    }).join('') + '</div>';
  }
  // Đặt dải tab nhóm vào trong .page (đúng lề), nếu không có .page thì đứng trước nội dung
  function withTabs(strip, content) {
    if (!strip) return content;
    return /^<div class="page/.test(content) ? content.replace(/^(<div class="page[^>]*>)/, function (m) { return m + strip; }) : strip + content;
  }
  function navHtml(active) {
    return D.NAV[S.program].map(function (g) {
      return '<p class="grp">' + t(g[0]) + '</p>' + g[1].map(function (it) {
        return '<a href="#/' + S.program + '/' + it[0] + '" class="' + (onItem(it, active) ? 'on' : '') + '"' + (onItem(it, active) ? ' aria-current="page"' : '') + '>' + ic(it[2] || it[1], 16) + '<span>' + t(it[1]) + '</span></a>';
      }).join('');
    }).join('');
  }
  function navLabel(slug) {
    if (slug === 'settings') return 'Cài đặt'; if (slug === 'account') return 'Tài khoản'; if (slug === 'placement') return 'Kiểm tra đầu vào';
    var l = 'Tổng quan'; D.NAV[S.program].forEach(function (g) { g[1].forEach(function (it) { if (onItem(it, slug)) l = it[1]; }); }); return l;
  }
  function moreSheet() {
    var body = D.NAV[S.program].map(function (g) {
      return '<p class="mgrp">' + t(g[0]) + '</p><div class="mgrid">' + g[1].map(function (it) {
        var on = onItem(it, render.active);
        return '<a class="mtile' + (on ? ' on' : '') + '" href="#/' + S.program + '/' + it[0] + '"' + (on ? ' aria-current="page"' : '') + '><span class="mic">' + ic(it[2] || it[1], 22) + '</span><span>' + t(it[1]) + '</span></a>';
      }).join('') + '</div>';
    }).join('');
    return bsheet(t('Tất cả mục'), body);
  }
  function shell(active, content) {
    render.active = active;
    var sub = active === 'settings' || active === 'account';
    var seg = function (cls, items, on, act) {
      return '<span class="seg ' + cls + '" role="radiogroup">' + items.map(function (i) {
        return '<button type="button" role="radio" aria-checked="' + (i[0] === on) + '" class="' + (i[0] === on ? 'on' : '') + '" data-act="' + act + '" data-v="' + i[0] + '"' + (i[2] ? ' aria-label="' + i[2] + '"' : '') + '>' + i[1] + '</button>';
      }).join('') + '</span>';
    };
    var phoneLeft = sub
      ? '<a class="ibtn back" href="#/' + S.program + '/dashboard" aria-label="' + t('Quay lại') + '">' + ic('chevl', 22) + '</a>'
      : '';
    var top = '<header class="top">' +
      '<button class="ibtn burger" type="button" data-act="menu" aria-label="' + t('Mở menu') + '">' + ic('menu', 20) + '</button>' +
      '<span class="phleft">' + phoneLeft + '</span>' +
      '<span class="ttl">' + t(navLabel(active)) + '</span>' +
      '<div class="right">' +
      '<span class="stat fl" title="Chuỗi ngày học">' + ic('flame', 16) + S.streak + '</span>' +
      '<span class="stat xp">' + ic('xp', 16) + S.xp + ' XP</span>' +
      '<span class="chip">' + t('Cấp') + ' ' + level(S.xp) + '</span>' +
      '<div class="menuwrap"><button type="button" class="avatar" data-act="pop" aria-haspopup="menu" aria-expanded="' + ui.pop + '" aria-label="' + t('Tài khoản') + '">' + initials(S.name) + '</button>' +
      (ui.pop ? '<div class="pop" role="menu"><div class="who"><span class="avatar sm" aria-hidden="true">' + initials(S.name) + '</span><span class="wt"><b>' + esc(S.name) + '</b><small>' + esc(S.session) + '</small></span></div>' +
        '<a role="menuitem" href="#/account" class="' + (active === 'account' ? 'on' : '') + '">' + ic('user', 16) + t('Tài khoản') + '</a>' +
        '<a role="menuitem" href="#/settings" class="' + (active === 'settings' ? 'on' : '') + '">' + ic('gear', 16) + t('Cài đặt') + '</a>' +
        '<hr>' +
        '<button role="menuitem" type="button" class="dng" data-act="logout">' + ic('logout', 16) + t('Đăng xuất') + '</button></div>' : '') +
      '</div></div></header>';
    var side = '<aside class="side"><p class="logo">Exam Prep</p><nav class="nav" aria-label="Menu">' + navHtml(active) + '</nav></aside>';
    var drawer = ui.menu ? '<div class="scrim" data-act="close"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="Menu">' +
      '<div class="head"><p class="logo">Exam Prep</p><button type="button" class="ibtn" data-act="close" aria-label="' + t('Đóng menu') + '">' + ic('x', 20) + '</button></div>' +
      '<nav class="nav">' + navHtml(active) + '</nav></div>' : '';
    var inTabs = TABS.some(function (x) { return onItem(navItems().filter(function (i) { return i[0] === x[0]; })[0] || [x[0]], active); });
    var tabbar = '<nav class="tabbar" aria-label="' + t('Thanh tab') + '">' + TABS.map(function (x) {
      var on = onItem(navItems().filter(function (i) { return i[0] === x[0]; })[0] || [x[0]], active);
      return '<a href="#/' + S.program + '/' + x[0] + '" class="' + (on ? 'on' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + ic(x[1], 22) + '<span>' + t(x[1]) + '</span></a>';
    }).join('') + '<button type="button" data-act="more" class="' + (!inTabs && !sub ? 'on' : '') + '" aria-haspopup="dialog">' + ic('more', 22) + '<span>' + t('Thêm') + '</span></button></nav>';
    return '<div class="shell">' + side + '<div class="col">' + top + '<main class="scroll">' + withTabs(groupTabs(active), content) + '</main>' + tabbar + '</div></div>' + drawer;
  }

  function soon(slug) {
    return '<div class="soon">' + ic('hammer', 40) + '<h1>' + t(navLabel(slug)) + '</h1><p class="big">' + t('Sắp có') + '</p><p class="desc">' + t('Tính năng này đang được xây dựng.') + '</p>' + (slug === 'dashboard' ? '' : '<a class="btn out" href="#/' + S.program + '/dashboard">' + t('Về Tổng quan') + '</a>') + '</div>';
  }

  // ── Cài đặt (máy tính, tablet) ──
  function row(label, ctl, hint, err) {
    return '<div class="row"><div class="lbl"><span class="name">' + label + '</span>' + (hint ? '<span class="hint">' + hint + '</span>' : '') + '</div>' +
      '<div class="ctl">' + ctl + (err ? '<span class="err" role="alert">' + err + '</span>' : '') + '</div></div>';
  }
  function card(icon, title, desc, body) {
    return '<section class="card"><div class="chead"><span class="cic">' + ic(icon, 20) + '</span><div><h2>' + t(title) + '</h2>' + (desc ? '<p class="desc">' + t(desc) + '</p>' : '') + '</div></div><div class="cbody">' + body + '</div></section>';
  }
  function segBtns(items, on, act, k) {
    return '<span class="seg" role="radiogroup">' + items.map(function (i) {
      return '<button type="button" role="radio" aria-checked="' + (i[0] === on) + '" class="' + (i[0] === on ? 'on' : '') + '" data-act="' + act + '" data-k="' + (k || '') + '" data-v="' + i[0] + '">' + t(i[1]) + '</button>';
    }).join('') + '</span>';
  }
  function settingsPage() {
    var d = ui.draft, e = ui.errs;
    var inp = function (k, type, cls, extra) { return '<input class="inp ' + (cls || '') + (e[k] ? ' bad' : '') + '" type="' + type + '" data-k="' + k + '" value="' + esc(d[k] == null ? '' : d[k]) + '" ' + (extra || '') + '>'; };
    var skillSel = [['L', 'Nghe'], ['R', 'Đọc'], ['W', 'Viết'], ['S', 'Nói']].map(function (s) {
      return '<span class="mini"><span>' + t(s[1]) + '</span>' + pickBtn('draft', 'sk' + s[0]) + '</span>';
    }).join('');
    var goalIelts = card('target', 'Mục tiêu IELTS', '',
      row(t('Band tổng'), pickBtn('draft', 'band', 's')) +
      '<div class="row block"><div class="lbl"><span class="name">' + t('Band từng kỹ năng') + '</span></div><div class="skgrid">' + skillSel + '</div></div>' +
      row(t('Loại IELTS'), segBtns([['academic', 'Academic'], ['general', 'General']], d.module, 'draft', 'module')) +
      row(t('Ngày thi IELTS'), dateField('k', 'examDate', d.examDate, { label: t('Ngày thi IELTS'), bad: !!e.examDate }), '', e.examDate));

    var goalToeic = card('target', 'Mục tiêu TOEIC', '',
      row(t('Điểm mục tiêu'), inp('toeicScore', 'number', 's', 'min="10" max="990" step="5" aria-label="' + t('Điểm mục tiêu') + '"'), '', e.toeicScore) +
      row(t('Ngày thi TOEIC'), dateField('k', 'toeicExam', d.toeicExam, { label: t('Ngày thi TOEIC'), bad: !!e.toeicExam }), '', e.toeicExam));
    var goalProg = card('target', 'Chương trình học', '', row(t('Chương trình'), segBtns([['ielts', 'IELTS'], ['toeic', 'TOEIC']], S.program, 'program')));
    var goal = goalProg + (S.program === 'toeic' ? goalToeic + goalIelts : goalIelts + goalToeic);
    var paused = S.settings.pausedUntil && S.settings.pausedUntil > D.TODAY;
    var remind = card('bell', 'Học tập & nhắc nhở', '',
      row(t('Phút mỗi ngày'), inp('minutes', 'number', 's', 'min="15" max="240" step="5" aria-label="' + t('Phút mỗi ngày') + '"'), '', e.minutes) +
      row(t('Ngày mỗi tuần'), inp('days', 'number', 's', 'min="3" max="7" aria-label="' + t('Ngày mỗi tuần') + '"'), '', e.days) +
      row(t('Múi giờ'), pickBtn('draft', 'tz')) +
      row(t('Giờ nhắc'), timeInput('data-k="reminder" aria-label="' + t('Giờ nhắc') + '"', d.reminder, e.reminder), '', e.reminder) +
      row(t('Tạm dừng'), paused
        ? '<span class="chip">' + ic('pause', 14) + (en() ? 'Paused until ' : 'Tạm dừng đến ') + dmy(S.settings.pausedUntil) + '</span><button type="button" class="btn out" data-act="resume">' + t('Tiếp tục học') + '</button>'
        : segBtns([['1', '1 ngày'], ['7', '7 ngày'], ['30', '30 ngày']], '', 'pause')));
    var look = card('palette', 'Giao diện', '',
      row(t('Chế độ màu'), segBtns([['system', 'Hệ thống'], ['light', 'Sáng'], ['dark', 'Tối']], S.theme, 'theme')) +
      row(t('Ngôn ngữ'), segBtns([['vi', 'Tiếng Việt'], ['en', 'English']], S.locale, 'locale')));
    var pct = Math.round(S.ai.used / S.ai.limit * 100);
    var ai = card('sparkles', 'AI', '',
      row(t('Lượt chấm AI hôm nay'), '<b class="num">' + S.ai.used + ' / ' + S.ai.limit + '</b><span class="bar" role="progressbar" aria-valuenow="' + S.ai.used + '" aria-valuemax="' + S.ai.limit + '"><i style="width:' + pct + '%"></i></span>') +
      row(t('Gửi giọng nói để AI chấm phát âm'), '<button type="button" class="sw ' + (d.audio ? 'on' : '') + '" role="switch" aria-checked="' + !!d.audio + '" data-act="audio" aria-label="' + t('Gửi giọng nói để AI chấm phát âm') + '"><i></i></button>', t('Bản ghi có thể được Google dùng để cải thiện dịch vụ')));
    var redo = card('redo', 'Làm lại kiểm tra đầu vào', '',
      row(t('Kiểm tra đầu vào'), '<a class="btn out" href="#/' + S.program + '/placement">' + t('Làm lại') + ic('chev', 16) + '</a>'));
    var dirty = JSON.stringify(d) !== JSON.stringify(S.settings);
    var state = Object.keys(e).length ? '<span class="err">' + t('Có lỗi, xem dòng đỏ bên dưới ô') + '</span>'
      : dirty ? (en() ? 'Unsaved changes' : 'Có thay đổi chưa lưu') : '';
    return '<div class="page"><div class="ptitle"><h1>' + t('Cài đặt') + '</h1></div>' + goal + remind + look + ai + redo +
      '<div class="savebar"><span class="state" id="sstate">' + state + '</span><button type="button" class="btn pri" data-act="save">' + t('Lưu') + '</button></div></div>';
  }
  function validate(d) {
    var e = {};
    var m = +d.minutes, dd = +d.days, tq = +d.toeicScore;
    if (!(m >= 15 && m <= 240)) e.minutes = en() ? 'Daily study time must be 15–240 minutes' : 'Thời gian học mỗi ngày phải từ 15 đến 240 phút';
    if (!(dd >= 3 && dd <= 7)) e.days = en() ? 'Days per week must be 3–7' : 'Số ngày mỗi tuần phải từ 3 đến 7';
    if (!(tq >= 10 && tq <= 990)) e.toeicScore = en() ? 'TOEIC score must be 10–990' : 'Điểm TOEIC phải từ 10 đến 990';
    var past = en() ? 'Exam date must be in the future' : 'Ngày thi phải ở tương lai';
    if (d.examDate && d.examDate < D.TODAY) e.examDate = past;
    if (d.toeicExam && d.toeicExam < D.TODAY) e.toeicExam = past;
    if (!validTime(d.reminder)) e.reminder = timeErr();
    return e;
  }

  // ── Cài đặt (điện thoại): danh sách nhóm, sửa trong hộp thoại ──
  function lrow(icon, label, value, attrs, opts) {
    opts = opts || {};
    var tag = attrs ? 'button type="button" ' + attrs : 'div';
    return '<' + tag + ' class="lrow' + (attrs ? '' : ' static') + '"><span class="lic">' + ic(icon, 20) + '</span><span class="lt"><span class="name">' + label + '</span>' +
      (opts.hint ? '<span class="hint">' + opts.hint + '</span>' : '') + '</span>' + (opts.right != null ? opts.right : '<span class="lv">' + esc(value) + '</span>' + (attrs ? ic('chev', 18) : '')) + '</' + tag.split(' ')[0] + '>';
  }
  function group(label, rows) { return '<p class="glabel">' + t(label) + '</p><div class="lcard">' + rows + '</div>'; }
  function pickAttr(k) { return 'data-act="pick" data-scope="set" data-k="' + k + '" aria-haspopup="listbox"'; }
  function editAttr(k) { return 'data-act="edit" data-k="' + k + '" aria-haspopup="dialog"'; }
  function settingsList() {
    var s = S.settings, none = en() ? 'Not set' : 'Chưa đặt';
    var ielts = group('Mục tiêu IELTS',
      lrow('target', t('Band tổng'), s.band, pickAttr('band')) +
      lrow('layers', t('Band từng kỹ năng'), [s.skL, s.skR, s.skW, s.skS].join(' · '), editAttr('skills')) +
      lrow('book', t('Loại IELTS'), labelFor('module', s.module), pickAttr('module')) +
      lrow('calendar', t('Ngày thi IELTS'), s.examDate ? dmy(s.examDate) : none, editAttr('examDate')));

    var toeic = group('Mục tiêu TOEIC',
      lrow('target', t('Điểm mục tiêu'), s.toeicScore, editAttr('toeicScore')) +
      lrow('calendar', t('Ngày thi TOEIC'), s.toeicExam ? dmy(s.toeicExam) : none, editAttr('toeicExam')));
    var paused = s.pausedUntil && s.pausedUntil > D.TODAY;
    var remind = group('Học tập & nhắc nhở',
      lrow('clock', t('Phút mỗi ngày'), s.minutes + (en() ? ' min' : ' phút'), editAttr('minutes')) +
      lrow('calendar', t('Ngày mỗi tuần'), s.days + (en() ? ' days' : ' ngày'), editAttr('days')) +
      lrow('globe', t('Múi giờ'), labelFor('tz', s.tz), pickAttr('tz')) +
      lrow('bell', t('Giờ nhắc'), s.reminder, editAttr('reminder')) +
      lrow('pause', t('Tạm dừng'), paused ? (en() ? 'Until ' : 'Đến ') + dmy(s.pausedUntil) : t('Không'), 'data-act="pick" data-scope="pause" data-k="pause" aria-haspopup="listbox"'));
    var look = group('Giao diện',
      lrow('palette', t('Chế độ màu'), labelFor('theme', S.theme), pickAttr('theme')) +
      lrow('globe', t('Ngôn ngữ'), labelFor('locale', S.locale), pickAttr('locale')));
    var ai = group('AI',
      lrow('sparkles', t('Lượt chấm AI hôm nay'), '', '', { right: '<b class="num lv">' + S.ai.used + ' / ' + S.ai.limit + '</b>' }) +
      lrow('mic', t('Gửi giọng nói để AI chấm phát âm'), '', '', { hint: t('Bản ghi có thể được Google dùng để cải thiện dịch vụ'),
        right: '<button type="button" class="sw ' + (s.audio ? 'on' : '') + '" role="switch" aria-checked="' + !!s.audio + '" data-act="audionow" aria-label="' + t('Gửi giọng nói để AI chấm phát âm') + '"><i></i></button>' }));
    var redo = group('Làm lại kiểm tra đầu vào',
      '<a class="lrow" href="#/' + S.program + '/placement"><span class="lic">' + ic('redo', 20) + '</span><span class="lt"><span class="name">' + t('Kiểm tra đầu vào') + '</span></span>' + ic('chev', 18) + '</a>');
    return '<div class="page lpage"><h1 class="sr">' + t('Cài đặt') + '</h1>' + group('Chương trình học', lrow('book', t('Chương trình'), labelFor('program', S.program), 'data-act="pick" data-scope="program" data-k="program" aria-haspopup="listbox"')) + (S.program === 'toeic' ? toeic + ielts : ielts + toeic) + remind + look + ai + redo + '</div>';
  }
  var EDITS = {
    examDate: { title: 'Ngày thi IELTS', type: 'date' },
    toeicExam: { title: 'Ngày thi TOEIC', type: 'date' },
    minutes: { title: 'Phút mỗi ngày', type: 'number', min: 15, max: 240, step: 5 },
    days: { title: 'Ngày mỗi tuần', type: 'number', min: 3, max: 7, step: 1 },
    toeicScore: { title: 'Điểm mục tiêu', type: 'number', min: 10, max: 990, step: 5 },
    reminder: { title: 'Giờ nhắc', type: 'time' },
    skills: { title: 'Band từng kỹ năng', type: 'skills' },
    password: { title: 'Đổi mật khẩu', type: 'password' }
  };
  function editSheet() {
    var k = ui.edit, d = EDITS[k], v = ui.editVal, err = ui.editErr, body;
    if (d.type === 'skills') {
      body = '<div class="skills">' + [['L', 'Nghe'], ['R', 'Đọc'], ['W', 'Viết'], ['S', 'Nói']].map(function (s) {
        return '<div class="sk"><span class="name">' + t(s[1]) + '</span><span class="stp"><button type="button" class="ibtn" data-act="evskill" data-k="' + s[0] + '" data-v="-0.5" aria-label="Giảm ' + s[1] + '">−</button><b>' + (+v[s[0]]).toFixed(1) + '</b><button type="button" class="ibtn" data-act="evskill" data-k="' + s[0] + '" data-v="0.5" aria-label="Tăng ' + s[1] + '">+</button></span></div>';
      }).join('') + '</div>';
    } else if (d.type === 'password') {
      var pe = ui.pwErr, f = function (pk, label, e2) {
        return '<label class="fld">' + t(label) + '<input class="inp full' + (e2 ? ' bad' : '') + '" type="' + (ui.showPw ? 'text' : 'password') + '" data-pw="' + pk + '" value="' + esc(ui.pw[pk] || '') + '" autocomplete="new-password">' + (e2 ? '<span class="err" role="alert">' + e2 + '</span>' : '') + '</label>';
      };
      body = '<p class="hint">' + t('Ít nhất 8 ký tự') + '</p>' + f('a', 'Mật khẩu mới', pe.a) + f('b', 'Nhập lại mật khẩu mới', pe.b) +
        '<label class="check"><input type="checkbox" data-act="showpw"' + (ui.showPw ? ' checked' : '') + '>' + t('Hiện mật khẩu') + '</label>';
    } else {
      var input = d.type === 'time' ? timeInput('data-ev="1" aria-label="' + t(d.title) + '"', v, err).replace('inp m', 'inp full')
        : d.type === 'date' ? dateField('ev', ui.edit, v, { full: true, bad: !!err, label: t(d.title) })
        : '<input class="inp full' + (err ? ' bad' : '') + '" type="' + d.type + '" data-ev="1" value="' + esc(v == null ? '' : v) + '" aria-label="' + t(d.title) + '"' +
          ' inputmode="numeric" min="' + d.min + '" max="' + d.max + '" step="' + d.step + '">';
      body = '<div class="fld">' + t(d.title) + input + (err ? '<span class="err" role="alert">' + err + '</span>' : (d.hint ? '<span class="hint">' + t(d.hint) + '</span>' : '')) + '</div>' +
        (d.type === 'date' && v ? '<button type="button" class="btn ghost wide" data-act="evclear">' + (en() ? 'Clear date' : 'Xoá ngày thi') + '</button>' : '');
    }
    return bsheet(t(d.title), body, { done: true });
  }
  function openEdit(k) {
    ui.edit = k; ui.editErr = null;
    if (k === 'skills') ui.editVal = { L: +S.settings.skL, R: +S.settings.skR, W: +S.settings.skW, S: +S.settings.skS };
    else if (k === 'password') { ui.pw = {}; ui.pwErr = {}; }
    else ui.editVal = S.settings[k];
    render();
  }
  function editDone() {
    var k = ui.edit;
    if (k === 'password') { if (!savePassword()) return render(); ui.edit = null; return render(); }
    if (k === 'skills') { ['L', 'R', 'W', 'S'].forEach(function (x) { S.settings['sk' + x] = ui.editVal[x].toFixed(1); }); }
    else {
      var m = Object.assign({}, S.settings); m[k] = ui.editVal;
      var e = validate(m)[k]; if (e) { ui.editErr = e; return render(); }
      S.settings[k] = EDITS[k].type === 'number' ? +ui.editVal : ui.editVal;
    }
    save(); ui.edit = null; render(); toast(t('Đã lưu'));
  }

  // ── Tài khoản ──
  function savePassword() {
    var e = {}; if ((ui.pw.a || '').length < 8) e.a = t('Mật khẩu phải có ít nhất 8 ký tự'); else if (ui.pw.a !== ui.pw.b) e.b = t('Mật khẩu nhập lại không khớp');
    ui.pwErr = e; if (Object.keys(e).length) return false;
    S.users.forEach(function (x) { if (x.email === S.session) x.password = ui.pw.a; }); save();
    ui.pw = {}; toast(t('Đã đổi mật khẩu')); return true;
  }
  function delRow() {
    return row(t('Xoá tài khoản'), '<button type="button" class="btn dng" data-act="delask">' + t('Xoá tài khoản') + '</button>', '');
  }
  function delDialog() {
    return bsheet(t('Xoá tài khoản'),
      '<p class="desc">' + t('Xoá tài khoản và toàn bộ dữ liệu?') + ' ' + t('Không khôi phục được.') + '</p>' +
      '<div class="pact" style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px"><button type="button" class="btn out" data-act="sheetclose">' + t('Huỷ') + '</button><button type="button" class="btn dng" data-act="delyes">' + t('Xoá vĩnh viễn') + '</button></div>');
  }
  function accountPage() {
    if (isPhone()) {
      return '<div class="page lpage"><h1 class="sr">' + t('Tài khoản') + '</h1><div class="prof"><span class="avatar lg" aria-hidden="true">' + initials(S.name) + '</span><b>' + esc(S.name) + '</b><small>' + esc(S.session) + '</small></div>' +
        group('Đăng nhập', lrow('mail', t('Email'), S.session, '', { right: '<span class="lv">' + esc(S.session) + '</span>' }) + lrow('lock', t('Đổi mật khẩu'), '', editAttr('password'), { right: ic('chev', 18) })) +
        group('Quyền của bạn',
          '<a class="lrow" href="#/terms"><span class="lic">' + ic('book', 20) + '</span><span class="lt"><span class="name">' + t('Điều khoản sử dụng') + '</span></span>' + ic('chev', 18) + '</a>' +
          '<a class="lrow" href="#/privacy"><span class="lic">' + ic('lock', 20) + '</span><span class="lt"><span class="name">' + t('Chính sách bảo mật') + '</span></span>' + ic('chev', 18) + '</a>' +
          '') +
        '<div class="lcard" style="padding:0 16px">' + delRow().replace('class="row"', 'class="row" style="border-top:0;padding:12px 0"') + '</div></div>';
    }
    var pe = ui.pwErr, pw = ui.pw;
    var field = function (k, label, err) {
      return '<label class="fld">' + t(label) + '<span class="pwbox"><input class="inp full' + (err ? ' bad' : '') + '" type="' + (ui.showPw ? 'text' : 'password') + '" data-pw="' + k + '" value="' + esc(pw[k] || '') + '" autocomplete="new-password"></span>' + (err ? '<span class="err" role="alert">' + err + '</span>' : '') + '</label>';
    };
    var info = card('lock', 'Email và mật khẩu', '',
      row(t('Email'), '<span class="num">' + esc(S.session) + '</span>') +
      '<div class="row block"><div class="lbl"><span class="name">' + t('Đổi mật khẩu') + '</span><span class="hint">' + t('Ít nhất 8 ký tự') + '</span></div>' +
      field('a', 'Mật khẩu mới', pe.a) + field('b', 'Nhập lại mật khẩu mới', pe.b) +
      '<label class="check"><input type="checkbox" data-act="showpw"' + (ui.showPw ? ' checked' : '') + '>' + t('Hiện mật khẩu') + '</label>' +
      '<div class="pact" style="display:flex;justify-content:flex-end;margin-top:8px"><button type="button" class="btn pri" data-act="savepw">' + t('Lưu mật khẩu') + '</button></div></div>');

    var rights = card('lock', 'Quyền của bạn', '',
      row(t('Điều khoản sử dụng'), '<a class="btn out" href="#/terms">' + t('Xem') + ic('chev', 16) + '</a>') +
      row(t('Chính sách bảo mật'), '<a class="btn out" href="#/privacy">' + t('Xem') + ic('chev', 16) + '</a>') +
      delRow());
    return '<div class="page"><div class="ptitle"><h1>' + t('Tài khoản') + '</h1></div>' + info + rights + '</div>';
  }


  // ── Chính sách bảo mật + Điều khoản (bản nháp, cần người có chuyên môn pháp lý duyệt) ──
  // Mục bắt đầu bằng "• " là gạch đầu dòng.
  var LEGAL = {
    privacy: ['Chính sách bảo mật', [
      ['Giới thiệu', [
        'Chính sách này nói rõ Exam Prep thu, dùng, lưu và chia sẻ dữ liệu cá nhân của bạn như thế nào. Chúng tôi làm theo Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 và Nghị định 356/2025/NĐ-CP.',
        'Khi tick đồng ý lúc đăng ký, bạn đồng ý với chính sách này. Dịch vụ dành cho người từ 16 tuổi trở lên.']],
      ['Dữ liệu chúng tôi thu', [
        '• Bạn cung cấp: email, mật khẩu (lưu dạng mã hoá, chúng tôi không đọc được), tên hiển thị, mục tiêu học, câu trả lời khảo sát, bài viết bạn nộp để chấm.',
        '• Phát sinh khi bạn học: đáp án đã chọn, điểm, tiến độ, điểm XP, chuỗi ngày học, số lượt dùng AI.',
        '• Giọng nói: chỉ khi bạn bật tính năng gửi giọng nói để chấm phát âm.',
        '• Kỹ thuật: địa chỉ IP, loại thiết bị và trình duyệt, nhật ký lỗi.',
        'Chúng tôi không thu dữ liệu cá nhân nhạy cảm (sức khoẻ, tôn giáo, chính trị…) và không thu dữ liệu thanh toán.']],
      ['Mục đích sử dụng', [
        '• Tạo và quản lý tài khoản, đăng nhập.',
        '• Lưu tiến độ, lập lộ trình, tính điểm.',
        '• Chấm bài Viết, Nói, phát âm bằng AI.',
        '• Gửi nhắc học vào giờ bạn chọn.',
        '• Sửa lỗi, giữ hệ thống an toàn, ngăn lạm dụng.',
        'Chúng tôi không dùng dữ liệu của bạn để quảng cáo và không bán cho ai.']],
      ['Cơ sở xử lý dữ liệu', [
        '• Sự đồng ý của bạn: khi đăng ký, và đồng ý riêng cho giọng nói.',
        '• Thực hiện dịch vụ bạn yêu cầu: lưu bài, chấm bài, nhắc học.',
        '• Nghĩa vụ pháp lý: khi cơ quan nhà nước có thẩm quyền yêu cầu theo luật.']],
      ['Giọng nói và AI', [
        '• Giọng nói chỉ được gửi đi khi bạn bật. Mặc định là tắt.',
        '• Bản ghi gửi tới Google để chấm phát âm. Google có thể dùng bản ghi để cải thiện dịch vụ của họ.',
        '• Bài viết bạn nộp cũng gửi tới AI của Google để chấm.',
        '• Bạn tắt được bất cứ lúc nào ở Cài đặt → AI. Tắt xong, các tính năng khác vẫn dùng bình thường.',
        'Nhận xét của AI có thể sai. Hãy coi đó là gợi ý.']],
      ['Bên nhận dữ liệu', [
        '• Supabase: lưu tài khoản và dữ liệu học.',
        '• Vercel: chạy ứng dụng.',
        '• Google: AI chấm bài và phát âm.',
        'Chúng tôi chỉ chia sẻ phần dữ liệu cần thiết cho từng việc. Chúng tôi chỉ tiết lộ cho cơ quan nhà nước khi có yêu cầu hợp pháp. Chúng tôi không công khai bài làm hay điểm của bạn.']],
      ['Lưu trữ và chuyển dữ liệu ra nước ngoài', [
        'Máy chủ của các bên nhận ở trên đặt ngoài Việt Nam (ví dụ Singapore). Dữ liệu của bạn vì vậy có thể được xử lý ở nước ngoài. Chúng tôi chỉ dùng nhà cung cấp có biện pháp bảo mật phù hợp và thực hiện các thủ tục chuyển dữ liệu ra nước ngoài theo luật Việt Nam.']],
      ['Thời gian lưu', [
        'Chúng tôi giữ dữ liệu đến khi bạn xoá tài khoản. Sau khi xoá, dữ liệu bị xoá khỏi hệ thống. Bản sao dự phòng của nhà cung cấp (nếu có) sẽ tự hết hạn sau một thời gian ngắn.']],
      ['Bảo mật', [
        '• Mật khẩu được mã hoá.',
        '• Kết nối qua HTTPS.',
        '• Mỗi người dùng chỉ đọc được dữ liệu của chính mình.',
        'Không hệ thống nào an toàn tuyệt đối. Nếu xảy ra sự cố lộ dữ liệu ảnh hưởng tới bạn, chúng tôi sẽ báo cho bạn và cơ quan có thẩm quyền theo quy định.']],
      ['Cookie và lưu trữ trên trình duyệt', [
        'Chúng tôi chỉ dùng cookie và bộ nhớ trình duyệt cần thiết để giữ đăng nhập, nhớ chế độ màu và ngôn ngữ. Chúng tôi không dùng cookie quảng cáo hay theo dõi bên thứ ba.']],
      ['Quyền của bạn', [
        'Theo luật, bạn có quyền: được biết về việc xử lý dữ liệu; đồng ý hoặc không đồng ý; xem; chỉnh sửa; yêu cầu cung cấp bản sao; yêu cầu hạn chế hoặc phản đối xử lý; yêu cầu xoá; rút lại đồng ý; khiếu nại, tố cáo, khởi kiện; yêu cầu bồi thường thiệt hại.',
        '• Sửa thông tin: trong Cài đặt.',
        '• Rút lại đồng ý giọng nói: Cài đặt → AI.',
        '• Xoá tài khoản và toàn bộ dữ liệu: Tài khoản → Quyền của bạn.',
        '• Các quyền còn lại: gửi email cho chúng tôi. Chúng tôi có thể cần xác minh bạn là chủ tài khoản.',
        'Rút lại đồng ý không ảnh hưởng đến việc xử lý đã làm trước đó. Nếu bạn rút lại đồng ý với chính sách này, chúng tôi không thể tiếp tục cung cấp dịch vụ và sẽ xoá tài khoản.']],
      ['Thay đổi chính sách', [
        'Khi chính sách đổi, chúng tôi cập nhật ngày ở đầu trang và báo cho bạn. Thay đổi lớn về mục đích hoặc bên nhận dữ liệu sẽ hỏi lại đồng ý của bạn.']],
      ['Liên hệ', [
        'Mọi câu hỏi, yêu cầu về dữ liệu cá nhân: [điền email liên hệ].']]]],
    terms: ['Điều khoản sử dụng', [
      ['Chấp nhận điều khoản', [
        'Bằng việc tạo tài khoản hoặc dùng Exam Prep, bạn đồng ý với Điều khoản này và với Chính sách bảo mật. Nếu không đồng ý, vui lòng không dùng dịch vụ.']],
      ['Dịch vụ', [
        'Exam Prep là ứng dụng luyện thi IELTS và TOEIC cho cá nhân, hiện miễn phí. Chúng tôi không phải đơn vị tổ chức thi hay cấp chứng chỉ, và không cam kết điểm thi của bạn.']],
      ['Tài khoản của bạn', [
        '• Bạn từ 16 tuổi trở lên và cung cấp email thật của mình.',
        '• Bạn giữ kín mật khẩu và chịu trách nhiệm mọi hoạt động từ tài khoản.',
        '• Không mạo danh người khác. Không cho người khác dùng chung tài khoản.',
        '• Phát hiện ai dùng trái phép tài khoản, hãy đổi mật khẩu và báo cho chúng tôi.']],
      ['Nội dung bạn gửi', [
        'Bài viết, giọng nói và nội dung khác bạn gửi vẫn thuộc về bạn. Bạn cho chúng tôi quyền dùng nội dung đó chỉ để lưu, hiển thị cho bạn và gửi cho AI chấm điểm theo Chính sách bảo mật.',
        'Bạn cam kết có quyền với nội dung mình gửi và nội dung không vi phạm pháp luật Việt Nam, không xâm phạm quyền của người khác.']],
      ['Kết quả của AI', [
        'Điểm, nhận xét và gợi ý do AI đưa ra chỉ để tham khảo. AI có thể sai hoặc khác điểm thi thật. Bạn tự quyết định cách dùng kết quả.']],
      ['Quyền sở hữu của chúng tôi', [
        'Ứng dụng, giao diện, đề luyện tập, bài học và nội dung chúng tôi soạn thuộc về chúng tôi hoặc bên cấp phép. Một số nội dung đến từ nguồn mở hoặc bên thứ ba và theo giấy phép của họ. Bạn được dùng cho việc học cá nhân, không thương mại.']],
      ['Hành vi bị cấm', [
        '• Phá hoại, dò quét lỗ hổng hoặc làm quá tải hệ thống.',
        '• Dùng công cụ tự động để truy cập hoặc lấy dữ liệu hàng loạt.',
        '• Dịch ngược, sao chép, bán lại hoặc chia sẻ nội dung của ứng dụng.',
        '• Lạm dụng lượt chấm AI, cố vượt giới hạn lượt dùng.',
        '• Gửi nội dung vi phạm pháp luật, xúc phạm hoặc có mã độc.']],
      ['Nội dung và trang của bên thứ ba', [
        'Ứng dụng có thể dẫn tới bài đọc, âm thanh hoặc trang web của bên khác. Chúng tôi không kiểm soát và không chịu trách nhiệm về nội dung hay chính sách của họ.']],
      ['Khước từ bảo đảm', [
        'Dịch vụ được cung cấp "nguyên trạng" và "sẵn có". Chúng tôi cố gắng giữ dịch vụ ổn định và chính xác, nhưng không bảo đảm không lỗi, không gián đoạn hay luôn đúng.']],
      ['Giới hạn trách nhiệm', [
        'Trong phạm vi luật cho phép, chúng tôi không chịu trách nhiệm cho thiệt hại gián tiếp hoặc hệ quả, ví dụ mất dữ liệu do sự cố ngoài tầm kiểm soát hoặc kết quả thi không như mong đợi. Điều khoản này không loại trừ trách nhiệm mà pháp luật bắt buộc, kể cả quyền của người tiêu dùng và quyền về dữ liệu cá nhân của bạn.']],
      ['Tạm ngưng và chấm dứt', [
        'Bạn có thể xoá tài khoản bất cứ lúc nào ở Tài khoản → Quyền của bạn. Chúng tôi có thể tạm ngưng hoặc đóng tài khoản vi phạm Điều khoản này, và sẽ báo lý do khi có thể. Chúng tôi cũng có thể thay đổi hoặc ngừng một tính năng.']],
      ['Thay đổi điều khoản', [
        'Khi Điều khoản đổi, chúng tôi cập nhật ngày ở đầu trang và báo cho bạn. Thay đổi lớn sẽ hỏi lại sự đồng ý của bạn. Nếu bạn tiếp tục dùng sau khi đã được báo, thay đổi nhỏ được coi là bạn chấp nhận.']],
      ['Luật áp dụng và giải quyết tranh chấp', [
        'Điều khoản này theo pháp luật Việt Nam. Hai bên ưu tiên thương lượng. Không thương lượng được thì đưa ra Toà án có thẩm quyền tại Việt Nam.']],
      ['Liên hệ', [
        'Câu hỏi về Điều khoản: [điền email liên hệ].']]]]
  };
  function legalPage(kind) {
    var d = LEGAL[kind];
    var body = d[1].map(function (sec, i) {
      var out = '<h2 style="font-size:16px;margin:20px 0 6px">' + (i + 1) + '. ' + t(sec[0]) + '</h2>', list = [];
      var flush = function () { if (list.length) { out += '<ul class="desc" style="margin:4px 0 8px;padding-left:20px">' + list.join('') + '</ul>'; list = []; } };
      sec[1].forEach(function (x) {
        if (x.indexOf('• ') === 0) list.push('<li style="margin:2px 0">' + t(x.slice(2)) + '</li>');
        else { flush(); out += '<p class="desc" style="margin:4px 0 8px">' + t(x) + '</p>'; }
      });
      flush();
      return out;
    }).join('');
    return '<h1>' + t(d[0]) + '</h1><p class="hint">' + t('Cập nhật: 05/11/2026') + ' · ' + t('Bản nháp, cần người am hiểu pháp lý duyệt trước khi ra mắt') + '</p>' + body +
      '<p class="links" style="margin-top:20px"><a class="lnk" href="#/' + (S.session ? 'account' : 'signup') + '">' + t(S.session ? 'Về Tài khoản' : 'Quay lại đăng ký') + '</a></p>';
  }

  // ── Đăng nhập / Đăng ký / Quên mật khẩu ──
  function authScreen(kind) {
    var a = ui.auth, e = ui.authErr;
    var f = function (k, label, type, hint) {
      return '<label class="fld">' + t(label) + '<input class="inp full' + (e[k] ? ' bad' : '') + '" type="' + type + '" name="' + k + '" value="' + esc(a[k] || '') + '"' + (type === 'email' ? ' autocomplete="email"' : '') + '>' +
        (e[k] ? '<span class="err" role="alert">' + e[k] + '</span>' : hint ? '<span class="hint">' + t(hint) + '</span>' : '') + '</label>';
    };
    var body;
    if (kind === 'login') {
      body = '<h1>' + t('Đăng nhập') + '</h1><form data-form="login" novalidate>' + f('email', 'Email', 'email') + f('pw', 'Mật khẩu', 'password') +
        '<button class="btn pri wide" type="submit">' + t('Đăng nhập') + '</button></form>' +
        '<p class="links"><a class="lnk" href="#/forgot">' + t('Quên mật khẩu?') + '</a></p><p class="links" style="margin-top:8px">' + t('Chưa có tài khoản?') + ' <a class="lnk" href="#/signup">' + t('Tạo tài khoản') + '</a></p>';
    } else if (kind === 'signup') {
      body = '<h1>' + t('Tạo tài khoản') + '</h1><form data-form="signup" novalidate>' + f('email', 'Email', 'email') + f('pw', 'Mật khẩu', 'password', 'Ít nhất 8 ký tự') + f('pw2', 'Nhập lại mật khẩu', 'password') +
        '<label class="check"><input type="checkbox" name="terms"' + (a.terms ? ' checked' : '') + '><span>' + t('Tôi đồng ý với') + ' <a class="lnk" href="#/terms" target="_blank" rel="noopener">' + t('Điều khoản sử dụng') + '</a> ' + t('và') + ' <a class="lnk" href="#/privacy" target="_blank" rel="noopener">' + t('Chính sách bảo mật') + '</a></span></label>' +
        (e.terms ? '<span class="err" role="alert">' + e.terms + '</span>' : '') +
        '<label class="check"><input type="checkbox" name="voice"' + (a.voice ? ' checked' : '') + '><span>' + t('Gửi giọng nói để AI chấm phát âm') + ' (' + t('không bắt buộc') + ')<span class="hint" style="display:block">' + t('Bản ghi có thể được Google dùng để cải thiện dịch vụ') + '</span></span></label>' +
        '<button class="btn pri wide" type="submit">' + t('Tạo tài khoản') + '</button></form>' +
        '<p class="links">' + t('Đã có tài khoản?') + ' <a class="lnk" href="#/login">' + t('Đăng nhập') + '</a></p>';
    } else if (kind === 'forgot') {
      body = '<h1>' + t('Quên mật khẩu') + '</h1><form data-form="forgot" novalidate>' + f('email', 'Email', 'email') +
        '<button class="btn pri wide" type="submit">' + t('Gửi link đặt lại') + '</button></form><p class="links"><a class="lnk" href="#/login">' + t('Quay lại đăng nhập') + '</a></p>';
    } else if (kind === 'privacy' || kind === 'terms') {
      body = legalPage(kind);
    } else if (kind === 'check-email') {
      var m = ui.mail || { email: D.DEMO_USER.email, kind: 'signup' };
      body = '<div class="mailic">' + ic('mail', 28) + '</div><h1>' + t('Kiểm tra email') + '</h1><p class="desc">' +
        (m.kind === 'reset' ? 'Đã gửi link đặt lại mật khẩu tới <b>' : 'Đã gửi link xác nhận tới <b>') + esc(m.email) + '</b>. ' +
        (m.kind === 'reset' ? 'Bấm link trong email để đặt mật khẩu mới.' : 'Bấm link trong email để bắt đầu học.') + '</p>' +
        '<p class="links"><a class="lnk" href="#/login">' + t('Quay lại đăng nhập') + '</a></p>';
    } else {
      body = '<h1>' + t('Đặt mật khẩu mới') + '</h1><form data-form="reset" novalidate>' + f('pw', 'Mật khẩu mới', 'password', 'Ít nhất 8 ký tự') + f('pw2', 'Nhập lại mật khẩu mới', 'password') +
        '<button class="btn pri wide" type="submit">' + t('Lưu mật khẩu') + '</button></form>';
    }
    return '<div class="scroll solo"><div class="auth"><div class="acard' + (kind === 'privacy' || kind === 'terms' ? ' legal' : '') + '"><p class="logo">Exam Prep</p>' + body + '</div></div></div>';
  }
  function submitAuth(kind, form) {
    var v = {}; $$('input', form).forEach(function (i) { v[i.name] = i.type === 'checkbox' ? i.checked : i.value.trim(); });
    ui.auth = v; var e = {};
    var short = t('Mật khẩu phải có ít nhất 8 ký tự'), nomatch = t('Mật khẩu nhập lại không khớp');
    if (kind !== 'reset' && !/^\S+@\S+\.\S+$/.test(v.email || '')) e.email = en() ? 'Enter a valid email' : 'Nhập đúng dạng email, ví dụ ten@gmail.com';
    if (kind === 'login' && !e.email) {
      var u = S.users.filter(function (x) { return x.email === v.email && x.password === v.pw; })[0];
      if (!u) e.pw = t('Email hoặc mật khẩu không đúng');
      else { ui.authErr = {}; ui.auth = {}; S.session = u.email; if (u.email !== D.DEMO_USER.email) S.name = u.name || S.name; save(); return go(S.onboarded ? '/' + S.program + '/dashboard' : '/onboarding/1'); }
    }
    if (kind === 'signup') {
      if (!e.email && S.users.some(function (x) { return x.email === v.email; })) e.email = t('Email đã được đăng ký');
      if ((v.pw || '').length < 8) e.pw = short; else if (v.pw !== v.pw2) e.pw2 = nomatch;
      if (!v.terms) e.terms = t('Bạn cần đồng ý để tạo tài khoản');
      if (!Object.keys(e).length) { S.settings.audio = !!v.voice; S.users.push({ email: v.email, password: v.pw, consent: { terms: D.TODAY, policyVersion: '2026-11', voice: !!v.voice } }); save(); ui.mail = { email: v.email, kind: 'signup' }; ui.auth = {}; ui.authErr = {}; return go('/check-email'); }
    }
    if (kind === 'forgot' && !e.email) { ui.mail = { email: v.email, kind: 'reset' }; ui.auth = {}; ui.authErr = {}; return go('/check-email'); }
    if (kind === 'reset') {
      if ((v.pw || '').length < 8) e.pw = short; else if (v.pw !== v.pw2) e.pw2 = nomatch;
      if (!Object.keys(e).length) {
        var mail = ui.mail ? ui.mail.email : D.DEMO_USER.email;
        S.users.forEach(function (x) { if (x.email === mail) x.password = v.pw; }); save();
        ui.auth = { email: mail }; ui.authErr = {}; go('/login'); return toast(en() ? 'Password changed. Please sign in.' : 'Đã đổi mật khẩu. Mời đăng nhập lại.');
      }
    }
    ui.authErr = e; render();
  }

  // ── Khảo sát 10 bước (F7) ──
  function onboarding(n) {
    var sv = S.survey;
    if (sv.name == null) sv.name = S.name || '';
    if (!sv.target) sv.target = '7.0';
    if (!sv.minutes) sv.minutes = 120;
    if (sv.reminder == null) sv.reminder = '20:00';
    var opts = function (key, list, multi, cls) {
      return '<div class="opts ' + (cls || '') + '" role="' + (multi ? 'group' : 'radiogroup') + '">' + list.map(function (o) {
        var on = multi ? (sv[key] || []).indexOf(o[0]) >= 0 : sv[key] === o[0];
        return '<button type="button" class="opt ' + (on ? 'on' : '') + '" role="' + (multi ? 'checkbox' : 'radio') + '" aria-checked="' + on + '" data-act="sv" data-k="' + key + '" data-v="' + o[0] + '"' + (multi ? ' data-multi="1"' : '') + '><b>' + o[1] + '</b>' + (o[2] ? '<small>' + o[2] + '</small>' : '') + '</button>';
      }).join('') + '</div>';
    };
    var title, desc, body = '', ok = true;
    if (n === 1) {
      title = 'Mình nên gọi bạn là gì?'; desc = '';
      body = '<label class="fld">Tên gọi<input class="inp full" data-sv="name" value="' + esc(sv.name) + '" maxlength="40" autocomplete="given-name"></label>';
      ok = !!sv.name.trim();
    } else if (n === 2) {
      title = 'Bạn thi IELTS để làm gì?'; desc = 'Giúp chọn chủ đề bài học gần với bạn.';
      body = opts('purpose', [['study', 'Du học'], ['migrate', 'Định cư'], ['work', 'Công việc'], ['personal', 'Cá nhân']]); ok = !!sv.purpose;
    } else if (n === 3) {
      title = 'Bạn thi loại IELTS nào?'; desc = '';
      body = opts('module', [['academic', 'Academic', 'Du học, làm việc chuyên môn'], ['general', 'General', 'Định cư, làm việc phổ thông'], ['unsure', 'Chưa chắc', 'Mình sẽ dùng Academic']]); ok = !!sv.module;
    } else if (n === 4) {
      title = 'Bạn đã thi IELTS chưa?'; desc = '';
      body = opts('exp', [['first', 'Lần đầu'], ['mock', 'Đã thi thử'], ['real', 'Đã thi thật']]);
      if (sv.exp && sv.exp !== 'first') body += '<div class="fld">Band gần nhất' + pickBtn('sv', 'current', 'full') + '</div>';
      ok = !!sv.exp;
    } else if (n === 5) {
      title = 'Bạn nhắm tới band mấy?'; desc = '';
      var lbs = { '5.5': 'Trung bình', '6.0': 'Khá', '6.5': 'Khá', '7.0': 'Tốt', '7.5': 'Tốt', '8.0': 'Tốt', '8.5': 'Xuất sắc', '9.0': 'Xuất sắc' };
      body = '<div class="opts c4" role="radiogroup">' + Object.keys(lbs).sort().map(function (b) {
        var on = sv.target === b;
        return '<button type="button" class="opt ' + (on ? 'on' : '') + '" role="radio" aria-checked="' + on + '" data-act="target" data-v="' + b + '"><b class="num">' + b + '</b><small>' + lbs[b] + '</small></button>';
      }).join('') + '</div>';
      var base = +sv.target, sk = sv.skills || (sv.skills = defaultSkills(base));
      body += '<div class="skills">' + [['L', 'Nghe'], ['R', 'Đọc'], ['W', 'Viết'], ['S', 'Nói']].map(function (s) {
        var v = sk[s[0]], diff = v - base;
        return '<div class="sk"><span class="name">' + s[1] + '</span><span class="stp"><button type="button" class="ibtn" data-act="skill" data-k="' + s[0] + '" data-v="-0.5" aria-label="Giảm ' + s[1] + '">−</button><b>' + v.toFixed(1) + '</b><button type="button" class="ibtn" data-act="skill" data-k="' + s[0] + '" data-v="0.5" aria-label="Tăng ' + s[1] + '">+</button></span><small>' + (diff === 0 ? 'bằng band tổng' : (diff > 0 ? '+' : '−') + Math.abs(diff).toFixed(1) + ' so với tổng') + '</small></div>';
      }).join('') + '</div>';
    } else if (n === 6) {
      title = 'Phần nào khó nhất với bạn?'; desc = 'Chọn 1 hoặc nhiều. Lộ trình sẽ dành thêm thời gian cho phần này.';
      body = opts('hard', [['W', 'Viết'], ['S', 'Nói'], ['L', 'Nghe'], ['R', 'Đọc'], ['time', 'Thời gian'], ['vocab', 'Từ vựng']], true);
      ok = (sv.hard || []).length > 0;
    } else if (n === 7) {
      title = 'Bạn thi IELTS khi nào?'; desc = 'Giúp đếm ngược ngày thi và chỉnh tốc độ học.';
      var bad = sv.exam && sv.exam < D.TODAY;
      body = '<div class="fld">Ngày thi' + dateField('sv', 'exam', sv.exam || '', { full: true, bad: bad, disabled: !!sv.noExam, label: 'Ngày thi' }) +
        (bad ? '<span class="err" role="alert">Ngày thi phải ở tương lai</span>' : '') + '</div>' +
        '<label class="check"><input type="checkbox" data-act="noexam"' + (sv.noExam ? ' checked' : '') + '>Chưa đặt lịch</label>';
      if (sv.exam && !bad && !sv.noExam) body += '<p class="note info" style="margin-top:12px">' + ic('check', 16) + 'Còn ' + Math.floor(daysBetween(D.TODAY, sv.exam) / 7) + ' tuần để ôn luyện.</p>';
      ok = sv.noExam || (!!sv.exam && !bad);
    } else if (n === 8) {
      title = 'Mỗi ngày bạn học được bao lâu?'; desc = '';
      sv.minutes = String(sv.minutes);
      body = opts('minutes', [[15, '15 phút'], [30, '30 phút'], [60, '60 phút'], [120, '120 phút trở lên']].map(function (x) { return [String(x[0]), x[1]]; }));
    } else if (n === 9) {
      var p = plan(sv);
      title = 'Nhịp học mỗi tuần'; desc = 'Với ' + sv.minutes + ' phút mỗi ngày.';
      body = '<div class="big2"><b class="num">' + p.hoursWeek.toString().replace('.', ',') + ' giờ</b> học mỗi tuần' +
        '<ul><li>6 ngày làm bài của hôm nay (Đọc hoặc Nghe), Viết, Nói và ôn từ vựng.</li><li>Chủ nhật: bài kiểm tra tuần.</li><li>Cuối mốc: 1 đề đủ 4 kỹ năng.</li></ul></div>';
      if (p.warn) body += '<p class="note warn" style="margin-top:12px">' + ic('alert', 16) + '<span><b>Rất tham vọng.</b> Tăng ' + p.gain.toString().replace('.', ',') + ' band thường mất khoảng ' + p.need[0] + '–' + p.need[1] + ' giờ. Bạn sẽ có khoảng ' + p.have + ' giờ đến ngày thi.</span></p>';
      else body += '<p class="note info" style="margin-top:12px">' + ic('check', 16) + '<span>Đủ thời gian nếu học đều theo lịch.</span></p>';
    } else {
      title = 'Mấy giờ mình nhắc bạn học?'; desc = '';
      var showErr = (sv.reminder || '').length === 5 && !validTime(sv.reminder);
      body = '<label class="fld">Giờ nhắc' + timeInput('data-sv="reminder"', sv.reminder, showErr).replace('inp m', 'inp full') +
        '<span class="err" role="alert" id="terr"' + (showErr ? '' : ' hidden') + '>' + timeErr() + '</span></label>';
      ok = validTime(sv.reminder);
    }
    save();
    var pct = Math.round(n / 10 * 100);
    return '<div class="scroll solo"><div class="ob"><div class="obtop"><p class="logo">Exam Prep</p><div class="steps"><small>' + t('Bước') + ' ' + n + '/10</small><div class="bar" role="progressbar" aria-valuenow="' + n + '" aria-valuemax="10"><i style="width:' + pct + '%"></i></div></div></div>' +
      '<div class="obbody"><h1>' + title + '</h1><p class="desc">' + desc + '</p>' + body + '</div>' +
      '<div class="obnav">' + (n > 1 ? '<a class="btn out" href="#/onboarding/' + (n - 1) + '">' + t('Quay lại') + '</a>' : '<span></span>') +
      '<button type="button" class="btn pri" data-act="obnext" data-n="' + n + '"' + (ok ? '' : ' disabled') + '>' + (n === 10 ? t('Hoàn tất') : t('Tiếp tục')) + '</button></div></div></div>';
  }
  function defaultSkills(b) { var c = function (x) { return Math.max(4, Math.min(9, x)); }; return { L: c(b + 0.5), R: c(b + 0.5), W: c(b - 0.5), S: c(b - 0.5) }; }
  function plan(sv) {
    var hoursWeek = Math.round(+sv.minutes * 7 / 60 * 10) / 10;
    var from = sv.current ? +sv.current : 3.0, gain = Math.max(0, +sv.target - from);
    var need = [Math.round(gain * 150), Math.round(gain * 250)];
    var have = sv.exam && !sv.noExam ? Math.round(daysBetween(D.TODAY, sv.exam) / 7 * hoursWeek) : null;
    return { hoursWeek: hoursWeek, gain: gain, need: need, have: have, warn: have != null && have < need[0] };
  }
  function finishSurvey() {
    var sv = S.survey;
    S.name = sv.name.trim();
    S.settings.band = sv.target; var sk0 = sv.skills || defaultSkills(+sv.target); ['L', 'R', 'W', 'S'].forEach(function (x) { S.settings['sk' + x] = sk0[x].toFixed(1); }); S.settings.module = sv.module === 'general' ? 'general' : 'academic';
    S.settings.examDate = sv.noExam ? '' : (sv.exam || ''); S.settings.minutes = Math.min(240, +sv.minutes); S.settings.reminder = sv.reminder;
    S.onboarded = true; save();
    go('/ielts/dashboard');
    toast((en() ? 'Welcome, ' : 'Chào ') + S.name + '!', en() ? 'Your roadmap is ready.' : 'Lộ trình của bạn đã sẵn sàng.');
  }

  // ── Toast ──
  function toast(msg, sub, kind) {
    setTimeout(function () {
      var box = $('.toasts', frame); if (!box) return;
      var el = document.createElement('div'); el.className = 'toast ' + (kind || ''); el.setAttribute('role', 'status');
      el.innerHTML = '<span class="ti">' + ic(kind === 'award' ? 'award' : 'check', 18) + '</span><div><b>' + esc(msg) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>';
      box.appendChild(el); setTimeout(function () { el.remove(); }, 4000);
    }, 30);
  }

  // ── Đo kiểm (check=1) ──
  function check() {
    var fr = frame.getBoundingClientRect(), z = parseFloat(frame.style.zoom) || 1;
    var over = $$('*', frame).filter(function (el) { var r = el.getBoundingClientRect(); return r.width && r.right > fr.right + 1; }).length;
    var mobile = view.device === 'mobile';
    var small = $$('button, a.btn, .nav a, .tabbar a, .lrow, input, .seg button', frame).filter(function (el) {
      if (!el.offsetParent || el.type === 'checkbox' || el.classList.contains('sw')) return false;
      return el.getBoundingClientRect().height / z < (mobile ? 44 : 30) - 0.5;
    }).map(function (el) { return (el.className || el.tagName) + ':' + (el.textContent || '').trim().slice(0, 12); });
    var out = document.getElementById('check') || document.body.appendChild(Object.assign(document.createElement('pre'), { id: 'check' }));
    out.textContent = 'CHECK ' + location.hash + ' scrollW=' + frame.scrollWidth + ' clientW=' + frame.clientWidth + ' overflowEls=' + over + ' smallTargets=' + small.length + (small.length ? ' [' + small.slice(0, 6).join(' | ') + ']' : '');
  }

  // ── Sự kiện ──
  frame.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-act]');
    if (!el) {
      var changed = false;
      if (ui.pop && !ev.target.closest('.pop')) { ui.pop = false; changed = true; }
      if (ui.picker && !isPhone() && !ev.target.closest('.pickwrap')) { ui.picker = null; changed = true; }
      if (ui.cal && !ev.target.closest('.datewrap')) { ui.cal = null; changed = true; }
      if (ev.target.closest('.sheet a')) ui.menu = false;
      if (ev.target.closest('.mtile')) ui.more = false;
      if (changed) render();
      return;
    }
    var a = el.dataset.act, v = el.dataset.v, k = el.dataset.k;
    if (a.indexOf('s4:') === 0) return window.S4.act(a.slice(3), el, API());
    if (a.indexOf('s3:') === 0) return window.S3.act(a.slice(3), el, API());
    if (a === 'showpw' || a === 'noexam') return; // xử lý ở 'change'
    if (a !== 'pick' && a !== 'pickset' && ui.picker && !isPhone()) ui.picker = null;
    if (a.indexOf('cal') !== 0 && ui.cal) ui.cal = null;
    if (a === 'cal') { var same0 = ui.cal && ui.cal.id === el.dataset.id; if (same0) { ui.cal = null; return render(); } var cid = el.dataset.id, ck = cid.split(':'); return openCal(cid, ck[0] === 'k' ? ui.draft[cid.slice(2)] : ck[0] === 'ev' ? ui.editVal : S.survey[cid.slice(3)]); }
    if (a === 'calnav') { var dn = +v; return calMove(ui.cal.y + (Math.abs(dn) === 12 ? dn / 12 : 0), ui.cal.m + (Math.abs(dn) === 12 ? 0 : dn), null, '[data-act="calnav"][data-v="' + v + '"]'); }
    if (a === 'calmode') { ui.cal.mode = 'months'; ui.cal.refocus = '.cm.on'; return render(); }
    if (a === 'calmonth') { ui.cal.mode = 'days'; return calMove(ui.cal.y, +v, 'days', '[data-act="calmode"]'); }
    if (a === 'calpick') return setDate(v);
    if (a === 'menu') { ui.menu = true; return render(); }
    if (a === 'more') { ui.more = true; return render(); }
    if (a === 'close') { ui.menu = false; if (parse().q.menu) return go(parse().path); return render(); }
    if (a === 'sheetclose') { ui.delAsk = false; ui.cal = null; ui.picker = null; ui.edit = null; ui.more = false; ui.pwErr = {}; return render(); }
    if (a === 'pop') { ui.pop = !ui.pop; return render(); }
    if (a === 'pick') {
      var same = ui.picker && ui.picker.scope === el.dataset.scope && ui.picker.k === k;
      ui.picker = same ? null : { scope: el.dataset.scope, k: k }; ui.pop = false; return render();
    }
    if (a === 'pickset') return setPicked(el.dataset.scope, k, v);
    if (a === 'edit') return openEdit(k);
    if (a === 'editdone') { ui.cal = null; return editDone(); }
    if (a === 'evskill') { ui.editVal[k] = Math.max(4, Math.min(9, ui.editVal[k] + +v)); return render(); }
    if (a === 'evclear') { ui.editVal = ''; return render(); }
    if (a === 'audionow') { S.settings.audio = !S.settings.audio; if (ui.draft) ui.draft.audio = S.settings.audio; save(); render(); return toast(t('Đã lưu')); }
    if (a === 'program') { S.program = v; save(); return go('/' + v + '/dashboard'); }
    if (a === 'locale') { S.locale = v; save(); return render(); }
    if (a === 'theme') { S.theme = v; save(); return render(); }
    if (a === 'delask') { ui.delAsk = true; return render(); }
    if (a === 'delyes') { S.users = S.users.filter(function (x) { return x.email !== S.session; }); S.session = null; ui.delAsk = false; save(); go('/login'); return toast(t('Đã xoá tài khoản')); }
    if (a === 'logout') { S.session = null; ui.pop = false; ui.menu = false; save(); return go('/login'); }
    if (a === 'draft') { ui.draft[k] = v; return render(); }
    if (a === 'audio') { ui.draft.audio = !ui.draft.audio; return render(); }
    if (a === 'pause') return setPicked('pause', 'pause', v);
    if (a === 'resume') { S.settings.pausedUntil = null; if (ui.draft) ui.draft.pausedUntil = null; save(); return render(); }
    if (a === 'save') {
      ui.errs = validate(ui.draft); if (Object.keys(ui.errs).length) return render();
      S.settings = clone(ui.draft); S.settings.minutes = +S.settings.minutes; S.settings.days = +S.settings.days; S.settings.toeicScore = +S.settings.toeicScore;
      ui.draft = clone(S.settings); save(); render(); return toast(t('Đã lưu'));
    }
    if (a === 'savepw') { savePassword(); return render(); }
    if (a === 'sv') {
      var sv = S.survey;
      if (el.dataset.multi) { var arr = sv[k] || (sv[k] = []), i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v); }
      else sv[k] = v;
      save(); return render();
    }
    if (a === 'target') { S.survey.target = v; S.survey.skills = defaultSkills(+v); save(); return render(); }
    if (a === 'skill') { var s = S.survey.skills; s[k] = Math.max(4, Math.min(9, s[k] + +v)); save(); return render(); }
    if (a === 'obnext') { var n = +el.dataset.n; if (n === 10) return finishSurvey(); return go('/onboarding/' + (n + 1)); }
  });
  frame.addEventListener('input', function (ev) {
    var el = ev.target;
    if (el.dataset.time) { // tự thêm dấu ":" khi gõ giờ
      var dg = el.value.replace(/\D/g, '').slice(0, 4);
      el.value = dg.length > 2 ? dg.slice(0, 2) + ':' + dg.slice(2) : dg;
    }
    if (el.dataset.ev) ui.editVal = el.value;
    if (el.dataset.k && ui.draft) {
      ui.draft[el.dataset.k] = el.value;
      var st = $('#sstate', frame); if (st && !Object.keys(ui.errs).length) st.textContent = en() ? 'Unsaved changes' : 'Có thay đổi chưa lưu';
    }
    if (el.dataset.pw) ui.pw[el.dataset.pw] = el.value;
    if (el.dataset.sv) {
      S.survey[el.dataset.sv] = el.value; save();
      var nb = $('[data-act="obnext"]', frame);
      if (el.dataset.sv === 'name' && nb) nb.disabled = !el.value.trim();
      if (el.dataset.sv === 'reminder' && nb) {
        var okT = validTime(el.value), bad = el.value.length === 5 && !okT;
        nb.disabled = !okT; el.classList.toggle('bad', bad);
        $('#terr', frame).hidden = !bad;
      }
    }
  });
  frame.addEventListener('change', function (ev) {
    var el = ev.target;
    if (el.dataset.sact) return el.dataset.sact.indexOf('s4:') === 0 ? window.S4.act(el.dataset.sact.slice(3), el, API()) : window.S3.act(el.dataset.sact, el, API());
    if (el.dataset.sv === 'exam') return render();
    if (el.dataset.act === 'showpw') { ui.showPw = el.checked; return render(); }
    if (el.dataset.act === 'noexam') { S.survey.noExam = el.checked; save(); return render(); }
  });
  frame.addEventListener('submit', function (ev) { ev.preventDefault(); submitAuth(ev.target.dataset.form, ev.target); });
  frame.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && ui.cal) { var cid2 = ui.cal.id; ui.cal = null; render(); var cb = $('.datebtn[data-id="' + cid2 + '"]', frame); if (cb) cb.focus({ preventScroll: true }); return ev.stopPropagation(); }
    if (ev.target.classList && ev.target.classList.contains('cday') && ui.cal) {
      var dl = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[ev.key];
      if (dl) {
        ev.preventDefault(); var ni = addDays(ev.target.dataset.v, dl); if (ni < D.TODAY) return;
        ui.cal.focus = ni; ui.cal.y = +ni.slice(0, 4); ui.cal.m = +ni.slice(5, 7) - 1; ui.cal.refocus = '.cday[tabindex="0"]'; return render();
      }
    }
    if (ev.key === 'Escape' && (ui.menu || ui.pop || ui.picker || ui.edit || ui.more)) {
      var back = ui.picker && !isPhone() ? $('.pick[aria-expanded="true"]', frame) : null;
      ui.menu = false; ui.pop = false; ui.picker = null; ui.edit = null; ui.more = false; render();
      if (back) { var again = $('.pick[data-k="' + back.dataset.k + '"][data-scope="' + back.dataset.scope + '"]', frame); if (again) again.focus(); }
      return;
    }
    if ((ev.key === 'ArrowDown' || ev.key === 'ArrowUp') && ev.target.closest('.plist')) {
      ev.preventDefault();
      var items = $$('.plist .po', frame), i = items.indexOf(ev.target);
      var nx = items[(i + (ev.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]; if (nx) nx.focus();
    }
    if (ev.key === 'Enter' && ev.target.dataset && ev.target.dataset.ev) { ev.preventDefault(); editDone(); }
  });

  // ── Thanh công cụ ──
  $('#scr').innerHTML = '<option value="">— chọn màn —</option>' + D.SCREENS.map(function (s) { return '<option value="' + s[0] + '">' + s[1] + '</option>'; }).join('');
  $('#scr').addEventListener('change', function () {
    var h = this.value; if (!h) return;
    var path = h.slice(1).split('?')[0], first = path.split('/')[1];
    if (['login', 'signup', 'forgot'].indexOf(first) >= 0) S.session = null;
    else if (first === 'onboarding') { S.session = S.session || D.DEMO_USER.email; S.onboarded = false; }
    else { S.session = S.session || D.DEMO_USER.email; S.onboarded = true; }
    save();
    if (h.indexOf('menu=1') >= 0) { if (view.device === 'desktop') { view.device = 'tablet'; saveView(); } if (isPhone()) ui.more = true; else ui.menu = true; }
    go(path);
  });
  $('#dev').addEventListener('change', function () { view.device = this.value; saveView(); ui.picker = null; ui.edit = null; ui.more = false; ui.menu = false; var r = parse(); delete r.q.d; go(r.path); render(); });
  $('#thm').addEventListener('change', function () { S.theme = this.value; save(); render(); });
  $('#sim').addEventListener('click', function () {
    var m = ui.mail || { email: D.DEMO_USER.email, kind: 'signup' };
    if (m.kind === 'reset') return go('/reset');
    S.session = m.email; S.onboarded = false; S.name = m.email.split('@')[0]; S.survey = {}; save(); go('/onboarding/1');
  });
  $('#reset').addEventListener('click', function () { S = clone(D.SEED); save(); ui = freshUi(); go('/login'); });
  function API() { return { S: S, D: D, t: t, esc: esc, ic: ic, go: go, parse: parse, render: render, save: save, toast: toast, isPhone: isPhone, view: view, $: $, $$: $$, frame: frame, clone: clone }; }
  window.addEventListener('hashchange', render);
  var lastPhone = isPhone();
  window.addEventListener('resize', function () { applyFrame(parse().q); if (isPhone() !== lastPhone) { lastPhone = isPhone(); render(); } });
  render();
})();
