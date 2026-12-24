# Mockup điện thoại — Nhóm D lượt 2: Từ vựng, Ngữ pháp, ghi âm, làm bài tới cuối

## Input
Owner (2026-12-24): mockup giống app điện thoại 100%, thao tác được như app, có góp ý + cải thiện UI/UX; owner duyệt mockup rồi mới sửa code.

## Context
- Lượt 1 ([mockup-d-practice](2026-12-24-mockup-d-practice.md), đã gộp PR #27) hết ngân sách giữa chừng. Đã xong: tab Chính tả/Shadowing/Phát âm, bộ lọc Chính tả, tab Bài mẫu/Công cụ. **Còn thiếu** (mục "Kết quả" của file lượt 1): ô tìm/Lọc Từ vựng, tab/ô tìm Ngữ pháp, ghi âm giả lập chưa bấm thử, làm bài tới cuối chưa kiểm, hub Luyện tập (`structure.js`, trước đây là "Cần nhóm A").
- Nhóm A–E đã xong nên lượt này được sửa cả file chung (`structure.js`, `base.css`…) khi cần.
- Mẫu app thật: `docs/reviews/2026-12-24-mobile/{practice,vocab,grammar,pron,shadowing,dictation}.png`, lỗi 3 (nút/tab < 44px) ở `wip/2026-12-24-mobile-ui-fixes-2.md` mục "Rà lỗi". Màn thiếu ảnh → đọc code `apps/web/src/_pages/...` (chỉ đọc).
- Chỉ sửa mockup `docs/specs/design/demo/`, không đụng `apps/`. Khổ 390×844. Bảng: thêm vào `docs/reviews/2026-12-24-mockup-mobile/d-practice.md`.
- Tiết kiệm ngân sách: làm theo thứ tự ô dưới, ghi kết quả ngay sau mỗi ô.
- Không deploy. Cỡ: M.

Lịch: designer

## Mục: Sửa mockup
Vai: designer

### Handoff (2026-12-24, phiên 1 hết ngân sách ngữ cảnh)
- Xong: Từ vựng tab Nhóm từ (ô tìm `#f-gq`, nút Lọc, "N kết quả", nút ≥ 44px) trong `js/screens/s3-vocab.js` + `css/s3-vocab.css`; Ngữ pháp (tab Ngữ pháp/Bài học/Động từ bất quy tắc, ô tìm, ô Kỹ năng, "Vào học") trong `js/screens/s3-grammar.js` (`rgHome`) + `css/s3-grammar.css`. Ảnh: `docs/reviews/2026-12-24-mockup-mobile/d-practice/{vocab,grammar}.png`. Đã bấm thử trong trình duyệt (gõ tìm, bấm Lọc, 0 nút < 44px).
- Còn: (1) hub Luyện tập `js/screens/structure.js`: thêm dòng "Động từ bất quy tắc" (nhóm Đọc · Viết, sau Ngữ pháp; "V1 - V2 - V3 theo nhóm, có luyện gõ", icon shuffle/random) + màn mới `#/ielts/irregular` (tab link từ Ngữ pháp đang trỏ tới đó, chưa có route; có thể làm danh sách động từ nhóm V1-V2-V3 + ô tìm). Chưa kiểm hàng đầu của hub (lửa/band/"Hôm nay 0/3 việc" đã có trong app.js dòng ~176). (2) Ghi âm giả lập Phát âm/Shadowing (`s6-practice.js`, `s6-pron.js`): bấm → đang ghi → dừng → kết quả. (3) Bấm thử tới cuối 5 loại bài; (4) cập nhật bảng `d-practice.md` (bỏ mục "Chưa làm" đã xong, thêm hàng Từ vựng, Ngữ pháp, hub) + ảnh; (5) `### MR` + hàng index `✅ xong`.
- Cách chạy: `python3 -m http.server` trong `docs/specs/design/demo`, mở `http://127.0.0.1:PORT/index.html#/ielts/<màn>?d=mobile` (file:// bị chặn). Dọn server khi xong. Chưa push (task cấm push).

- [x] Hub Luyện tập + Từ vựng (ô tìm, Lọc) giống `practice.png`, `vocab.png`; nút/tab ≥ 44px — **một phần**: Từ vựng xong; hub còn thiếu dòng "Động từ bất quy tắc"
- [x] Ngữ pháp (tab, ô tìm, nhóm cấp) giống `grammar.png`; nút ≥ 44px — xong, `grammar.png`; tab "Động từ bất quy tắc" chưa có màn đích
- [ ] Ghi âm giả lập ở Phát âm/Shadowing: bấm → đang ghi → dừng → kết quả (bấm thử thật trong mockup)
- [ ] Mỗi loại bài (Từ vựng, Ngữ pháp, Chính tả, Phát âm, Shadowing) bấm được tới cuối: chọn/nhập → nộp → kết quả; cập nhật bảng `d-practice.md` + ảnh

### MR
