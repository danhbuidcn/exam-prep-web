/* Component dùng chung (trả về chuỗi HTML). Module gọi qua A.ui.xxx hoặc EP.ui.xxx. CSS ở css/base.css.
   Hành động bấm: data-act="<tiền tố module>:<tên>" (xem README). Không viết lại component này trong file module. */
(function () {
  'use strict';
  var IC = window.ICONS || {};
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ic(n, sz) {
    sz = sz || 16;
    return '<svg class="ic" width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>';
  }
  function attrs(o) {
    var s = '';
    Object.keys(o || {}).forEach(function (k) { if (o[k] != null && o[k] !== false) s += ' ' + k + '="' + esc(o[k] === true ? k : o[k]) + '"'; });
    return s;
  }

  var ui = {
    esc: esc, ic: ic,

    // Thẻ: card(body, { title, icon, desc, cls })
    card: function (body, o) {
      o = o || {};
      var head = o.title ? '<div class="chead">' + (o.icon ? '<span class="cic">' + ic(o.icon, 20) + '</span>' : '') +
        '<div><h2>' + esc(o.title) + '</h2>' + (o.desc ? '<p class="desc">' + esc(o.desc) + '</p>' : '') + '</div></div>' : '';
      return '<section class="card' + (o.cls ? ' ' + o.cls : '') + '">' + head + '<div class="cbody"' + (o.title ? '' : ' style="padding-top:20px"') + '>' + body + '</div></section>';
    },
    // Chip: kind = '' | mut | ok | warn | err | sk-l | sk-r | sk-w | sk-s
    chip: function (text, kind) { return '<span class="chip' + (kind ? ' ' + kind : '') + '">' + text + '</span>'; },
    // Nút: btn('Nộp bài', { kind: 'pri|out|sec|ghost|dng', act: 'road:submit', icon: 'check', href: '#/…', wide, sm, disabled, data: {id: 1} })
    btn: function (label, o) {
      o = o || {};
      var cls = 'btn ' + (o.kind || 'out') + (o.wide ? ' wide' : '') + (o.sm ? ' sm' : '');
      var a = { class: cls, 'data-act': o.act, disabled: o.disabled, 'aria-label': o.label };
      Object.keys(o.data || {}).forEach(function (k) { a['data-' + k] = o.data[k]; });
      var inner = (o.icon ? ic(o.icon, 16) : '') + (label ? '<span>' + label + '</span>' : '');
      return o.href ? '<a' + attrs(Object.assign({}, a, { href: o.href, disabled: null })) + '>' + inner + '</a>'
        : '<button type="button"' + attrs(a) + '>' + inner + '</button>';
    },
    iconBtn: function (icon, label, o) {
      o = o || {};
      var a = { class: 'ibtn' + (o.on ? ' on' : ''), 'data-act': o.act, 'aria-label': label, title: label };
      Object.keys(o.data || {}).forEach(function (k) { a['data-' + k] = o.data[k]; });
      return '<button type="button"' + attrs(a) + '>' + ic(icon, o.size || 20) + '</button>';
    },
    // Ô nhập: field({ label, name, value, type, placeholder, err, hint, multiline, act })
    field: function (o) {
      var id = 'f-' + (o.name || Math.random().toString(36).slice(2, 7));
      var a = { class: 'inp' + (o.err ? ' bad' : ''), id: id, name: o.name, type: o.multiline ? null : (o.type || 'text'), placeholder: o.placeholder, 'aria-invalid': o.err ? 'true' : null, 'data-act': o.act, disabled: o.disabled };
      var ctl = o.multiline ? '<textarea' + attrs(a) + '>' + esc(o.value || '') + '</textarea>' : '<input' + attrs(Object.assign({ value: o.value || '' }, a)) + '>';
      return '<label class="fld" for="' + id + '">' + esc(o.label || '') + ctl + (o.err ? '<span class="err" role="alert">' + esc(o.err) + '</span>' : '') +
        (o.hint && !o.err ? '<span class="hint" style="margin-top:6px;font-weight:400">' + esc(o.hint) + '</span>' : '') + '</label>';
    },
    // Công tắc nhóm: seg([[value, label]…], on, 'prefix:act')
    seg: function (items, on, act) {
      return '<span class="seg" role="radiogroup">' + items.map(function (i) {
        return '<button type="button" role="radio" aria-checked="' + (i[0] === on) + '" class="' + (i[0] === on ? 'on' : '') + '" data-act="' + act + '" data-v="' + esc(i[0]) + '">' + i[1] + '</button>';
      }).join('') + '</span>';
    },
    // Thẻ chọn: choice([[value, label, hint]…], on, 'prefix:act')
    choice: function (items, on, act) {
      return '<div class="opts" role="radiogroup">' + items.map(function (i) {
        return '<button type="button" role="radio" aria-checked="' + (i[0] === on) + '" class="opt' + (i[0] === on ? ' on' : '') + '" data-act="' + act + '" data-v="' + esc(i[0]) + '"><b>' + i[1] + '</b>' + (i[2] ? '<small>' + i[2] + '</small>' : '') + '</button>';
      }).join('') + '</div>';
    },
    // Thanh tab kỹ năng của Đề thi thử (dùng chung S2 + S4): skillTabs('reading'|'listening'|'writing'|'speaking')
    skillTabs: function (on) {
      var T = [['reading', 'Đọc', '#/ielts/mock-tests?tab=reading'], ['listening', 'Nghe', '#/ielts/mock-tests?tab=listening'], ['writing', 'Viết', '#/ielts/writing'], ['speaking', 'Nói', '#/ielts/speaking']];
      return '<span class="seg" role="radiogroup" aria-label="Kỹ năng">' + T.map(function (t) {
        return '<a role="radio" aria-checked="' + (t[0] === on) + '" class="segb' + (t[0] === on ? ' on' : '') + '" href="' + t[2] + '">' + t[1] + '</a>';
      }).join('') + '</span>';
    },
    bar: function (pct) { return '<span class="bar" role="progressbar" aria-valuenow="' + Math.round(pct) + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></span>'; },
    // Vòng tiến độ SVG 48–96, nét 6, % ở giữa
    ring: function (pct, size) {
      size = size || 64; var r = (size - 6) / 2, c = 2 * Math.PI * r;
      return '<span class="ring" style="width:' + size + 'px;height:' + size + 'px"><svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" fill="none" stroke-width="6" aria-hidden="true">' +
        '<circle class="rb" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '"/><circle class="rf" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - pct / 100)).toFixed(1) + '"/></svg>' +
        '<b style="font-size:' + Math.round(size / 4) + 'px">' + Math.round(pct) + '%</b></span>';
    },
    // Huy hiệu band: band('7.0', 'l|r|w|s' hoặc null cho band tổng); dưới sàn ghi "< 4.0"
    band: function (v, skill) { var n = parseFloat(v); return '<span class="band' + (skill ? ' sk-' + skill : '') + '">' + (n < 4 ? '&lt; 4.0' : esc(v)) + '</span>'; },
    // Đồng hồ mm:ss; ≤ 5 phút warning, ≤ 1 phút destructive
    timer: function (sec) {
      var m = Math.floor(sec / 60), s = sec % 60;
      return '<span class="timer' + (sec <= 60 ? ' dng' : sec <= 300 ? ' warn' : '') + '">' + ic('clock', 16) + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s + '</span>';
    },
    // Bảng số câu: qgrid(total, { cur, done: [n…], flag: [n…], act })
    qgrid: function (total, o) {
      o = o || {}; var h = '';
      for (var n = 1; n <= total; n++) {
        var cls = 'qn' + ((o.done || []).indexOf(n) >= 0 ? ' done' : '') + (o.cur === n ? ' cur' : '') + ((o.flag || []).indexOf(n) >= 0 ? ' flag' : '');
        h += o.act ? '<button type="button" class="' + cls + '" data-act="' + o.act + '" data-n="' + n + '" aria-label="Câu ' + n + '">' + n + '</button>' : '<span class="' + cls + '">' + n + '</span>';
      }
      return '<div class="qgrid">' + h + '</div>';
    },
    note: function (text, kind, icon) { return '<div class="note ' + (kind || 'info') + '" role="note">' + ic(icon || (kind === 'warn' ? 'alert' : 'info'), 16) + '<span>' + text + '</span></div>'; },

    // Trạng thái dùng chung (common-rules.md: mọi màn có đủ đang tải · lỗi (nút "Thử lại") · rỗng)
    loading: function () { return '<div class="state" role="status" aria-label="Đang tải"><div class="skel"><i></i><i></i><i></i><i></i></div></div>'; },
    empty: function (o) {
      o = o || {};
      return '<div class="state">' + ic(o.icon || 'inbox', 40) + '<h2>' + (o.title || 'Chưa có gì') + '</h2>' + (o.desc ? '<p class="desc">' + o.desc + '</p>' : '') + (o.action || '') + '</div>';
    },
    error: function (o) {
      o = o || {};
      return '<div class="state err" role="alert">' + ic(o.icon || 'alert', 40) + '<h2>' + (o.title || 'Không tải được') + '</h2><p class="desc">' + (o.desc || 'Kiểm tra mạng rồi thử lại.') + '</p>' +
        ui.btn('Thử lại', { kind: 'out', icon: 'refresh', act: o.act || 'app:retry' }) + '</div>';
    },
    soon: function (title, backHref) {
      return '<div class="soon">' + ic('hammer', 40) + '<h1>' + esc(title) + '</h1><p class="big">Sắp có</p><p class="desc">Tính năng này đang được xây dựng.</p>' +
        (backHref ? ui.btn('Về Tổng quan', { kind: 'out', href: backHref }) : '') + '</div>';
    },

    // Tiêu đề trang: pageTitle('Từ vựng', actionsHtml)
    pageTitle: function (title, right) { return '<div class="ptitle" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px"><h1>' + esc(title) + '</h1>' + (right || '') + '</div>'; },

    // Khung màn làm bài (toàn màn hình; trả {full:true,html} từ route). Một thanh trên 1 hàng + hàng 2 (khi nhiều câu).
    // examFrame({ back:{label:'Danh sách', href:'#/ielts/mock-tests', act:'x:exit'}, title:'Viết', exam:false,
    //   tools: htmlÔNổi|null (icon thanh trượt, chỉ cài đặt riêng của màn), toolsOpen:false, toolsAct:'x:tools',
    //   seg:{items:[[v,label]], on, act}, timer:sec|null, primary:{label:'Nộp bài', act:'x:submit', disabled},
    //   q:{ total, cur, done:[], flag:[], nav:true, act:'x:goto', prevAct, nextAct } | q:{ bar: 40, label:'Thẻ 6/24' }, body: html })
    examFrame: function (o) {
      var b = o.back || {}, top = '<header class="ex-top' + (o.exam ? ' exam' : '') + '">' +
        '<a class="ex-back" href="' + esc(b.href || '#') + '"' + (b.act ? ' data-act="' + b.act + '"' : '') + '>' + ic('chevl', 18) + '<span>' + esc(b.label || 'Danh sách') + '</span></a>' +
        '<span class="ex-title">' + esc(o.title || '') + '</span><span class="ex-sp"></span>' +
        (o.tools ? '<span class="ex-tools"><button type="button" class="ibtn" data-act="' + (o.toolsAct || 'app:noop') + '" aria-label="Cài đặt màn này" aria-expanded="' + !!o.toolsOpen + '">' + ic('sliders', 20) + '</button>' + (o.toolsOpen ? '<div class="ex-pop">' + o.tools + '</div>' : '') + '</span>' : '') +
        (o.seg ? ui.seg(o.seg.items, o.seg.on, o.seg.act) : '') +
        (o.timer != null ? ui.timer(o.timer) : '') +
        (o.primary ? ui.btn(o.primary.label, { kind: 'pri', act: o.primary.act, disabled: o.primary.disabled }) : '') + '</header>';
      var q = '', x = o.q;
      if (x) {
        if (x.total) {
          var nav = x.nav !== false;
          q = '<div class="ex-q"><span class="ex-cnt">Câu ' + x.cur + '/' + x.total + '</span>' + (nav ? ui.iconBtn('chevl', 'Câu trước', { act: x.prevAct || 'app:noop' }) : '') +
            ui.qgrid(x.total, { cur: x.cur, done: x.done, flag: x.flag, act: nav ? x.act || 'app:noop' : null }) + (nav ? ui.iconBtn('chev', 'Câu sau', { act: x.nextAct || 'app:noop' }) : '') + '</div>';
        } else q = '<div class="ex-q"><span class="ex-cnt">' + esc(x.label || '') + '</span>' + ui.bar(x.bar || 0) + '</div>';
      }
      return '<div class="exf">' + top + q + '<div class="ex-body"><div class="ex-in">' + (o.body || '') + '</div></div></div>';
    }
  };
  window.EP = window.EP || {};
  EP.ui = ui;
})();
