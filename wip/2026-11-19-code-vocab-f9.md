# Code Từ vựng F9 (học theo nhóm) theo mockup đã chốt

Phụ thuộc: 2026-11-19-vocab-format-v2.md

## Input
Owner (2026-11-19): mockup ok; "muốn sớm có sản phẩm nhất". Owner muốn học từ có giải thích như Oxford, theo nhóm, không phải "từ : nghĩa".

## Context
- Spec: [F9](../docs/specs/sprint-3/F9-word-groups.md), [F1](../docs/specs/sprint-3/F1-vocab-page.md) (phần còn hiệu lực). Mockup: [demo chung](../docs/specs/design/demo/index.html) màn S3 Từ vựng (26 màn, danh sách ở [s3-vocab.md](../docs/specs/design/screens/s3-vocab.md)), code mẫu `docs/specs/design/demo/js/screens/s3-vocab.js` + `css/s3-vocab.css`.
- Trang chủ Từ vựng vừa chốt 2026-11-19: 2 cột như Lộ trình, khối Hôm nay (Ôn N từ → Học nhóm mới), lọc loại dạng viên, Sắp có thu gọn, cột phải Lịch ôn · Tiến độ · Từ của tôi ([wip](2026-11-19-vocab-home-focus.md)).
- Dữ liệu: định dạng v2 + migration + seed từ việc phụ thuộc; 10 nhóm lô thử v2 để test. Nội dung đầy đủ do 4 worker khác viết song song — giao diện đọc từ DB, không nhúng dữ liệu.
- Code hiện có: `apps/web/src/app/(app)/ielts/vocab/page.tsx`, `apps/web/src/lib/i18n-s3/vocab.ts`, `apps/web/src/app/(app)/ielts/s3-actions.ts`, ôn SRS cũ (S3).
- Từ Đường học: `/ielts/vocab/review?kind=new|review&from=road&node=…` (kind=new = phiên học nhóm tiếp theo); xong → nút "Về Lộ trình". Worker F11 chạy song song, chỉ dựa vào link này.

## Plan
- [x] Đọc spec, mockup, code S3 hiện có; ghi chỗ cần chốt (tự chốt theo mockup, ghi ngắn ở đây)
  - Chốt (tự quyết, theo mockup + "sớm có sản phẩm"):
    - DB cá nhân: migration mới `user_group_progress` (nhóm đã học, số đúng lần đầu) + thêm nguồn `group` cho `user_words.source`. DB nội dung local chưa có cột v2 → chạy migration v2 (cộng thêm, không sửa gì cũ) rồi seed 15 nhóm lô thử.
    - "Sắp có" = gốc từ trong `word_roots` chưa có nhóm nào trong DB (DB là nguồn duy nhất; danh sách plan-v2 không nằm trong DB).
    - 4 tab: groups · review · mine · lib. Bộ từ / Collocations / Phrasal verbs / Ý tưởng (F1) giữ nguyên code, chuyển thành thanh phụ trong tab Thư viện (chưa mất tính năng; chờ owner chốt chỗ đặt).
    - Phiên học nhóm chạy phía trình duyệt từ 1 gói dữ liệu (nhóm + mục từ + gốc), nộp kết quả 1 lần ở "Xong nhóm" (`POST /ielts/vocab/groups/:slug/complete`): thêm từ vào Từ của tôi (nguồn `group`) + tạo 2 thẻ/từ (Nhận diện + Vận dụng, hẹn ngày mai) + 25 XP 1 lần/nhóm. Bước trong phiên là state trình duyệt (không `?step=`), mở lại từ đầu.
    - Viết câu (bước write): dùng `checkSentence` AI hiện có cho từng từ; không có AI → "Bỏ qua".
    - Ôn bằng câu ngữ cảnh: server dựng câu từ `entry` (ví dụ có từ) cho từ nào có entry; từ không có entry giữ cách cũ.
    - Từ Đường học: `/ielts/vocab/review?kind=new&from=road&node=…` → chuyển sang nhóm tiếp theo (`/ielts/vocab/group/<slug>?from=road&node=…`); hết nhóm → phiên cũ.
    - Giao diện: component dùng token màu hiện có (warning = gốc, skill-l = tiền/hậu tố…); thêm CSS vào class Tailwind, không import CSS mockup.
- [x] DB: migration cá nhân + áp dụng migration nội dung v2 trên máy + seed lô thử
  - Kết quả: `20261119200001_word_group_progress.sql` (bảng `user_group_progress`, nguồn `group`); đã áp dụng v2 + migration mới lên 2 DB local, seed 111 mục từ · 15 nhóm · 29 gốc.
- [x] core + API `/api/v1`: danh sách nhóm (lọc loại, chia cấp, Sắp có), nhóm tiếp theo, gói phiên học nhóm, ghi kết quả + đưa từ vào ôn (thẻ Nhận diện + Vận dụng), ôn bằng câu ngữ cảnh, tổng quan gốc, mục từ đầy đủ (có test)
  - Kết quả: `study/group-service.ts` + `word-entry.ts` (core), 9 route `/ielts/vocab/groups…|roots|entries|next-group`; từ có `entry` tự lấy nghĩa/ví dụ từ entry (thẻ ôn dùng câu ngữ cảnh). Test: `word-entry.test.ts` 7, `group-service.int.test.ts` 7, `groups.int.test.ts` 3 xanh.
- [x] Web: trang Từ vựng 4 tab, tổng quan gốc, phiên học nhóm (sơ đồ 5 loại, đọc đoạn văn, thẻ từ, phân biệt, 5 bài luyện, viết câu, xong nhóm), ôn ngữ cảnh, mục từ, Từ của tôi, Thư viện; trạng thái tải/lỗi/rỗng; 390/768/1440 × sáng/tối giống mockup
  - Kết quả: trang `/ielts/vocab` 4 tab (Nhóm từ · Ôn tập · Từ của tôi · Thư viện) + khối Hôm nay + cột phải; `/ielts/vocab/root/[slug]`, `/ielts/vocab/word/[lemma]`, phiên học nhóm `/ielts/vocab/group/[slug]` (hook → đoạn văn → thẻ từ → phân biệt → 6 bài luyện → viết câu → xong nhóm); ôn bằng câu ngữ cảnh; thêm `GET /ielts/vocab/overview` + `vocabOverview` (có test).
- [x] `from=road`: xong phiên → quay về đường
  - Kết quả: `kind=new&from=road&node=…` chuyển sang nhóm tiếp theo giữ `from/node`; xong nhóm/phiên cũ → `RoadFinish` (nút về Lộ trình), thoát → Lộ trình.
- [x] e2e + ảnh chụp; `npm test`, `tsc`, e2e xanh; tự review, sửa Critical/Important
  - Kết quả: `npm test` xanh (97+46+45+289), `tsc` + eslint sạch; `scripts/e2e-vocab-groups.mjs` 55 kiểm tra xanh ở 390/768/1440 sáng và 390/1440 tối. Sửa trong lúc chạy: legend gốc từ tràn ngang ở 390 (root-overview), e2e lỗi tên nút có số thứ tự.

## Kết quả
- **Đã làm**: toàn bộ giao diện F9 theo mockup (xem các bước ở trên). Ảnh chụp e2e chạy với `--shots <thư mục>` (tên `s3-vocab-<màn>-<rộng>[-dark].png`), không commit vào repo.
- **Tự chốt**: Bộ từ/Collocation/Phrasal/Ý tưởng nằm thanh phụ trong tab Thư viện; bước trong phiên học nhóm là state trình duyệt; viết câu dùng `checkSentence` AI, không có AI → "Bỏ qua".
- **Còn lại**: owner chốt chỗ đặt lâu dài cho các danh sách F1; nội dung đầy đủ các nhóm do worker khác seed (giao diện đọc từ DB); bước release sprint do runner/coordinator.
