# S3 việc còn lại sau phần F, rồi release

Trạng thái: 🔄 đang làm (bước 3–4 chờ bạn trả lời)

## Plan

### Input
Chủ dự án quyết (2026-11-11):
- C1 (XP phát âm): làm đầy đủ, không chấp nhận rủi ro → audio từng câu trên server.
- PROD `/ielts/vocab`, `/grammar`, `/dictation`: chưa đủ và nhiều màn khác mockup S3.
- e2e-s2 đỏ: sửa xong thì chạy `release.sh`.
- Web vẫn chậm: tải sẵn dữ liệu về máy (ảnh chụp: màn làm bài Đọc, đề `efda6ebf…`).

### Output
- Phát âm chấm bằng audio server, không còn lỗ hổng XP C1.
- 3 màn S3 trên PROD giống mockup (so ảnh 3 cỡ máy).
- `e2e-s2` + `e2e-s3` xanh.
- Web tải nhanh nhờ cache ở máy.
- Release xong (`scripts/release.sh`).

### Context
- Lỗi C1 và I1 ở [part-f](2026-11-11-s3-part-f-release.md#lỗi-chưa-sửa-chủ-dự-án-biết).
- Mockup: `docs/specs/sprint-3/design/`. Đang có nhiều file chưa commit (take-screens-unify) — không đụng khi chưa cần.
- Giả định cache: dùng IndexedDB (localStorage chỉ ~5MB, 5.021 từ + đề sẽ tràn). Cache kiểu "hiện bản cũ trước, cập nhật nền". Không cache đáp án đúng của đề chưa làm nếu spec cấm — cần kiểm tra.

### Plan
- [x] 1. Ghi quyết định C1 vào `docs/decisions.md`.
  → thêm 1 dòng ở mục Sản phẩm.
- [x] 2. Điều tra e2e-s2 "answers survive a reload" (màn Đọc): tìm nguyên nhân gốc, sửa, chạy lại.
  → 3 lỗi: (a) taker.tsx ghi `{}` đè localStorage trước khi đọc (Strict Mode chạy effect 2 lần) → thêm cờ `restored`; (b) đồng hồ lệch giữa server và client → `suppressHydrationWarning`; (c) test cũ tìm nút "Thoát", nút đã đổi thành "Danh sách". `e2e-s2` xanh 3/3 lần (57 bước).
- [ ] 3. Chụp 3 màn S3 chạy thật (1440/768/390, sáng/tối) cạnh mockup → lập bảng lệch → sửa từng màn.
  → (1440, sáng) Thư viện từ vựng, Ngữ pháp, Chính tả: khớp mockup demo chạy thật (`demo/index.html`). Ảnh PNG cũ trong `design/screenshots/` là bản trước đợt UX review nên không dùng để so. Lệch nhỏ: thẻ Chính tả thật có nút chọn Chép câu/Điền từ (mockup chỉ ghi chữ); chữ "Lọc" vs "Lọc kỹ năng"; mô tả Luyện tập tổng hợp. Chưa so: các màn con (bài học, luyện, phiên ôn, làm chính tả), 390/768, tối — cần bạn chỉ màn lệch.
- [ ] 4. Đo chậm ở đâu (mạng, API, render) trên màn Đọc và S3 → thêm cache IndexedDB cho đề, từ, bài.
  → Đo local (dev, không đại diện PROD): trang S3 0.7–1.5s, ttfb 0.23–0.46s. PROD: `/api/v1/health` 0.29s (nóng) / 1.8s (khởi động nguội); Vercel `sin1`. Màn làm bài Đọc (`take/.../page.tsx`) gọi 3 lần nối tiếp: start attempt → (đề + hồ sơ) trước khi hiện gì. Chưa đo được trang đã đăng nhập trên PROD. Đề xuất: lưu đề (không đổi) vào IndexedDB theo id+phiên bản, hiện ngay từ cache, bản mới cập nhật nền.
- [x] 5. C1: thiết kế + làm audio từng câu (sinh file audio, lưu bucket Nội dung, API chấm theo audio). Mục này lớn → sẽ viết plan riêng trước khi code.
  → Xong ở [auto-c1-server-audio](2026-11-11-auto-c1-server-audio.md) (nhánh `worker/ep-auto-c1-server-audio`): 240 audio Kokoro, chữ câu không xuống trình duyệt trước khi chấm, gợi ý server đếm. Lệnh đẩy cloud ở mục Kết quả của file đó.
- [ ] 6. `npm test`, `tsc`, `e2e-s2`, `e2e-s3` xanh; review code.
- [ ] 7. Release: `scripts/release.sh <version> <versionCode>` theo [release.md](../docs/release.md).

## Kết quả
