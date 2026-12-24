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
- [ ] Hub Luyện tập + Từ vựng (ô tìm, Lọc) giống `practice.png`, `vocab.png`; nút/tab ≥ 44px
- [ ] Ngữ pháp (tab, ô tìm, nhóm cấp) giống `grammar.png`; nút ≥ 44px
- [ ] Ghi âm giả lập ở Phát âm/Shadowing: bấm → đang ghi → dừng → kết quả (bấm thử thật trong mockup)
- [ ] Mỗi loại bài (Từ vựng, Ngữ pháp, Chính tả, Phát âm, Shadowing) bấm được tới cuối: chọn/nhập → nộp → kết quả; cập nhật bảng `d-practice.md` + ảnh

### MR
