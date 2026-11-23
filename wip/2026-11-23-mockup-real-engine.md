# Mockup thật (1/5): bộ máy dùng chung + dữ liệu thật Từ vựng

Nhánh: mockup/real
Tài khoản: personal

## Input
Owner (2026-11-23): "hoàn thiện mock up giống hệt giao diện thao tác người dùng thật và có dữ liệu thật; giao cho cả 2 account personal và miichi".

## Context
- Mockup hiện tại ([demo](../docs/specs/design/demo/index.html), 413 màn) vẽ đủ màn nhưng dữ liệu là mẫu nhỏ viết tay và nhiều nút chỉ đổi giao diện. Mục tiêu đợt này: bấm như app thật (làm bài → chấm → điểm → XP/chuỗi → mở Bước tiếp, ôn lặp lại theo lịch) trên nội dung thật có trong repo (`content/`).
- Vẫn là demo tĩnh mở bằng `file://`, không server, không Supabase, không gọi AI thật. Lưu trạng thái ở `localStorage` (`ep-demo:*`), "Đặt lại dữ liệu mẫu" xoá hết. Không đổi giao diện đã chốt (3 cỡ × sáng/tối); chỉ đổi dữ liệu và hành vi.
- Luật cấu trúc: [design/README.md](../docs/specs/design/README.md). `app.js`, `base.css`, `data.js`, `ui.js` chỉ worker này được sửa (người điều phối).
- Làm xong bước này, 2 plan 3 và 4 mới chạy (chúng dùng API dưới đây). Plan 2 (dữ liệu thật phần còn lại, tài khoản miichi) chạy song song với plan này.

## Hợp đồng chung (mọi plan đợt này bám theo)
- **Dữ liệu thật** nằm ở `docs/specs/design/demo/data/<tên>.js`, mỗi file gán `window.REAL.<tên> = …`; sinh bằng `tools/build-demo-data.mjs <tên>` (đọc `content/`, không viết tay). Mỗi file ≤ 3 MB. Nạp lười: `A.loadData('<tên>')` → Promise (chèn thẻ `<script>`, chạy được qua `file://`). Tên: `vocab`, `grammar`, `tests`, `dictation`, `writing`, `speaking`.
- **Bộ máy** `A.engine` (file mới `js/engine.js`):
  - `progress.done(kind, id, {score, xp})` · `progress.isDone(kind, id)` · `progress.list(kind)`: lưu bền; mỗi lần `done` phát sự kiện `EP.on('progress', fn)` để Đường học, Tổng quan, thanh XP/chuỗi vẽ lại.
  - `streak()` · `xpToday()` · `dailyGoalMet()`: tính từ `progress` theo `DATA.TODAY`; nút dev "Sang ngày mai" (ô công cụ trên cùng) tăng `TODAY` 1 ngày để thử chuỗi và ôn tới hạn.
  - `srs.schedule(wordId, grade)` · `srs.due(limit)`: hộp Leitner 1–5, khoảng 0/1/3/7/16 ngày; sai → về hộp 1.
  - `score.band(kind, raw, total)`: bảng quy đổi điểm thô → band IELTS Đọc/Nghe (bảng công khai Academic), Viết/Nói trung bình 4 tiêu chí làm tròn 0.5.
  - `timer.start(seconds, onTick, onEnd)`: đồng hồ thật, tạm dừng khi rời màn.
  - `ai.feedback(kind, text)`: nhận xét **xác định theo bài** (cùng bài → cùng nhận xét): chọn từ kho nhận xét mẫu thật trong `content/seed/writing|speaking`, có độ trễ 1.5 s và trạng thái đang chấm; không gọi mạng.
- **Ranh giới file:** mỗi worker chỉ sửa `js/screens/<module>.js`, `css/<module>.css`, `data/<tên>.js` của mục mình; thiếu API chung → ghi vào Kết quả, không tự sửa `engine.js`.

## Plan
- [ ] Viết `js/engine.js` + nối vào `app.js` (nạp, `EP.on`, nút "Sang ngày mai", "Đặt lại"); test đơn vị `tools/engine.test.mjs` (Leitner, quy đổi band, streak qua nửa đêm, `done` hai lần không cộng XP hai lần)
- [ ] `tools/build-demo-data.mjs vocab`: gom nhóm từ + mục từ + gốc từ + collocation thật từ `content/seed/vocab` và `content/vocab` (a2, b1a, b1b, b2) → `data/vocab.js`; kiểm: mọi nhóm có đoạn ngữ cảnh, mọi từ có nghĩa VI; đếm số nhóm/từ ghi vào Kết quả
- [ ] Thanh XP/chuỗi và vòng "mục tiêu hôm nay" ở khung app đọc từ `engine` (thay số cứng)
- [ ] `tools/mockup-shots.mjs` vẫn xanh (0 tràn ngang, 0 lỗi console); commit từng bước, chỉ tiêu đề
## Kết quả
