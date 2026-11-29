# Shadowing: tự thêm audio riêng (thay "Adding your own audio is coming soon")

Nhánh: main.
Phụ thuộc: việc trước trong docs/queue.md

### Input
`s6.sh.emptyUser`: tải audio tiếng Anh ≤ 10 phút để luyện shadowing chưa làm.

### Output
- Người dùng tải audio ≤ 10 phút (kiểm định dạng/dung lượng), có bản chép lời (Whisper local hoặc nhập tay), luyện shadowing như bài có sẵn; xoá được; giới hạn dung lượng/người cho gói free.
- Mockup trước, rồi code; test + e2e.

### Context
- Storage Supabase (bucket, RLS theo user); xem code `shadowing` hiện có và `wip` S6. Migration + bucket chạy ở local; PROD do Q29.
- Không tải audio của người khác lên chỗ công khai.

### Plan
- [x] Đọc code shadowing; chốt lưu trữ + giới hạn — bucket riêng `shadowing-user-audio` (private, RLS theo thư mục `<user_id>/`), bảng `shadowing_user_audio`; mp3/m4a/aac/wav/ogg/webm, ≤ 15 MB, ≤ 10 phút, tối đa 5 bài/người (≈ 75 MB), ≤ 200 câu
- [x] Mockup — bỏ: mockup chung (`docs/specs/design/`) đã có tab "Bài của bạn" (trạng thái rỗng); form thêm bài dựng thẳng trên app thật, ảnh chụp ở `docs/reviews/2026-11-29-shadowing-upload/`
- [x] Migration + API + web; test + e2e — `20261129100001_shadowing_user_audio.sql`; API `POST /ielts/shadowing/upload` (xin link tải) → trình duyệt đẩy file thẳng lên Storage (hàm Vercel giới hạn ~4,5 MB) → `POST /ielts/shadowing` (lưu bài + bản chép lời), `DELETE /ielts/shadowing/:id`; player phát theo khoảng thời gian từng câu trong 1 file
- [x] push

## Kết quả
Người học thêm audio riêng ở Shadowing → tab "Bài của bạn": chọn tệp, nhập tên + bản chép lời, lưu; luyện như bài có sẵn (nghe từng câu, ghi âm, chấm, +XP); xoá 2 lần bấm. Chỉ chủ bài thấy bài và file (RLS + bucket private, link ký 2 giờ).
- Chia câu: mỗi dòng / sau `. ? !`. Mốc thời gian mỗi câu chia theo số từ trên độ dài audio (không có Whisper) → lệch vài giây với giọng đọc không đều. Chưa làm: chép lời tự động (Whisper), chỉnh mốc câu bằng tay, bản dịch cho bài riêng.
- Test: `user-audio.test.ts` (chia câu + mốc, 5 ca), `apps/api/src/shadowing-upload.int.test.ts` (4 ca: thêm/xem/riêng tư/xoá, từ chối loại tệp/dung lượng/quá 10 phút/chép lời rỗng/tệp chưa tải, giới hạn 5 bài) chạy trên Supabase local, `tools/shadowing-upload-e2e.mjs` (Chrome thật, 390 + 1440: thêm WAV → bài hiện → player tải file từ Storage private → xoá) đều xanh; `tsc` web sạch, eslint web sạch.
- Migration đã chạy ở Supabase local; PROD do Q29. Không deploy.
