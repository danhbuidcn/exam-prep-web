# Bài phát âm: bỏ nút 0.75×, phím Enter, tải trước, nộp không chờ

### Input
Owner (ảnh Chặng 0 · Bước 1): bỏ nút 0.75× cạnh loa; cho dùng phím Enter. Tải trước mọi nội dung trước khi làm bài; nộp chạy nền để mượt.

### Plan
- [x] Bỏ nút 0.75× + Enter = Kiểm tra / Tiếp tục → commit 52f32ccc
- [x] Core: start trả thêm `keys` (đáp án + audio sau khi trả lời) cho từng câu → `PronKey`, test core 18/18
- [x] Web: chấm ngay trên máy bằng `gradeItem`, gửi đáp án lên server chạy nền; Xem kết quả chờ các lượt gửi xong → [pron-run.ts](../apps/web/src/_pages/pronunciation/step/ui/pron-run.ts)
- [x] Web: tạo lượt làm bài ngay khi mở thẻ lý thuyết; tải trước toàn bộ audio
- [x] Test core + web, check, commit, push 3ca5c0cc
- [ ] Deploy web (bị chặn quyền, chờ owner)

### Kết quả
- Sửa lỗi do commit 52f32ccc cắt cụt dòng cuối `pron.css` → b4e36334.
- Chạy thử local (Chặng 0 · Bước 1, chỉ dùng phím Enter): bấm Enter → hiện đúng/sai sau 35–52ms; vào bài sau thẻ lý thuyết 9ms; server chấm 7/8 khớp máy; 0 lỗi trang.
- `apps/web/scripts/e2e-pron.mjs` đã cũ (trang bản đồ Phát âm không còn) → chưa sửa.
