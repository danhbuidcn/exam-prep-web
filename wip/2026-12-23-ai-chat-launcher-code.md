# Code: nút AI chat nổi góc phải (1 phần / toàn màn)

## Input
Owner (2026-12-23): "AI chat hỗ trợ nên để góc phải cho hiển thị 1 phần hoặc toàn màn hình." Duyệt mockup ("ok theo đề xuất") — [ai-chat-launcher-mockup](2026-12-23-ai-chat-launcher-mockup.md).

## Context
- Mockup đã duyệt: `docs/specs/design/demo/js/screens/s6-practice.js`, `css/s6-practice.css`; màn `#/ielts/dashboard`, `?tutor=open&empty=1`, `?tutor=open`, `?tutor=open&big=1`, `?tutor=open&noai=1`; ảnh `docs/specs/design/screenshots/ai-chat-v1/`.
- Làm đúng mockup: nút tròn 56 px góc phải dưới (< 1024 px nằm trên thanh tab dưới, cách đáy 80 px), mọi màn sau đăng nhập; ẩn ở màn làm bài/thi có giờ và khi khung đang mở. Khung 1 phần 400×600 góc phải (điện thoại: cách mép 8 px, cao 70%), nút phóng to ⇄ thu nhỏ, ×, Esc; toàn màn: nội dung tối đa 760 px giữa. Chưa có key: "Thêm API key để dùng" + nút tới Cài đặt › API key.
- Đảo quyết định Q36b (2026-12-08, bỏ nút nổi) theo owner 2026-12-23 → ghi vào `docs/decisions.md`.
- Dùng lại khung chat gia sư sẵn có: `apps/web/src/features/tutor/ui/{tutor-panel,tutor-chat,tutor-message,tutor-log,tutor-composer}.tsx`; panel ngữ cảnh trong màn học giữ nguyên.
- Gom component chung đang chạy ([shared-components-refactor](2026-12-23-shared-components-refactor.md)): dùng component chung nếu đã có, giữ thay đổi trong `features/tutor` + layout.
- Env ở thư mục chính (symlink vào worktree, không commit). KHÔNG deploy.
- Cỡ: M.

Lịch: dev → qa

## Mục: Làm
Vai: dev
- [x] Nút nổi + danh sách màn ẩn nút, đặt trong layout sau đăng nhập
- [x] Khung chat 1 phần ⇄ toàn màn, ×, Esc; trạng thái trống / có hội thoại / chưa có key / hết lượt
- [x] i18n vi+en; test đơn vị (mở/đóng/phóng to, ẩn ở màn thi, chưa có key) + tsc + lint xanh; ghi quyết định

### Kết quả
- Sửa [tutor-panel.tsx](../apps/web/src/features/tutor/ui/tutor-panel.tsx): khung bbên cạnh (sticky) → nút tròn 56 px `fixed` + khung `fixed` 400×600 (điện thoại: cách mép 8 px, cao 70%, trên thanh tab dưới), ⇄ phóng to/thu nhỏ (nhớ ở localStorage `s6.tutor.full`), ×, Esc. Toàn màn: nội dung ≤ 760 px giữa (cả header, lệch nhẹ mockup).
- Ẩn nút ở `/exam/run/<id>` (đang thi) và `/<program>/tutor`; màn review vẫn hiện. Bỏ nút ✨ ở [top-bar.tsx](../apps/web/src/_app/shell/top-bar.tsx) (nút nổi thay). Hàng "Gia sư AI" ở sidebar vẫn mở khung.
- Trạng thái chưa có key / hết lượt: dùng lại sẵn có của `tutor-composer` ("Thêm API key" → `/settings/keys`). i18n dùng khoá cũ (`tutor.fab/expand/collapse/closePanel`), không thêm khoá.
- Test: [tutor-panel.test.tsx](../apps/web/src/features/tutor/ui/tutor-panel.test.tsx) (4 ca), `vitest` tutor + shell 22/22, `tsc --noEmit` và `eslint` sạch. Ghi quyết định vào `docs/decisions.md`.
- Quyết định tự chọn: danh sách ẩn chỉ gồm màn thi có giờ đã có route (`/exam/run/<id>`); bài làm có giờ khác nếu có route riêng thì thêm vào `HIDDEN_ON`. Chưa chạy app thật (cần Supabase local) → QA kiểm 5 trạng thái bằng mắt.
- Kinh nghiệm: không có gì mới. Đã dọn: không có tiến trình nền; `node_modules` cài mới trong worktree (git bỏ qua).

## Mục: Kiểm thử
Vai: qa
Phụ thuộc: Làm
- [x] Chạy web ở máy 390/768/1440 sáng/tối: 5 trạng thái như ảnh `ai-chat-v1/`, nút không che tab dưới / nút Nộp; chụp ảnh đặt cạnh mockup
- [x] Ghi kết quả + link ảnh vào `### Kết quả`

### Kết quả
Chạy app thật (Next dev + Supabase local, user tạm xoá sau khi chạy), playwright, 390/768/1440 × sáng/tối. Ảnh: [ai-chat-v1-built](../docs/specs/design/screenshots/ai-chat-v1-built/) (19 ảnh; mockup ở [ai-chat-v1](../docs/specs/design/screenshots/ai-chat-v1/)).

| Kiểm | Kết quả | Bằng chứng |
| --- | --- | --- |
| Nút tròn 56 px, mọi cỡ máy | ĐẠT | 56×56; cách đáy 80 px ở 390 và 768 (trên thanh tab), 20 px ở 1440 |
| Nút không che thanh tab dưới | ĐẠT | `mobile-*-1-fab.png` |
| Khung 1 phần | ĐẠT | 1440: 400×600 góc phải; 390: x=8, rộng 374, cao 591 (70%) |
| Nút ẩn khi khung mở | ĐẠT | số nút = 0 khi mở |
| ⇄ toàn màn | ĐẠT | khung phủ kín 100% viewport ở cả 3 cỡ |
| Esc đóng khung | ĐẠT | 6/6 tổ hợp |
| Không tràn ngang | ĐẠT | 6/6 tổ hợp |
| Ẩn ở `/exam/run/<id>` và `/ielts/tutor` | ĐẠT | số nút = 0 |
| Trạng thái trống (gợi ý + ô nhập) | ĐẠT | `*-2-panel-nokey.png` |
| Trạng thái "Thêm API key để dùng" (ảnh 53) | KHÔNG KIỂM ĐƯỢC / LỆCH | Chưa có key: khung hiện ngay chat trống và ô nhập, không có màn khoá như mockup 53. Cảnh báo key chỉ hiện sau khi gửi tin (code `noai` trong `tutor-composer.tsx`). Gửi "Xin chào" ở local: 4 s vẫn "đang trả lời…", chưa thấy cảnh báo (chưa rõ do local có `GEMINI_API_KEY` hay do chờ) |
| Trạng thái hội thoại có tin / hết lượt | CHƯA KIỂM | Không có key AI thật để chạy hội thoại |

Lệch mockup (mức nhẹ): (1) thiếu nút "mở cửa sổ riêng" ↗ ở header (mockup có, bản chạy chỉ có loa, xoá, ⇄, ×); (2) màn khoá "Thêm API key để dùng" chưa có như đã nêu; (3) top bar mobile bản chạy không còn biểu tượng robot (đúng ý bỏ ✨, mockup còn ảnh cũ). Mức: nhẹ, không chặn.

Việc cho DEV (nếu owner muốn đúng mockup 53): hiện màn khoá ngay khi chưa có key.

Gặp khi chuẩn bị: DB local thiếu migration → chạy `supabase migration up` (không phải lỗi code). Cổng 54422 từng bị chiếm tạm.
Kinh nghiệm: kiểm giao diện cần user tạm: dùng `tools/browser-e2e-kit.mjs`, không cần mật khẩu thật.
Đã dọn: tắt next dev, `supabase stop`, xoá symlink `.env.local` và file /tmp.

### MR
Title: test(tutor): QA screenshots for floating AI chat launcher

Summary
- Adds 19 screenshots of the floating AI chat button and window (390/768/1440 px, light/dark) to `docs/specs/design/screenshots/ai-chat-v1-built/`.
- Records the QA result in the plan: button size/position, partial and full-screen window, Esc, hidden on exam and tutor pages all pass.

Impact
- Docs and images only; no code change.

Note
- Tested on a real run (Next dev + local Supabase, playwright). Mockup differences found: no locked "add API key" state before the first message, no "open in own window" icon. Both minor; the conversation and rate-limit states were not tested (no real AI key).

## Kết quả
