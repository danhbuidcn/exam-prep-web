# Code app theo mockup — Nhóm A — khung chung, Hôm nay, Gia sư AI

## Input
Owner (2026-12-24): "chạy song song nhiều worker cho nhanh. chỉ sửa mock up. tôi ok mock up mới sửa giao diện mobile" → owner: "khoảng trống nhiều, fix . ok tất cả mock up"

## Context
- Owner (2026-12-24) duyệt mockup: "ok tất cả mock up" → giờ sửa **code app** cho giống mockup điện thoại. Owner: "tắt web, không hỗ trợ web nữa, chỉ tập trung vào mobile" → chỉ làm khổ < 768px (APK 390×844); khổ máy tính không cần đẹp, chỉ không lỗi build. Quyết định ghi `docs/decisions.md` (2026-12-24).
- Chuẩn: mockup `docs/specs/design/demo/index.html#/<route>?d=mobile` (mở `file://`) + bảng thay đổi của nhóm `docs/reviews/2026-12-24-mockup-mobile/<nhóm>.md` (mỗi dòng = 1 việc phải làm trong code). Ảnh app cũ: `docs/reviews/2026-12-24-mobile/`. Góp ý owner gốc: `docs/reviews/2026-12-24-owner-mobile/`, chi tiết `wip/2026-12-24-owner-mobile-feedback.md` mục Context (gồm câu loa: giọng có sẵn của máy, kiểm trong WebView). 6 lỗi đã rà: `wip/2026-12-24-mobile-ui-fixes-2.md` mục "Rà lỗi".
- 5 nhóm chạy song song **chung 1 nhánh/worktree**: chỉ sửa file thuộc màn của nhóm mình; commit chỉ file của mình (`git commit -- <file>`), không commit file của nhóm khác. File khung chung (`apps/web/src/_app/shell/*`, layout `(app)`, `globals.css`, `features/tutor/*`) chỉ nhóm A sửa; nhóm khác cần → ghi `Cần nhóm A:` trong `### MR`.
- Kiểm của nhóm: tsc + lint + test của phần mình xanh; test hành vi mới nếu rẻ. KHÔNG chạy docker/dev server (RAM ít) — QA cuối chụp so mockup.
- Không đổi chức năng/nghiệp vụ ngoài mockup. Không deploy (release sau). Không sửa mockup (trừ chỗ ghi rõ dưới).
- Cỡ: M.
- Bảng của nhóm: `docs/reviews/2026-12-24-mockup-mobile/a-shell-today-tutor.md` (+ ảnh thư mục `a-shell-today-tutor/`).
- File của nhóm: khung `apps/web/src/_app/shell/`, layout `(app)`, `globals.css`, `apps/web/src/features/tutor/`, màn Hôm nay (`/ielts/plan/today`).

Lịch: dev

## Mục: Làm
Vai: dev
- [ ] Khung: bỏ thanh trên ở mọi màn điện thoại; tab dưới 5 tab + icon như mockup; nút nổi Gia sư AI (icon như app) không che nút/hàng cuối — khoảng đệm dưới vừa đủ, không thừa (owner: khoảng trống dưới phân trang quá nhiều, ảnh `6-topics-gap.png`)
- [ ] Gia sư AI: toàn màn hình trên điện thoại; bỏ loa tiêu đề; ô nhập ≤ 96px; kiểm loa từng câu trong WebView (`speechSynthesis` câm → ghi `Cần PO:`/việc sau dùng `expo-speech`, không đổi vỏ ở đây)
- [ ] Hôm nay: chuỗi 🔥 ở đầu; bỏ đoạn "26 chữ…/khảo sát" + khối "Tuần này"; còn lại như mockup
- [ ] tsc + lint + test xanh

### Kết quả
