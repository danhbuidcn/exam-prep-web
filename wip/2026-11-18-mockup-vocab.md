# Mockup Từ vựng mới: giải thích nghĩa + học theo nhóm

Nhánh: mockup/full
Phụ thuộc: 2026-11-18-mockup-foundation.md, 2026-11-18-vocab-reel-research.md

## Input
Owner 2026-11-18: "màn từ vựng chưa được. tôi muốn bạn giải thích nghĩa của từ, học theo nhóm từ để dễ nhớ chứ không chỉ học 1 từ." Ý tưởng: `docs/specs/sprint-3/research/vocab-reel.md`. Spec: [F9](../docs/specs/sprint-3/F9-word-groups.md), quyết định 2026-11-15.

Owner 2026-11-18 bổ sung (ảnh [root-pend-example.png](../docs/specs/sprint-3/research/root-pend-example.png)): "ảnh vd cho việc học từ theo nhóm. bạn có thể tham khảo. giải thích ý nghĩa để hiểu từ thay vì chỉ cho nghĩa của từ".
- Ảnh: gốc **-pend-/-pens-** (treo, cân, trả) ở giữa, bảng 14 từ cùng gốc (pending, pendant, pendulum, suspend, suspension, depend, expend, expense, expenditure, expensive, pensive, compensate, compensation, dispense); phần gốc tô cam, tiền tố/hậu tố tô xanh.
- Áp dụng: kiểu nhóm **gốc từ** là kiểu chính, làm nhóm mẫu đầu tiên = -pend-/-pens-. Mỗi từ tách màu gốc / tiền tố / hậu tố, giải thích **vì sao** ra nghĩa đó từ các phần ghép (vd. sus- "dưới" + pend "treo" → suspend = treo lơ lửng → tạm hoãn; ex- "ra" + pend "cân (tiền)" → expend = chi ra; pend "cân nhắc" → pensive = trầm ngâm), rồi mới tới nghĩa EN/VI và ví dụ. Có màn tổng quan gốc (gốc to ở giữa + lưới từ) và tab/bộ lọc "Gốc từ" để xem các gốc. Nghĩa gốc do Claude tự viết, ghi rõ khi nguồn gốc chỉ là mẹo nhớ (không chắc từ nguyên).

## Plan
- [ ] Đọc F9 (đã bổ sung từ nghiên cứu video), F1–F3 S3, demo Từ vựng cũ sprint-3; dữ liệu mẫu: lô thử 10 nhóm trong `.worktrees/vocab-groups` (`content/`), chỉ đọc
- [ ] Chỉ sửa `js/screens/s3-vocab.js` + `css/s3-vocab.css` + `docs/specs/design/screens/s3-vocab.md`
- [ ] Trang Từ vựng: Nhóm từ (bản đồ nhóm theo cấp/chủ đề, tiến độ), Ôn tập, Từ của tôi, Thư viện
- [ ] Phiên học nhóm: đọc đoạn văn ngữ cảnh → thẻ mục từ (giải thích nghĩa EN đơn giản + tiếng Việt, mẫu câu, ví dụ, collocation, họ từ, gốc/tiền tố, mẹo nhớ, lỗi hay gặp) → bảng phân biệt → 5 kiểu luyện → viết câu → xong nhóm
- [ ] Các kiểu nhóm (chủ đề, họ từ, gốc/tiền tố, collocation, đồng nghĩa) — mỗi kiểu ≥ 1 nhóm mẫu với cách trình bày riêng (sơ đồ nhóm) theo ý tưởng từ video
- [ ] Ôn bằng câu ngữ cảnh (Nhận diện, Vận dụng) + mục từ thu gọn sau mỗi câu; mục từ đầy đủ trong Thư viện
- [ ] Nối: nút "Học nhóm từ" trên Đường học vào phiên nhóm, xong quay về
- [ ] screens.md + ảnh 3 cỡ × sáng/tối; sửa F9 nếu mockup lộ ra chi tiết mới; commit

## Kết quả
