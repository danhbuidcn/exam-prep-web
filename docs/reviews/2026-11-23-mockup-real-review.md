# Review chéo: mockup chạy bằng dữ liệu thật (nhánh `mockup/real`)

Ngày 2026-11-23 · người review: worker `ep-mockup-real-verify` (tài khoản miichi; plan 3 do personal làm, plan 4 do miichi). Phạm vi: demo `docs/specs/design/demo` sau plan 1–4 (bộ máy `engine.js`, dữ liệu `data/*.js`, các màn chạy thật).

## Kết luận

**Không có lỗi Critical hay Major.** Một "ngày học" chạy trọn vẹn không gãy; 477 màn × 3 cỡ × sáng/tối không tràn ngang, không lỗi console; số liệu trên màn khớp `content/`; bảng đổi band đúng. Còn 7 lỗi Minor (bên dưới), không sửa theo luật của plan (chỉ sửa Critical/Major); riêng 6 link tài liệu hỏng đã sửa vì tồn đọng từ plan 2.

## Đã kiểm

| Việc | Cách | Kết quả |
|---|---|---|
| Ngày học trọn vẹn | [demo-flow-day.mjs](../../tools/demo-flow-day.mjs): khảo sát → Đường học → nhóm từ → Ngữ pháp → Đọc (đề thật, 39/40 → band 9.0) → Chính tả → Viết (chấm 1.5 s) → Tổng quan → "Sang ngày mai" | xanh, 0 lỗi console; XP hôm nay 205, đạt mục tiêu ngày; từ vào lịch ôn |
| 3 cỡ × sáng/tối, mọi màn | `tools/mockup-shots.mjs` toàn bộ: 477 màn × 6 = 2862 ảnh | `mockup-shots: OK` (0 tràn ngang, 0 lỗi console/pageerror) |
| Token màu | `tools/check-tokens.sh` | OK |
| Vùng bấm ≥ 44 px (390 px) | [mockup-audit.mjs](../../tools/mockup-audit.mjs) | xem M1 |
| Dữ liệu dài | tên 36 ký tự có dấu, nhóm từ dài, "từ" dài nhất (`telecommunications`), đề Viết/Đọc thật; 8 màn × 2 cỡ × sáng/tối | 0 tràn ngang, chữ xuống dòng đúng |
| Số liệu | so với `content/seed/` | khớp (bảng dưới) |
| Test đơn vị engine, dữ liệu, link tài liệu | `engine.test.mjs`, `demo-data-check.mjs`, `check-doc-links.mjs` | 9/9 · OK · OK (sau khi sửa 6 link) |

### Đối chiếu số liệu (màn = content)

| Mục | Trên màn | Trong `content/` / `data/` |
|---|---|---|
| Nhóm từ | "165 nhóm (A2 55 · B1 106 · B2 4)" | 165 slug duy nhất; A2 55 · B1 106 · B2 4 |
| Mục từ | "1277 mục từ" (thư viện), "tổng 1277 từ" | 1277 dòng entries, 1277 duy nhất |
| Ngữ pháp | "0/55 bài", 12 chủ điểm · 28 bài (A1–A2) | 28 + 25 + 1 + 1 = 55 bài; 4 tầng |
| Chính tả | 30 thẻ | 30 file `content/seed/dictation` |
| Đề Đọc | Academic 2, General 2 (hub) | 3 file reading (2 Academic, 1 General) |
| Đề Nghe | 2 | 2 file listening |
| Viết | 7 Academic + 2 General = 9 | `writing/tests.json` 9 đề |
| Nói | 6 | `speaking/tests.json` 6 đề |

Band: Academic Reading, Listening khớp bảng công khai ở mọi điểm thô 0–40; General Reading khớp từ 40 đến 12 (dưới 12 gộp "3" thay vì 3.0 / 2.5, xem M7). Viết/Nói: trung bình 4 tiêu chí làm tròn 0.5 (test `engine.test.mjs`).

## Lỗi

### Critical
Không có.

### Major
Không có.

### Minor

- **M1. Vùng bấm < 44 px (390 px).** 135 trong 477 màn có ≥ 1 mục nhỏ hơn 44 px. Phần lớn là chữ nội tuyến hoặc lệch 1–3 px; đáng sửa:
  - `s2:module` "Đổi sang General" 101×16 (`#/ielts/mock-tests`): dòng liên kết cao 16 px.
  - `s6:sh-tr`, `s4:imp-sound/imp-vi/imp-shint`, `s6:sh-ipa`: 44×24 (nút chữ nhỏ ở Shadowing / Impromptu).
  - `pn:play` 52×36, `pn:tog` 42×56 (Phát âm); `r:wday` 41×90 (Lộ trình tuần).
  - Không tính: 1008 từ bấm được trong bài Shadowing (`s6:sh-word`, từng chữ trong câu), 120 liên kết chữ nội tuyến, ô tick 20×20 trong nhãn (nhãn đủ lớn).
- **M2. Chữ kỹ thuật lộ ra người học.** Màn Ôn khi chưa có từ tới hạn ([ảnh](2026-11-23-mockup-real-review/review-mobile-light.png)) ghi `Bấm "Sang ngày mai" ở thanh công cụ`; trái [decisions](../decisions.md) ("người học không thấy chữ kỹ thuật"). Nên đổi thành "Quay lại sau, các từ sẽ tới hạn theo lịch".
- **M3. Nút "Bắt đầu ôn" bật khi 0 từ tới hạn** ([ảnh](2026-11-23-mockup-real-review/lib-mobile-light.png)) trong thẻ "Ôn từ đến hạn · Chưa có từ nào tới hạn"; bấm sẽ ra màn rỗng. Nên tắt nút hoặc đổi nhãn. Cùng lý do, mục Đường học "Ôn từ vựng" là mục sáng đầu tiên của người mới (0 từ), mở màn rỗng; vẫn hoàn thành được qua "Về Lộ trình" nên không chặn đường học.
- **M4. Nút chat nổi (FAB) che cuối ô tìm kiếm** ở Thư viện từ và vài màn dài trên 390 px ([ảnh](2026-11-23-mockup-real-review/lib-mobile-light.png)); nên nâng vị trí hoặc chừa lề phải cho ô nhập.
- **M5. Tên người học lưu 2 chỗ.** Màn "Lộ trình sẵn sàng" đọc tên từ nhóm khác với `ep-demo:s1-account:survey` ([ảnh](2026-11-23-mockup-real-review/ready-mobile-light.png) vẫn "An" khi khảo sát lưu tên khác). Đường học/thanh khác dùng khảo sát. Hiện chưa thấy hậu quả vì demo chỉ có 1 tên mẫu; gộp 1 nguồn khi nối thật.
- **M6. Nghe chưa có audio thật** (đã ghi ở plan 4): trình duyệt đọc lời thoại; `demo-data-check` cảnh báo "Listening mẫu A · Test 1: seed có 39 câu, `question_count` ghi 40" (dữ liệu nguồn lệch 1 câu; điểm quy về thang 40).
- **M7. General Reading dưới 12 điểm** dùng 1 hàng gộp (`[0, 3]`): 6–8 phải là 2.5, 9–11 là 3.0 theo bảng công khai. Ảnh hưởng chỉ bài rất thấp điểm.

### Việc đã sửa trong lần review này
- 6 link tài liệu hỏng (`check-doc-links`): `s1-account.md` (2), `s3-vocab.md` (1), `s5-plan-stats.md` (3, ảnh đổi tên) → `check-doc-links: OK (1843 links)`.

## Ảnh bằng chứng
[review-mobile-light.png](2026-11-23-mockup-real-review/review-mobile-light.png) (M2) · [lib-mobile-light.png](2026-11-23-mockup-real-review/lib-mobile-light.png) (M3, M4) · [ready-mobile-light.png](2026-11-23-mockup-real-review/ready-mobile-light.png) (M5). Toàn bộ 2862 ảnh quét không đưa vào git (chạy lại: `node tools/mockup-shots.mjs --out <thư mục>`).
