# Code app theo mockup — Nhóm D — Luyện tập: Từ vựng, Ngữ pháp, Chính tả, Phát âm, Shadowing, Công cụ

Phụ thuộc cứng: 2026-12-24-mockup-d2-practice.md

## Input
Owner (2026-12-24): "chạy song song nhiều worker cho nhanh. chỉ sửa mock up. tôi ok mock up mới sửa giao diện mobile" → owner: "khoảng trống nhiều, fix . ok tất cả mock up"

## Context
- Owner (2026-12-24) duyệt mockup: "ok tất cả mock up" → giờ sửa **code app** cho giống mockup điện thoại. Owner: "tắt web, không hỗ trợ web nữa, chỉ tập trung vào mobile" → chỉ làm khổ < 768px (APK 390×844); khổ máy tính không cần đẹp, chỉ không lỗi build. Quyết định ghi `docs/decisions.md` (2026-12-24).
- Chuẩn: mockup `docs/specs/design/demo/index.html#/<route>?d=mobile` (mở `file://`) + bảng thay đổi của nhóm `docs/reviews/2026-12-24-mockup-mobile/<nhóm>.md` (mỗi dòng = 1 việc phải làm trong code). Ảnh app cũ: `docs/reviews/2026-12-24-mobile/`. Góp ý owner gốc: `docs/reviews/2026-12-24-owner-mobile/`, chi tiết `wip/2026-12-24-owner-mobile-feedback.md` mục Context (gồm câu loa: giọng có sẵn của máy, kiểm trong WebView). 6 lỗi đã rà: `wip/2026-12-24-mobile-ui-fixes-2.md` mục "Rà lỗi".
- 5 nhóm chạy song song **chung 1 nhánh/worktree**: chỉ sửa file thuộc màn của nhóm mình; commit chỉ file của mình (`git commit -- <file>`), không commit file của nhóm khác. File khung chung (`apps/web/src/_app/shell/*`, layout `(app)`, `globals.css`, `features/tutor/*`) chỉ nhóm A sửa; nhóm khác cần → ghi `Cần nhóm A:` trong `### MR`.
- Kiểm của nhóm: tsc + lint + test của phần mình xanh; test hành vi mới nếu rẻ. KHÔNG chạy docker/dev server (RAM ít) — QA cuối chụp so mockup.
- Không đổi chức năng/nghiệp vụ ngoài mockup. Không deploy (release sau). Không sửa mockup (trừ chỗ ghi rõ dưới).
- Cỡ: M.
- Bảng của nhóm: `docs/reviews/2026-12-24-mockup-mobile/d-practice.md` (+ ảnh thư mục `d-practice/`).
- File của nhóm: hub Luyện tập + các màn Từ vựng, Ngữ pháp, Chính tả, Phát âm, Shadowing, Công cụ, Bài mẫu (`apps/web/src/_pages/...`); không sửa `use-shadow-recording.ts` ngoài phần giao diện.

Lịch: dev

## Mục: Làm
Vai: dev
- [ ] Hub Luyện tập + Từ vựng + Ngữ pháp như mockup; nút/tab ≥ 44px (lỗi 3)
- [ ] Chính tả, Phát âm, Shadowing, Công cụ, Bài mẫu như mockup; trạng thái ghi âm (đang ghi/dừng/kết quả) như mockup
- [ ] tsc + lint + test xanh

### Kết quả
