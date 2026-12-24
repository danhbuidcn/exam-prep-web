# Mockup điện thoại — Nhóm C — Tôi, Thống kê, Thông báo, Tài khoản, Cài đặt, Hướng dẫn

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

- File của nhóm: `demo/js/screens/{s1-account,s1-guide,s5-plan-stats,s5-tiers}.js` + css cùng tên, `screens/{s1-account,s5-plan-stats,user-guide}.md`

Lịch: designer

## Mục: Sửa mockup
Vai: designer
### Handoff
- Xong (đã commit): Tôi (bỏ tiêu đề, "Phiên bản 0.7.2" ở đầu, số đỏ lấy từ Thông báo thật); Thống kê (nút thả xuống + hộp chọn thay hàng tab); Thông báo (bấm 1 dòng → đã đọc, số đỏ giảm; đã test bằng playwright: 2 → 1).
- Đã sửa, CHƯA commit/chưa kiểm ảnh: `s1-account.js` + `s1-account.css` — Tài khoản (avatar to giữa, bỏ dòng "Gửi giọng nói", thẻ Xoá tài khoản có nút viền đỏ), icon `book`→`bookopen`.
- Việc tiếp: (1) chụp lại account/settings bằng `/tmp/c-shot2.mjs` (cần PW_CORE=/home/thuongbv/.npm/_npx/9833c18b2d85bc59/node_modules/playwright-core), so với `docs/reviews/2026-12-24-mobile/{account,settings,dashboard}.png`; (2) Cài đặt: thêm dòng "Tốc độ học" (hint "Xong lộ trình trong 12, 9 hoặc 6 tháng") vào `phoneLearn()`; "Band từng kỹ năng" hiện "Chưa đặt" cho gọn; tab "API key" đang chết (`settingsPage` chỉ nhận learn/ai/admin) → làm tab `keys` (khoá AI của người dùng) hoặc bỏ tab; (3) Tổng quan (`dash` trong `s5-plan-stats.js`) và Hướng dẫn (`s1-guide.js`) so với `dashboard.png`; (4) form bấm được; (5) bảng `docs/reviews/2026-12-24-mockup-mobile/c-me-stats.md` + ảnh trong `c-me-stats/`; (6) cập nhật `screens/{s1-account,s5-plan-stats,user-guide}.md`; (7) viết `### Kết quả`, `### MR` (Title + Summary/Impact/Note; ghi "Cần nhóm A:" không có; lưu ý đã sửa `js/screens/structure.js` hàm `me()` của nhóm A), đặt dòng index `✅ xong`, rồi commit.
- [x] Tôi: giống `me.png`; bỏ tiêu đề "Tôi", đặt dòng phiên bản ở đó (ảnh owner 4)
- [x] Thống kê: hàng tab cuộn ngang → 1 ô lọc thả xuống (ảnh owner 5); Thông báo: bấm → đã đọc, số đỏ ở Tôi giảm
- [ ] Tài khoản, Cài đặt (+ API key), Tổng quan, Hướng dẫn: giống `account.png`, `settings.png`, `dashboard.png`; form bấm được
- [ ] Cải thiện UX nhóm này; ghi bảng `c-me-stats.md` + ảnh

### MR
