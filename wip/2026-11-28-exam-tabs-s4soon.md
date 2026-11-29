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
- [x] Xử lý từng mục theo `completeness.md` — ẩn 3 ô khoá của Đề thi thử (chỉ còn Nghe + Đọc), ẩn dạng Viết chưa có đề, xoá key `examSoon`, `ieltsSoonTab`, `s4.soon`, `combo*`; sửa mockup + `completeness.md`
- [x] Test + e2e + ảnh — vitest web 146 xanh, `tsc`, eslint sạch; Chrome thật: `/ielts/exam` và Viết theo dạng (Academic/General) không còn chữ "Sắp có" (e2e-s2 cũ kẹt ở bước đầu vì dữ liệu mẫu local, không do thay đổi này)
- [x] Sao lưu DB, `db push` migration của Q26–Q29, tạo bucket, deploy, kiểm PROD — `~/backups/exam-prep-web/prod-public-2026-11-29-q29.dump` (5,3 MB, `pg_dump` chạy trong container `postgres:17` vì máy không có `pg_dump`); chỉ còn 1 migration chưa đẩy (`20261129100001_shadowing_user_audio`, các migration Q26–Q27 đã lên PROD từ các lần deploy trước) → `db push` xong, dry-run "up to date"; bucket `shadowing-user-audio` (private, 15 MB) có trên PROD; deploy lần 1 lỗi build (Q27: server action phải `async`) → sửa `tools/writing/actions.ts`, build local xanh, deploy lần 2 READY; PROD: `/login` 200, `/api/v1/app-version` 200, `tools/grade-writing`, `shadowing`, `shadowing/upload`, `exam/series` đều 401 khi chưa đăng nhập
- [x] push; cập nhật `wip/index.md` — đã push `main`; `wip/index.md` do điều phối cập nhật
## Kết quả
Đề thi thử chỉ còn Nghe + Đọc (gỡ 3 ô khoá), Viết ẩn dạng chưa có đề, bỏ các key "Sắp có" của cụm này; deploy PROD cả cụm Q26–Q29 xong. Quyết định: gỡ thay vì làm thi 4 phần liền (Viết/Nói đã có đường luyện + chấm AI riêng; thi liền cần luồng chấm bất đồng bộ, để sau) — ghi ở `completeness.md`. Còn lại: TOEIC "Sắp có" (Q30), key rác Q33.
