# Mockup điện thoại — Nhóm B — Lộ trình, Hằng ngày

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

- File của nhóm: `demo/js/screens/{road,road7,topics}.js` + css cùng tên (trừ màn Hôm nay của nhóm A), `screens/{road,topics}.md`

Lịch: designer

## Mục: Sửa mockup
Vai: designer
- [ ] Lộ trình: giống `plan.png`; nút ngôi sao bước hiện tại căn giữa vòng tiến độ (ảnh owner 3); bấm bước → mở bài như app
- [ ] Hằng ngày: giống `topics.png`; thêm phân trang (~10 chủ đề/trang, Trước/Sau + số trang); bấm chủ đề → 6 câu → nghe/nói giả lập
- [ ] Cải thiện UX nhóm này; ghi bảng `b-road-topics.md` + ảnh

### MR
