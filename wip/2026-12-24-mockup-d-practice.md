# Mockup điện thoại — Nhóm D — Luyện tập: Từ vựng, Ngữ pháp, Chính tả, Phát âm, Shadowing, Công cụ

## Input
Owner (2026-12-24): "cập nhật mock up moble như code thật" · "sửa mock up cho giống UI mobile 100%" · "mock up phải thao tác như giao diện mobile được" · góp ý 5 ảnh · "đọc và kiểm tra. cải thiện UI/ UX" · "chạy song song nhiều worker cho nhanh. chỉ sửa mock up. tôi ok mock up mới sửa giao diện mobile. tắt web, không hỗ trợ web nữa. chỉ tập trung vào mobile"

## Context
- Owner (2026-12-24) đổi cách làm: **chỉ sửa mockup**; owner duyệt mockup xong mới sửa code app. Không đụng `apps/`, `packages/`, `supabase/`. Chỉ tập trung điện thoại (APK) 390×844; khổ 768/1440 trong mockup để nguyên, không cần cập nhật.
- Mockup: `docs/specs/design/demo/` (mở `demo/index.html#/<route>?d=mobile`, `file://`), mô tả `docs/specs/design/screens/*.md`, chụp `tools/mockup-shots.mjs`. Quy định mockup: `docs/decisions.md` dòng 86–87.
- 3 lớp việc cho phần màn của mình, theo thứ tự:
  1. **Giống app hiện tại**: ảnh app thật 390 chụp 2026-12-24 ở `docs/reviews/2026-12-24-mobile/*.png` (22 màn) + danh sách 6 lỗi ở `wip/2026-12-24-mobile-ui-fixes-2.md` mục "Rà lỗi". Màn chưa có ảnh → đọc code `apps/web/src/_pages/...` (chỉ đọc). Không cần chạy web/docker.
  2. **Góp ý owner** (ảnh `docs/reviews/2026-12-24-owner-mobile/1–4.png`, `5-stats.png`; chi tiết `wip/2026-12-24-owner-mobile-feedback.md` mục Context) — làm phần thuộc màn của mình.
  3. **Cải thiện UI/UX** (owner: "đọc và kiểm tra. cải thiện UI/ UX"; tiêu chí ở `wip/2026-12-24-mobile-ux-pass.md` mục Context): sửa luôn trong mockup những chỗ rõ ràng tốt hơn (bớt chữ/khối thừa, nút ≥ 44px, không cuộn ngang, nút nổi không che nút bấm…). Mỗi thay đổi so với app ghi 1 dòng vào bảng của mình để owner duyệt.
- **Thao tác được như app** (owner): mọi nút trong phần màn của mình bấm được, đi đúng màn/kết quả như app; không còn nút chết.
- Chạy song song 5 worker theo nhóm màn. **Chỉ sửa file của nhóm mình** (liệt kê dưới). File chung (`demo/css/base.css`, `demo/js/app.js`, `ui.js`, `icons.js`, `engine.js`, `data.js`, `registry.js`, `index.html`) chỉ nhóm A được sửa; nhóm khác cần đổi chung → ghi `Cần nhóm A:` trong `### MR`, không tự sửa.
- Bảng của nhóm: `docs/reviews/2026-12-24-mockup-mobile/<nhóm>.md` — màn · đổi gì so với app · lý do (giống app / góp ý owner / UX) · ảnh mockup sau sửa (`docs/reviews/2026-12-24-mockup-mobile/<nhóm>/`).
- Không deploy. Cỡ: M.

- File của nhóm: `demo/js/screens/{s3-vocab,s3-grammar,s6-practice,s6-pron,cards,lists}.js` + css cùng tên, `screens/{s3-vocab,s3-grammar,s6-practice,cards,lists}.md`

Lịch: designer

## Mục: Sửa mockup
Vai: designer

### Handoff
(2026-12-24, hết ngân sách ngữ cảnh) Đã sửa (commit, `node --check` OK, CHƯA chụp ảnh kiểm lại):
- `EP.listenTabs()` (s6-practice.js): thanh tab Chính tả · Shadowing · Phát âm, dùng ở Chính tả (s3-grammar.js `dictList`), Shadowing (bỏ h1, giống app), Phát âm (s6-pron.js `listPage`, dòng "x/8 chặng · y/60 bước").
- Chính tả: ô tìm (lọc ngay), 2 ô chọn Cấp/Chủ đề có nhãn, "N kết quả", mỗi thẻ có nút "Chép câu/Điền từ" + "Bắt đầu" (≥44px).
- Công cụ + Bài mẫu: tab "Bài mẫu | Công cụ" (`toolTabs`).
Còn lại (bước tiếp theo):
1. Chụp lại bằng `PW_CORE=/home/thuongbv/.npm/_npx/9833c18b2d85bc59/node_modules/playwright-core node tools/mockup-shots.mjs --out /tmp/x --only mobile --theme light --match "Chính tả"` (chạy từng nhóm nhỏ, cả bộ >2 phút); so với `docs/reviews/2026-12-24-mobile/{dictation,shadowing,pron,tools}.png`, sửa lệch.
2. Từ vựng (s3-vocab.js): app có thẻ "Hôm nay", tab, ô tìm + nút Lọc, đếm kết quả, thẻ nhóm có nút "Học"; mockup thiếu ô tìm/Lọc. Ngữ pháp (s3-grammar.js): app có tab Ngữ pháp/Bài học/Động từ bất quy tắc, ô tìm chủ điểm, ô chọn Kỹ năng, nút "Vào học" mỗi chủ điểm; mockup thiếu.
3. Ghi âm giả lập (Phát âm/Shadowing) bấm → đang ghi → dừng → kết quả: đã có route `?` trạng thái ở s6-practice (mục 17–22); chưa kiểm bấm thật.
4. Hub Luyện tập (`practice.png`) nằm ở `structure.js` = file nhóm A → ghi `Cần nhóm A:` (app có thêm "Động từ bất quy tắc", thanh trên có lửa/band/"Hôm nay 0/3 việc").
5. Công cụ: app tính band ngay trong trang (ô nhập Nghe/Đọc/Viết/Nói); mockup là danh sách link tới `s2-tests` (không phải file nhóm D) → ghi vào bảng.
6. Viết bảng `docs/reviews/2026-12-24-mockup-mobile/d-practice.md` + ảnh vào `d-practice/`, `### Kết quả`, `### MR` (Title tiếng Anh), đặt dòng index (`wip/index.md`, hàng nhóm D) thành `✅ xong` ở commit cuối.

- [ ] Luyện tập + Từ vựng + Ngữ pháp: giống `practice.png`, `vocab.png`, `grammar.png`; nút/tab ≥ 44px (lỗi 3)
- [ ] Chính tả, Phát âm, Shadowing, Công cụ: giống `dictation.png`, `pron.png`, `shadowing.png`, `tools.png`; ghi âm giả lập bấm → đang ghi → dừng → kết quả
- [ ] Làm 1 bài mỗi loại bấm được tới cuối (chọn đáp án → nộp → kết quả)
- [ ] Cải thiện UX nhóm này; ghi bảng `d-practice.md` + ảnh

### MR
