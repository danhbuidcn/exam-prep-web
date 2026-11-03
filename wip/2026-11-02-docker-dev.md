# Chạy toàn bộ bằng Docker + key Gemini

### Input
- Bạn (2026-11-02): mọi thứ phải dựng bằng Docker. Đã có key Gemini (project 535171215412). Hỏi dùng 3 key xoay vòng.
- Bạn (2026-11-03): giới hạn AI hiện tại là 8 lượt/người/ngày; muốn nâng lên 80 lượt/người/ngày và dùng 2 Gemini API key thuộc 2 project trên 2 tài khoản Google khác nhau, chuyển sang key/project còn quota khi project hiện tại hết quota.
- Bạn (2026-11-03): muốn lưu nội dung học (danh sách bài học, bài giảng, văn bản/file phục vụ chính tả, v.v.) trên Supabase và giảm tối đa phụ thuộc API/dịch vụ bên ngoài.

### Plan
- [x] Thêm `docker-compose.yml` ở gốc: service `web` (Node 24, chạy `next dev` cổng 3002, đọc `web/.env.local`). Supabase vẫn chạy bằng `supabase start` (CLI này tự dựng các container Docker của nó).
- [x] Tắt `next dev` đang chạy ngoài Docker, bật bằng `docker compose up -d`, kiểm tra `/login`.
- [x] Cập nhật README (Quick start) + ghi quyết định vào `docs/decisions.md`.
- [ ] Cập nhật giới hạn mặc định từ 8 lên 80 lượt/người/ngày và hỗ trợ chuyển giữa 2 Gemini key/project khi hết quota. Trước khi triển khai, kiểm tra điều khoản Gemini và xác nhận giới hạn chung 80 lượt/ngày có giữ nguyên hay cần đổi; quota được tính theo project, không theo từng key.
- [ ] Rà soát và chốt lưu trữ nội dung: dữ liệu có cấu trúc, bài học, bài giảng và transcript/chính tả trong Supabase Postgres; audio/ảnh/file nhị phân trong Supabase Storage; nạp nội dung trước, không gọi API nguồn nội dung khi học. Giữ các dịch vụ ngoài chỉ cho chức năng thật sự cần thiết như Gemini chấm/gia sư, và ưu tiên xử lý speech/TTS tại máy hoặc sinh sẵn.

### Kết quả
- 2026-11-02 · Thêm [docker-compose.yml](../web/docker-compose.yml). App chạy trong container `exam-prep-web-web-1`, `/login` trả 200, container gọi Supabase trả 200.
- 2026-11-02 · Key Gemini lưu ở `web/.env.local` (file env duy nhất). `gemini-3.5-flash-lite` trả lời OK; `gemini-3.8-flash` lúc báo 503 (Google quá tải), lần chạy chậm hơn trả "OK".
- 2026-11-03 · Ghi nhận yêu cầu đổi quota mỗi người từ 8 lên 80 lượt/ngày và dự phòng bằng 2 key thuộc 2 project/tài khoản Google riêng; chưa triển khai. Cần kiểm tra điều khoản/quota Gemini và làm rõ trần chung 80 lượt/ngày.
- 2026-11-03 · Ghi nhận yêu cầu tập trung dữ liệu/nội dung học trên Supabase và giảm phụ thuộc dịch vụ ngoài. Định hướng: Postgres cho nội dung có cấu trúc/văn bản, Supabase Storage cho audio/ảnh/file; chưa triển khai rà soát spec.
- 2026-11-02 · Cập nhật [README.md](../README.md), [decisions.md](../docs/decisions.md).
- 2026-11-02 · Bạn yêu cầu đặt file Docker trong `web/`: chuyển sang [web/docker-compose.yml](../web/docker-compose.yml), container mới `web-web-1`, `/login` trả 200.
