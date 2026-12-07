/* Phòng thi Nói với AI (Q38). Màn: #/ielts/speaking/exam (?mode=quick|full & st=ready|rec|prep|grading|fb|short|quota|noai|failed) và #/ielts/speaking/exam/result.
   AI chấm, ghi âm là mô phỏng (kết quả mẫu cố định). Mọi class CSS riêng: ".sxm-…" (css/speaking-exam.css). */
(function () {
  'use strict';
  var UI = EP.ui, esc = UI.esc, ic = UI.ic;
  var CRIT = [['fluency', 'Trôi chảy', 6], ['lexical', 'Từ vựng', 5.5], ['grammar', 'Ngữ pháp', 5.5], ['pronunciation', 'Phát âm', 6]];
  var QUICK = [[1, 'Do you work or are you a student?'], [1, 'What do you usually do in your free time?'], [3, 'Why do some people prefer to spend their free time alone?']];
  var FULL = [[1, 'Do you work or are you a student?'], [1, 'What do you usually do in your free time?'], [2, 'Describe a hobby you enjoy. You should say: what it is, when you started, why you like it, and how it helps you.'], [3, 'Why do some people prefer to spend their free time alone?'], [3, 'How might hobbies change in the future?']];
  var SEC = { 1: 45, 2: 120, 3: 60 };
  function mmss(s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function link(q, o) {
    var m = Object.assign({ mode: q.mode || 'quick' }, o), k = Object.keys(m).filter(function (x) { return m[x] != null; });
    return '#/ielts/speaking/exam?' + k.map(function (x) { return x + '=' + m[x]; }).join('&');
  }
  function steps(list, i) {
    return '<span class="sxm-steps" role="list">' + list.map(function (_, k) { return '<span role="listitem"' + (k === i ? ' aria-current="step"' : '') + ' class="' + (k < i ? 'done' : '') + '">' + (k + 1) + '</span>'; }).join('') + '</span>';
  }
  function room(q) {
    var mode = q.mode === 'full' ? 'full' : 'quick', list = mode === 'full' ? FULL : QUICK, st = q.st || 'ready';
    var i = Math.max(0, Math.min(list.length - 1, (parseInt(q.i, 10) || 1) - 1));
    if (st === 'prep' && mode === 'full') i = 2;
    var cur = list[i], part = cur[0], text = cur[1];
    var title = part === 2 ? 'Describe a hobby you enjoy' : text;
    var cue = part === 2 ? '<div class="card sxm-cue"><p class="hint">You should say:</p><ul><li>what it is</li><li>when you started</li><li>why you like it</li><li>how it helps you</li></ul></div>' : '';
    var left = '<section class="sxm-left" aria-label="Giám khảo"><div class="sxm-judge"><span class="sxm-av">' + ic('user', 18) + '</span><div><small class="hint">Giám khảo AI · Part ' + part + '</small><p class="sxm-q">' + esc(title) + '</p></div></div>' + cue +
      UI.btn('Nghe lại câu hỏi', { kind: 'out', icon: 'play', act: 'app:noop' }) + '</section>';
    var main, bar = '<span class="hint">Part ' + part + '</span>';
    var nextI = i + 2 > list.length ? null : i + 2;
    if (st === 'rec') {
      var bars = ''; for (var k = 0; k < 27; k++) bars += '<i style="animation-delay:-' + (k * 0.07).toFixed(2) + 's"></i>';
      bar += '<span class="sxm-tm rec">' + ic('mic', 18) + '0:18 / ' + mmss(SEC[part]) + '</span>';
      main = '<div class="sxm-wave" aria-hidden="true">' + bars + '</div>' + UI.btn('Dừng và nộp câu này', { kind: 'pri', icon: 'check', href: link(q, { st: 'grading', i: i + 1 }) });
    } else if (st === 'prep') {
      bar += '<span class="sxm-tm">Chuẩn bị 0:42</span>';
      main = UI.btn('Bắt đầu nói · tối đa 2:00', { kind: 'pri', icon: 'mic', href: link(q, { st: 'rec', i: i + 1 }) }) + '<p class="hint">Hết 1 phút chuẩn bị, máy không tự ghi. Bấm nút để bắt đầu nói.</p>';
    } else if (st === 'grading') {
      bar += '<span class="sxm-tm">Đã ghi 0:24</span>';
      main = '<div class="sxm-wait" role="status"><span class="sxm-dots" aria-hidden="true"><i></i><i></i><i></i></span><b>Giám khảo đang nghe và chấm…</b><p class="hint">Khoảng 10 giây. Bạn không cần làm gì.</p></div>' + UI.btn('Xem kết quả câu này', { kind: 'out', href: link(q, { st: 'fb', i: i + 1 }) });
    } else if (st === 'fb') {
      bar += '<span class="sxm-tm">Câu ' + (i + 1) + '/' + list.length + '</span>';
      main = '<div class="sxm-fb"><div class="sxm-bands">' + CRIT.map(function (c) { return '<span><small>' + c[1] + '</small>' + UI.band(c[2].toFixed(1)) + '</span>'; }).join('') + '</div>' +
        '<p class="sxm-cm">' + ic('info', 16) + '<span>Câu trả lời đúng ý nhưng hơi ngắn. Thêm một lý do và một ví dụ để nói trôi chảy hơn.</span></p>' +
        '<div class="sxm-say"><small class="hint">Nói lại thế này</small><p>“I usually spend my free time cycling in the park, because it helps me relax after a long week.”</p></div>' +
        '<p class="sxm-pw"><small class="hint">Từ hay đọc sai</small> <span class="chip">cycling /ˈsaɪklɪŋ/</span> <span class="chip">relax /rɪˈlæks/</span></p></div>' +
        (nextI ? UI.btn('Câu tiếp theo', { kind: 'pri', href: link(q, { st: part === 1 && list[nextI - 1][0] === 2 ? 'prep' : 'ready', i: nextI }) }) : UI.btn('Xem kết quả cả bài', { kind: 'pri', href: '#/ielts/speaking/exam/result?mode=' + mode }));
    } else if (st === 'short') {
      main = '<div class="sxm-state"><span class="sxm-sic">' + ic('mic', 24) + '</span><b>Câu trả lời hơi ngắn</b><p class="hint">Mình chưa nghe đủ để chấm. Hãy nói thêm vài câu: trả lời, lý do, một chi tiết. Lần này không tốn lượt chấm.</p>' + UI.btn('Nói lại', { kind: 'pri', icon: 'mic', href: link(q, { st: 'ready', i: i + 1 }) }) + '</div>';
    } else if (st === 'quota' || st === 'noai' || st === 'failed') {
      var msg = { quota: ['Hôm nay đã hết lượt chấm bằng AI', 'Bạn đã dùng hết lượt miễn phí của hôm nay. Lượt mới có vào ngày mai. Câu trả lời đã nói vẫn được giữ.'], noai: ['Giám khảo AI đang nghỉ', 'Tính năng chấm chưa bật. Bạn vẫn có thể luyện Nói bằng đề thi thường.'], failed: ['Chưa chấm được câu này', 'Có chút trục trặc nhỏ, không phải lỗi của bạn. Thử lại sau vài giây nhé.'] }[st];
      main = '<div class="sxm-state"><span class="sxm-sic">' + ic(st === 'quota' ? 'clock' : 'alert', 24) + '</span><b>' + msg[0] + '</b><p class="hint">' + msg[1] + '</p>' +
        (st === 'failed' ? UI.btn('Thử lại', { kind: 'pri', icon: 'refresh', href: link(q, { st: 'grading', i: i + 1 }) }) : UI.btn('Về danh sách Nói', { kind: 'pri', href: '#/ielts/speaking' })) + '</div>';
    } else {
      bar += '<span class="sxm-tm">0:00 / ' + mmss(SEC[part]) + '</span>';
      main = UI.btn('Bắt đầu nói', { kind: 'pri', icon: 'mic', href: link(q, { st: 'rec', i: i + 1 }) }) + '<p class="hint">Tự dừng sau 5 giây im lặng hoặc khi hết ' + SEC[part] + ' giây.</p>';
    }
    var right = '<section class="sxm-right" aria-label="Ghi âm"><div class="sxm-sbar">' + bar + '</div><div class="sxm-main">' + main + '</div></section>';
    var prog = '<div class="sxm-prog">' + steps(list, i) + '<span class="hint">' + (mode === 'quick' ? 'Luyện nhanh · khoảng 5 phút' : 'Cả bài · khoảng 12 phút') + '</span></div>';
    return UI.examFrame({ back: { label: 'Danh sách', href: '#/ielts/speaking' }, title: 'Phòng thi Nói với AI', body: prog + '<div class="sxm-split">' + left + right + '</div>' });
  }
  function result(q) {
    var mode = q.mode === 'full' ? 'full' : 'quick';
    var crit = '<ul class="sxm-crit">' + CRIT.map(function (c) { return '<li><span>' + c[1] + '</span>' + UI.bar(c[2] / 9 * 100) + UI.band(c[2].toFixed(1)) + '</li>'; }).join('') + '</ul>';
    var rows = QUICK.map(function (x, k) { return '<li class="card sxm-ans"><div><small class="hint">Part ' + x[0] + ' · câu ' + (k + 1) + '</small><p><b>' + esc(x[1]) + '</b></p><p class="hint">Nói rõ ý, thêm lý do và ví dụ cho tự nhiên hơn.</p></div>' + UI.band(['6.0', '5.5', '5.5'][k]) + '</li>'; }).join('');
    var html = '<div class="page sxm-res"><h1>Kết quả phòng thi Nói</h1>' +
      '<section class="card sxm-top"><div><small class="hint">' + (mode === 'quick' ? 'Luyện nhanh · 3 câu' : 'Cả bài · Part 1→3') + '</small><div class="sxm-big">' + UI.band('5.5') + '</div></div>' + crit + '</section>' +
      '<section class="card sxm-focus"><h2>Việc nên làm trước</h2><p>' + ic('info', 16) + ' <b>Ngữ pháp.</b> Thử nối hai ý bằng “because” hoặc “which” thay vì nói câu rời.</p></section>' +
      '<section class="card"><h2>Từ hay đọc sai</h2><p class="sxm-pw"><span class="chip">cycling /ˈsaɪklɪŋ/</span> <span class="chip">relax /rɪˈlæks/</span> <span class="chip">alone /əˈləʊn/</span></p></section>' +
      '<section><h2>Từng câu</h2><ul class="sxm-list">' + rows + '</ul></section>' +
      '<div class="sxm-acts">' + UI.btn('Luyện lại', { kind: 'out', icon: 'redo', href: '#/ielts/speaking/exam?mode=' + mode }) + UI.btn('Về Lộ trình', { kind: 'pri', href: '#/ielts/plan' }) + '</div></div>';
    return html;
  }
  EP.register({
    id: 'speaking-exam', prefix: 'sxm', sprint: 'Q38', title: 'Phòng thi Nói với AI',
    screens: [
      ['#/ielts/speaking/exam?mode=quick', 'Luyện nhanh · sẵn sàng'], ['#/ielts/speaking/exam?mode=quick&st=rec', 'Luyện nhanh · đang nói'], ['#/ielts/speaking/exam?mode=quick&st=grading', 'Đang chấm'],
      ['#/ielts/speaking/exam?mode=quick&st=fb', 'Kết quả một câu'], ['#/ielts/speaking/exam?mode=full&st=prep', 'Cả bài · Part 2 chuẩn bị'], ['#/ielts/speaking/exam?mode=quick&st=short', 'Câu quá ngắn'],
      ['#/ielts/speaking/exam?mode=quick&st=quota', 'Hết lượt chấm'], ['#/ielts/speaking/exam?mode=quick&st=failed', 'Chấm lỗi, thử lại'], ['#/ielts/speaking/exam/result?mode=quick', 'Kết quả cả bài']
    ],
    route: function (p, q) {
      if (p[0] !== 'ielts' || p[1] !== 'speaking' || p[2] !== 'exam') return null;
      if (p[3] === 'result') return { active: 'speaking', html: result(q) };
      return { full: true, html: room(q) };
    },
    act: function () {}
  });
})();
