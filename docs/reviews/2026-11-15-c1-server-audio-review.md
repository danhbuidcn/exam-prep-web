# Review C1: audio chính tả từ server (2026-11-15)

Nhánh `worker/ep-auto-c1-server-audio`, `git diff main...HEAD` (bỏ qua 240 file MP3). Task: [wip](../../wip/2026-11-11-auto-c1-server-audio.md).

## Đã kiểm, ổn
- `getDictation` không gửi `text`/`vi`/`words`; ô trống chỉ có độ dài. Chữ câu chỉ có ở `check` và `reveal`.
- Gợi ý do server đếm (RPC nguyên tử); `hints` client gửi bị bỏ qua. "Xem câu" → câu đó 0 XP. Làm lại cùng ngày → 0 XP câu đã xem.
- Bảng mới có RLS (chỉ dòng của mình); hàm `security invoker` nên RLS vẫn áp dụng; `anon` không ghi được gì.
- Thứ tự release đúng `docs/decisions.md` (code cần cột mới → migration trước, rồi nạp audio, rồi deploy).
- Chữ giao diện nằm trong i18n, không có chữ kỹ thuật.

## Important
1. **Đã sửa** · Gợi ý "rửa" được bằng cách làm lại bài: `startDictation` xoá lượt dở dang → số gợi ý của lượt đó mất → lấy chữ đầu ở lượt nháp, làm lại là đủ 10 XP. Sửa: migration `20261115000002_dictation_hint_days.sql` (bảng `dictation_hint_days` đếm gợi ý theo người học + bài + câu + ngày UTC; `dictation_add_hint` ghi cả hai, `set search_path = ''`); chấm lấy số lớn hơn giữa lượt và ngày. Test tích hợp mới (2 gợi ý ở lượt bị xoá → lượt mới 7 XP). Commit `95764f7`.
2. **Chưa sửa (owner quyết)** · JWT trong cookie + anon key công khai → người học gọi thẳng PostgREST được: ghi `xp_events`, gọi `award_xp`, sửa `dictation_attempts.hints`/`results`, tự thêm `dictation_seen`/`dictation_hint_days`. Vượt qua mọi luật C1 (chỉ XP của chính họ). Có từ trước, đụng mọi loại XP; sửa đúng là chỉ server (service role) ghi XP và các bảng chấm điểm. Đã ghi ở mục Còn mở của wip.

## Minor
3. **Đã sửa** · `create policy` ở `20261115000001` không chạy lại được → thêm `drop policy if exists`. Commit `6f824ba`.
4. **Đã sửa** · Nút "Xem câu" không báo mất XP → "Xem câu · 0 XP". Commit `3ec81cd`.
5. Tên file audio = `sha1(câu)[:10]`: ở chế độ Điền từ, biết các từ hiện sẵn + độ dài ô, một script dò từ điển là khớp được hash → ra từ trống trước khi chấm. Khó ngang chạy nhận dạng giọng nói trên chính file audio (vốn không chặn được), nên để Minor. Muốn chặn: đặt tên trên bucket theo hash của file MP3 thay vì của câu.
6. Ngày tính theo UTC (= 7:00 giờ VN): xem lúc 6:59, làm lại lúc 7:01 vẫn có XP. Đã ghi trong spec.
7. API cho app mobile: lượt dở dang mở lại không có `text`/`vi` của câu đã chấm; `/hint` không trả số gợi ý đã dùng; `getDictation` đổi hình dạng (client cũ dùng `text`/`words` sẽ hỏng — mobile chưa dùng Chính tả).
8. Project Nội dung: `dictation_items` cho `anon` đọc → chữ câu lộ nếu sau này đưa `CONTENT_SUPABASE_ANON_KEY` vào app. Giữ khoá này chỉ ở server.
9. Tổng kết hiện `hints % 100`: dùng ≥100 gợi ý thật thì hiện sai. Không đáng kể.

## Kiểm tra sau khi sửa
- `npm test`: core 249, web 81, API 26, shared 45 — xanh (gồm test tích hợp Supabase local).
- `tsc`: shared, API, web sạch; core còn lỗi có sẵn `plan/data.ts:209` (S5, ngoài phạm vi).
- `e2e-s3` chưa chạy lại (thay đổi chỉ ở luật XP phía server và 1 nhãn).
- DB local: đã chạy `20261115000002` bằng `psql` + ghi lịch sử migration (giống cách tác giả làm với `000001`).
