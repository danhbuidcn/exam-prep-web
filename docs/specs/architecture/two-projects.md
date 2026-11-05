# 2 project Supabase: Cá nhân + Nội dung

Thuộc: [Kiến trúc](index.md). Decision: [decisions.md](../../decisions.md) 2026-11-05.

## Mục tiêu

- Tách dữ liệu chung (đề, bài học, audio) khỏi dữ liệu người dùng.
- Gấp đôi hạn mức Free: mỗi project 500 MB DB, 1 GB file, 5 GB tải ra.
- Làm bài mượt: tải đề 1 lần, trong lúc làm không gọi mạng.
- Dữ liệu cá nhân lưu ít nhất: đáp án đã chọn + điểm.

## Chia project

| Project | Tên Cloud | Chứa | Ai ghi |
| --- | --- | --- | --- |
| **Cá nhân** | `exam-prep` (đang có) | Auth (đăng nhập, đăng ký) · mọi bảng có `user_id` · Storage: file ghi âm, audio người dùng tải lên | App, theo phiên người dùng (RLS) |
| **Nội dung** | `exam-prep-content` (mới) | Đề, câu hỏi, từ, ngữ pháp, chính tả, bài học, bài mẫu, âm · Storage: audio, ảnh | Chỉ script nạp nội dung chạy trên máy |

- Luật: bảng có `user_id` → Cá nhân. Không có → Nội dung.
- Bảng trộn → tách. `media` có `user_id` null (thư viện chung) và có giá trị (người dùng tải lên) → `media` (Nội dung) + `user_media` (Cá nhân).
- Danh sách bảng theo project: [database.md](database.md).

## Không lỗi khoá ngoại

Khoá ngoại (FK) không chạy qua 2 DB. Thay bằng 5 luật:

1. **FK thật chỉ trong cùng project.** VD `deck_words → words` (Nội dung), `srs_cards → user_words` (Cá nhân).
2. **Id nội dung cố định.** Id ghi sẵn trong file seed ở `content/` (uuid sinh 1 lần). Nạp lại seed → upsert theo id, không sinh id mới.
3. **Nội dung không sửa đè, không xoá.** Bảng Nội dung có `version int` + `archived_at timestamptz null`. Sửa đề/bài → tạo bản mới, bản cũ ẩn đi nhưng vẫn còn.
4. **Bảng Cá nhân trỏ sang Nội dung bằng cột `<tên>_ref uuid`** (không phải FK). Bảng lưu đáp án cần chấm theo đề thì thêm `content_version int`. Không chép đề, không chép đáp án đúng.
5. **App kiểm id trước khi ghi.** `ensureContentExists(table, id)` trong `web/src/lib/content/`; không có → báo lỗi, không ghi. Lệnh `npm run check:content-refs` tìm id trỏ tới nội dung không còn; chạy trong test.

## Luồng chạy

```text
Trình duyệt / mobile app / tablet ─▶ Vercel: Web (Next.js) ─▶ REST API /api/v1 (Hono)
                 ├─ userDb()     ─▶ Cá nhân   (Auth, bảng người dùng, RLS)
                 ├─ contentDb()  ─▶ Nội dung  (chỉ đọc, cache trên server)
                 └─ Gemini (chấm Viết/Nói, gia sư) ─▶ kết quả ghi vào Cá nhân
Trình duyệt ─▶ Storage Nội dung (tải thẳng audio, ảnh; link công khai)
Script nạp nội dung (máy owner) ─▶ Nội dung (khoá service)
```

- Đăng nhập, đăng ký → Cá nhân.
- Ghép dữ liệu 2 bên (VD danh sách bài + tiến độ): 2 truy vấn, ghép trong code.
- Nội dung không bí mật: RLS cho phép mọi người `select`; không ai `insert/update/delete` qua app.

## Tốc độ (yêu cầu phi chức năng)

### Làm bài test: 1 lần tải, 1 lần nộp

- 1 đề = 1 dòng `tests`. Cột `body jsonb` chứa đủ phần, nhóm câu, câu hỏi, đáp án đúng, giải thích. Mở đề = 1 truy vấn.
- Server cache đề theo `id + version` (bản đề không bao giờ đổi). Lần mở sau không gọi Supabase.
- Mở đề: trình duyệt nhận cả đề 1 lần, tải trước mọi audio/ảnh của đề trước khi bấm **Bắt đầu**, có thanh phần trăm đã tải.
- Trong lúc làm: chọn đáp án, chuyển câu, hẹn giờ, tô sáng chạy ở trình duyệt, **0 request mạng**. Mỗi lần chọn → lưu vào `localStorage` (bộ nhớ trình duyệt); tải lại trang không mất bài.
- Nộp: 1 request `{ testRef, contentVersion, answers }`. Server chấm bằng đề trong cache, lưu `answers` + điểm.
- Chế độ thi: đáp án đúng không gửi xuống trình duyệt tới khi nộp. Chế độ luyện tập: gửi kèm để chấm ngay.

### Nội dung: tự chứa, ít gọi ra ngoài

- Audio, ảnh, lời thoại, nghĩa tiếng Việt, giải thích: lưu sẵn trong project Nội dung. Không gọi VOA, từ điển, trang ngoài lúc chạy.
- Giải thích đáp án viết sẵn khi nạp seed → xem lại bài không gọi Gemini. Gemini chỉ cho chấm Viết/Nói, gia sư, công cụ.
- Audio: Opus hoặc MP3 64 kbps mono (khoảng 0,5 MB/phút). Tên file có mã băm → cache lâu dài (`Cache-Control: immutable`).
- Ngoại lệ: video khẩu hình ở `sounds.video_url` (YouTube), vì video không vừa 1 GB Storage.

### Cá nhân: lưu ít nhất

- `attempts`: mã đề + bản đề + `answers jsonb` + điểm. Bỏ `attempt_answers`, `error_log`; câu sai, lý do tự gán tính lại từ `answers` + đề.
- Thứ người học tự nhập vẫn lưu (lý do sai tự đổi, cờ, ghi chú): nằm trong `answers`.
- Tô sáng, Part đang mở: chỉ ở `localStorage`, không lưu DB.
- Các bảng `*_progress`, `*_attempts` khác: chỉ lưu lựa chọn + vị trí đang học.
- Viết, Nói chấm bằng Gemini: lưu đủ ở Cá nhân, vì không tính lại được (mỗi lần chấm tốn lượt AI): bài viết / file ghi âm + lời nói (`writing_submissions`, `speaking_submissions`, Storage `speaking-audio`), kết quả chấm (`feedback`), việc AI (`ai_jobs`), lượt đã dùng (`ai_usage`). Gemini không lưu gì; server ghi kết quả vào Cá nhân ngay khi Gemini trả về.

### Cache 3 tầng: lần 2 không gọi lại

Nội dung có `id + version` không bao giờ đổi → lưu lâu, không cần hỏi lại.

| Tầng | Lưu gì | Ở đâu | Hết hạn |
| --- | --- | --- | --- |
| 1. Trình duyệt | Đề, bài học, từ vựng đã mở (JSON) | IndexedDB (kho dữ liệu lớn của trình duyệt, vài trăm MB) | Không hết hạn; bản mới có `version` khác. Quá 200 MB → xoá bản lâu không mở |
| 1. Trình duyệt | Audio, ảnh | Cache Storage qua service worker | Như trên; tên file có mã băm |
| 1. Trình duyệt | Hồ sơ, cài đặt, tiến độ | Bộ nhớ trang (mất khi tải lại) | Xoá ngay sau khi ghi dữ liệu mới |
| 2. Vercel CDN | Phản hồi đọc nội dung: URL có `version` | Máy chủ đệm của Vercel | `Cache-Control: public, max-age=31536000, immutable` |
| 3. Server | Đề trong bộ nhớ hàm server | Next.js `unstable_cache` | Theo `id + version` |

- Mở đề / bài: tìm ở IndexedDB trước → có thì dùng ngay, **0 request**. Không có → gọi server (thường trúng CDN) → lưu IndexedDB.
- Biết có bản mới: mỗi phiên tải 1 lần `content-manifest` (danh sách `id → version`, vài KB). Bản trong máy cũ hơn → tải bản mới khi mở tới.
- Dữ liệu cá nhân không cache lâu ở máy (đổi trên máy khác thì phải thấy). Ngoại lệ: bài đang làm dở ở `localStorage` tới khi nộp.
- Đăng xuất → xoá dữ liệu cá nhân ở máy; giữ cache nội dung (không bí mật).
- Có cache → mở lại đề đã tải không cần mạng.

### Mục tiêu đo được

| Việc | Mục tiêu | Cách đo |
| --- | --- | --- |
| Mở đề (server đã cache) | ≤ 1 giây ra câu 1 | Playwright, mạng giả lập 4G |
| Chọn đáp án, chuyển câu | ≤ 50 ms, 0 request | Playwright đếm request trong lúc làm bài |
| Nộp bài | 1 request, ≤ 1 giây có điểm | Playwright |
| Audio | Tải xong trước khi bấm Bắt đầu | Playwright kiểm `readyState` |
| Mở lại đề đã mở | 0 request tới server | Playwright đếm request lần mở thứ 2 |

## Biến môi trường

| Biến | Dùng ở |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Cá nhân (như hiện tại) |
| `CONTENT_SUPABASE_URL`, `CONTENT_SUPABASE_ANON_KEY` | Nội dung, app chỉ đọc |
| `CONTENT_SUPABASE_SERVICE_ROLE_KEY` | Chỉ script nạp nội dung trên máy; không đưa lên Vercel |

## Chạy local, sao lưu

- Local: thêm `web/supabase-content/` (stack Supabase thứ 2, cổng 5443x; chỉ db, rest, storage, kong; không auth). Thêm khoảng 4 container.
- Sao lưu: chỉ project Cá nhân. Nội dung dựng lại từ `content/` trong git + file audio gốc.
- Cả 2 project tự tạm dừng nếu 7 ngày không dùng (Free). Gói Free cho tối đa 2 project chạy cùng lúc.
