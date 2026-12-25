/* Phân hệ S1 · Tài khoản (docs/specs/sprint-1: F2 Cài đặt, F6 Đăng nhập, F7 Khảo sát đầu vào).
   Route (không có tiền tố /ielts): login · signup · forgot · check-email · reset · terms · privacy · onboarding/1..10 (toàn màn, không khung app)
   · settings[?tab=learn|ai|admin] · account (trong khung app, màn phụ).
   Tham số xem trước (chỉ để chụp ảnh/xem nhanh, người dùng thật không cần): err=1 · busy=1 · state=loading|error · kind=signup|reset · email=…
   · s=new|demo|ambitious (khảo sát) · cal=1 · pick=<khoá> · edit=<khoá> (điện thoại) · voice=1 · ai=none · reports=none · rf=fixed · del=1.
   Mọi class CSS bắt đầu bằng "s1-" (css/s1-account.css). Dữ liệu mẫu riêng nằm trong file này; trạng thái lưu bằng A.store('s1-account'). */
(function () {
  'use strict';
  var ID = 's1-account';
  var D = window.DATA, UI = EP.ui, esc = UI.esc, ic = UI.ic;
  var frame = document.getElementById('frame');
  var TODAY = D.TODAY;
  var KEEP = ['d', 't', 'shot', 'check', 'full', 'tab'];
  function A() { return EP.api(); }
  function T(s) { return A().t(s); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function store() { return A().store(ID); }

  // ── Dữ liệu mẫu ──
  var SEED = {
    users: [{ email: D.USER.email, password: D.USER.password, name: D.USER.name }],
    settings: { band: '7.0', skL: '7.5', skR: '7.5', skW: '6.5', skS: '6.5', module: 'academic', examDate: '2027-02-10', minutes: 60, days: 6, pace: '12', tz: 'Asia/Ho_Chi_Minh', reminder: '20:00' },
    ai: { used: 23, limit: 80, voice: false, voiceAt: '' },
    admin: { hasKey: true, keyTail: '3f2a', grade: 'pro', light: 'flash', limit: 80 },
    reports: [
      { id: 'r1', what: 'Đọc · Cambridge 17 · Test 2 · Câu 12', why: 'Đáp án có vẻ sai', date: '2026-11-16', fixed: false },
      { id: 'r2', what: 'Viết · Task 2 · Đề mẫu 5', why: 'Đề có lỗi chính tả', date: '2026-11-15', fixed: false },
      { id: 'r3', what: 'Nghe · Section 3 · Câu 25', why: 'Âm thanh bị cắt giữa chừng', date: '2026-11-14', fixed: false },
      { id: 'r4', what: 'Từ vựng · mitigate', why: 'Nghĩa tiếng Việt chưa đúng', date: '2026-11-12', fixed: true },
      { id: 'r5', what: 'Ngữ pháp · Bài 7 · Câu 4', why: 'Hai đáp án cùng đúng', date: '2026-11-09', fixed: true }
    ]
  };
  function get(k) { var v = store().get(k, null); return v == null ? clone(SEED[k]) : v; }
  function put(k, v) { store().set(k, v); }

  var TZ = [['Asia/Ho_Chi_Minh', 'Việt Nam (GMT+7)'], ['Asia/Singapore', 'Singapore (GMT+8)'], ['Asia/Tokyo', 'Nhật Bản (GMT+9)'], ['Asia/Seoul', 'Hàn Quốc (GMT+9)'],
    ['Australia/Sydney', 'Úc · Sydney (GMT+11)'], ['Europe/London', 'Anh · London (GMT+0)'], ['America/New_York', 'Mỹ · New York (GMT−5)']];
  var MODELS = [['pro', 'Gemini 2.5 Pro'], ['flash', 'Gemini 2.5 Flash'], ['lite', 'Gemini 2.5 Flash-Lite']];
  var TITLES = { band: 'Band tổng', skL: 'Nghe', skR: 'Đọc', skW: 'Viết', skS: 'Nói', current: 'Band gần nhất', pace: 'Tốc độ học', tz: 'Múi giờ', module: 'Loại IELTS', theme: 'Chế độ màu',
    locale: 'Ngôn ngữ', grade: 'Mô hình chấm bài', light: 'Mô hình câu ngắn' };
  var MONTHS = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
  var BANDS = []; for (var b0 = 4; b0 <= 9; b0 += 0.5) BANDS.push(b0.toFixed(1));

  // ── Trạng thái tạm (mất khi đổi màn; dữ liệu bền nằm trong A.store) ──
  function fresh() { return { key: null, err: {}, form: {}, show: {}, cal: null, pick: null, edit: null, draft: null, admDraft: null, work: null, rf: 'open', busy: false, rs: '', wait: 0, state: '', pending: null, focus: '', mail: null }; }
  var ui = fresh();

  // ── Hàm nhỏ ──
  function dmy(iso) { var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function isoOf(y, m, d) { return new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10); }
  function daysBetween(a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5); }
  function validTime(v) { return /^([01]\d|2[0-3]):[0-5]\d$/.test(v || '') && v >= '08:00' && v <= '22:00'; }
  function fmt(n) { return String(n).replace('.', ','); }
  function dat(d) { return Object.keys(d || {}).map(function (k) { return ' data-' + k + '="' + esc(d[k]) + '"'; }).join(''); }
  function validEmail(v) { return /^\S+@\S+\.\S+$/.test(v || ''); }
  function phone() { return A().isPhone(); }
  function initials(n) { return (n || '?').trim().charAt(0).toUpperCase(); }
  function defSk(b) { var c = function (x) { return Math.max(4, Math.min(9, x)); }; return { L: c(b + 0.5), R: c(b + 0.5), W: c(b - 0.5), S: c(b - 0.5) }; }

  // ── Khảo sát (lưu bền để đi qua 10 bước) ──
  function svDefault() { return { name: A().S.user.name || '', purpose: '', module: '', exp: '', current: '', target: '7.0', skills: null, hard: [], exam: '', noExam: false, minutes: '120', reminder: '20:00' }; }
  function svGet() { var s = store().get('survey', null); return s || svDefault(); }
  function svSet(s) { store().set('survey', s); }
  function svDemo() { return { name: 'An', purpose: 'study', module: 'academic', exp: 'mock', current: '6.0', target: '7.0', skills: null, hard: ['W', 'S'], exam: '2027-05-20', noExam: false, minutes: '120', reminder: '20:00' }; }
  function stepOk(n, s) {
    if (n === 1) return !!(s.name || '').trim();
    if (n === 2) return !!s.purpose;
    if (n === 3) return !!s.module;
    if (n === 4) return !!s.exp;
    if (n === 6) return (s.hard || []).length > 0;
    if (n === 7) return s.noExam || (!!s.exam && s.exam >= TODAY);
    if (n === 10) return validTime(s.reminder);
    return true;
  }
  function plan(s) {
    var days = +get('settings').days || 6, hw = Math.round(+s.minutes * days / 60 * 10) / 10;
    var from = s.current ? +s.current : 3.0, gain = Math.max(0, +s.target - from);
    var need = [Math.round(gain * 150), Math.round(gain * 250)];
    var have = s.exam && !s.noExam ? Math.round(daysBetween(TODAY, s.exam) / 7 * hw) : null;
    return { hw: hw, days: days, gain: gain, need: need, have: have, warn: have != null && have < need[0] };
  }

  // ── Ô chọn tự vẽ: máy tính/tablet thả xuống, điện thoại hộp thoại giữa màn ──
  function optsFor(k) {
    if (k === 'band' || /^sk[LRWS]$/.test(k)) return BANDS.map(function (x) { return [x, x]; });
    if (k === 'current') return [['', T('Không nhớ')]].concat(BANDS.slice(0, 10).map(function (x) { return [x, x]; }));
    if (k === 'tz') return TZ;
    if (k === 'pace') return [['12', T('12 tháng')], ['9', T('9 tháng')], ['6', T('6 tháng')]];
    if (k === 'module') return [['academic', 'Academic', T('Du học, làm việc chuyên môn')], ['general', 'General', T('Định cư, làm việc phổ thông')]];
    if (k === 'theme') return [['system', T('Hệ thống')], ['light', T('Sáng')], ['dark', T('Tối')]];
    if (k === 'locale') return [['vi', 'Tiếng Việt'], ['en', 'English']];
    if (k === 'grade' || k === 'light') return MODELS;
    return [];
  }
  var SC = {
    sv: { get: function (k) { return svGet()[k]; }, set: function (k, v) { var s = svGet(); s[k] = v; if (k === 'target') s.skills = defSk(+v); svSet(s); }, toast: false },
    st: { get: function (k) { return ui.draft[k]; }, set: function (k, v) { ui.draft[k] = v; if (k === 'band') applyBand(ui.draft, v); }, toast: false },
    ss: { get: function (k) { return ui.work.settings[k]; }, set: function (k, v) { var s = ui.work.settings; s[k] = v; if (k === 'band') applyBand(s, v); put('settings', s); }, toast: true },
    ap: { get: function (k) { return A().S[k]; }, set: function (k, v) { A().S[k] = v; A().save(); }, toast: true },
    ad: { get: function (k) { return ui.admDraft[k]; }, set: function (k, v) { ui.admDraft[k] = v; }, toast: false },
    ai: { get: function (k) { return ui.work.admin[k]; }, set: function (k, v) { ui.work.admin[k] = v; put('admin', ui.work.admin); }, toast: true }
  };
  function applyBand(o, v) { var s = defSk(+v); o.skL = s.L.toFixed(1); o.skR = s.R.toFixed(1); o.skW = s.W.toFixed(1); o.skS = s.S.toFixed(1); }
  function labelFor(k, v) { var o = optsFor(k).filter(function (x) { return x[0] === String(v); })[0]; return o ? o[1] : v; }
  function pickBtn(scope, k, cls) {
    var open = ui.pick && ui.pick.scope === scope && ui.pick.k === k && !phone();
    return '<span class="s1-pickwrap ' + (cls || '') + '"><button type="button" class="s1-pick" data-act="s1:pick" data-scope="' + scope + '" data-k="' + k + '" aria-haspopup="listbox" aria-expanded="' + !!open + '" aria-label="' + T(TITLES[k] || k) + '">' +
      '<span class="s1-pv">' + esc(labelFor(k, SC[scope].get(k))) + '</span>' + ic('chevd', 16) + '</button>' + (open ? listbox(scope, k, 'drop') : '') + '</span>';
  }
  function listbox(scope, k, kind) {
    var v = String(SC[scope].get(k));
    return '<div class="s1-plist ' + kind + '" role="listbox" aria-label="' + T(TITLES[k] || k) + '">' + optsFor(k).map(function (o) {
      var on = o[0] === v;
      return '<button type="button" role="option" aria-selected="' + on + '" class="s1-po' + (on ? ' on' : '') + '" data-act="s1:pickset" data-scope="' + scope + '" data-k="' + k + '" data-v="' + esc(o[0]) + '">' +
        '<span><span class="s1-pl">' + esc(o[1]) + '</span>' + (o[2] ? '<small>' + esc(o[2]) + '</small>' : '') + '</span>' + (on ? ic('check', 18) : '') + '</button>';
    }).join('') + '</div>';
  }
  function openPickDialog(scope, k) {
    ui.pick = { scope: scope, k: k };
    A().openDialog({ title: T(TITLES[k] || k), closeLabel: T('Đóng'), body: listbox(scope, k, 'sheet') });
  }
  function setPicked(scope, k, v) {
    SC[scope].set(k, v); ui.pick = null;
    if (k === 'theme' || k === 'locale') { A().closeDialog(); if (SC[scope].toast) A().toast(T('Đã lưu')); return; }
    if (phone() && A().frame.querySelector('.bsheet')) A().closeDialog(); else A().render();
    if (SC[scope].toast) A().toast(T('Đã lưu'));
  }

  // ── Ô giờ HH:MM (tự thêm ":") ──
  function timeInput(bind, value, bad, cls) {
    return '<input class="inp s1-time ' + (cls || '') + (bad ? ' bad' : '') + '" type="text" inputmode="numeric" autocomplete="off" placeholder="HH:MM" maxlength="5" data-s1in="' + bind + '" data-s1time="1" aria-label="' + T('Giờ nhắc') + '" value="' + esc(value || '') + '"' + (bad ? ' aria-invalid="true"' : '') + '>';
  }
  function fmtTime(v, inputType) {
    var d = v.replace(/\D/g, '').slice(0, 4), del = /^delete/.test(inputType || '');
    if (d.length > 2 || (d.length === 2 && !del)) return d.slice(0, 2) + ':' + d.slice(2);
    return d;
  }

  // ── Ô chọn ngày + bảng lịch tự vẽ (giá trị yyyy-mm-dd; không cho chọn ngày đã qua) ──
  function calValue(id) { return id === 'sv:exam' ? svGet().exam : id === 'st:examDate' ? ui.draft.examDate : ui.edit ? ui.edit.val : ''; }
  function calInit(id) {
    var v = calValue(id), base = v && v >= TODAY ? v : TODAY;
    ui.cal = { id: id, y: +base.slice(0, 4), m: +base.slice(5, 7) - 1, mode: 'days' };
  }
  function dateField(id, value, o) {
    o = o || {};
    var open = ui.cal && ui.cal.id === id;
    return '<span class="s1-datewrap' + (o.full ? ' full' : '') + '"><button type="button" class="inp s1-datebtn' + (o.bad ? ' bad' : '') + (value ? '' : ' empty') + '" data-act="s1:cal" data-id="' + id + '" aria-haspopup="dialog" aria-expanded="' + !!open + '"' +
      ' aria-label="' + esc(T(o.label || 'Ngày thi')) + (value ? ': ' + dmy(value) : '') + '"' + (o.disabled ? ' disabled' : '') + '><span>' + (value ? dmy(value) : 'dd/mm/yyyy') + '</span>' + ic('calendar', 18) + '</button>' + (open ? calendar(value, o.label) : '') + '</span>';
  }
  function calendar(value, label, inline) {
    var c = ui.cal, ty = +TODAY.slice(0, 4), tm = +TODAY.slice(5, 7) - 1, head, body;
    if (c.mode === 'months') {
      head = '<button type="button" class="ibtn" data-act="s1:calnav" data-v="-12" aria-label="' + T('Năm trước') + '"' + (c.y <= ty ? ' disabled' : '') + '>' + ic('chevl', 16) + '</button><b class="s1-ctitle">' + c.y + '</b>' +
        '<button type="button" class="ibtn" data-act="s1:calnav" data-v="12" aria-label="' + T('Năm sau') + '">' + ic('chev', 16) + '</button>';
      body = '<div class="s1-cmonths">' + MONTHS.map(function (x, i) {
        var dis = c.y < ty || (c.y === ty && i < tm);
        return '<button type="button" class="s1-cm' + (i === c.m ? ' on' : '') + '" data-act="s1:calmonth" data-v="' + i + '"' + (dis ? ' disabled' : '') + '>' + x + '</button>';
      }).join('') + '</div>';
    } else {
      head = '<button type="button" class="ibtn" data-act="s1:calnav" data-v="-1" aria-label="' + T('Tháng trước') + '"' + (c.y * 12 + c.m <= ty * 12 + tm ? ' disabled' : '') + '>' + ic('chevl', 16) + '</button>' +
        '<button type="button" class="s1-ctitle btn-t" data-act="s1:calmode" aria-label="' + T('Chọn tháng, năm') + '">' + MONTHS[c.m] + ' ' + c.y + ic('chevd', 14) + '</button>' +
        '<button type="button" class="ibtn" data-act="s1:calnav" data-v="1" aria-label="' + T('Tháng sau') + '">' + ic('chev', 16) + '</button>';
      var off = (new Date(Date.UTC(c.y, c.m, 1)).getUTCDay() + 6) % 7, cells = '';
      for (var i = 0; i < 42; i++) {
        var iso = isoOf(c.y, c.m, 1 - off + i), dm = +iso.slice(5, 7) - 1, dis = iso < TODAY;
        cells += '<button type="button" class="s1-cday' + (dm !== c.m ? ' out' : '') + (iso === value ? ' on' : '') + (iso === TODAY ? ' today' : '') + '" data-act="s1:calpick" data-v="' + iso + '"' +
          (dis ? ' disabled' : '') + (iso === value ? ' aria-pressed="true"' : '') + ' aria-label="' + dmy(iso) + '">' + +iso.slice(8) + '</button>';
      }
      body = '<div class="s1-cwd" aria-hidden="true"><span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span><span>CN</span></div><div class="s1-cgrid">' + cells + '</div>';
    }
    return '<div class="s1-calpop' + (inline ? ' inline' : '') + '" role="dialog" aria-label="' + esc(T(label || 'Chọn ngày')) + '"><div class="s1-calhead">' + head + '</div>' + body +
      '<div class="s1-cfoot"><button type="button" class="lnkbtn" data-act="s1:calpick" data-v="' + TODAY + '">' + T('Hôm nay') + '</button>' +
      '<button type="button" class="lnkbtn" data-act="s1:calpick" data-v=""' + (value ? '' : ' disabled') + '>' + T('Xoá') + '</button></div></div>';
  }
  function setDate(v) {
    var id = ui.cal.id;
    if (id === 'sv:exam') { var s = svGet(); s.exam = v; if (v) s.noExam = false; svSet(s); }
    else if (id === 'st:examDate') { ui.draft.examDate = v; delete ui.err.examDate; }
    else if (ui.edit) ui.edit.val = v;
    if (id === 'ev') { return openEdit(ui.edit.k, true); }
    ui.cal = null; A().render();
  }

  // ── Thành phần dùng chung của màn ──
  function fld(o) {
    var id = 's1f-' + o.name, v = o.value != null ? o.value : (ui.form[o.name] || '');
    var isPw = o.type === 'password' && !o.noeye, shown = isPw && ui.show[o.name];
    var inp = '<input class="inp' + (o.err ? ' bad' : '') + '" id="' + id + '" name="' + o.name + '" type="' + (shown ? 'text' : (o.type || 'text')) + '" value="' + esc(v) + '"' +
      (o.auto ? ' autocomplete="' + o.auto + '"' : '') + (o.max ? ' maxlength="' + o.max + '"' : '') + (o.mode ? ' inputmode="' + o.mode + '"' : '') + (o.bind ? ' data-s1in="' + o.bind + '"' : '') +
      (o.err ? ' aria-invalid="true" aria-describedby="' + id + '-e"' : '') + '>';
    if (isPw) inp = '<span class="s1-pw">' + inp + '<button type="button" class="ibtn s1-eye' + (shown ? ' on' : '') + '" data-act="s1:showpw" data-f="' + o.name + '" aria-label="' + T('Hiện mật khẩu') + '" aria-pressed="' + !!shown + '">' + ic('eye', 20) + '</button></span>';
    return '<div class="fld"><label for="' + id + '">' + T(o.label) + '</label>' + inp +
      (o.err ? '<span class="err" id="' + id + '-e" role="alert">' + esc(o.err) + '</span>' : (o.hint ? '<span class="hint s1-hint">' + T(o.hint) + '</span>' : '')) + '</div>';
  }
  function check(name, html, on, err) {
    return '<div class="s1-checkwrap"><label class="s1-check"><input type="checkbox" name="' + name + '"' + (on ? ' checked' : '') + (err ? ' aria-invalid="true"' : '') + '><span>' + html + '</span></label>' +
      (err ? '<span class="err" role="alert">' + esc(err) + '</span>' : '') + '</div>';
  }
  function submit(label, busy) {
    return '<button class="btn pri wide" type="submit"' + (busy ? ' disabled' : '') + '>' + (busy ? ic('refresh', 16) + '<span>' + T('Đang xử lý…') + '</span>' : '<span>' + T(label) + '</span>') + '</button>';
  }
  function authPage(inner) {
    return { full: true, active: '', html: '<div class="s1-solo"><div class="s1-acard"><p class="s1-logo">Exam Prep</p>' + inner + '</div></div>' };
  }

  // ── Đăng nhập · Đăng ký · Quên mật khẩu · Kiểm tra email · Đặt mật khẩu mới ──
  function loginPage() {
    var e = ui.err;
    return authPage('<h1>' + T('Đăng nhập') + '</h1><form class="s1-form" data-s1form="login" novalidate>' +
      fld({ name: 'email', label: 'Email', type: 'email', auto: 'email', err: e.email }) +
      fld({ name: 'pw', label: 'Mật khẩu', type: 'password', auto: 'current-password', err: e.pw }) + submit('Đăng nhập', ui.busy) + '</form>' +
      '<p class="s1-links"><a class="lnk" href="#/forgot">' + T('Quên mật khẩu?') + '</a></p>' +
      '<p class="s1-links">' + T('Chưa có tài khoản?') + ' <a class="lnk" href="#/signup">' + T('Tạo tài khoản') + '</a></p>');
  }
  function signupPage() {
    var e = ui.err, f = ui.form;
    var terms = T('Tôi đồng ý với') + ' <a class="lnk" href="#/terms" target="_blank" rel="noopener">' + T('Điều khoản sử dụng') + '</a> ' + T('và') + ' <a class="lnk" href="#/privacy" target="_blank" rel="noopener">' + T('Chính sách bảo mật') + '</a>';
    var voice = T('Gửi giọng nói để AI chấm phát âm') + ' (' + T('không bắt buộc') + ')<span class="hint s1-hint">' + T('Bản ghi có thể được Google dùng để cải thiện dịch vụ') + '</span>';
    return authPage('<h1>' + T('Tạo tài khoản') + '</h1><form class="s1-form" data-s1form="signup" novalidate>' +
      fld({ name: 'email', label: 'Email', type: 'email', auto: 'email', err: e.email }) +
      fld({ name: 'pw', label: 'Mật khẩu', type: 'password', auto: 'new-password', err: e.pw, hint: 'Ít nhất 8 ký tự' }) +
      fld({ name: 'pw2', label: 'Nhập lại mật khẩu', type: 'password', auto: 'new-password', err: e.pw2 }) +
      check('terms', terms, f.terms, e.terms) + check('voice', voice, f.voice) + submit('Tạo tài khoản') + '</form>' +
      '<p class="s1-links">' + T('Đã có tài khoản?') + ' <a class="lnk" href="#/login">' + T('Đăng nhập') + '</a></p>');
  }
  function forgotPage() {
    return authPage('<h1>' + T('Quên mật khẩu') + '</h1><form class="s1-form" data-s1form="forgot" novalidate>' +
      '<p class="s1-center">' + T('Nhập email đăng ký. Chúng tôi gửi mã 6 số để đặt mật khẩu mới.') + '</p>' +
      fld({ name: 'email', label: 'Email', type: 'email', auto: 'email', err: ui.err.email }) + submit('Gửi mã') + '</form>' +
      '<p class="s1-links"><a class="lnk" href="#/login">' + T('Quay lại đăng nhập') + '</a></p>');
  }
  function checkEmailPage(q) {
    var mail = q.email || D.USER.email;
    return authPage('<div class="s1-mailic">' + ic('mail', 28) + '</div><h1>' + T('Kiểm tra email') + '</h1><p class="s1-center">' +
      T('Đã gửi link xác nhận tới') + ' <b>' + esc(mail) + '</b>. ' + T('Bấm link trong email để bắt đầu học.') + '</p>' +
      '<div class="s1-stack">' + UI.btn(T('Mở thư mẫu'), { kind: 'out', icon: 'mail', act: 's1:mailopen', data: { kind: 'signup', email: mail }, wide: true }) +
      UI.btn(T('Gửi lại email'), { kind: 'ghost', act: 's1:resend', wide: true }) + '</div>' +
      '<p class="s1-links"><a class="lnk" href="#/login">' + T('Quay lại đăng nhập') + '</a></p>');
  }
  var RESET_CODE = '482917'; // demo: the only code the mockup accepts
  function resetPage(q) {
    var mail = q.email || D.USER.email, e = ui.err, st = ui.rs || '';
    if (st === 'done') {
      return authPage(UI.empty({ icon: 'check', title: T('Đã đổi mật khẩu'), desc: T('Bạn đã đăng nhập. Vào học thôi.'), action: UI.btn(T('Vào app'), { kind: 'pri', href: '#/ielts/plan' }) }));
    }
    var banner = { expired: 'Mã đã hết hạn. Bấm "Gửi lại mã" để nhận mã mới.', locked: 'Bạn đã nhập sai quá nhiều lần. Hãy gửi lại mã để nhận mã mới.', offline: 'Không có mạng. Kiểm tra kết nối rồi thử lại.' }[st];
    var dead = st === 'expired' || st === 'locked', w = ui.wait || 0;
    var resend = w > 0 ? '<button class="btn ghost wide" type="button" disabled>' + T('Gửi lại mã sau') + ' <span id="s1-wait">' + w + '</span> ' + T('giây') + '</button>'
      : UI.btn(T('Gửi lại mã'), { kind: dead ? 'out' : 'ghost', act: 's1:resendcode', wide: true });
    return authPage('<h1>' + T('Nhập mã') + '</h1><p class="s1-center">' + T('Nếu email này có tài khoản, chúng tôi đã gửi mã 6 số tới') + ' <b>' + esc(mail) + '</b>. ' + T('Mã dùng được trong 10 phút.') + '</p>' +
      (banner ? '<div class="s4-banner" role="alert">' + ic('alert', 20) + '<span>' + T(banner) + '</span></div>' : '') +
      '<form class="s1-form" data-s1form="reset" novalidate>' +
      fld({ name: 'code', label: 'Mã 6 số', type: 'text', auto: 'one-time-code', mode: 'numeric', max: 6, err: e.code }) +
      fld({ name: 'pw', label: 'Mật khẩu mới', type: 'password', noeye: true, auto: 'new-password', err: e.pw, hint: 'Ít nhất 8 ký tự' }) +
      fld({ name: 'pw2', label: 'Nhập lại mật khẩu mới', type: 'password', noeye: true, auto: 'new-password', err: e.pw2 }) +
      (st === 'offline' ? submit('Thử lại') : dead ? '<button class="btn pri wide" type="submit" disabled><span>' + T('Lưu mật khẩu') + '</span></button>' : submit('Lưu mật khẩu')) + '</form>' +
      '<div class="s1-stack">' + UI.btn(T('Xem thư mẫu'), { kind: 'out', icon: 'mail', act: 's1:mailopen', data: { kind: 'reset', email: mail }, wide: true }) + resend + '</div>' +
      '<p class="s1-links"><a class="lnk" href="#/login">' + T('Quay lại đăng nhập') + '</a></p>');
  }
  function mailBody(kind, email) {
    if (kind === 'reset') {
      return '<div class="s1-mail"><p class="hint">' + T('Đến') + ': ' + esc(email) + '</p><b>' + T('Mã đặt lại mật khẩu Exam Prep') + '</b>' +
        '<p>' + T('Mã của bạn:') + '</p><p class="s1-code">' + RESET_CODE.slice(0, 3) + ' ' + RESET_CODE.slice(3) + '</p>' +
        '<p>' + T('Mã dùng được trong 10 phút, chỉ 1 lần. Hãy nhập mã này vào app để đặt mật khẩu mới.') + '</p>' +
        '<p>' + T('Không phải bạn yêu cầu thì bỏ qua thư này. Mật khẩu hiện tại của bạn không đổi.') + '</p></div>';
    }
    return '<div class="s1-mail"><p class="hint">' + T('Đến') + ': ' + esc(email) + '</p><b>' + T('Xác nhận email Exam Prep') + '</b>' +
      '<p>' + T('Bấm nút bên dưới để xác nhận email và bắt đầu học.') + '</p>' +
      UI.btn(T('Xác nhận email'), { kind: 'pri', act: 's1:maillink', data: { kind: kind }, wide: true }) + '</div>';
  }

  // ── Điều khoản · Chính sách (bản nháp; mục bắt đầu bằng "• " là gạch đầu dòng) ──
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
        'Mọi câu hỏi, yêu cầu về dữ liệu cá nhân: danhbuidcn@gmail.com.']]]],
    terms: ['Điều khoản sử dụng', [
      ['Chấp nhận điều khoản', [
        'Bằng việc tạo tài khoản hoặc dùng Exam Prep, bạn đồng ý với Điều khoản này và với Chính sách bảo mật. Nếu không đồng ý, vui lòng không dùng dịch vụ.']],
      ['Dịch vụ', [
        'Exam Prep là ứng dụng luyện thi IELTS cho cá nhân, hiện miễn phí. Chúng tôi không phải đơn vị tổ chức thi hay cấp chứng chỉ, và không cam kết điểm thi của bạn.']],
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
        'Câu hỏi về Điều khoản: danhbuidcn@gmail.com.']]]]
  };
  function legalPage(kind, q) {
    var d = LEGAL[kind], from = q.from === 'account' ? 'account' : 'signup';
    var body = d[1].map(function (sec, i) {
      var out = '<h2>' + (i + 1) + '. ' + sec[0] + '</h2>', list = [];
      var flush = function () { if (list.length) { out += '<ul>' + list.join('') + '</ul>'; list = []; } };
      sec[1].forEach(function (x) {
        if (x.indexOf('• ') === 0) list.push('<li>' + x.slice(2) + '</li>');
        else { flush(); out += '<p>' + x + '</p>'; }
      });
      flush();
      return '<section>' + out + '</section>';
    }).join('');
    var other = kind === 'terms' ? ['privacy', 'Chính sách bảo mật'] : ['terms', 'Điều khoản sử dụng'];
    return { full: true, active: '', html: '<div class="s1-solo legal"><article class="s1-legal"><a class="s1-lback" href="#/' + from + '">' + ic('chevl', 18) + '<span>' + T(from === 'account' ? 'Về Tài khoản' : 'Quay lại đăng ký') + '</span></a>' +
      '<p class="s1-logo">Exam Prep</p><h1>' + d[0] + '</h1><p class="hint">' + T('Cập nhật') + ': 05/11/2026</p>' +
      UI.note(T('Bản nháp, cần người am hiểu pháp lý duyệt trước khi ra mắt'), 'warn') + body +
      '<p class="s1-links"><a class="lnk" href="#/' + other[0] + (q.from ? '?from=' + q.from : '') + '">' + T(other[1]) + '</a></p></article></div>' };
  }

  // ── Khảo sát đầu vào 10 bước (F7) ──
  function svOpts(key, list, multi, cls) {
    var s = svGet();
    return '<div class="opts ' + (cls || '') + '" role="' + (multi ? 'group' : 'radiogroup') + '">' + list.map(function (o) {
      var on = multi ? (s[key] || []).indexOf(o[0]) >= 0 : s[key] === o[0];
      return '<button type="button" class="opt' + (on ? ' on' : '') + '" role="' + (multi ? 'checkbox' : 'radio') + '" aria-checked="' + on + '" data-act="s1:sv" data-k="' + key + '" data-v="' + o[0] + '"' + (multi ? ' data-multi="1"' : '') + '><b>' + o[1] + '</b>' + (o[2] ? '<small>' + o[2] + '</small>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function skillSteppers(vals, base, act) {
    return '<div class="s1-skills">' + [['L', 'Nghe'], ['R', 'Đọc'], ['W', 'Viết'], ['S', 'Nói']].map(function (s) {
      var v = +vals[s[0]], diff = base == null ? 0 : v - base;
      return '<div class="s1-sk"><span class="s1-skn">' + T(s[1]) + '</span><span class="s1-stp"><button type="button" class="ibtn" data-act="' + act + '" data-k="' + s[0] + '" data-v="-0.5" aria-label="' + T('Giảm') + ' ' + T(s[1]) + '"' + (v <= 4 ? ' disabled' : '') + '>' + ic('minus', 18) + '</button><b class="num">' + v.toFixed(1) + '</b>' +
        '<button type="button" class="ibtn" data-act="' + act + '" data-k="' + s[0] + '" data-v="0.5" aria-label="' + T('Tăng') + ' ' + T(s[1]) + '"' + (v >= 9 ? ' disabled' : '') + '>' + ic('plus', 18) + '</button></span>' +
        (base == null ? '' : '<small>' + (diff === 0 ? 'bằng band tổng' : (diff > 0 ? '+' : '−') + Math.abs(diff).toFixed(1) + ' so với tổng') + '</small>') + '</div>';
    }).join('') + '</div>';
  }
  function onboardingPage(n) {
    var s = svGet(), title, body = '', desc = '';
    if (n === 1) {
      title = 'Mình nên gọi bạn là gì?';
      body = '<div class="fld"><label for="s1-name">Tên gọi</label><input class="inp" id="s1-name" data-s1in="sv:name" value="' + esc(s.name) + '" maxlength="40" autocomplete="given-name"></div>';
    } else if (n === 2) {
      title = 'Bạn thi IELTS để làm gì?';
      body = svOpts('purpose', [['study', 'Du học'], ['migrate', 'Định cư'], ['work', 'Công việc'], ['personal', 'Cá nhân']]);
    } else if (n === 3) {
      title = 'Bạn thi loại IELTS nào?';
      body = svOpts('module', [['academic', 'Academic', 'Du học, làm việc chuyên môn'], ['general', 'General', 'Định cư, làm việc phổ thông'], ['unsure', 'Chưa chắc', 'Mình sẽ dùng Academic']]);
    } else if (n === 4) {
      title = 'Bạn đã thi IELTS chưa?';
      body = svOpts('exp', [['first', 'Lần đầu'], ['mock', 'Đã thi thử'], ['real', 'Đã thi thật']]);
      if (s.exp && s.exp !== 'first') body += '<div class="fld"><span class="s1-lbl">Band gần nhất</span>' + pickBtn('sv', 'current', 'full') + '</div>';
    } else if (n === 5) {
      title = 'Bạn nhắm tới band mấy?';
      var lbs = { '5.5': 'Trung bình', '6.0': 'Khá', '6.5': 'Khá', '7.0': 'Tốt', '7.5': 'Tốt', '8.0': 'Tốt', '8.5': 'Xuất sắc', '9.0': 'Xuất sắc' };
      body = '<div class="opts s1-g4" role="radiogroup">' + Object.keys(lbs).sort().map(function (b) {
        var on = s.target === b;
        return '<button type="button" class="opt' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-act="s1:target" data-v="' + b + '"><b class="num">' + b + '</b><small>' + lbs[b] + '</small></button>';
      }).join('') + '</div>' + skillSteppers(s.skills || defSk(+s.target), +s.target, 's1:svskill');
    } else if (n === 6) {
      title = 'Phần nào khó nhất với bạn?'; desc = 'Chọn 1 hoặc nhiều.';
      body = svOpts('hard', [['W', 'Viết'], ['S', 'Nói'], ['L', 'Nghe'], ['R', 'Đọc'], ['time', 'Thời gian'], ['vocab', 'Từ vựng']], true);
    } else if (n === 7) {
      title = 'Bạn thi IELTS khi nào?';
      var bad = s.exam && s.exam < TODAY;
      body = '<div class="fld"><span class="s1-lbl">Ngày thi</span>' + dateField('sv:exam', s.exam, { full: true, bad: bad, disabled: !!s.noExam, label: 'Ngày thi' }) +
        (bad ? '<span class="err" role="alert">Ngày thi phải ở tương lai</span>' : '') + '</div>' +
        '<label class="s1-check"><input type="checkbox" data-act="s1:noexam"' + (s.noExam ? ' checked' : '') + '><span>Chưa đặt lịch</span></label>';
      if (s.exam && !bad && !s.noExam) body += UI.note('Còn ' + Math.floor(daysBetween(TODAY, s.exam) / 7) + ' tuần để ôn luyện.', 'info', 'check');
    } else if (n === 8) {
      title = 'Mỗi ngày bạn học được bao lâu?';
      body = svOpts('minutes', [['15', '15 phút'], ['30', '30 phút'], ['60', '60 phút'], ['120', '120 phút trở lên']]);
    } else if (n === 9) {
      var p = plan(s);
      title = 'Nhịp học mỗi tuần';
      body = '<div class="s1-big"><b class="num">' + fmt(p.hw) + ' giờ</b><span>học mỗi tuần</span><small>' + s.minutes + ' phút mỗi ngày, ' + p.days + ' ngày mỗi tuần</small></div>';
      if (p.warn) body += UI.note('<b>Rất tham vọng.</b> Tăng ' + fmt(p.gain) + ' band thường mất khoảng ' + p.need[0] + '–' + p.need[1] + ' giờ. Bạn sẽ có khoảng ' + p.have + ' giờ đến ngày thi.', 'warn');
      else if (p.have != null) body += UI.note('Đủ thời gian nếu học đều theo lịch.', 'info', 'check');
    } else {
      title = 'Mấy giờ mình nhắc bạn học?';
      var showErr = (s.reminder || '').length === 5 && !validTime(s.reminder);
      body = '<div class="fld"><label for="s1-rem">Giờ nhắc</label>' + timeInput('sv:reminder', s.reminder, showErr, 'full').replace('<input ', '<input id="s1-rem" ') +
        '<span class="err" role="alert" data-s1terr="1"' + (showErr ? '' : ' hidden') + '>Giờ nhắc phải từ 08:00 đến 22:00</span></div>';
    }
    var ok = stepOk(n, s), pct = Math.round(n / 10 * 100);
    return { full: true, active: '', html: '<div class="s1-ob"><div class="s1-obtop"><p class="s1-logo">Exam Prep</p><div class="steps"><small>' + T('Bước') + ' ' + n + '/10</small>' + UI.bar(pct) + '</div></div>' +
      '<div class="s1-obbody"><div class="s1-obin"><h1>' + title + '</h1>' + (desc ? '<p class="s1-obdesc">' + desc + '</p>' : '') + body + '</div></div>' +
      '<div class="s1-obnav">' + (n > 1 ? '<a class="btn out" href="#/onboarding/' + (n - 1) + '">' + T('Quay lại') + '</a>' : '<span></span>') +
      '<button type="button" class="btn pri" data-act="s1:obnext" data-n="' + n + '"' + (ok ? '' : ' disabled') + '>' + (n === 10 ? 'Hoàn tất' : 'Tiếp tục') + '</button></div></div>' };
  }

  // ── Cài đặt (F2): tab Học tập · AI · Quản trị ──
  function validate(d) {
    var e = {}, m = +d.minutes, dd = +d.days;
    if (!(m >= 15 && m <= 240)) e.minutes = 'Thời gian học mỗi ngày phải từ 15 đến 240 phút';
    if (!(dd >= 3 && dd <= 7)) e.days = 'Số ngày mỗi tuần phải từ 3 đến 7';
    if (d.examDate && d.examDate < TODAY) e.examDate = 'Ngày thi phải ở tương lai';
    if (!validTime(d.reminder)) e.reminder = 'Giờ nhắc phải từ 08:00 đến 22:00';
    return e;
  }
  function validateAdmin(d) { var e = {}, n = +d.limit; if (!(n >= 1 && n <= 500)) e.limit = 'Số lượt phải từ 1 đến 500'; return e; }
  function row(label, ctl, o) {
    o = o || {};
    return '<div class="s1-row' + (o.block ? ' block' : '') + '"><div class="s1-rl"><span class="s1-rn">' + T(label) + '</span>' + (o.hint ? '<span class="hint">' + T(o.hint) + '</span>' : '') + '</div><div class="s1-rc">' + ctl + (o.err ? '<span class="err" role="alert">' + esc(o.err) + '</span>' : '') + '</div></div>';
  }
  function card(icon, title, body, cls) { return UI.card(body, { title: T(title), icon: icon, cls: 's1-card' + (cls ? ' ' + cls : '') }); }
  function seg(items, on, act, k) {
    return '<span class="seg" role="radiogroup">' + items.map(function (i) {
      return '<button type="button" role="radio" aria-checked="' + (i[0] === on) + '" class="' + (i[0] === on ? 'on' : '') + '" data-act="' + act + '" data-k="' + (k || '') + '" data-v="' + i[0] + '">' + T(i[1]) + '</button>';
    }).join('') + '</span>';
  }
  function numInput(bind, v, bad, label) {
    return '<input class="inp s1-num' + (bad ? ' bad' : '') + '" type="text" inputmode="numeric" autocomplete="off" data-s1in="' + bind + '" aria-label="' + T(label) + '" value="' + esc(v) + '"' + (bad ? ' aria-invalid="true"' : '') + '>';
  }
  function swBtn(on, act, label) {
    return '<button type="button" class="sw' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" data-act="' + act + '" aria-label="' + T(label) + '"><i></i></button>';
  }
  function aiUsage(a) {
    return '<b class="num">' + a.used + ' / ' + a.limit + '</b><span class="s1-usebar">' + UI.bar(Math.round(a.used / a.limit * 100)) + '</span>';
  }
  var VOICE = 'Gửi giọng nói để AI chấm phát âm', VOICE_HINT = 'Bản ghi có thể được Google dùng để cải thiện dịch vụ';

  function deskLearn() {
    var d = ui.draft, e = ui.err, skills = [['L', 'Nghe'], ['R', 'Đọc'], ['W', 'Viết'], ['S', 'Nói']].map(function (s) {
      return '<span class="s1-mini"><span>' + T(s[1]) + '</span>' + pickBtn('st', 'sk' + s[0]) + '</span>';
    }).join('');
    var goal = card('target', 'Mục tiêu IELTS',
      row('Band tổng', pickBtn('st', 'band', 's')) +
      row('Band từng kỹ năng', '<div class="s1-skgrid">' + skills + '</div>', { block: true }) +
      row('Loại IELTS', seg([['academic', 'Academic'], ['general', 'General']], d.module, 's1:segset', 'module')) +
      row('Ngày thi IELTS', dateField('st:examDate', d.examDate, { label: 'Ngày thi IELTS', bad: !!e.examDate }), { err: e.examDate }));
    var remind = card('bell', 'Học tập & nhắc nhở',
      row('Phút mỗi ngày', numInput('dr:minutes', d.minutes, !!e.minutes, 'Phút mỗi ngày'), { err: e.minutes }) +
      row('Ngày mỗi tuần', numInput('dr:days', d.days, !!e.days, 'Ngày mỗi tuần'), { err: e.days }) +
      row('Múi giờ', pickBtn('st', 'tz')) +
      row('Giờ nhắc', timeInput('dr:reminder', d.reminder, !!e.reminder), { err: e.reminder }));
    var look = card('palette', 'Giao diện',
      row('Chế độ màu', seg([['system', 'Hệ thống'], ['light', 'Sáng'], ['dark', 'Tối']], A().S.theme, 's1:appset', 'theme')) +
      row('Ngôn ngữ', seg([['vi', 'Tiếng Việt'], ['en', 'English']], A().S.locale, 's1:appset', 'locale')));
    var redo = card('redo', 'Làm lại kiểm tra đầu vào',
      row('Kiểm tra đầu vào', '<a class="btn out" href="#/ielts/diagnostic">' + T('Làm lại') + ic('chev', 16) + '</a>'));
    var dirty = JSON.stringify(d) !== JSON.stringify(ui.work.settings);
    var msg = Object.keys(e).length ? '<span class="err">' + T('Có lỗi, xem dòng đỏ dưới ô') + '</span>' : dirty ? T('Có thay đổi chưa lưu') : '';
    return '<div class="s1-grid">' + goal + remind + look + redo + '</div>' +
      '<div class="s1-savebar"><span class="s1-state" id="s1-state">' + msg + '</span>' + UI.btn(T('Lưu'), { kind: 'pri', act: 's1:savesettings' }) + '</div>';
  }
  function deskAi() {
    var a = ui.work.ai;
    return '<div class="s1-grid">' + card('sparkles', 'AI',
      row('Lượt chấm AI hôm nay', aiUsage(a)) +
      row(VOICE, swBtn(a.voice, 's1:voice', VOICE), { hint: VOICE_HINT }) +
      row('Đồng ý giọng nói', a.voice ? '<span class="chip ok">' + ic('check', 14) + T('Đã đồng ý ngày') + ' ' + dmy(a.voiceAt || TODAY) + '</span>' : '<span class="chip mut">' + T('Chưa đồng ý') + '</span>')) + '</div>';
  }
  function reportRows(list) {
    if (!list.length) return UI.empty({ icon: 'inbox', title: T('Chưa có báo lỗi nào') });
    return '<ul class="s1-reports">' + list.map(function (r) {
      return '<li class="s1-rep"><div class="s1-repm"><b>' + esc(r.what) + '</b><span class="hint">' + esc(r.why) + ' · ' + dmy(r.date) + '</span></div>' +
        (r.fixed ? '<span class="chip ok">' + ic('check', 14) + T('Đã sửa') + '</span>' : '<span class="chip warn">' + T('Đang mở') + '</span>' + UI.btn(T('Đánh dấu đã sửa'), { kind: 'out', act: 's1:rfix', data: { id: r.id } })) + '</li>';
    }).join('') + '</ul>';
  }
  function reportsCard(phoneView) {
    var all = ui.work.reports, open = all.filter(function (r) { return !r.fixed; }), fixed = all.filter(function (r) { return r.fixed; });
    var list = ui.rf === 'fixed' ? fixed : open;
    var tabs = '<span class="seg" role="radiogroup">' + [['open', T('Đang mở') + ' (' + open.length + ')'], ['fixed', T('Đã sửa') + ' (' + fixed.length + ')']].map(function (i) {
      return '<button type="button" role="radio" aria-checked="' + (ui.rf === i[0]) + '" class="' + (ui.rf === i[0] ? 'on' : '') + '" data-act="s1:rfilter" data-v="' + i[0] + '">' + i[1] + '</button>';
    }).join('') + '</span>';
    if (!all.length) return phoneView ? UI.empty({ icon: 'inbox', title: T('Chưa có báo lỗi nào') }) : card('flag', 'Báo lỗi nội dung', UI.empty({ icon: 'inbox', title: T('Chưa có báo lỗi nào') }));
    var inner = tabs + (list.length ? reportRows(list) : UI.empty({ icon: 'check', title: T(ui.rf === 'fixed' ? 'Chưa có báo lỗi nào được sửa' : 'Đã sửa hết báo lỗi') }));
    return phoneView ? inner : card('flag', 'Báo lỗi nội dung', inner);
  }
  function deskAdmin() {
    var d = ui.admDraft, e = ui.err, a = ui.work.admin;
    var status = a.hasKey ? '<span class="chip ok">' + ic('check', 14) + T('Đã kết nối') + ' · ••••' + esc(a.keyTail) + '</span>' : '<span class="chip warn">' + ic('alert', 14) + T('Chưa có khoá') + '</span>';
    var ai = card('sparkles', 'Cấu hình AI',
      (a.hasKey ? '' : UI.note(T('Chưa có khoá AI. Bài nộp vẫn được lưu và sẽ được chấm khi có khoá.'), 'warn')) +
      row('Khoá AI', status) +
      row('Khoá mới', '<input class="inp s1-key" type="password" autocomplete="off" placeholder="' + T('Dán khoá mới') + '" data-s1in="ad:newKey" aria-label="' + T('Khoá mới') + '" value="' + esc(d.newKey || '') + '">') +
      row('Mô hình chấm bài', pickBtn('ad', 'grade')) +
      row('Mô hình câu ngắn', pickBtn('ad', 'light')) +
      row('Lượt chấm AI mỗi người mỗi ngày', numInput('ad:limit', d.limit, !!e.limit, 'Lượt chấm AI mỗi người mỗi ngày'), { err: e.limit }) +
      '<div class="s1-btns">' + UI.btn(T('Kiểm tra kết nối'), { kind: 'out', icon: 'refresh', act: 's1:testai' }) + UI.btn(T('Lưu'), { kind: 'pri', act: 's1:saveadmin' }) + '</div>');
    return '<div class="s1-grid">' + ai + reportsCard(false) + '</div>';
  }

  // Điện thoại: danh sách nhóm, mỗi dòng mở hộp thoại sửa và lưu ngay
  function lrow(icon, label, value, o) {
    o = o || {};
    var tag = o.href ? 'a' : o.act ? 'button' : 'div';
    var attrs = o.href ? ' href="' + o.href + '"' : o.act ? ' type="button" data-act="s1:' + o.act + '"' + dat(o.data) + (o.pop ? ' aria-haspopup="' + o.pop + '"' : '') : '';
    var right = o.right != null ? o.right : (value != null ? '<span class="s1-lv">' + esc(value) + '</span>' : '') + (o.act || o.href ? ic('chev', 18) : '');
    return '<' + tag + ' class="s1-lrow' + (o.cls ? ' ' + o.cls : '') + '"' + attrs + '><span class="s1-lic">' + ic(icon, 20) + '</span><span class="s1-lt"><span class="s1-ln">' + T(label) + '</span>' +
      (o.hint ? '<span class="hint">' + T(o.hint) + '</span>' : '') + '</span>' + right + '</' + tag + '>';
  }
  function group(label, rows) { return '<p class="s1-glabel">' + T(label) + '</p><div class="s1-lcard">' + rows + '</div>'; }
  function pk(scope, k) { return { act: 'pick', data: { scope: scope, k: k }, pop: 'dialog' }; }
  function ed(k) { return { act: 'edit', data: { k: k }, pop: 'dialog' }; }
  function mix(o, extra) { return Object.assign({}, o, extra); }
  function phoneLearn() {
    var s = ui.work.settings, none = T('Chưa đặt');
    return group('Mục tiêu IELTS',
      lrow('target', 'Band tổng', s.band, pk('ss', 'band')) +
      lrow('layers', 'Band từng kỹ năng', [s.skL, s.skR, s.skW, s.skS].join(' · '), ed('skills')) +
      lrow('bookopen', 'Loại IELTS', labelFor('module', s.module), pk('ss', 'module')) +
      lrow('calendar', 'Ngày thi IELTS', s.examDate ? dmy(s.examDate) : none, ed('examDate'))) +
    group('Học tập & nhắc nhở',
      lrow('clock', 'Phút mỗi ngày', s.minutes + ' phút', ed('minutes')) +
      lrow('calendar', 'Ngày mỗi tuần', s.days + ' ngày', ed('days')) +
      lrow('target', 'Tốc độ học', labelFor('pace', s.pace), mix(pk('ss', 'pace'), { hint: 'Xong lộ trình trong 12, 9 hoặc 6 tháng' })) +
      lrow('globe', 'Múi giờ', labelFor('tz', s.tz), pk('ss', 'tz')) +
      lrow('bell', 'Giờ nhắc', s.reminder, ed('reminder'))) +
    group('Giao diện',
      lrow('palette', 'Chế độ màu', labelFor('theme', A().S.theme), pk('ap', 'theme')) +
      lrow('globe', 'Ngôn ngữ', labelFor('locale', A().S.locale), pk('ap', 'locale'))) +
    group('Làm lại kiểm tra đầu vào', lrow('redo', 'Kiểm tra đầu vào', null, { href: '#/ielts/diagnostic' }));
  }
  function phoneAi() {
    var a = ui.work.ai;
    return group('AI',
      lrow('sparkles', 'Lượt chấm AI hôm nay', null, { right: '<b class="num s1-lv">' + a.used + ' / ' + a.limit + '</b>' }) +
      lrow('mic', VOICE, null, { act: 'voice', hint: VOICE_HINT, right: '<span class="sw' + (a.voice ? ' on' : '') + '" aria-hidden="true"><i></i></span>', pop: null, cls: 'sw-row' }) +
      lrow('check', 'Đồng ý giọng nói', a.voice ? dmy(a.voiceAt || TODAY) : T('Chưa đồng ý'), { cls: 'static' }));
  }
  function phoneAdmin() {
    var a = ui.work.admin;
    return group('Cấu hình AI',
      (a.hasKey ? '' : '<div class="s1-lnote">' + UI.note(T('Chưa có khoá AI. Bài nộp vẫn được lưu và sẽ được chấm khi có khoá.'), 'warn') + '</div>') +
      lrow('lock', 'Khoá AI', a.hasKey ? T('Đã kết nối') + ' ••••' + a.keyTail : T('Chưa có khoá'), ed('key')) +
      lrow('sparkles', 'Mô hình chấm bài', labelFor('grade', a.grade), pk('ai', 'grade')) +
      lrow('sparkles', 'Mô hình câu ngắn', labelFor('light', a.light), pk('ai', 'light')) +
      lrow('hash', 'Lượt chấm mỗi người mỗi ngày', String(a.limit), ed('limit')) +
      lrow('refresh', 'Kiểm tra kết nối', null, { act: 'testai' })) +
    '<p class="s1-glabel">' + T('Báo lỗi nội dung') + '</p><div class="s1-lcard pad">' + reportsCard(true) + '</div>';
  }
  function settingsPage(q) {
    var tab = ['learn', 'ai', 'admin'].indexOf(q.tab) >= 0 ? q.tab : 'learn', ph = phone();
    var tabs = '<div class="seg s1-tabs" role="tablist">' + [['learn', 'Học tập'], ['ai', 'AI'], ['admin', 'Quản trị']].map(function (t) {
      return '<a class="segb' + (tab === t[0] ? ' on' : '') + '" role="tab" aria-selected="' + (tab === t[0]) + '" href="#/settings?tab=' + t[0] + '">' + T(t[1]) + '</a>';
    }).join('') + '</div>';
    var body;
    if (ui.state === 'loading') body = UI.loading();
    else if (ui.state === 'error') body = UI.error({ title: T('Không tải được cài đặt') });
    else body = ph ? (tab === 'ai' ? phoneAi() : tab === 'admin' ? phoneAdmin() : phoneLearn()) : (tab === 'ai' ? deskAi() : tab === 'admin' ? deskAdmin() : deskLearn());
    return { active: 'settings', sub: true, title: 'Cài đặt', html: '<div class="page s1-page' + (ph ? ' s1-lpage' : '') + '">' + (ph ? '<h1 class="sr">' + T('Cài đặt') + '</h1>' : UI.pageTitle(T('Cài đặt'))) + tabs + body + '</div>' };
  }

  // ── Tài khoản (F2/F6): email, đổi mật khẩu, Quyền của bạn, xoá tài khoản ──
  function accountPage() {
    var u = A().S.user, ph = phone(), a = get('ai');
    var head = '<div class="s1-prof' + (ph ? ' ctr' : '') + '"><span class="avatar s1-av" aria-hidden="true">' + initials(u.name) + '</span><span><b>' + esc(u.name) + '</b><small>' + esc(u.email) + '</small></span></div>';
    var body;
    if (ui.state === 'loading') body = UI.loading();
    else if (ui.state === 'error') body = UI.error({ title: T('Không tải được tài khoản') });
    else if (ph) {
      body = head + group('Đăng nhập', lrow('mail', 'Email', u.email, { cls: 'static', right: '<span class="s1-lv">' + esc(u.email) + '</span>' }) + lrow('lock', 'Đổi mật khẩu', null, ed('password'))) +
        group('Quyền của bạn',
          lrow('bookopen', 'Điều khoản sử dụng', null, { href: '#/terms?from=account' }) + lrow('lock', 'Chính sách bảo mật', null, { href: '#/privacy?from=account' })) +
        '<div class="s1-lcard s1-del"><b>' + T('Xoá tài khoản') + '</b>' + UI.btn(T('Xoá tài khoản'), { kind: 'out', act: 's1:delask' }) + '</div>';
    } else {
      var e = ui.err;
      var pw = card('lock', 'Email và mật khẩu',
        row('Email', '<span class="num">' + esc(u.email) + '</span>') +
        '<form class="s1-form s1-pwform" data-s1form="chpw" novalidate><p class="s1-rn">' + T('Đổi mật khẩu') + '</p>' +
        fld({ name: 'pw', label: 'Mật khẩu mới', type: 'password', auto: 'new-password', err: e.pw, hint: 'Ít nhất 8 ký tự' }) +
        fld({ name: 'pw2', label: 'Nhập lại mật khẩu mới', type: 'password', auto: 'new-password', err: e.pw2 }) +
        '<div class="s1-btns"><button class="btn pri" type="submit"><span>' + T('Lưu mật khẩu') + '</span></button></div></form>');
      var rights = card('lock', 'Quyền của bạn',
        row('Điều khoản sử dụng', '<a class="btn out" href="#/terms?from=account">' + T('Xem') + ic('chev', 16) + '</a>') +
        row('Chính sách bảo mật', '<a class="btn out" href="#/privacy?from=account">' + T('Xem') + ic('chev', 16) + '</a>') +
        row(VOICE, '<a class="btn out" href="#/settings?tab=ai">' + (a.voice ? T('Đã đồng ý') : T('Chưa đồng ý')) + ic('chev', 16) + '</a>') +
        row('Xoá tài khoản', UI.btn(T('Xoá tài khoản'), { kind: 'dng', icon: 'trash', act: 's1:delask' })));
      body = '<div class="s1-grid">' + pw + '<div class="s1-stack0">' + rights + '</div></div>';
    }
    return { active: 'account', sub: true, title: 'Tài khoản', html: '<div class="page s1-page' + (ph ? ' s1-lpage' : '') + '">' + (ph ? '<h1 class="sr">' + T('Tài khoản') + '</h1>' : UI.pageTitle(T('Tài khoản'))) + body + '</div>' };
  }
  function delDialog() {
    A().openDialog({ title: T('Xoá tài khoản'), closeLabel: T('Huỷ'), body: '<p class="s1-center">' + T('Xoá tài khoản và toàn bộ dữ liệu? Không khôi phục được.') + '</p>' +
      '<div class="s1-btns end">' + UI.btn(T('Huỷ'), { kind: 'out', act: 'app:dialogclose' }) + UI.btn(T('Xoá vĩnh viễn'), { kind: 'dng', icon: 'trash', act: 's1:delyes' }) + '</div>' });
  }

  // ── Hộp thoại sửa 1 mục (điện thoại) ──
  var EDITS = { minutes: { title: 'Phút mỗi ngày', type: 'num' }, days: { title: 'Ngày mỗi tuần', type: 'num' }, reminder: { title: 'Giờ nhắc', type: 'time' }, examDate: { title: 'Ngày thi IELTS', type: 'date' },
    skills: { title: 'Band từng kỹ năng', type: 'skills' }, password: { title: 'Đổi mật khẩu', type: 'pw' }, key: { title: 'Khoá AI', type: 'key' }, limit: { title: 'Lượt chấm mỗi người mỗi ngày', type: 'num' } };
  function openEdit(k, keep) {
    var def = EDITS[k], s = ui.work.settings, a = ui.work.admin;
    if (!keep || !ui.edit || ui.edit.k !== k) {
      var val = k === 'skills' ? { L: +s.skL, R: +s.skR, W: +s.skW, S: +s.skS } : k === 'limit' ? a.limit : k === 'key' || k === 'password' ? '' : s[k];
      ui.edit = { k: k, val: val, err: '', pw: {} };
      if (def.type === 'date') calInit('ev');
    }
    var v = ui.edit.val, err = ui.edit.err, body;
    if (def.type === 'skills') body = skillSteppers(v, null, 's1:edskill');
    else if (def.type === 'date') body = '<div class="fld"><span class="s1-lbl">' + T('Ngày thi IELTS') + '</span><span class="inp s1-datebtn' + (err ? ' bad' : '') + '"><span>' + (v ? dmy(v) : 'dd/mm/yyyy') + '</span></span>' +
      (err ? '<span class="err" role="alert">' + esc(err) + '</span>' : '') + '</div>' + calendar(v, def.title, true);
    else if (def.type === 'pw') {
      var pe = ui.edit.errs || {};
      body = fld({ name: 'epw1', label: 'Mật khẩu mới', type: 'password', value: ui.edit.pw.a || '', auto: 'new-password', bind: 'pw:a', err: pe.a, hint: 'Ít nhất 8 ký tự' }) +
        fld({ name: 'epw2', label: 'Nhập lại mật khẩu mới', type: 'password', value: ui.edit.pw.b || '', auto: 'new-password', bind: 'pw:b', err: pe.b });
    } else if (def.type === 'key') body = fld({ name: 'ekey', label: 'Khoá mới', type: 'password', value: v, auto: 'off', bind: 'ev:val', err: err });
    else if (def.type === 'time') body = '<div class="fld"><label for="s1-ev">' + T(def.title) + '</label>' + timeInput('ev:val', v, !!err, 'full').replace('<input ', '<input id="s1-ev" ') + (err ? '<span class="err" role="alert">' + esc(err) + '</span>' : '') + '</div>';
    else body = '<div class="fld"><label for="s1-ev">' + T(def.title) + '</label><input class="inp full' + (err ? ' bad' : '') + '" id="s1-ev" type="text" inputmode="numeric" data-s1in="ev:val" value="' + esc(v) + '"' + (err ? ' aria-invalid="true"' : '') + '>' + (err ? '<span class="err" role="alert">' + esc(err) + '</span>' : '') + '</div>';
    A().openDialog({ title: T(def.title), closeLabel: T('Huỷ'), doneLabel: T('Xong'), body: body, onDone: commitEdit });
  }
  function commitEdit() {
    var e = ui.edit; if (!e) return;
    var k = e.k, s = ui.work.settings;
    if (k === 'password') {
      var errs = {};
      if ((e.pw.a || '').length < 8) errs.a = 'Mật khẩu phải có ít nhất 8 ký tự'; else if (e.pw.a !== e.pw.b) errs.b = 'Mật khẩu nhập lại không khớp';
      if (Object.keys(errs).length) { e.errs = errs; return openEdit(k, true); }
      ui.edit = null; return A().toast(T('Đã đổi mật khẩu'));
    }
    if (k === 'key') {
      var key = (e.val || '').trim();
      if (key) { ui.work.admin.hasKey = true; ui.work.admin.keyTail = key.slice(-4); put('admin', ui.work.admin); }
      ui.edit = null; A().render(); return A().toast(T('Đã lưu'));
    }
    if (k === 'skills') { s.skL = e.val.L.toFixed(1); s.skR = e.val.R.toFixed(1); s.skW = e.val.W.toFixed(1); s.skS = e.val.S.toFixed(1); }
    else if (k === 'limit') {
      var le = validateAdmin({ limit: e.val }).limit; if (le) { e.err = le; return openEdit(k, true); }
      ui.work.admin.limit = +e.val; put('admin', ui.work.admin); ui.edit = null; A().render(); return A().toast(T('Đã lưu'));
    } else {
      var m = Object.assign({}, s); m[k] = e.val;
      var er = validate(m)[k]; if (er) { e.err = er; return openEdit(k, true); }
      s[k] = (k === 'minutes' || k === 'days') ? +e.val : e.val;
    }
    put('settings', s); applyGoal(); ui.edit = null; A().render(); A().toast(T('Đã lưu'), k === 'minutes' ? T('Mục tiêu hôm nay') + ': ' + A().engine.DAILY_XP_GOAL + ' XP' : null);
  }

  // ── Vào màn: đặt lại trạng thái tạm, áp tham số xem trước ──
  function entryKey(p, q) { return '/' + p.join('/') + '?' + Object.keys(q).filter(function (k) { return KEEP.indexOf(k) < 0; }).sort().map(function (k) { return k + '=' + q[k]; }).join('&'); }
  function enter(p, q) {
    var key = entryKey(p, q);
    if (ui.key === key) return;
    ui = fresh(); ui.key = key;
    ui.work = { settings: get('settings'), ai: get('ai'), admin: get('admin'), reports: get('reports') };
    ui.draft = clone(ui.work.settings); ui.admDraft = { grade: ui.work.admin.grade, light: ui.work.admin.light, limit: String(ui.work.admin.limit), newKey: '' };
    ui.state = q.state === 'loading' || q.state === 'error' ? q.state : '';
    var page = p[0], ph = phone();
    if (q.rf === 'fixed') ui.rf = 'fixed';
    if (page === 'login') {
      if (q.err) { ui.form.email = 'an@example.com'; ui.err.pw = 'Email hoặc mật khẩu không đúng'; }
      if (q.busy) { ui.form = { email: 'an@example.com', pw: 'matkhau123' }; ui.busy = true; }
    } else if (page === 'signup' && q.err) {
      ui.form = { email: 'moi@example.com', pw: 'matkhau123', pw2: 'matkhau124', terms: false };
      ui.err = { pw2: 'Mật khẩu nhập lại không khớp', terms: 'Bạn cần đồng ý để tạo tài khoản' };
    } else if (page === 'forgot' && q.err) { ui.form.email = 'moi@example'; ui.err.email = 'Email chưa đúng'; }
    else if (page === 'reset') {
      ui.wait = +q.wait || 0; if (ui.wait) tick();
      if (q.err === 'wrong') { ui.form = { code: '123456' }; ui.err = { code: 'Mã chưa đúng. Còn 3 lần thử.' }; }
      else if (q.err === 'pw') { ui.form = { code: RESET_CODE, pw: 'matkhau', pw2: 'matkhau1' }; ui.err = { pw: 'Mật khẩu phải có ít nhất 8 ký tự' }; }
      else if (q.err === 'expired' || q.err === 'locked' || q.err === 'offline') { ui.rs = q.err; ui.form = { code: q.err === 'locked' ? '' : RESET_CODE }; }
      else if (q.done) ui.rs = 'done';
    } else if (page === 'onboarding') {
      if (q.s === 'new') svSet(svDefault()); else if (q.s === 'demo') svSet(svDemo());
      else if (q.s === 'ambitious') svSet(Object.assign(svDemo(), { current: '5.5', target: '7.5', exam: '2027-01-20', minutes: '30' }));
      if (q.bad) { var sv = svGet(); sv.reminder = '07:30'; svSet(sv); }
      if (q.cal) calInit('sv:exam');
      if (q.pick) { if (ph) ui.pending = { pick: { scope: 'sv', k: q.pick } }; else ui.pick = { scope: 'sv', k: q.pick }; }
    } else if (page === 'settings') {
      if (q.err) { ui.draft.minutes = '5'; ui.draft.reminder = '07:30'; ui.draft.examDate = '2026-10-01'; ui.err = validate(ui.draft); }
      if (q.voice) { ui.work.ai.voice = true; ui.work.ai.voiceAt = '2026-11-05'; }
      if (q.ai === 'none') ui.work.admin.hasKey = false;
      if (q.reports === 'none') ui.work.reports = [];
      if (q.cal && !ph) calInit('st:examDate');
      if (q.pick) { var sc = q.pick === 'grade' || q.pick === 'light' ? (ph ? 'ai' : 'ad') : (ph ? 'ss' : 'st'); if (ph) ui.pending = { pick: { scope: sc, k: q.pick } }; else ui.pick = { scope: sc, k: q.pick }; }
      if (q.edit && ph && EDITS[q.edit]) ui.pending = { edit: q.edit };
    } else if (page === 'account') {
      if (q.err) { ui.form = { pw: '123', pw2: '1234' }; ui.err = { pw: 'Mật khẩu phải có ít nhất 8 ký tự' }; }
      if (q.del) ui.pending = { del: true };
      if (q.edit === 'password' && ph) ui.pending = { edit: 'password' };
    }
  }

  // ── Đăng ký route ──
  // Phút học mỗi ngày (Cài đặt / Khảo sát) → mục tiêu XP của vòng "hôm nay": 3 phút ≈ 1 XP, tối thiểu 5 XP
  function applyGoal() {
    var a = A(), m = +get('settings').minutes;
    if (a.engine && m >= 15) a.engine.DAILY_XP_GOAL = Math.max(5, Math.round(m / 3));
  }
  function route(p, q) {
    applyGoal();
    var x = p[0], page = null;
    if (['login', 'signup', 'forgot', 'check-email', 'reset', 'terms', 'privacy', 'settings', 'account'].indexOf(x) >= 0 && p.length === 1) page = x;
    else if (x === 'onboarding' && /^([1-9]|10)$/.test(p[1] || '') && p.length === 2) page = 'onboarding';
    if (!page) return null;
    enter(p, q);
    if (page === 'login') return loginPage();
    if (page === 'signup') return signupPage();
    if (page === 'forgot') return forgotPage();
    if (page === 'check-email') return checkEmailPage(q);
    if (page === 'reset') return resetPage(q);
    if (page === 'terms' || page === 'privacy') return legalPage(page, q);
    if (page === 'onboarding') return onboardingPage(+p[1]);
    if (page === 'settings') return settingsPage(q);
    return accountPage();
  }

  // ── Hành động bấm (data-act="s1:<tên>") ──
  function act(name, el, a) {
    var d = el.dataset, s, k;
    switch (name) {
      case 'showpw': ui.show[d.f] = !ui.show[d.f]; return ui.edit && a.frame.querySelector('.bsheet') ? openEdit(ui.edit.k, true) : a.render();
      case 'pick':
        ui.cal = null;
        if (a.isPhone()) return openPickDialog(d.scope, d.k);
        ui.pick = ui.pick && ui.pick.scope === d.scope && ui.pick.k === d.k ? null : { scope: d.scope, k: d.k }; ui.focus = 'pick';
        return a.render();
      case 'pickset': return setPicked(d.scope, d.k, d.v);
      case 'cal':
        ui.pick = null;
        if (ui.cal && ui.cal.id === d.id) ui.cal = null; else calInit(d.id);
        return a.render();
      case 'calnav': {
        var c = ui.cal, m = c.m + +d.v, y = c.y; while (m < 0) { m += 12; y--; } while (m > 11) { m -= 12; y++; }
        if (y * 12 + m < +TODAY.slice(0, 4) * 12 + +TODAY.slice(5, 7) - 1) { y = +TODAY.slice(0, 4); m = +TODAY.slice(5, 7) - 1; }
        c.y = y; c.m = m; return c.id === 'ev' ? openEdit(ui.edit.k, true) : a.render();
      }
      case 'calmode': ui.cal.mode = ui.cal.mode === 'days' ? 'months' : 'days'; return ui.cal.id === 'ev' ? openEdit(ui.edit.k, true) : a.render();
      case 'calmonth': ui.cal.m = +d.v; ui.cal.mode = 'days'; return ui.cal.id === 'ev' ? openEdit(ui.edit.k, true) : a.render();
      case 'calpick': return setDate(d.v);
      case 'segset': ui.draft[d.k] = d.v; return a.render();
      case 'appset': A().S[d.k] = d.v; A().save(); a.render(); return a.toast(T('Đã lưu'));
      case 'sv':
        s = svGet(); k = d.k;
        if (d.multi) { var i = s[k].indexOf(d.v); if (i >= 0) s[k].splice(i, 1); else s[k].push(d.v); } else s[k] = d.v;
        svSet(s); return a.render();
      case 'target': s = svGet(); s.target = d.v; s.skills = defSk(+d.v); svSet(s); return a.render();
      case 'svskill': case 'edskill': {
        var tgt = name === 'svskill' ? (s = svGet(), s.skills || (s.skills = defSk(+s.target))) : ui.edit.val;
        tgt[d.k] = Math.max(4, Math.min(9, +tgt[d.k] + +d.v));
        if (name === 'svskill') { svSet(s); return a.render(); }
        return openEdit('skills', true);
      }
      case 'noexam': s = svGet(); s.noExam = el.checked; if (s.noExam) s.exam = ''; svSet(s); ui.cal = null; return a.render();
      case 'obnext': {
        var n = +d.n; s = svGet();
        if (!stepOk(n, s)) return;
        if (n < 10) return a.go('/onboarding/' + (n + 1));
        a.S.user.name = s.name.trim() || a.S.user.name; a.save();
        var st = get('settings');
        st.band = s.target; var sk = s.skills || defSk(+s.target); st.skL = sk.L.toFixed(1); st.skR = sk.R.toFixed(1); st.skW = sk.W.toFixed(1); st.skS = sk.S.toFixed(1);
        st.module = s.module === 'general' ? 'general' : 'academic'; st.examDate = s.noExam ? '' : s.exam; st.minutes = +s.minutes; st.reminder = s.reminder; put('settings', st);
        put('onboarded', true); return a.go('/ielts/onboarding/ready');
      }
      case 'savesettings': {
        var e = validate(ui.draft); ui.err = e;
        if (Object.keys(e).length) { ui.focus = 'err'; return a.render(); }
        var out = clone(ui.draft); out.minutes = +out.minutes; out.days = +out.days; ui.draft = clone(out); ui.work.settings = out; put('settings', out);
        applyGoal(); a.render(); return a.toast(T('Đã lưu'), T('Mục tiêu hôm nay') + ': ' + a.engine.DAILY_XP_GOAL + ' XP');
      }
      case 'voice': {
        var ai = ui.work.ai; ai.voice = !ai.voice; ai.voiceAt = ai.voice ? TODAY : ''; put('ai', ai);
        var cons = store().get('consents', []); cons.push({ type: 'voice', granted: ai.voice, at: TODAY }); store().set('consents', cons);
        a.render(); return a.toast(T(ai.voice ? 'Đã bật gửi giọng nói' : 'Đã tắt gửi giọng nói'), T(ai.voice ? '' : 'Đã rút lại đồng ý'));
      }
      case 'testai': return ui.work.admin.hasKey ? a.toast(T('Kết nối AI ổn'), '', '') : a.toast(T('Chưa có khoá AI'), '', 'err');
      case 'saveadmin': {
        var ae = validateAdmin(ui.admDraft); ui.err = ae;
        if (Object.keys(ae).length) { ui.focus = 'err'; return a.render(); }
        var ad = ui.work.admin; ad.grade = ui.admDraft.grade; ad.light = ui.admDraft.light; ad.limit = +ui.admDraft.limit;
        if ((ui.admDraft.newKey || '').trim()) { ad.hasKey = true; ad.keyTail = ui.admDraft.newKey.trim().slice(-4); ui.admDraft.newKey = ''; }
        put('admin', ad); a.render(); return a.toast(T('Đã lưu'));
      }
      case 'rfilter': ui.rf = d.v; return a.render();
      case 'rfix': ui.work.reports.forEach(function (r) { if (r.id === d.id) r.fixed = true; }); put('reports', ui.work.reports); a.render(); return a.toast(T('Đã đánh dấu đã sửa'));
      case 'edit': return openEdit(d.k);
      case 'delask': return delDialog();
      case 'delyes': {
        var users = get('users').filter(function (u) { return u.email !== a.S.user.email; }); put('users', users);
        a.closeDialog(); a.go('/login'); return a.toast(T('Đã xoá tài khoản'));
      }
      case 'mailopen': return a.openDialog({ title: T('Thư mẫu'), closeLabel: T('Đóng'), body: mailBody(d.kind, d.email) });
      case 'maillink': a.closeDialog(); return a.go('/onboarding/1');
      case 'resend': return a.toast(T('Đã gửi lại email'));
      case 'resendcode': ui.rs = ''; ui.err = {}; ui.wait = 60; a.render(); tick(); return a.toast(T('Đã gửi mã mới'));
    }
  }

  // Resend countdown: update the number in place (no re-render, so typed text stays)
  function tick() {
    var t = setInterval(function () {
      var el = document.getElementById('s1-wait');
      if (!el || ui.wait <= 1) { clearInterval(t); ui.wait = 0; if (el) A().render(); return; }
      el.textContent = --ui.wait;
    }, 1000);
  }

  // ── Gửi biểu mẫu (đăng nhập, đăng ký, quên/đặt lại mật khẩu, đổi mật khẩu) ──
  function readForm(form) {
    var v = {};
    Array.prototype.forEach.call(form.elements, function (i) { if (i.name) v[i.name] = i.type === 'checkbox' ? i.checked : i.value.trim(); });
    return v;
  }
  function onSubmit(ev) {
    var form = ev.target.closest('[data-s1form]'); if (!form) return;
    ev.preventDefault();
    var kind = form.dataset.s1form, a = A(), v = readForm(form), e = {};
    ui.form = Object.assign({}, v, { pw: v.pw, pw2: v.pw2 });
    var short = 'Mật khẩu phải có ít nhất 8 ký tự', nomatch = 'Mật khẩu nhập lại không khớp', users = get('users');
    if (kind === 'login') {
      if (!validEmail(v.email)) e.email = 'Email chưa đúng';
      else {
        var u = users.filter(function (x) { return x.email === v.email && x.password === v.pw; })[0];
        if (!u) e.pw = 'Email hoặc mật khẩu không đúng';
        else {
          a.S.user = Object.assign({}, a.S.user, { name: u.name || a.S.user.name, email: u.email }); a.save(); ui.form = {};
          return a.go(store().get('onboarded', u.email === D.USER.email) ? '/ielts/plan' : '/onboarding/1');
        }
      }
    } else if (kind === 'signup') {
      if (!validEmail(v.email)) e.email = 'Email chưa đúng';
      else if (users.some(function (x) { return x.email === v.email; })) e.email = 'Email đã được đăng ký';
      if ((v.pw || '').length < 8) e.pw = short; else if (v.pw !== v.pw2) e.pw2 = nomatch;
      if (!v.terms) e.terms = 'Bạn cần đồng ý để tạo tài khoản';
      if (!Object.keys(e).length) {
        users.push({ email: v.email, password: v.pw, name: v.email.split('@')[0] }); put('users', users); put('onboarded', false);
        var cons = store().get('consents', []); cons.push({ type: 'terms', at: TODAY }); if (v.voice) cons.push({ type: 'voice', at: TODAY }); store().set('consents', cons);
        var ai = get('ai'); ai.voice = !!v.voice; ai.voiceAt = v.voice ? TODAY : ''; put('ai', ai);
        ui.form = {}; return a.go('/check-email?kind=signup&email=' + encodeURIComponent(v.email));
      }
    } else if (kind === 'forgot') {
      if (!validEmail(v.email)) e.email = 'Email chưa đúng';
      else { ui.form = {}; return a.go('/reset?email=' + encodeURIComponent(v.email)); }
    } else if (kind === 'reset' || kind === 'chpw') {
      if (kind === 'reset') {
        if (ui.rs === 'offline') { ui.rs = ''; a.render(); return; }
        if (!/^\d{6}$/.test(v.code || '')) e.code = 'Nhập đủ 6 số';
        else if (v.code !== RESET_CODE) e.code = 'Mã chưa đúng';
      }
      if ((v.pw || '').length < 8) e.pw = short; else if (v.pw !== v.pw2) e.pw2 = nomatch;
      if (!Object.keys(e).length) {
        ui.form = {};
        if (kind === 'chpw') { users.forEach(function (x) { if (x.email === a.S.user.email) x.password = v.pw; }); put('users', users); ui.err = {}; a.render(); return a.toast(T('Đã đổi mật khẩu')); }
        ui.rs = 'done'; ui.form = {}; return a.render();
      }
    }
    ui.err = e; ui.focus = 'err'; a.render();
  }

  // ── Nhập liệu trực tiếp (không vẽ lại cả màn để giữ con trỏ) ──
  function setIn(scope, k, v) {
    if (scope === 'sv') { var s = svGet(); s[k] = v; svSet(s); }
    else if (scope === 'dr') { ui.draft[k] = v; if (ui.err[k]) { delete ui.err[k]; } }
    else if (scope === 'ad') { ui.admDraft[k] = v; delete ui.err[k]; }
    else if (scope === 'ev' && ui.edit) ui.edit[k] = v;
    else if (scope === 'pw' && ui.edit) ui.edit.pw[k] = v;
  }
  function onInput(ev) {
    var el = ev.target, form = el.closest && el.closest('[data-s1form]');
    if (form && el.name) { ui.form[el.name] = el.type === 'checkbox' ? el.checked : el.value; return; }
    var bind = el.getAttribute && el.getAttribute('data-s1in'); if (!bind) return;
    var parts = bind.split(':'), scope = parts[0], k = parts[1], v = el.value;
    if (el.hasAttribute('data-s1time')) {
      v = fmtTime(v, ev.inputType); if (el.value !== v) el.value = v;
      var bad = v.length === 5 && !validTime(v); el.classList.toggle('bad', bad);
      var te = frame.querySelector('[data-s1terr]'); if (te) te.hidden = !bad;
    }
    setIn(scope, k, v);
    var nb = frame.querySelector('[data-act="s1:obnext"]'); if (nb) nb.disabled = !stepOk(+nb.dataset.n, svGet());
    if (scope === 'dr') {
      var st = frame.querySelector('#s1-state');
      if (st && !Object.keys(ui.err).length) st.textContent = JSON.stringify(ui.draft) !== JSON.stringify(ui.work.settings) ? T('Có thay đổi chưa lưu') : '';
    }
  }
  frame.addEventListener('input', onInput);
  frame.addEventListener('submit', onSubmit);
  frame.addEventListener('change', function (ev) {
    var el = ev.target, form = el.closest && el.closest('[data-s1form]');
    if (form && el.type === 'checkbox' && el.name) ui.form[el.name] = el.checked;
    if (el.dataset && el.dataset.act === 's1:noexam') act('noexam', el, A());
  });
  // Bấm ra ngoài ô chọn / lịch → đóng
  frame.addEventListener('click', function (ev) {
    if ((!ui.pick && !ui.cal) || phone() && ui.pick) return;
    if (ev.target.closest('.s1-pickwrap, .s1-datewrap, .s1-calpop, .bsheet')) return;
    ui.pick = null; if (ui.cal && ui.cal.id !== 'ev') ui.cal = null; A().render();
  });
  frame.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && (ui.pick || ui.cal) && !frame.querySelector('.bsheet')) { ui.pick = null; ui.cal = null; A().render(); return; }
    var po = ev.target.closest && ev.target.closest('.s1-po');
    if (po && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')) {
      ev.preventDefault();
      var all = Array.prototype.slice.call(po.parentNode.children), i = all.indexOf(po) + (ev.key === 'ArrowDown' ? 1 : -1);
      if (all[i]) all[i].focus();
    }
  });

  function after(a) {
    var tq = a.parse().q.s1t, th = location.hash;   // toast huy hiệu / lên cấp (F3): ?s1t=badge|level
    if (tq && ui.toastFor !== th) {
      ui.toastFor = th;
      if (tq === 'badge') a.toast(T('Chuỗi 3 ngày'), T('Huy hiệu mới · +10 XP'), 'award');
      else if (tq === 'level') a.toast(T('Lên cấp 13'), T('Cấp 12 → 13 · +25 XP'), 'award');
    }
    var pn = ui.pending; ui.pending = null;
    if (pn) {
      if (pn.pick) return openPickDialog(pn.pick.scope, pn.pick.k);
      if (pn.edit) return openEdit(pn.edit);
      if (pn.del) return delDialog();
    }
    var f = ui.focus; ui.focus = '';
    var el = f === 'err' ? frame.querySelector('.inp.bad, [aria-invalid="true"]') : f === 'pick' ? (frame.querySelector('.s1-plist .s1-po.on') || frame.querySelector('.s1-plist .s1-po')) : null;
    if (el) el.focus({ preventScroll: f !== 'pick' });
    var pop = frame.querySelector('.s1-calpop:not(.inline), .s1-plist.drop');
    if (pop && pop.scrollIntoView) pop.scrollIntoView({ block: 'nearest' });
  }

  // ── Danh sách màn (menu "Màn" + ảnh chụp) ──
  var SCREENS = [
    ['#/login', '1 · Đăng nhập'], ['#/login?err=1', '2 · Đăng nhập · sai mật khẩu'], ['#/login?busy=1', '3 · Đăng nhập · đang xử lý'],
    ['#/signup', '4 · Đăng ký (2 ô tick)'], ['#/signup?err=1', '5 · Đăng ký · lỗi + chưa đồng ý'],
    ['#/forgot', '6 · Quên mật khẩu'], ['#/forgot?err=1', '7 · Quên mật khẩu · email sai'],
    ['#/check-email?kind=signup&email=hoc@example.com', '8 · Kiểm tra email (đăng ký)'], ['#/reset?email=hoc@example.com&wait=48', '9 · Nhập mã (đếm ngược gửi lại)'],
    ['#/reset?wait=0', '10 · Nhập mã · gửi lại được'], ['#/reset?err=wrong&wait=30', '11 · Mã sai'], ['#/reset?err=pw&wait=30', '11b · Mật khẩu ngắn/không khớp'],
    ['#/reset?err=expired', '12 · Mã hết hạn'], ['#/reset?err=locked', '12b · Sai quá nhiều lần'], ['#/reset?err=offline&wait=30', '12c · Mất mạng'], ['#/reset?done=1', '12d · Đổi xong'],
    ['#/terms', '13 · Điều khoản sử dụng'], ['#/privacy', '14 · Chính sách bảo mật'],
    ['#/onboarding/1?s=new', '15 · Khảo sát 1 · tên'], ['#/onboarding/2?s=new', '16 · Khảo sát 2 · mục đích (chưa chọn)'], ['#/onboarding/2?s=demo', '17 · Khảo sát 2 · đã chọn'],
    ['#/onboarding/3?s=demo', '18 · Khảo sát 3 · loại IELTS'], ['#/onboarding/4?s=demo', '19 · Khảo sát 4 · đã thi chưa'], ['#/onboarding/4?s=demo&pick=current', '20 · Khảo sát 4 · ô chọn band'],
    ['#/onboarding/5?s=demo', '21 · Khảo sát 5 · band mục tiêu'], ['#/onboarding/6?s=demo', '22 · Khảo sát 6 · phần khó nhất'],
    ['#/onboarding/7?s=demo', '23 · Khảo sát 7 · ngày thi'], ['#/onboarding/7?s=demo&cal=1', '24 · Khảo sát 7 · bảng lịch'],
    ['#/onboarding/8?s=demo', '25 · Khảo sát 8 · phút mỗi ngày'], ['#/onboarding/9?s=demo', '26 · Khảo sát 9 · nhịp học'], ['#/onboarding/9?s=ambitious', '27 · Khảo sát 9 · rất tham vọng'],
    ['#/onboarding/10?s=demo', '28 · Khảo sát 10 · giờ nhắc'], ['#/onboarding/10?s=demo&bad=1', '29 · Khảo sát 10 · giờ sai'],
    ['#/settings', '30 · Cài đặt · Học tập'], ['#/settings?err=1', '31 · Cài đặt · lỗi nhập'], ['#/settings?pick=tz', '32 · Cài đặt · ô chọn múi giờ'], ['#/settings?cal=1', '33 · Cài đặt · bảng lịch'],
    ['#/settings?edit=minutes', '34 · Cài đặt · hộp thoại sửa (điện thoại)'], ['#/settings?edit=skills', '35 · Cài đặt · band kỹ năng (điện thoại)'],
    ['#/settings?tab=ai', '36 · Cài đặt · AI (chưa đồng ý)'], ['#/settings?tab=ai&voice=1', '37 · Cài đặt · AI (đã đồng ý)'],
    ['#/settings?tab=admin', '38 · Cài đặt · Quản trị'], ['#/settings?tab=admin&ai=none', '39 · Quản trị · chưa có khoá AI'], ['#/settings?tab=admin&rf=fixed', '40 · Quản trị · báo lỗi đã sửa'],
    ['#/settings?tab=admin&reports=none', '41 · Quản trị · chưa có báo lỗi'], ['#/settings?tab=admin&edit=key', '42 · Quản trị · sửa khoá (điện thoại)'],
    ['#/settings?state=loading', '43 · Cài đặt · đang tải'], ['#/settings?state=error', '44 · Cài đặt · lỗi tải'],
    ['#/account', '45 · Tài khoản'], ['#/account?err=1', '46 · Tài khoản · lỗi mật khẩu'], ['#/account?edit=password', '47 · Tài khoản · đổi mật khẩu (điện thoại)'],
    ['#/account?del=1', '48 · Tài khoản · hộp thoại xoá'], ['#/account?state=loading', '49 · Tài khoản · đang tải'], ['#/account?state=error', '50 · Tài khoản · lỗi tải'],
    ['#/ielts/dashboard?s1t=badge', '51 · Toast huy hiệu'], ['#/ielts/dashboard?s1t=level', '52 · Toast lên cấp']
  ];

  EP.register({
    id: ID, prefix: 's1', sprint: 'S1', title: 'Tài khoản',
    screens: SCREENS, route: route, act: act, after: after,
    reset: function () { ui = fresh(); }
  });

  Object.assign(D.EN, {
    'Đăng nhập': 'Sign in', 'Tạo tài khoản': 'Create account', 'Mật khẩu': 'Password', 'Quên mật khẩu?': 'Forgot password?', 'Chưa có tài khoản?': 'No account yet?', 'Đã có tài khoản?': 'Have an account?',
    'Nhập lại mật khẩu': 'Repeat password', 'Ít nhất 8 ký tự': 'At least 8 characters', 'Tôi đồng ý với': 'I agree to the', 'và': 'and', 'Điều khoản sử dụng': 'Terms of Use', 'Chính sách bảo mật': 'Privacy Policy',
    'không bắt buộc': 'optional', 'Gửi giọng nói để AI chấm phát âm': 'Send my voice to AI for pronunciation scoring', 'Bản ghi có thể được Google dùng để cải thiện dịch vụ': 'Google may use recordings to improve its service',
    'Quên mật khẩu': 'Forgot password', 'Gửi link đặt lại': 'Send reset link', 'Quay lại đăng nhập': 'Back to sign in', 'Kiểm tra email': 'Check your email', 'Đặt mật khẩu mới': 'Set a new password',
    'Mật khẩu mới': 'New password', 'Nhập lại mật khẩu mới': 'Repeat new password', 'Lưu mật khẩu': 'Save password', 'Hiện mật khẩu': 'Show password', 'Bước': 'Step', 'Quay lại': 'Back',
    'Học tập': 'Study', 'Quản trị': 'Admin', 'Mục tiêu IELTS': 'IELTS goal', 'Band tổng': 'Overall band', 'Band từng kỹ năng': 'Band per skill', 'Loại IELTS': 'IELTS type', 'Ngày thi IELTS': 'IELTS exam date',
    'Học tập & nhắc nhở': 'Study & reminders', 'Phút mỗi ngày': 'Minutes per day', 'Ngày mỗi tuần': 'Days per week', 'Múi giờ': 'Time zone', 'Giờ nhắc': 'Reminder time', 'Giao diện': 'Appearance',
    'Chế độ màu': 'Colour mode', 'Ngôn ngữ': 'Language', 'Hệ thống': 'System', 'Sáng': 'Light', 'Tối': 'Dark', 'Làm lại kiểm tra đầu vào': 'Retake placement test', 'Kiểm tra đầu vào': 'Placement test', 'Làm lại': 'Retake',
    'Lượt chấm AI hôm nay': 'AI gradings today', 'Đồng ý giọng nói': 'Voice consent', 'Đã đồng ý ngày': 'Agreed on', 'Chưa đồng ý': 'Not agreed', 'Đã đồng ý': 'Agreed', 'Cấu hình AI': 'AI setup',
    'Khoá AI': 'AI key', 'Khoá mới': 'New key', 'Mô hình chấm bài': 'Grading model', 'Mô hình câu ngắn': 'Short-answer model', 'Kiểm tra kết nối': 'Test connection', 'Báo lỗi nội dung': 'Content reports',
    'Đang mở': 'Open', 'Đã sửa': 'Fixed', 'Đánh dấu đã sửa': 'Mark as fixed', 'Chưa đặt': 'Not set', 'Không nhớ': 'Not sure', 'Có thay đổi chưa lưu': 'Unsaved changes', 'Đã lưu': 'Saved',
    'Email': 'Email', 'Đổi mật khẩu': 'Change password', 'Email và mật khẩu': 'Email and password', 'Quyền của bạn': 'Your rights', 'Xem': 'View', 'Xoá tài khoản': 'Delete account', 'Hướng dẫn sử dụng': 'User guide', 'Trợ giúp': 'Help', 'Xoá vĩnh viễn': 'Delete permanently',
    'Chuỗi 3 ngày': '3-day streak', 'Huy hiệu mới · +10 XP': 'New badge · +10 XP', 'Lên cấp 13': 'Level 13', 'Cấp 12 → 13 · +25 XP': 'Level 12 → 13 · +25 XP', 'Đã đổi mật khẩu': 'Password changed', 'Đã xoá tài khoản': 'Account deleted', 'Hôm nay': 'Today', 'Xoá': 'Clear', 'Đang đăng nhập…': 'Signing in…'
  });
})();
