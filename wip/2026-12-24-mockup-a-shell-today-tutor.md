# Mockup điện thoại — Nhóm A — khung chung, Hôm nay, Gia sư AI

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
- Chạy song song 5 worker theo nhóm màn. **Chỉ sửa file của nhóm mình** (liệt kê dưới). File chung (`demo/css/base.css`, `demo/js/app.js`, `ui.js`, `icons.js`, `engine.js`, `data.js`, `registry.js`, `index.html`) chỉ nhóm A được sửa; nhóm khác cần đổi chung → ghi `Cần nhóm A:` trong `### Kết quả
- Bỏ thanh trên (`app.js`, `base.css`, `structure.css`); 4 icon tab mới (`icons.js`); `.page` thêm 88px cuối để nút nổi không che hàng cuối.
- Gia sư AI toàn màn hình ở < 768px, ẩn loa tiêu đề, ô nhập ≤ 96px (đo 96); gửi tin → trả lời giả lập (4 tin, không lỗi trang).
- Hôm nay (`road7.js`): chuỗi 🔥 cạnh tab; bỏ mục tiêu "26 chữ…", `whyLine`, `weekStrip` (code chết đã xoá).
- Bảng + ảnh: [a-shell-today-tutor.md](../docs/reviews/2026-12-24-mockup-mobile/a-shell-today-tutor.md). check-doc-links: không có link hỏng của file mình (10 link hỏng có sẵn ở file khác).
- Cần nhóm khác: nút nổi dùng icon robot, app dùng icon lấp lánh (`s6-practice.js`).
- Đã dọn: /tmp/epa, /tmp/epa-shot.cjs. Kinh nghiệm: không có gì mới.

### MR
Title: docs(mockup): phone shell without top bar, full-screen AI tutor, cleaner Today

## Summary
- Mockup điện thoại: bỏ thanh trên, thanh tab 5 tab có icon, nút nổi không che hàng cuối.
- Gia sư AI mở toàn màn hình, bỏ loa tiêu đề, ô nhập tối đa 96px, gửi tin có trả lời giả lập.
- Hôm nay: chuỗi 🔥 ở đầu, bỏ đoạn mục tiêu/khảo sát và khối "Tuần này".

## Impact
Chỉ `docs/specs/design/demo/` và `docs/reviews/`. Không đụng `apps/`, `packages/`, `supabase/`.

## Note
Chạy mockup 390px bằng playwright: không thanh trên, 5 tab, panel 390×844, ô nhập 96px, gửi tin được, không lỗi trang. Cần nhóm khác: icon nút nổi (`s6-practice.js`).`, đặt hàng index thành `✅ xong`.
Gợi ý: tab icon thêm ở `demo/js/icons.js`; CSS điện thoại ở `demo/css/structure.css`; Hôm nay ở `js/screens/road7.js`.

### MR`, không tự sửa.
- Bảng của nhóm: `docs/reviews/2026-12-24-mockup-mobile/<nhóm>.md` — màn · đổi gì so với app · lý do (giống app / góp ý owner / UX) · ảnh mockup sau sửa (`docs/reviews/2026-12-24-mockup-mobile/<nhóm>/`).
- Không deploy. Cỡ: M.

- File của nhóm: `demo/css/base.css`, `demo/js/{app,ui,icons,engine,data,registry}.js`, `demo/index.html`, `demo/js/screens/{structure,kit,redesign}.js` + css cùng tên, phần Hôm nay trong `road.js`/`road.css` (chỉ màn `/ielts/plan/today`), `screens/road.md` (phần Hôm nay)

Lịch: designer

## Mục: Sửa mockup
Vai: designer
- [x] Khung chung: bỏ thanh trên ở mọi màn điện thoại; thanh tab dưới 5 tab như app (Hôm nay · Hằng ngày · Lộ trình · Luyện tập · Tôi); nút nổi Gia sư AI không che nút bấm (lỗi 2)
- [x] Gia sư AI: mở toàn màn hình trên điện thoại; bỏ loa ở tiêu đề, giữ loa từng câu; ô nhập cao tối đa ~96px (lỗi 1); gõ + gửi tin giả lập trả lời
- [x] Hôm nay: hiện chuỗi 🔥 ở đầu màn; bỏ đoạn "26 chữ… / chưa có khảo sát" + khối "Tuần này"; giống ảnh `today.png`, `home.png` ở phần còn lại
- [x] Ghi bảng `a-shell-today-tutor.md` + ảnh; `node tools/check-doc-links.mjs` sạch

### MR
