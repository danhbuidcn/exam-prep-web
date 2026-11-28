/* S1 · Hướng dẫn sử dụng (vào từ Tài khoản). Route: #/guide[?q=từ khoá][&s=<mục>].
   Nội dung theo đúng những gì đã release (Q12/Q15). Mọi class CSS bắt đầu bằng "s1g-" (css/s1-guide.css). */
(function () {
  'use strict';
  var ID = 's1-guide';
  var UI = EP.ui, esc = UI.esc, ic = UI.ic;
  var frame = document.getElementById('frame');
  function A() { return EP.api(); }
  function phone() { return A().isPhone(); }

  // [id, icon, tiêu đề, mở đầu, [các bước], mẹo, [[nhãn link, route]]]
  var SECTIONS = [
    ['start', 'target', 'Bắt đầu', 'Lần đầu vào, bạn trả lời khảo sát ngắn để app xếp bài đúng sức bạn.', [
      'Khảo sát hỏi tên, mục đích học, loại IELTS (Academic hoặc General), band hiện tại và band mục tiêu.',
      'Bạn chọn số phút học mỗi ngày (từ 15 đến 240 phút). Con số này quyết định mục tiêu của vòng tròn "hôm nay".',
      'Khai band hiện tại càng thật, app càng xếp đúng điểm bắt đầu. Không nhớ band cũng được: app bắt đầu từ chặng đầu tiên.',
      'Làm xong khảo sát, màn "Lộ trình sẵn sàng" cho bạn thấy band mục tiêu và bấm vào học ngay.'
    ], 'Sau này muốn đổi band, số phút hay ngày thi: vào Cài đặt, không cần làm lại khảo sát.', [['Mở Cài đặt', '/settings']]],
    ['today', 'home', 'Hôm nay và Lộ trình 0 → 7.0', 'Mỗi ngày bạn chỉ cần mở "Hôm nay": app đã chọn sẵn việc cần làm.', [
      'Lộ trình đi từ con số 0 tới band 7.0, chia thành 364 ngày. Mỗi ngày có vài mục ngắn gồm từ vựng, phát âm và 4 kỹ năng.',
      'Làm xong 1 mục là tính ngày hôm đó đạt, chuỗi ngày học tăng thêm 1.',
      'Vòng tròn trên thanh trên cùng cho biết bạn đã được bao nhiêu điểm XP so với mục tiêu hôm nay.',
      'Học xong sớm, bạn vẫn làm tiếp được các mục khác trong ngày. Lỡ một ngày, bạn học tiếp từ chỗ đang dừng, không bị phạt.'
    ], 'Mỗi ngày học ít nhưng đều có ích hơn học dồn cuối tuần.', [['Mở Hôm nay', '/ielts/plan']]],
    ['road', 'map', 'Đường học theo tầng', 'Đường học cho bạn thấy mình đang ở đâu và bước kế tiếp là gì.', [
      'Đường chia thành nhiều chặng. Mỗi chặng có một chủ đề và 10 bước: 8 bước học, 1 bước Ôn tập, 1 bước Kiểm tra chặng.',
      'Bấm nút sáng để vào đúng bài. Làm xong, app tự đưa bạn về đường.',
      'Phải xong hết các mục của một bước thì bước sau mới mở.',
      'Các chặng đầu (Tiền IELTS, Nền tảng) chưa có dạng đề IELTS: bạn học từ, ngữ pháp, phát âm, chính tả và viết câu trước. Các chặng sau mới luyện từng dạng đề.',
      'Kiểm tra chặng dùng để mở chặng tiếp theo. Điểm kiểm tra tính cả từng kỹ năng và số từ bạn đã thuộc.'
    ], 'Chưa qua kiểm tra chặng thì cứ ôn lại rồi làm lại, không giới hạn số lần.', [['Mở Đường học', '/ielts/plan/road']]],
    ['vocab', 'bookmark', 'Từ vựng theo nhóm và gốc từ', 'Bạn học từ theo nhóm 6 đến 8 từ có liên quan, không học từng từ rời.', [
      'Mỗi nhóm có một đoạn văn ngắn dùng đủ các từ trong nhóm, để bạn thấy từ dùng trong câu thế nào.',
      'Nhiều nhóm xếp theo gốc từ (ví dụ cùng gốc "pend"). Biết gốc và phần đầu, phần đuôi của từ, bạn tự đoán được nghĩa của từ mới.',
      'Mỗi từ có đủ nghĩa tiếng Việt, cách đọc, ví dụ, từ hay đi kèm và từ đồng nghĩa.',
      'Phần ôn dùng câu có ngữ cảnh. Từ bạn hay quên sẽ quay lại sớm hơn, từ bạn nhớ chắc sẽ cách xa dần.',
      'Gặp từ hay, bạn lưu lại để ôn riêng.'
    ], 'Nói to từ khi học. Đọc thành tiếng giúp nhớ lâu hơn chỉ nhìn.', [['Mở Từ vựng', '/ielts/vocab']]],
    ['pron', 'volume', 'Phát âm: bảng âm và 8 chặng', 'Phát âm đi từ âm cơ bản tới nói cả câu, qua 8 chặng.', [
      'Chặng đầu cho bạn nhận ra chữ và âm là hai việc khác nhau, rồi học bảng 44 âm (phiên âm IPA) của tiếng Anh Anh.',
      'Các chặng sau luyện cặp âm dễ nhầm, đuôi -s và -ed, một chữ đọc nhiều cách (read / read), nhiều chữ đọc cùng một cách, trọng âm và âm trong câu.',
      'Nghe mẫu, đọc theo rồi so lại. Phần chấm bằng giọng nói chỉ chạy khi bạn đã đồng ý trong Cài đặt, mục AI.'
    ], 'Học 10 phút mỗi ngày hiệu quả hơn học dài một buổi.', [['Mở Phát âm', '/ielts/pronunciation']]],
    ['skills', 'pen', 'Đọc, Nghe, Viết, Nói và chấm bằng AI', 'Bốn kỹ năng đều có bài luyện và nhận xét sau khi làm.', [
      'Đọc và Nghe: làm bài, nộp, xem đáp án và chỗ sai. Lỗi sai được ghi vào Nhật ký lỗi để bạn ôn lại.',
      'Viết và Nói: bạn nộp bài, AI chấm theo tiêu chí IELTS và nhận xét từng phần. Bài Nói cần bạn bật quyền dùng giọng nói.',
      'Mỗi người có số lượt chấm AI mỗi ngày (mặc định 80). Hết lượt thì chờ sang ngày mai.',
      'Nhận xét của AI là gợi ý để sửa bài, không phải điểm thi thật.',
      'Chính tả và Shadowing (nghe rồi nói đuổi theo) nằm trong mục Nghe & Nói.'
    ], 'Viết xong hãy đọc lại nhận xét và viết lại một lần, bạn tiến bộ nhanh hơn rất nhiều.', [['Nhận xét', '/ielts/feedback'], ['Nhật ký lỗi', '/ielts/error-log']]],
    ['mock', 'list', 'Đề thi thử', 'Đề thi thử giúp bạn biết mình đang ở band nào.', [
      'Chọn đề đủ 4 kỹ năng hoặc từng kỹ năng riêng. Đồng hồ chạy như phòng thi thật.',
      'Nộp bài xong, app quy đổi điểm ra band và chỉ ra kỹ năng nào còn yếu.',
      'Nên làm đề thi thử sau khi đã qua kiểm tra chặng, để kết quả phản ánh đúng sức học.'
    ], 'Thi thử ở nơi yên tĩnh, không dừng giữa chừng, như thi thật.', [['Mở Đề thi thử', '/ielts/mock-tests']]],
    ['account', 'user', 'Cài đặt và Tài khoản', 'Hai nơi này giữ mọi thứ về cá nhân của bạn.', [
      'Cài đặt, tab Học tập: band mục tiêu, ngày thi, phút học mỗi ngày, giờ nhắc, màu sáng hoặc tối, ngôn ngữ và làm lại bài kiểm tra đầu vào.',
      'Cài đặt, tab AI: xem số lượt chấm đã dùng và bật hoặc tắt quyền gửi giọng nói để chấm.',
      'Tài khoản: đổi mật khẩu, đọc Điều khoản và Chính sách bảo mật, xoá tài khoản.',
      'Xoá tài khoản là xoá vĩnh viễn toàn bộ dữ liệu học, không khôi phục được.'
    ], 'Đổi phút học mỗi ngày rồi bấm Lưu, vòng mục tiêu hôm nay đổi theo ngay.', [['Mở Cài đặt', '/settings'], ['Mở Tài khoản', '/account']]],
    ['tips', 'sparkles', 'Mẹo học hiệu quả', 'Vài thói quen nhỏ giúp bạn tiến bộ đều.', [
      'Học đều mỗi ngày, dù chỉ 15 phút. Giữ chuỗi ngày quan trọng hơn học dài một buổi.',
      'Ôn từ cũ trước khi học từ mới. Từ nào hay quên, app tự cho quay lại sớm.',
      'Mỗi lần sai, mở Nhật ký lỗi và xem lại nguyên nhân thay vì chỉ xem đáp án.',
      'Luyện Nói to thành tiếng. Đừng chỉ đọc thầm.',
      'Cuối mỗi chặng, làm Kiểm tra chặng rồi mới sang chặng sau.'
    ], '', []]
  ];

  var fold = function (s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase(); };
  function text(s) { return fold([s[2], s[3], s[4].join(' '), s[5]].join(' ')); }
  function hit(s, q) { return !q || text(s).indexOf(fold(q)) >= 0; }

  function body(s, open) {
    return '<p class="s1g-lead">' + esc(s[3]) + '</p><ol class="s1g-steps">' + s[4].map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>' +
      (s[5] ? '<p class="s1g-tip">' + ic('sparkles', 16) + '<span><b>' + 'Mẹo' + '</b> ' + esc(s[5]) + '</span></p>' : '') +
      (s[6].length ? '<p class="s1g-links">' + s[6].map(function (l) { return '<a class="btn out" href="#' + l[1] + '">' + esc(l[0]) + ic('chev', 16) + '</a>'; }).join('') + '</p>' : '');
  }
  function searchBox(q) {
    return '<label class="s1g-search"><span class="s1g-sic">' + ic('search', 18) + '</span><input class="inp" id="s1g-q" type="search" autocomplete="off" placeholder="Tìm trong hướng dẫn" aria-label="Tìm trong hướng dẫn" value="' + esc(q) + '"></label>';
  }
  function emptyBox(q) {
    return UI.empty({ icon: 'search', title: 'Không tìm thấy "' + q + '"', desc: 'Thử từ khác ngắn hơn, ví dụ "từ vựng" hay "mật khẩu".' });
  }

  function page(q, sel) {
    var ph = phone(), list = SECTIONS.filter(function (s) { return hit(s, q); });
    var head = ph ? '<h1 class="sr">Hướng dẫn sử dụng</h1>' : UI.pageTitle('Hướng dẫn sử dụng');
    var back = '<a class="s1g-back" href="#/account">' + ic('chevl', 18) + '<span>Về Tài khoản</span></a>';
    var main;
    if (!list.length) main = '<div id="s1g-empty">' + emptyBox(q) + '</div>';
    else if (ph) {
      main = '<div class="s1g-acc" id="s1g-list">' + list.map(function (s) {
        return '<details class="s1g-sec" data-id="' + s[0] + '"' + (s[0] === sel ? ' open' : '') + '><summary><span class="s1g-ic">' + ic(s[1], 20) + '</span><span class="s1g-t">' + esc(s[2]) + '</span>' + ic('chevd', 18) + '</summary><div class="s1g-body">' + body(s) + '</div></details>';
      }).join('') + '</div><div id="s1g-empty" hidden></div>';
    } else {
      var cur = list.filter(function (s) { return s[0] === sel; })[0] || list[0];
      main = '<div class="s1g-cols"><nav class="s1g-toc" aria-label="Mục lục" id="s1g-list">' + list.map(function (s) {
        return '<a href="#/guide?s=' + s[0] + (q ? '&q=' + encodeURIComponent(q) : '') + '" data-id="' + s[0] + '"' + (s === cur ? ' aria-current="true"' : '') + '><span class="s1g-ic">' + ic(s[1], 18) + '</span><span>' + esc(s[2]) + '</span></a>';
      }).join('') + '</nav><article class="s1g-art card"><h2>' + esc(cur[2]) + '</h2>' + body(cur) + '</article></div><div id="s1g-empty" hidden></div>';
    }
    return { active: 'account', sub: true, title: 'Hướng dẫn sử dụng', html: '<div class="page s1g-page">' + (ph ? '' : back) + head + searchBox(q) + main + '</div>' };
  }

  function route(p, q) {
    if (p[0] !== 'guide' || p.length !== 1) return null;
    return page(q.q || '', q.s || '');
  }

  // Gõ tìm: lọc trực tiếp (giữ con trỏ), mục lục và danh sách ẩn mục không khớp.
  var wired = false;
  function after() {
    if (!frame.querySelector('.s1g-page')) return;
    var inp = frame.querySelector('#s1g-q');
    if (!inp || inp.dataset.w) return;
    inp.dataset.w = '1';
    inp.addEventListener('input', function () {
      var q = inp.value, shown = 0;
      frame.querySelectorAll('#s1g-list [data-id]').forEach(function (el) {
        var s = SECTIONS.filter(function (x) { return x[0] === el.dataset.id; })[0], on = hit(s, q);
        el.hidden = !on; if (on) shown++;
      });
      var art = frame.querySelector('.s1g-art'), em = frame.querySelector('#s1g-empty');
      if (art) art.hidden = !shown;
      if (em) { em.hidden = !!shown; em.innerHTML = shown ? '' : emptyBox(q); }
    });
  }

  var SCREENS = [['#/guide', 'Hướng dẫn · mục lục + mục đầu'], ['#/guide?s=vocab', 'Hướng dẫn · Từ vựng'], ['#/guide?s=account', 'Hướng dẫn · Cài đặt và Tài khoản'],
    ['#/guide?q=mat%20khau', 'Hướng dẫn · tìm "mat khau"'], ['#/guide?q=zzzz', 'Hướng dẫn · không tìm thấy']];
  EP.register({ id: ID, prefix: 's1g', sprint: 'Q17', title: 'Hướng dẫn sử dụng', screens: SCREENS, route: route, after: after, act: function () {}, reset: function () {} });
})();
