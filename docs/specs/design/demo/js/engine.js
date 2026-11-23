/* Bộ máy dùng chung của demo (A.engine): tiến độ, XP, chuỗi ngày, ôn lặp lại (Leitner), quy đổi band, đồng hồ, nhận xét AI giả lập.
   Không phụ thuộc DOM: nhận kho lưu (storage) và ngày gốc từ ngoài nên chạy được cả trong Node (tools/engine.test.mjs).
   Khoá lưu: ep-demo:engine:* (bị xoá bởi "Đặt lại dữ liệu mẫu"). */
(function (root) {
  'use strict';
  var DAY = 86400000;
  var INTERVALS = [0, 1, 3, 7, 16];          // hộp 1–5 → số ngày tới lần ôn sau
  var DAILY_XP_GOAL = 20;                    // vòng "mục tiêu hôm nay": 20 XP; xong 1 mục bất kỳ cũng tính là đạt (decisions F11)

  // ── Ngày: 'YYYY-MM-DD' tính theo UTC để không lệch múi giờ ──
  function toDays(s) { var p = s.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / DAY); }
  function fromDays(n) { return new Date(n * DAY).toISOString().slice(0, 10); }

  // ── Bảng quy đổi điểm thô (40 câu) → band, bảng công khai IELTS Academic ──
  // Mỗi hàng: [điểm thô tối thiểu, band]
  var BANDS = {
    listening: [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1], [0, 0]],
    reading: [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [3, 2], [1, 1], [0, 0]]
  };
  function round05(x) { return Math.round(x * 2) / 2; }

  function create(opt) {
    opt = opt || {};
    var mem = {};
    var storage = opt.storage || { getItem: function (k) { return k in mem ? mem[k] : null; }, setItem: function (k, v) { mem[k] = String(v); } };
    var P = 'ep-demo:engine:';
    var baseDay = opt.today || '2026-11-18';
    var baseStreak = opt.baseStreak == null ? 0 : opt.baseStreak;   // chuỗi đã có trước ngày gốc
    var baseXp = opt.baseXp || 0;
    var listeners = {};

    function read(k, def) { try { var v = storage.getItem(P + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } }
    function write(k, v) { try { storage.setItem(P + k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } }

    // ── Ngày hôm nay = ngày gốc + số ngày đã bấm "Sang ngày mai" ──
    function today() { return fromDays(toDays(baseDay) + (read('offset', 0) | 0)); }
    function nextDay() { write('offset', (read('offset', 0) | 0) + 1); emit('progress', { type: 'day' }); return today(); }

    function on(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); return function () { listeners[ev] = listeners[ev].filter(function (f) { return f !== fn; }); }; }
    function emit(ev, data) { (listeners[ev] || []).slice().forEach(function (f) { try { f(data); } catch (e) { /* bỏ qua */ } }); }

    // ── Tiến độ: { 'kind:id': { kind, id, score, xp, date, n } } ──
    var progress = {
      done: function (kind, id, o) {
        o = o || {};
        var all = read('progress', {}), key = kind + ':' + id, old = all[key], fresh = !old;
        var xp = Math.max(0, Math.round(o.xp || 0));
        if (fresh) all[key] = { kind: kind, id: String(id), score: o.score == null ? null : o.score, xp: xp, date: today(), n: 1 };
        else {                                    // làm lại: không cộng XP lần 2, chỉ giữ điểm cao hơn
          old.n = (old.n || 1) + 1;
          if (o.score != null && (old.score == null || o.score > old.score)) old.score = o.score;
        }
        write('progress', all);
        var res = { kind: kind, id: String(id), fresh: fresh, xp: fresh ? xp : 0, score: all[key].score };
        emit('progress', res);
        return res;
      },
      isDone: function (kind, id) { return !!read('progress', {})[kind + ':' + id]; },
      get: function (kind, id) { return read('progress', {})[kind + ':' + id] || null; },
      list: function (kind) { var all = read('progress', {}); return Object.keys(all).map(function (k) { return all[k]; }).filter(function (r) { return !kind || r.kind === kind; }); }
    };

    function xpOn(day) { return progress.list().reduce(function (s, r) { return s + (r.date === day ? r.xp : 0); }, 0); }
    function activeDays() { var m = {}; progress.list().forEach(function (r) { m[r.date] = 1; }); return m; }
    function xpToday() { return xpOn(today()); }
    function xpTotal() { return baseXp + progress.list().reduce(function (s, r) { return s + r.xp; }, 0); }
    function dailyGoalMet() { return !!activeDays()[today()]; }
    // Chuỗi: số ngày liên tiếp có làm ít nhất 1 mục, tính lùi từ hôm nay (hôm nay chưa làm thì tính từ hôm qua).
    // Chuỗi gốc của người dùng mẫu: baseStreak ngày kết thúc ở ngày trước ngày gốc.
    function streak() {
      var act = activeDays(), d = toDays(today()), n = 0, b0 = toDays(baseDay);
      if (!act[fromDays(d)]) d -= 1;
      for (; ; d -= 1) {
        var hit = act[fromDays(d)] || (d < b0 && d >= b0 - baseStreak);
        if (!hit) break;
        n += 1;
      }
      return n;
    }

    // ── Ôn lặp lại (Leitner 5 hộp): { wordId: { box, due, seen } } ──
    var srs = {
      schedule: function (wordId, grade) {          // grade: true/'good'/'easy' = đúng; false/'again'/'bad' = sai
        var all = read('srs', {}), c = all[wordId] || { box: 1, seen: 0 };   // từ mới nằm ở hộp 1
        var ok = grade === true || grade === 'good' || grade === 'easy' || grade === 'right';
        c.box = ok ? Math.min(5, (c.box || 1) + 1) : 1;
        c.seen = (c.seen || 0) + 1;
        c.due = fromDays(toDays(today()) + INTERVALS[c.box - 1]);
        all[wordId] = c; write('srs', all);
        emit('progress', { type: 'srs', id: wordId });
        return c;
      },
      get: function (wordId) { return read('srs', {})[wordId] || null; },
      due: function (limit) {                        // từ tới hạn (due ≤ hôm nay), hộp thấp và quá hạn lâu trước
        var all = read('srs', {}), t = today();
        var out = Object.keys(all).filter(function (id) { return all[id].due <= t; })
          .sort(function (a, b) { return all[a].due < all[b].due ? -1 : all[a].due > all[b].due ? 1 : all[a].box - all[b].box || (a < b ? -1 : 1); })
          .map(function (id) { return { id: id, box: all[id].box, due: all[id].due }; });
        return limit ? out.slice(0, limit) : out;
      },
      count: function () { return Object.keys(read('srs', {})).length; }
    };

    // ── Điểm ──
    var score = {
      band: function (kind, raw, total) {
        if (kind === 'writing' || kind === 'speaking') {      // band 1 task / 1 lượt Nói: raw = mảng 4 tiêu chí (hoặc số), làm tròn 0.5
          var a = Array.isArray(raw) ? raw : [raw];
          return round05(a.reduce(function (s, x) { return s + x; }, 0) / a.length);
        }
        var tb = BANDS[kind]; if (!tb) throw new Error('score.band: kind lạ ' + kind);
        var r = total && total !== 40 ? Math.round(raw / total * 40) : raw;   // đề không đủ 40 câu: quy về thang 40
        r = Math.max(0, Math.min(40, r));
        for (var i = 0; i < tb.length; i++) if (r >= tb[i][0]) return tb[i][1];
        return 0;
      },
      // Band Viết cả đề như web (writingTestBand): Task 2 tính gấp đôi, làm tròn 0.5
      writingTest: function (t1, t2) { return round05((t1 + 2 * t2) / 3 + 1e-9); },
      overall: function (parts) {                              // trung bình 4 kỹ năng, làm tròn 0.5 (xuống nếu .25)
        var a = parts.filter(function (x) { return x != null; }); if (!a.length) return null;
        return round05(a.reduce(function (s, x) { return s + x; }, 0) / a.length + 1e-9);
      }
    };

    // ── Đồng hồ: tạm dừng khi tab ẩn hoặc gọi pause(); stop() để huỷ ──
    var timers = [];
    var timer = {
      start: function (seconds, onTick, onEnd) {
        var left = seconds, paused = false, id = null, h = {};
        function tick() { if (paused) return; left -= 1; if (onTick) onTick(left); if (left <= 0) { h.stop(); if (onEnd) onEnd(); } }
        h.pause = function () { paused = true; }; h.resume = function () { paused = false; };
        h.stop = function () { if (id != null) clearInterval(id); id = null; timers = timers.filter(function (x) { return x !== h; }); };
        h.left = function () { return left; };
        id = setInterval(tick, 1000); timers.push(h);
        if (onTick) onTick(left);
        return h;
      },
      stopAll: function () { timers.slice().forEach(function (h) { h.stop(); }); },
      pauseAll: function () { timers.forEach(function (h) { h.pause(); }); },
      resumeAll: function () { timers.forEach(function (h) { h.resume(); }); }
    };

    // ── Nhận xét AI giả lập: cùng bài → cùng nhận xét (băm văn bản), trễ 1.5 s, không gọi mạng ──
    var FB = {
      writing: {
        strengths: ['Bài có bố cục rõ: mở bài, thân bài và kết luận tách nhau.', 'Ý chính được nêu thẳng ở đầu mỗi đoạn.', 'Từ nối giữa các ý dùng tự nhiên, không lạm dụng.', 'Có ví dụ cụ thể để làm rõ lập luận.', 'Phần mô tả số liệu chọn đúng các điểm nổi bật.'],
        fixes: ['Một số câu dài thiếu chủ ngữ rõ ràng; tách thành hai câu ngắn.', 'Lặp lại một từ nhiều lần; thử dùng từ đồng nghĩa hoặc đại từ.', 'Thiếu mạo từ (a/an/the) ở vài chỗ, nhất là trước danh từ đếm được số ít.', 'Đoạn kết nên nhắc lại quan điểm thay vì thêm ý mới.', 'Chưa so sánh các số liệu với nhau; thêm một câu so sánh.'],
        tips: ['Mỗi đoạn thân bài: ý chính → giải thích → ví dụ.', 'Đọc lại và gạch dưới các câu quá 30 từ.', 'Kiểm tra thì động từ khớp với mốc thời gian trong đề.']
      },
      speaking: {
        strengths: ['Trả lời trực tiếp câu hỏi rồi mới mở rộng.', 'Phát âm rõ, nhịp nói đều.', 'Dùng được vài cụm từ tự nhiên thay vì câu sách vở.', 'Có kể ví dụ cá nhân nên câu trả lời sinh động.'],
        fixes: ['Ngập ngừng nhiều ở giữa câu; dùng cụm nối như "Well, I would say…" để câu giờ.', 'Câu trả lời Part 1 hơi ngắn; thêm một lý do hoặc ví dụ.', 'Một vài động từ chưa chia đúng ngôi thứ ba số ít.', 'Từ vựng còn lặp (good, very); thay bằng từ cụ thể hơn.'],
        tips: ['Công thức 3 bước: trả lời – lý do – ví dụ.', 'Ghi âm lại và nghe, đánh dấu chỗ ngắt dài hơn 2 giây.']
      }
    };
    function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
    function pick(arr, h, n) { var out = [], i = h % arr.length; while (out.length < n) { out.push(arr[i % arr.length]); i += 2; } return out; }
    function feedbackSync(kind, text) {
      var bank = FB[kind] || FB.writing, h = hash(kind + '|' + text);
      var base = 5 + (h % 5) * 0.5;                              // 5.0 – 7.0
      var words = String(text).trim().split(/\s+/).filter(Boolean).length;
      var adj = words >= (kind === 'speaking' ? 40 : 250) ? 0.5 : words < (kind === 'speaking' ? 15 : 120) ? -0.5 : 0;
      var crit = [0, 1, 2, 3].map(function (i) { return Math.max(4, Math.min(8, base + adj + (((h >>> (i * 3)) % 3) - 1) * 0.5)); });
      return { kind: kind, words: words, criteria: crit, band: score.band(kind, crit), strengths: pick(bank.strengths, h, 2), fixes: pick(bank.fixes, h >>> 4, 2), tips: pick(bank.tips, h >>> 8, 1) };
    }
    var ai = {
      feedbackSync: feedbackSync,
      feedback: function (kind, text) { return new Promise(function (res) { setTimeout(function () { res(feedbackSync(kind, text)); }, opt.aiDelay == null ? 1500 : opt.aiDelay); }); }
    };

    function resetCache() { /* trạng thái nằm hết trong storage; chỉ cần dừng đồng hồ */ timer.stopAll(); }

    return { today: today, nextDay: nextDay, on: on, emit: emit, progress: progress, xpToday: xpToday, xpTotal: xpTotal, dailyGoalMet: dailyGoalMet,
      streak: streak, srs: srs, score: score, timer: timer, ai: ai, reset: resetCache, DAILY_XP_GOAL: DAILY_XP_GOAL, INTERVALS: INTERVALS };
  }

  var api = { create: create, toDays: toDays, fromDays: fromDays };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.EP = root.EP || {}; root.EP.Engine = api; }
})(typeof window !== 'undefined' ? window : globalThis);
