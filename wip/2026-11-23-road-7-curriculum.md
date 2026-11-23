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
- [ ] Viết `content/road/curriculum.json`: mỗi ngày `{day, tier, unit, step, title_vi, goal_vi, items:[{kind, ref, minutes}], required:true|false}`; `ref` là id/slug có thật (nhóm từ, chủ điểm ngữ pháp, đề, bài chính tả, đề Viết/Nói, bài phát âm); ngày ôn lặp từ theo hộp Leitner (ôn từ đã học 1/3/7/16 ngày trước)
- [ ] Tiêu đề từng ngày bằng tiếng Việt đơn giản (vd. "Ngày 1 · Nghe âm /iː/ và /ɪ/"), mục tiêu 1 dòng; không chữ kỹ thuật
- [ ] Viết `content/road/validate.mjs`: mọi `ref` tồn tại (bao gồm slug trong plan-v3), mỗi ngày tổng phút ≤ 45 (±5), không ngày nào không có mục bắt buộc, mỗi kỹ năng (Đọc/Nghe/Viết/Nói) xuất hiện đều từ tầng Định dạng, từ mới không dạy trước từ nền tảng của nó; chạy xanh
- [ ] Sinh bản đọc được `docs/specs/sprint-5/road-7-0-by-day.md` (bảng Ngày · Việc phải xong · Phút; gộp theo tuần/chặng) để owner đọc; commit
## Kết quả
