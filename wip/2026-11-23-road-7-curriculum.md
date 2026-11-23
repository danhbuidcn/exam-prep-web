# Lộ trình 0 → 7.0 theo từng ngày (nội dung)

Nhánh: content/vocab-full
Phụ thuộc: 2026-11-23-vocab-full-scope.md
Model: opus — thiết kế giáo trình từng ngày, các worker mockup/code làm theo

## Input
Owner (2026-11-23): "lên lộ trình đạt 7.0, viết rõ ràng từng step từ begin, mỗi ngày cần hoàn thành những gì. Giao diện tối giản, dễ thao tác." Owner giao tự làm, không hỏi lại.

## Context
- Nghiên cứu có sẵn: [ielts-0-to-7-roadmaps.md](../docs/specs/sprint-5/research/ielts-0-to-7-roadmaps.md); quyết định đường học ([decisions.md](../docs/decisions.md): 1 chặng = 1 chủ đề = 10 bước, mỗi bước = việc 1 ngày; xong 1 mục/ngày là đạt; tầng Tiền IELTS · Nền tảng · Định dạng · Chính xác; kiểm tra mốc 3 điều kiện); spec [F11](../docs/specs/sprint-5/F11-road.md), [F6](../docs/specs/sprint-5/F6-weekly-plan.md).
- Nội dung có để gắn vào từng ngày: nhóm từ (plan-v2 + plan-v3 do [scope](2026-11-23-vocab-full-scope.md) lập, theo slug), gốc từ, ngữ pháp (`content/seed/grammar/tiers.json`), phát âm F8, chính tả (30 bài), Đọc/Nghe (5 đề), Viết/Nói (đề + Impromptu), đề thi thử.
- Yêu cầu của owner = **người học mở app là biết hôm nay làm gì**; không phải tự chọn. Mỗi ngày: danh sách ≤ 3 mục, ghi số phút, tổng ≤ phút/ngày học đã chọn (mặc định 45); mục đầu tiên là việc bắt buộc của ngày ("xong 1 mục là đạt chuỗi"), mục còn lại là bổ sung.
- Số ngày (đề xuất Claude): **bản chuẩn 0 → 7.0 = 360 ngày** (12 tháng, 6 ngày học/tuần + 1 ngày ôn/kiểm tra), thay vì 460 bước cũ; người có ngày thi gần hơn chọn "nhanh" = bỏ tầng đã đạt theo bài đầu vào, không nén mục. Chốt số cuối trong Kết quả cùng lý do, rồi cập nhật F11 nếu đổi số chặng/bước.

## Plan
- [x] Đọc nghiên cứu + F11 + F6; chốt cấu trúc: tầng → chặng → bước (= ngày) → mục; số chặng, số ngày mỗi tầng, mốc kiểm tra (tuần/chặng/tầng); ghi vào `docs/specs/sprint-5/F11-road.md` (mục "Nội dung theo tầng": thay bảng cũ)
  - Kết quả: 36 chặng × 10 bước = 360 ngày + 4 ngày Kiểm tra mốc = 364 ngày. Tiền IELTS 1–4 (Phát âm F8 chặng 0–3 = 32 bước = đúng 32 ngày học; 28 bài ngữ pháp A1–A2) · Nền tảng 5–14 (10 chủ đề ngữ pháp) · Định dạng 15–26 (12 dạng đề chính; gộp 4 dạng nhỏ, bỏ 2 chặng trộn) · Chính xác 27–36. Mốc sau chặng 14, 26, 31, 36. Ngày ≤ 3 mục ~45 phút, mục 1 bắt buộc (mở bước sau + chuỗi ngày). Đã ghi F11 (mục tiêu, bảng Nội dung theo tầng, tiêu đề Kiểm tra mốc) + link F6.
  - Tinh chỉnh bước sau: nguồn nội dung đọc chung qua `content/road/sources.mjs` (nhóm từ plan-v2 + plan-v3, thay phần `cov-N` bằng file chia lại `cov-N-groups.*` nếu có); `curriculum.json` sinh bằng `content/road/build.mjs` (chạy lại được khi cov-3..5 chia lại nhóm); danh sách bước F8 lấy từ mockup vào `content/road/pronunciation-steps.json`; số từ của Kiểm tra mốc chốt theo số từ đường học dạy thật (bước 2).
- [x] Viết `content/road/curriculum.json`: mỗi ngày `{day, tier, unit, step, title_vi, goal_vi, items:[{kind, ref, minutes}], required:true|false}`; `ref` là id/slug có thật (nhóm từ, chủ điểm ngữ pháp, đề, bài chính tả, đề Viết/Nói, bài phát âm); ngày ôn lặp từ theo hộp Leitner (ôn từ đã học 1/3/7/16 ngày trước)
  - Kết quả: sinh bằng [build.mjs](../content/road/build.mjs) từ [sources.mjs](../content/road/sources.mjs) → [curriculum.json](../content/road/curriculum.json): 364 ngày, 36 chặng, 512 nhóm từ = 3.835 từ, 44–50 phút/ngày (trừ 4 ngày thi thử 165 phút). `required` đặt trên từng mục (mục 1 = true). Mục `vocab_new` có `review` = nhóm học 1/3/7/16 ngày trước; Ôn tập (bước 9) ôn cả nhóm của chặng, Kiểm tra (bước 10) ôn nhóm chặng trước. `ref` có namespace (`group:`, `grammar:tầng/chủ-điểm#bài`, `pron:s0-1`, `dictation:`, `test:file#nhóm-câu|#sN`, `qtype:`, `writing:wN#task1`, `speaking:`, `graded:listening/A2`, `mistakes:`, `check:unit-N`, `milestone:N`). Thêm [pronunciation-steps.json](../content/road/pronunciation-steps.json) (60 bước F8, id `s<chặng>-<số>`). Số từ mốc ghi vào F11.
- [x] Tiêu đề từng ngày bằng tiếng Việt đơn giản (vd. "Ngày 1 · Nghe âm /iː/ và /ɪ/"), mục tiêu 1 dòng; không chữ kỹ thuật
  - Kết quả: tiêu đề = "Ngày N · " + tên mục bắt buộc (vd. "Ngày 1 · Phát âm: Chữ và âm", "Ngày 145 · Luyện Nghe · Điền ghi chú, phiếu: Urban beekeeping"); mục tiêu lấy từ `focus` của bài ngữ pháp (câu đầu, bỏ ngoặc), `goal_vi` của bước F8 (tự viết 60 dòng), hoặc mẫu theo loại việc. Không còn "IPA"/"Schwa"/slug tiếng Anh; nhóm chưa viết hiện "gốc -fort- (mạnh)" hoặc 3 từ đầu.
- [x] Viết `content/road/validate.mjs`: mọi `ref` tồn tại (bao gồm slug trong plan-v3), mỗi ngày tổng phút ≤ 45 (±5), không ngày nào không có mục bắt buộc, mỗi kỹ năng (Đọc/Nghe/Viết/Nói) xuất hiện đều từ tầng Định dạng, từ mới không dạy trước từ nền tảng của nó; chạy xanh
  - Kết quả: [validate.mjs](../content/road/validate.mjs) → `364 days · 36 units · 512 word groups · 3835 words · 0 errors · 16 warnings` (16 cảnh báo = chủ điểm ngữ pháp chưa có bài, xem Kết quả). Kiểm thêm: loại việc chỉ trỏ đúng loại nội dung, đề Nghe/Đọc đúng kỹ năng, nhóm không dạy 2 lần, không ôn nhóm chưa học, cấu trúc 10 bước/chặng (+ bước 11 ở chặng mốc). Mỗi chặng từ Định dạng: mỗi kỹ năng ≥ 2 mục. `node --test content/road/*.test.mjs` 9/9 xanh (mỗi luật có 1 test cố tình làm sai dữ liệu thật).
- [x] Sinh bản đọc được `docs/specs/sprint-5/road-7-0-by-day.md` (bảng Ngày · Việc phải xong · Phút; gộp theo tuần/chặng) để owner đọc; commit
  - Kết quả: [render.mjs](../content/road/render.mjs) → [road-7-0-by-day.md](../docs/specs/sprint-5/road-7-0-by-day.md) (593 dòng): tổng quan tầng + mốc, mục "Nội dung còn thiếu", rồi 36 bảng theo chặng (Ngày · Việc phải xong · Bổ sung · Phút).

## Kết quả

### Đã làm
- Đường 0 → 7.0 = **364 ngày**: 36 chặng × 10 bước + 4 ngày Kiểm tra mốc. Mỗi ngày ≤ 3 mục, 44–50 phút; mục 1 bắt buộc. Dữ liệu [curriculum.json](../content/road/curriculum.json), bản đọc [road-7-0-by-day.md](../docs/specs/sprint-5/road-7-0-by-day.md), cấu trúc trong [F11](../docs/specs/sprint-5/F11-road.md#nội-dung-theo-tầng) (thêm mục "Cần sửa code 2026-11-23").
- Công cụ chạy lại được: `node content/road/build.mjs && node content/road/render.mjs && node content/road/validate.mjs`; test `node --test content/road/*.test.mjs` (9/9).

### Quyết định tự chọn
- **36 chặng thay 46**: 360 ngày học như đề xuất; giữ "1 chặng = 10 bước" của owner (8 học + Ôn tập + Kiểm tra ≈ tỉ lệ 6 học + 1 ôn/tuần). Tiền IELTS 4 chặng vì Phát âm F8 chặng 0–3 có đúng 32 bước = 32 ngày học, cộng đủ 28 bài ngữ pháp A1–A2. Định dạng 12 chặng: gộp 4 dạng nhỏ (Nghe hoàn thành câu + bảng; Đọc bảng/sơ đồ + trả lời ngắn), bỏ 2 chặng trộn (Ôn tập/Kiểm tra mỗi chặng đã trộn). Kiểm tra mốc giữ là nút thứ 11 (1 ngày thi thử 165 phút, không theo luật 45 phút) → 364 ngày.
- **Mục bắt buộc mở Bước sau** (thay "xong hết mục"): theo yêu cầu "xong 1 mục là đạt chuỗi", mục bổ sung không khoá. Mục bắt buộc xoay vòng qua mọi kỹ năng nên bỏ mục bổ sung vẫn học đủ 4 kỹ năng.
- **Số từ mốc hạ** 2.500/4.000/5.000/6.000 → 1.100/2.300/2.700/3.100 (85% số từ đã dạy tới 10 ngày trước mốc). 45 phút/ngày chỉ đủ 1–2 nhóm từ/ngày = 512/1.042 nhóm (3.835/7.588 từ). Nguồn nghiên cứu tính cả ~1.300 từ A1 và từ chức năng không có thẻ trong app → tổng ≈ 5.100 từ, vẫn khớp mức "5.000–6.000 cho 6.5". Nhóm được chọn theo giá trị: nhóm lõi plan-v2/pilot, gốc từ (owner: kiểu nhóm chính), từ nối, cụm động từ, mật độ từ AWL/đề thật.
- **Từ gốc trước từ phái sinh**: luật 1 tiền tố/hậu tố (`basesOf`); nhóm chứa từ phái sinh đợi nhóm chứa từ gốc (người mới giữ cấp A2). 2 cặp nhóm cần nhau (`a2-society-crime` ↔ `b1-society-legal-terms`, `b1-health-hospital` ↔ `c1-general-root-oper-all`) dạy cùng ngày.
- Bài chưa có (ngữ pháp 0 bài, nghe/đọc theo cấp, dạng đề hết câu) vẫn trỏ tới id thật ở mức chủ điểm/mức/dạng; app chọn bài khi có. Liệt kê ở mục "Nội dung còn thiếu" của bản đọc.

### Còn lại
- **Nội dung thiếu** (số liệu trong bản đọc): 16 chủ điểm ngữ pháp chưa có bài (35 ngày), nghe/đọc theo cấp chưa có bài (24 ngày), 12 bài học dạng đề + ngân hàng câu (37 ngày), 60 bước F8, Viết Task 2 chỉ 9 đề cho 42 lần (dùng lại ~4,7 lần), Task 1 7 đề cho 22 lần, 5 đề Nghe/Đọc cho 103 lần dùng.
- **Rủi ro giờ học**: 364 ngày × 45 phút ≈ 270 giờ, nghiên cứu nói 7.0 cần ~700–800 giờ từ số 0. 45 phút là mức tối thiểu; người học cần thêm tab Từ vựng/luyện tự do, hoặc app thêm mục khi chọn > 45 phút/ngày (chưa làm).
- **Chạy lại khi nội dung đổi**: worker chia lại `cov-3..5` đổi slug → `validate.mjs` báo lỗi ref → chạy lại build + render, cập nhật bảng số từ mốc trong F11.
- **Code** (worker sau): `curriculum.ts` đọc `curriculum.json`, luật mục bắt buộc, các việc mới (xem F11 "Cần sửa code 2026-11-23"). Mockup đường học/danh sách tuần vẫn vẽ 46 chặng.
- Test có sẵn `check-plan.test.mjs` "plan-v3 reuses no word of plan-v2 or of a written group" đỏ do nhóm gốc đã viết của worker roots (không phải thay đổi này).
