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
Chưa sửa file mockup nào (phiên 1 chỉ đọc + đo). Còn nguyên 3 bước bên dưới. Phát hiện:
- Màn Lộ trình thật của mockup là `demo/js/screens/road7.js` (hàm `map`, `topBar`, `bandHtml`, `examEntry`); `road.js` (S5 cũ, 12 chặng) chỉ là bản cũ, không phải app. Css: `demo/css/road.css` (dòng 441–443, 467–468, 607 = vị trí vòng `.rn-ring`) và `road7.css`.
- Vòng/nút ngôi sao: đo bằng script thì tâm vòng = tâm mặt nút (lệch 0). Lệch nhìn thấy do bóng 8px dưới nút. Cách sửa dự kiến: vòng `.road-un.lit .rn-ring` đặt `top:42px` (= (76+8)/2) thay `38px` ở `road.css:468`; msn `top:52px` ở `road.css:607`. Đo lại: khe vòng–nút đều 16px 4 phía (kể cả bóng).
- Lệch so với `plan.png` (app): (1) chip band khi chưa khảo sát: "Chưa có band · làm khảo sát" (link `#/ielts/diagnostic`), mockup hiện "– → 7.0"; (2) thứ tự: chip band, chip "Đúng tiến độ", dòng Mốc + thanh, banner chặng, nút "Thi vượt chặng" + "20 câu · 10 phút · đạt ≥ 80% là qua cả chặng"; mockup còn chip chuỗi ngày, "Hôm nay: xong N bước", nút "Hôm nay" thừa trên điện thoại (tab Hôm nay đã có ở thanh dưới) → ẩn ở khổ ≤ 767; (3) bóng "BẮT ĐẦU 0/3 mục" bị banner dính (`.ubw` sticky) che ở `?sc=first` → thêm khoảng đệm; (4) tên chặng 1 trong app: "Gia đình & bạn bè" (`packages/i18n/src/vi/road-topics.ts`), dữ liệu mockup `data/road*.js` ghi "Gia đình".
- Đã có sẵn trong mockup: nút Thi vượt (`.r7-exb`, `data-act="r7:exam"`), bấm bước mở bài (`r7:node` → `take`). Cần kiểm tra thật bằng bấm, không chỉ đọc.
- Hằng ngày (`topics.js`, 413 dòng, `topics.css`): chưa đọc. Spec nói đã phân trang 12 mục/trang bằng `EP.list` → đổi 10/trang, Trước/Sau + số trang, nhớ trang khi quay lại; so với `docs/reviews/2026-12-24-mobile/topics.png` (tiêu đề "Hằng ngày", mô tả "Học để nói được trong đời sống: mỗi chủ đề 3 bài ngắn.", ô tìm, 3 hàng chip Trạng thái / Nhóm / Cấp, thẻ có nhãn A2 + 3 vạch tiến độ).
- Công cụ: `PW_CORE=/home/thuongbv/.npm/_npx/9833c18b2d85bc59/node_modules/playwright-core`; `node tools/mockup-shots.mjs --out <dir> --only mobile --theme light --match "ielts/plan"`; script đo/bấm tạm ở `/tmp/epb/shot.mjs` (có thể mất; viết lại: mở `index.html#<route>`, `eval:`/`click:`).
- Còn phải làm: sửa 3 bước dưới, bảng `docs/reviews/2026-12-24-mockup-mobile/b-road-topics.md` + ảnh vào `.../b-road-topics/`, `screens/{road,topics}.md` nếu đổi, `### MR` (Title tiếng Anh) rồi đặt hàng index của plan này thành `✅ xong` (chỉ hàng này).

- [ ] Lộ trình: giống `plan.png`; nút ngôi sao bước hiện tại căn giữa vòng tiến độ (ảnh owner 3); bấm bước → mở bài như app
- [ ] Hằng ngày: giống `topics.png`; thêm phân trang (~10 chủ đề/trang, Trước/Sau + số trang); bấm chủ đề → 6 câu → nghe/nói giả lập
- [ ] Cải thiện UX nhóm này; ghi bảng `b-road-topics.md` + ảnh

### MR
