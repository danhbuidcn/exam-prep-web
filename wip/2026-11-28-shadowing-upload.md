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
- [ ] Đọc code shadowing; chốt lưu trữ + giới hạn
- [ ] Mockup
- [ ] Migration + API + web; test + e2e
- [ ] push
## Kết quả
