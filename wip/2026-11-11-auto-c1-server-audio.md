# C1: audio từng câu trên server để chấm phát âm (S3)

## Input
Owner (2026-11-11): chạy tự động, dùng hết token 2 account để làm xong app. Toàn quyền theo `docs/decisions.md`.
Quyết định 2026-11-11 (decisions.md): C1 không chấp nhận rủi ro, làm audio từng câu trên server để chấm. Bối cảnh: [s3-followups bước 5](2026-11-11-s3-followups-release.md), [part-f lỗi C1/I1](2026-11-11-s3-part-f-release.md).

## Plan
- [ ] Đọc code + spec liên quan (S3 chính tả/phát âm, `docs/specs/architecture/speech.md`, content.md); viết thiết kế ngắn vào file này
- [ ] Sinh audio từng câu (free: Kokoro TTS hoặc tương đương), lưu bucket project Nội dung, migration nếu cần
- [ ] API chấm/cộng XP dựa trên audio server, bỏ lỗ hổng XP C1; sửa I1 nếu liên quan
- [ ] Giao diện dùng audio server thay giọng trình duyệt
- [ ] Test unit + tích hợp + `e2e-s3` xanh; tự review diff
- [ ] Đánh dấu bước 5 trong `2026-11-11-s3-followups-release.md` là xong (trỏ sang file này)
- [ ] Không deploy (release gộp ở việc release sau); ghi lệnh cần chạy để đẩy audio + migration lên cloud vào Kết quả

## Kết quả
