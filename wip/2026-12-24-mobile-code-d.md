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
- [x] Hub Luyện tập + Từ vựng + Ngữ pháp như mockup; nút/tab ≥ 44px (lỗi 3)
- [x] Chính tả, Phát âm, Shadowing, Công cụ, Bài mẫu như mockup; trạng thái ghi âm (đang ghi/dừng/kết quả) như mockup
- [x] tsc + lint + test xanh

### Kết quả
- Phần lớn mockup D đã có trong code từ trước (thanh tab nhóm, ô tìm/lọc, nút Bắt đầu ≥ 44px, h1 ẩn ở Shadowing/Công cụ, dòng "x/8 chặng · y/60 bước"). Đã đối chiếu bảng `d-practice.md`.
- Sửa các nút còn < 44px trên mobile (`max-md:`): nút ở trang từ ([word-entry-page.tsx](../apps/web/src/_pages/vocabulary/library/ui/word-entry-page.tsx)), nút phát âm bảng động từ bất quy tắc, nút Đặt lại máy tính band, nút chọn trong máy tính band, tab cấp độ kiểm tra ngữ pháp.
- Kiểm: tsc sạch, eslint sạch, vitest 6 file / 21 test xanh (vocabulary, grammar, pronunciation, writing-speaking).
- Quyết định tự chọn: không làm các mục "Chưa làm" lớn (tab Bài học/Động từ bất quy tắc ở Ngữ pháp, nút Lọc ở Nhóm từ, tính band trong Công cụ): là chức năng mới ngoài bảng thay đổi; để QA/phiên sau. Chưa bấm thử ghi âm trên máy (không chạy dev server theo quy định).
- Kinh nghiệm: không có gì mới.
- Đã dọn: không có tiến trình/tệp tạm.

### MR
Title: fix(mobile): raise small practice controls to 44px

#### Summary
- Add `max-md:` min height 44px to five controls: word page button, irregular-verb audio button, band calculator reset and choice buttons, grammar check tier tabs.

#### Impact
- Phone width (<768px) only; desktop unchanged. No behavior change.

#### Note
- Tested: `tsc --noEmit`, eslint on touched folders, vitest on vocabulary/grammar/pronunciation/writing-speaking (21 tests pass).
- Not done: Grammar lesson tabs, Vocabulary filter button, in-page band calculation (new features, not in the change table).
