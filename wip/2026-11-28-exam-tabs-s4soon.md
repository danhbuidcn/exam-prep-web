# Các mục "Sắp có" còn lại của Đề thi thử/S4/tab IELTS + deploy cả cụm Q26–Q29

Nhánh: main.
Phụ thuộc: việc trước trong docs/queue.md

### Input
`ieltsSoonTab`, `examSoon`, `s4.soon`, `exam-select` có đề `locked`.

### Output
- Mọi tab/đề đang khoá hoặc "Sắp có" ở Đề thi thử/S4: làm đủ nội dung/chức năng hoặc gỡ khỏi UI nếu không thuộc phạm vi IELTS bản này (ghi lý do trong `completeness.md`).
- Deploy PROD cả cụm Q26–Q29 (migration + bucket nếu có).

### Context
- Dựa `docs/specs/completeness.md`. Đề thi cần nội dung thật: dùng `content/seed` có sẵn; thiếu nội dung thì ẩn đề đó chứ không để "Sắp có".
- Deploy: sao lưu DB, `db push --dry-run` xanh rồi `db push`, `deploy.sh`, kiểm PROD (`/login` 200, các endpoint mới trả 401 khi chưa đăng nhập). Được deploy.

### Plan
- [ ] Xử lý từng mục theo `completeness.md`
- [ ] Test + e2e + ảnh
- [ ] Sao lưu DB, `db push` migration của Q26–Q29, tạo bucket, deploy, kiểm PROD
- [ ] push; cập nhật `wip/index.md`
## Kết quả
