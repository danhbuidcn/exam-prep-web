# Chạy toàn bộ bằng Docker + key Gemini

### Input
- Bạn (2026-11-02): mọi thứ phải dựng bằng Docker. Đã có key Gemini (project 535171215412). Hỏi dùng 3 key xoay vòng.

### Plan
- [x] Thêm `docker-compose.yml` ở gốc: service `web` (Node 24, chạy `next dev` cổng 3002, đọc `web/.env.local`). Supabase vẫn chạy bằng `supabase start` (CLI này tự dựng các container Docker của nó).
- [x] Tắt `next dev` đang chạy ngoài Docker, bật bằng `docker compose up -d`, kiểm tra `/login`.
- [x] Cập nhật README (Quick start) + ghi quyết định vào `docs/decisions.md`.
- [ ] Xoay vòng 3 key: chưa làm. Lý do: giới hạn Gemini tính theo project, 3 key cùng project dùng chung 1 hạn mức.

### Kết quả
- 2026-11-02 · Thêm [docker-compose.yml](../web/docker-compose.yml). App chạy trong container `exam-prep-web-web-1`, `/login` trả 200, container gọi Supabase trả 200.
- 2026-11-02 · Key Gemini lưu ở `web/.env.local` (file env duy nhất). `gemini-3.5-flash-lite` trả lời OK; `gemini-3.8-flash` lúc báo 503 (Google quá tải), lần chạy chậm hơn trả "OK".
- 2026-11-02 · Cập nhật [README.md](../README.md), [decisions.md](../docs/decisions.md).
- 2026-11-02 · Bạn yêu cầu đặt file Docker trong `web/`: chuyển sang [web/docker-compose.yml](../web/docker-compose.yml), container mới `web-web-1`, `/login` trả 200.
