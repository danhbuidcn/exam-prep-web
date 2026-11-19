# Plan tổng: học IELTS theo Đường học (F11) + Từ vựng nhóm (F9) + Viết/Nói (S4)

## Input
Owner 2026-11-15:
- "thiết kế full hết chức năng để tôi có thể bắt đầu học IELTS sớm nhất… chỉ quan tâm tab lộ trình (kiểu road, giống game candy)… chỉ cần click và đi theo đúng road."
- "học từ vựng phải giải thích rõ ràng như oxford dictionary, và học theo nhóm, đừng chỉ cho tôi học từ : nghĩa."
- "1. lên plan 2. làm mock up, tài liệu 3. coding. đi theo đúng format trên."

## Output
- PROD: mở app → Đường học; bấm nút sáng → vào đúng bài → xong tự quay về.
- Từ vựng: mục từ kiểu từ điển, học theo nhóm 6–8 từ, ôn bằng ngữ cảnh; ~400 nhóm A2–B2.
- Viết/Nói chấm AI, nằm trên đường.

## Context
- S5 (kế hoạch tuần, tự đánh dấu xong) đã code + kiểm tra xong trên nhánh `worker/ep-auto-s5-dashboard-roadmap` (e4fc477), chưa merge.
- S4 đã có spec + mockup (`sprint-4/design/demo`) → đang code (worker personal, nhánh `worker/ep-auto-s4-writing-speaking`).
- F11, F9 mới có spec, chưa mockup → worker F11 đã dừng trước khi code. Lô thử nội dung F9 (10 nhóm) vẫn chạy: là dữ liệu mẫu cho mockup, không có giao diện.
- Hạn mức: miichi 86% (reset 23:00), personal 32% (reset 01:40). acc2/acc3 hỏng.

## Plan

### Giai đoạn 1 — Plan
- [x] Plan này + spec [F11](../docs/specs/sprint-5/F11-road.md), [F9](../docs/specs/sprint-3/F9-word-groups.md)

### Giai đoạn 2 — Mockup + tài liệu
- [x] Mockup bấm được F11 ở `sprint-5/design/demo` (3 loại máy, sáng/tối) + `sprint-5/design/screens.md`: đường người mới (nút Kiểm tra đầu vào), giữa ngày, xong hết hôm nay, có ngày bỏ lỡ, thẻ việc + Bỏ qua, nút khoá rung, hiệu ứng vừa xong, máy tính có cột phải, danh sách tuần `/ielts/plan/week`
  - Kết quả: [demo](../docs/specs/sprint-5/design/demo/index.html) 15 màn (vòng Bắt đầu → làm bài → Về Lộ trình bấm được) · [screens.md](../docs/specs/sprint-5/design/screens.md) · 90 ảnh `screenshots/road-*` · check-tokens OK · F11 bổ sung chi tiết lộ ra từ mockup.
- [ ] Mockup F9 thêm vào `sprint-3/design/demo` + `screens.md`: tab Nhóm từ, đọc đoạn văn, thẻ mục từ, bảng phân biệt, 5 kiểu luyện, viết câu, xong nhóm, ôn bằng câu ngữ cảnh, mục từ trong Thư viện (dữ liệu từ lô thử)
- [ ] Ảnh chụp 3 cỡ × sáng/tối; `tools/check-tokens.sh` sạch
- [ ] Leader review mockup + sửa spec cho khớp → báo owner xem

### Giai đoạn 3 — Code (theo mockup đã chốt)
- [ ] F11: core + API + web + `?from=road` ở màn làm bài + e2e (nhánh S5)
- [ ] F9: màn học nhóm + ôn ngữ cảnh + tab Nhóm từ + e2e (nhánh `worker/ep-auto-vocab-groups`)
- [ ] F9 nội dung: sinh ~400 nhóm theo lô song song, kiểm tra tự động
- [ ] S4: hoàn tất code (đang chạy)
- [ ] Review riêng từng nhánh; sửa Critical/Important
- [ ] Merge vào main theo thứ tự S5+F11 → S4 → F9; nối W/S + `vocab_new` (nhóm) vào đường
- [ ] Release PROD theo `docs/release.md` (web + migration + seed content cloud; không APK)

## Kết quả
