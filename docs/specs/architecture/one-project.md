# 1 project Supabase: nhóm bảng Cá nhân + Nội dung

Thuộc: [Kiến trúc](index.md). Decision: [decisions.md](../../decisions.md) 2026-11-23 (thay quyết định 2 project của 2026-11-05).

## Mục tiêu

- Một project, một bộ migration (`supabase/migrations/`), một client, một bộ biến môi trường. Số người dùng thật dưới 10, không cần nhân đôi hạn mức Free.
- Làm bài mượt: tải đề 1 lần, trong lúc làm không gọi mạng.
- Dữ liệu cá nhân lưu ít nhất: đáp án đã chọn + điểm.

## Hai nhóm bảng

| Nhóm | Chứa | Ai ghi |
| --- | --- | --- |
| **Cá nhân** | Auth · mọi bảng có `user_id` · Storage: file ghi âm, audio người dùng tải lên | App, theo phiên người dùng (RLS theo `user_id`) |
| **Nội dung** | Đề, câu hỏi, từ, ngữ pháp, chính tả, bài học, bài mẫu, âm · Storage: bucket audio | Chỉ script nạp nội dung chạy trên máy (khoá service) |

- Luật: bảng có `user_id` → Cá nhân. Không có → Nội dung.
- Bảng trộn → tách. `media` có `user_id` null (thư viện chung) và có giá trị (người dùng tải lên) → `media` (Nội dung) + `user_media` (Cá nhân).
- Danh sách bảng: [db-personal.md](db-personal.md), [db-content.md](db-content.md).

## Luật nội dung

1. **Chỉ đọc với app.** RLS: `anon` và `authenticated` có `select`; không có policy `insert/update/delete`. Chỉ khoá service (script nạp, test) ghi được.
2. **Id nội dung cố định.** Id ghi sẵn trong file seed ở `content/` (uuid sinh 1 lần). Nạp lại seed → upsert theo id.
3. **Không sửa đè, không xoá.** Bảng Nội dung có `version int` + `archived_at timestamptz null` (`content_version`, `archived_at` giữ nguyên). Sửa đề/bài → bản mới, bản cũ ẩn đi.
4. **Cột `<tên>_ref uuid` giữ nguyên**, chưa đổi sang FK. Bảng lưu đáp án cần chấm theo đề thì có `content_version int`. FK thật tới bảng Nội dung: để sau, làm từng chỗ.
5. **App kiểm id trước khi ghi** (`ensureContentExists`); `npm run check:content-refs` tìm id trỏ tới nội dung không còn.

## Luồng chạy

```text
Trình duyệt / mobile app / tablet ─▶ Vercel: Web (Next.js) ─▶ REST API /api/v1 (Hono)
                 ├─ userDb()     ─▶ bảng Cá nhân  (Auth, RLS theo người dùng)
                 ├─ contentDb()  ─▶ bảng Nội dung (chỉ đọc, cache trên server)
                 └─ Gemini (chấm Viết/Nói, gia sư) ─▶ kết quả ghi vào bảng Cá nhân
Trình duyệt ─▶ Storage (tải thẳng audio, ảnh; link công khai)
Script nạp nội dung (máy owner) ─▶ bảng Nội dung (khoá service)
```

- `contentDb()` dùng khoá `anon` của chính project này; `adminContentDb()` là client service-role chung.
- Ghép dữ liệu 2 nhóm (VD danh sách bài + tiến độ): 2 truy vấn song song, ghép trong code.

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
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | App (Cá nhân + đọc Nội dung) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server, script nạp nội dung; không đưa ra trình duyệt |

## Chạy local

- `supabase start` ở thư mục gốc (`supabase/`, project_id `web`): 1 stack, mọi bảng. Nạp nội dung: `npm run content:seed` và các script trong `content/scripts/`.
- Project Free tự tạm dừng nếu 7 ngày không dùng.
