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

### Handoff
Phiên 2 (2026-12-24): bước 1 xong và đã commit + push (`1264c327`). Còn bước 2 (làm nốt) và 3.
- Đã sửa: `css/road.css` (vòng tiến độ căn tâm nút `top:42px`/`52px`; ≤767 ẩn chuỗi ngày, chip "Hôm nay", nút "Hôm nay"), `js/screens/road7.js` (chip "Chưa có band · làm khảo sát" → `#/ielts/diagnostic`), `data/road.js` (chặng 1 "Gia đình & bạn bè"), `js/screens/road.js` (cuộn: nút đã nằm trong màn đầu thì cuộn 0 → thấy banner + nút "Thi vượt chặng"). Đã kiểm: ảnh `?sc=first&d=mobile` khớp `plan.png`; bấm ngôi sao → "Bắt đầu" → mở bài; "Thi vượt chặng" → `#/ielts/plan/exam?unit=1`.
- Lưu ý: map thật là `road7.js`; ảnh `road-*` trong mockup-shots là bản cũ `road.js`, bỏ qua. Dùng `?d=mobile` khi mở tay (không có thì hiện khung demo).
- Hằng ngày: đã đổi 12 → 10 mục/trang (`topics.js:94`). Phân trang `‹ Trang n/N ›` và nhớ trang qua URL đã có sẵn trong `js/list.js` (file chung, nhóm A). Còn lại: (a) so `topics.png`: app KHÔNG có thẻ "Tiếp tục hôm nay" (`tp-hero`) và dòng `tp-sum`; app dùng chip thay `<select>` cho Trạng thái/Nhóm/Cấp (chip nằm ở `list.js` → ghi `Cần nhóm A:` trong MR); mô tả app: "Học để nói được trong đời sống: mỗi chủ đề 3 bài ngắn."; thẻ có nhãn cấp + 3 vạch tiến độ (đã có); (b) bấm chủ đề → 6 câu → nghe/nói giả lập: kiểm bằng bấm thật; (c) chụp ảnh `?d=mobile` vào `docs/reviews/2026-12-24-mockup-mobile/b-road-topics/`, viết bảng `.../b-road-topics.md` (mỗi thay đổi 1 dòng: màn · đổi gì · lý do · ảnh); sửa `screens/{road,topics}.md` nếu cần; viết `### Kết quả` + `### MR` (Title tiếng Anh); đặt hàng index của plan thành `✅ xong` (chỉ hàng này); xóa Handoff này.
- Công cụ: `PW_CORE=/home/thuongbv/.npm/_npx/9833c18b2d85bc59/node_modules/playwright-core`; `/tmp/epb/shot.mjs '<hash>' out.png 'click:..' 'eval:..'` (có thể mất).

- [x] Lộ trình: giống `plan.png`; nút ngôi sao bước hiện tại căn giữa vòng tiến độ (ảnh owner 3); bấm bước → mở bài như app
- [ ] Hằng ngày: giống `topics.png`; thêm phân trang (~10 chủ đề/trang, Trước/Sau + số trang); bấm chủ đề → 6 câu → nghe/nói giả lập
- [ ] Cải thiện UX nhóm này; ghi bảng `b-road-topics.md` + ảnh

### MR
