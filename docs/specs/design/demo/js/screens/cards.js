/* Bài học dạng thẻ (Q36): mỗi thẻ 1 ý, 1–3 phút; sau thẻ giảng có câu hỏi chạm, đúng/sai hiện ngay kèm "vì sao"; cuối bài tổng kết 3 ý + "Giảng lại cho mình".
   Route: #/ielts/cards[/<n>] (n = thẻ số mấy, bắt đầu từ 1). Tham số xem trước (chụp ảnh): r=ok|bad (đã chọn đáp án) · say=1 (đã gõ phần giảng lại).
   Class CSS bắt đầu bằng "cd-". */
(function () {
  'use strict';
  var ID = 'cards';
  var CARDS = [
    { k: 'intro', t: 'Thói quen và sự thật', goal: 'Nói được việc mình làm đều đặn và điều luôn đúng, bằng hiện tại đơn.', n: 8, min: 7 },
    { k: 'teach', t: 'Việc lặp đi lặp lại', say: 'Làm việc gì đều đặn (mỗi ngày, mỗi tuần) thì giữ nguyên động từ, không thêm gì.', ex: 'I usually walk to work.', exVi: 'Mình thường đi bộ đi làm.', tag: 'Speaking' },
    { k: 'check', q: 'I ___ to the gym three times a week.', opts: ['go', 'goes', 'going', 'to go'], a: 0, why: 'Chủ ngữ "I" + thói quen → động từ nguyên mẫu "go".' },
    { k: 'teach', t: 'Trạng từ tần suất đứng ở đâu?', say: 'always, usually, often, never đứng TRƯỚC động từ thường, nhưng SAU "to be".', rows: [['I often cook at home.', 'trước động từ thường'], ['They are always busy.', 'sau to be']], tag: 'Writing' },
    { k: 'mistake', t: 'Lỗi hay gặp', no: 'I go always to bed late.', yes: 'I always go to bed late.', why: 'Trạng từ tần suất đứng trước động từ thường, không đứng sau.' },
    { k: 'check', q: 'She ___ late for work. (never)', opts: ['is never', 'never is', 'does never', 'never does'], a: 0, why: '"never" đứng sau to be: She is never late.' },
    { k: 'recap', t: 'Nhớ 3 ý', pts: ['Thói quen, sự thật chung → hiện tại đơn.', 'Trạng từ tần suất: trước động từ thường, sau to be.', 'Nhận định chung trong Task 2: "Many people believe that …".'] },
    { k: 'say', t: 'Giảng lại cho mình', ask: 'Nói hoặc viết lại bằng 1 câu: khi nào dùng hiện tại đơn?', hint: 'Ví dụ: Mình dùng khi nói việc làm đều đặn hoặc điều luôn đúng.' }
  ];
  var st = { i: 0, pick: null, text: '' };
  var P = function (A) { return A.parse().q; };

  function body(c, A, q) {
    var U = A.ui, e = A.esc;
    if (c.k === 'intro') return '<div class="cd-card cd-intro"><span class="cd-ic" aria-hidden="true">' + A.ic('book', 28) + '</span><h2>' + e(c.t) + '</h2><p>' + e(c.goal) + '</p><p class="cd-meta">' + c.n + ' thẻ · khoảng ' + c.min + ' phút</p></div>';
    if (c.k === 'teach') {
      var rows = c.rows ? '<ul class="cd-rows">' + c.rows.map(function (r) { return '<li><b>' + e(r[0]) + '</b><span>' + e(r[1]) + '</span></li>'; }).join('') + '</ul>' : '<p class="cd-ex"><b>' + e(c.ex) + '</b><span>' + e(c.exVi) + '</span></p>';
      return '<div class="cd-card"><span class="cd-tag">' + e(c.tag) + '</span><h2>' + e(c.t) + '</h2><p class="cd-say">' + e(c.say) + '</p>' + rows + '</div>';
    }
    if (c.k === 'mistake') return '<div class="cd-card"><span class="cd-tag cd-warn">' + A.ic('alert', 14) + ' Đừng nhầm</span><h2>' + e(c.t) + '</h2><p class="cd-no"><span aria-hidden="true">✗</span> ' + e(c.no) + '</p><p class="cd-yes"><span aria-hidden="true">✓</span> ' + e(c.yes) + '</p><p class="cd-say">' + e(c.why) + '</p></div>';
    if (c.k === 'check') {
      var pick = st.pick != null ? st.pick : (q.r ? (q.r === 'ok' ? c.a : (c.a + 1) % c.opts.length) : null);
      var opts = c.opts.map(function (o, i) {
        var cls = 'cd-opt' + (pick == null ? '' : i === c.a ? ' ok' : i === pick ? ' bad' : '');
        return '<button type="button" class="' + cls + '" data-act="cards:pick" data-v="' + i + '"' + (pick != null ? ' disabled' : '') + '><i>' + 'ABCD'.charAt(i) + '</i><span>' + e(o) + '</span>' + (pick != null && i === c.a ? A.ic('check', 18) : '') + '</button>';
      }).join('');
      var fb = pick == null ? '' : '<div class="cd-fb ' + (pick === c.a ? 'ok' : 'bad') + '" role="status"><b>' + (pick === c.a ? 'Đúng rồi!' : 'Chưa đúng') + '</b> ' + e(c.why) + '</div>';
      return '<div class="cd-card"><span class="cd-tag">Chạm để trả lời</span><h2 class="cd-q">' + e(c.q) + '</h2><div class="cd-opts">' + opts + '</div>' + fb + '</div>';
    }
    if (c.k === 'recap') return '<div class="cd-card"><h2>' + e(c.t) + '</h2><ol class="cd-pts">' + c.pts.map(function (p) { return '<li>' + e(p) + '</li>'; }).join('') + '</ol></div>';
    if (c.k === 'say') return '<div class="cd-card"><span class="cd-tag">Feynman</span><h2>' + e(c.t) + '</h2><p class="cd-say">' + e(c.ask) + '</p>' + U.field({ label: 'Câu của bạn', name: 'say', multiline: true, placeholder: c.hint, value: st.text || (q.say ? 'Mình dùng khi nói việc làm đều đặn hoặc điều luôn đúng.' : '') }) + '</div>';
    return '';
  }
  function done(A) {
    return '<div class="cd-card cd-done"><span class="cd-pop" aria-hidden="true">' + A.ic('award', 36) + '</span><h2>Xong bài rồi!</h2><p class="cd-say">+30 XP · 2/2 câu đúng · 7 phút</p>' +
      A.ui.btn('Bài tiếp theo', { kind: 'pri', href: '#/ielts/plan/today' }) + '</div>';
  }
  function page(p, q, A) {
    var n = CARDS.length, i = Math.min(Math.max(parseInt(p[2], 10) - 1 || 0, 0), n);
    if (st.i !== i) { st.i = i; st.pick = null; }
    var U = A.ui, c = CARDS[i], fin = i >= n;
    var pick = c && c.k === 'check' ? (st.pick != null ? st.pick : (q.r ? 1 : null)) : null;
    var needs = c && c.k === 'check' && pick == null;
    var o = { back: { label: 'Ngữ pháp', href: '#/ielts/grammar' }, title: 'Hiện tại đơn', q: { label: fin ? 'Hoàn thành' : 'Thẻ ' + (i + 1) + '/' + n, bar: Math.round(100 * i / n) },
      body: '<div class="cd">' + (fin ? done(A) : body(c, A, q)) + (fin ? '' : '<div class="cd-nav">' + U.btn('Quay lại', { kind: 'ghost', act: 'cards:prev', disabled: i === 0 }) +
        U.btn(i === n - 1 ? 'Hoàn thành' : c.k === 'intro' ? 'Bắt đầu' : 'Tiếp', { kind: 'pri', act: 'cards:next', disabled: needs }) + '</div>') + '</div>' };
    return { full: true, active: 'practice', html: U.examFrame(o) };
  }
  EP.register({
    id: ID, prefix: 'cd', sprint: 'Q36', title: 'Bài học dạng thẻ',
    screens: [['#/ielts/cards/1', 'Thẻ mở đầu'], ['#/ielts/cards/2', 'Thẻ giảng + ví dụ'], ['#/ielts/cards/3?r=ok', 'Câu hỏi chạm: đúng'], ['#/ielts/cards/3?r=bad', 'Câu hỏi chạm: sai, có giải thích'], ['#/ielts/cards/5', 'Thẻ "đừng nhầm"'],
      ['#/ielts/cards/7', 'Tổng kết 3 ý'], ['#/ielts/cards/8?say=1', 'Giảng lại cho mình'], ['#/ielts/cards/9', 'Xong bài']],
    route: function (p, q, A) { return p[0] === 'ielts' && p[1] === 'cards' ? page(p, q, A) : null; },
    act: function (a, el, A) {
      var i = st.i, n = CARDS.length;
      if (a === 'pick') { st.pick = parseInt(el.dataset.v, 10); return A.render(); }
      if (a === 'say') return;
      if (a === 'prev') return A.go('/ielts/cards/' + Math.max(i, 1));
      if (a === 'next') { var f = A.$('textarea[name=say]'); if (f) st.text = f.value; return A.go('/ielts/cards/' + (i + 2)); }
    },
    reset: function () { st = { i: 0, pick: null, text: '' }; }
  });
})();
