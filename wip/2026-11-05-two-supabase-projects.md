# Tách 2 project Supabase: Cá nhân + Nội dung

## Input

Owner 2026-11-05: tạo 2 project (bổ sung: tốc độ — đề tải 1 lượt; Nội dung hạn chế gọi ngoài; Cá nhân chỉ lưu đáp án chọn).

Chi tiết: tạo 2 project trên tài khoản Supabase (hiện có 1).
- Project 1 **Cá nhân** (`exam-prep`, project đang có): đăng nhập/đăng ký + mọi dữ liệu của người dùng.
- Project 2 **Nội dung** (`exam-prep-content`, mới): chỉ lưu template bài học, đề, từ vựng, file âm thanh.
- Yêu cầu: chạy ổn, không lỗi khoá ngoại.

## Output

- `docs/specs/architecture/two-projects.md`: luật chia bảng, luật tham chiếu chéo, luồng đọc/ghi.
- `docs/decisions.md`: 1 dòng decision.
- `database.md`: mỗi bảng ghi thuộc project nào.
- Kế hoạch code (làm ở task sau, khi owner duyệt thiết kế).

## Context — thiết kế đề xuất

### 1. Chia bảng

| Project | Bảng | Ai ghi |
| --- | --- | --- |
| Nội dung | `tests` `test_sections` `question_groups` `questions` · `words` `decks` (bộ có sẵn) `deck_words` `collocations` `phrasal_verbs` `ideas` · `grammar_tiers` `grammar_topics` `grammar_lessons` `grammar_exercises` · `dictation_items` · `writing_prompts` `speaking_prompts` · `media` `media_sentences` `sounds` `sound_words` `lessons` `samples` `toeic_sw_prompts` · Storage: audio, ảnh | Chỉ script nạp nội dung (khoá service, chạy trên máy) |
| Cá nhân | Auth · `profiles` `user_settings` `ielts_profiles` `toeic_profiles` `xp_events` `streaks` `badges` `notifications` `ai_jobs` `ai_usage` `ai_cache` `content_reports` · `attempts` `attempt_answers` `error_log` · `user_ideas` `user_words` `srs_cards` `review_logs` · `grammar_progress` `grammar_mistakes` `grammar_checks` `dictation_attempts` · `writing_submissions` `speaking_submissions` `feedback` `rewrite_attempts` `ws_mistakes` · `plans` `plan_items` `mastery` · `media_saves` `shadow_attempts` `pron_attempts` `lesson_progress` `chat_threads` `chat_messages` `tool_runs` · Storage: file ghi âm, bản sao lưu | App, theo phiên người dùng (RLS) |

Luật: bảng có `user_id` → Cá nhân. Bảng không có `user_id` → Nội dung. Bảng trộn cả hai (`media.user_id?`, `decks` người dùng tự tạo) → tách: bản người dùng nằm ở Cá nhân (`user_media`, `user_decks`).

### 2. Không lỗi khoá ngoại

Khoá ngoại không chạy qua 2 DB. Thay bằng 5 luật:

1. **Khoá ngoại thật vẫn giữ trong cùng project.** VD `questions → tests` (Nội dung), `srs_cards → auth.users` (Cá nhân).
2. **Id nội dung cố định, không đổi.** Id ghi sẵn trong file seed ở `content/` (uuid sinh 1 lần, lưu vào file). Nạp lại seed → cùng id (upsert theo id).
3. **Nội dung không sửa đè, không xoá.** Sửa bài → tạo bản mới (`version` + 1), bản cũ giữ lại và ẩn bằng `archived_at`. Bảng Cá nhân trỏ tới bản nào vẫn tìm thấy đúng bản đó.
4. **Bảng Cá nhân lưu ít nhất.** Chỉ lưu `<bảng>_ref uuid` (không phải FK) + `content_version int` + đáp án người dùng chọn. Không chép đề, không chép đáp án đúng: cần thì đọc từ bản nội dung đúng `version`.
5. **App kiểm id trước khi ghi.** Hàm `ensureContent(table, id)` trong `web/src/lib/content/` gọi project Nội dung; không có → báo lỗi, không ghi. Thêm script `npm run check:refs` tìm id mồ côi (id trỏ tới nội dung không còn), chạy trong test.

### 3. Luồng chạy

- Đăng nhập, đăng ký, dữ liệu học → `userDb()` → project Cá nhân.
- Đọc bài học, đề, audio → `contentDb()` (mới) → project Nội dung. Chỉ đọc, khoá anon, RLS `select` cho mọi người (nội dung không bí mật).
- Ghép dữ liệu (VD danh sách bài + tiến độ): 2 truy vấn rồi ghép trong code. Nội dung ít đổi → cache phía server (Next.js `unstable_cache`, làm mới khi nạp seed) → nhanh hơn 1 DB.
- Audio: link công khai của Storage project Nội dung, trình duyệt tải thẳng, không qua Vercel → đỡ băng thông Vercel.

### 3b. Tốc độ (yêu cầu phi chức năng)

Owner: làm bài test phải mượt, tải 1 lượt; nội dung hạn chế gọi ra ngoài; dữ liệu cá nhân lưu ít nhất.

**Làm bài test: 1 lần tải, 1 lần nộp**
- 1 đề = 1 dòng: `tests.body jsonb` chứa đủ phần, nhóm câu, câu hỏi, đáp án đúng, giải thích. Bảng `test_sections`, `question_groups`, `questions` gộp vào `body` → mở đề = 1 truy vấn.
- Server cache đề theo `id + version` (đề không đổi) → lần mở sau không gọi Supabase.
- Mở đề: trình duyệt nhận cả đề 1 lần, tải trước mọi audio/ảnh của đề (`preload`) trước khi bấm Bắt đầu, có thanh phần trăm đã tải.
- Trong lúc làm: chọn đáp án, chuyển câu, hẹn giờ chạy hoàn toàn ở trình duyệt, **0 lần gọi mạng**. Đáp án tự lưu vào `localStorage` (bộ nhớ trình duyệt) mỗi lần chọn → tải lại trang không mất bài.
- Nộp: 1 request gửi `{ test_ref, version, answers }`. Server chấm bằng đề trong cache.
- Đáp án đúng không gửi xuống trình duyệt ở Chế độ thi (chỉ gửi sau khi nộp); Chế độ luyện tập thì gửi kèm để chấm ngay.

**Project Nội dung: tự chứa, ít gọi ra ngoài**
- Audio, ảnh, bản ghi chữ, nghĩa tiếng Việt, giải thích: lưu sẵn trong project Nội dung (Storage + `body`). Không nhúng link VOA, YouTube, từ điển ngoài lúc chạy.
- Giải thích đáp án viết sẵn khi nạp seed → không gọi Gemini khi xem lại bài. Gemini chỉ dùng cho chấm Viết/Nói, gia sư.
- File audio: nén (định dạng Opus hoặc MP3, 64 kilobit/giây mono khoảng 0,5 MB/phút), tên file có mã băm → trình duyệt cache lâu dài (`Cache-Control: immutable`).

**Project Cá nhân: lưu ít nhất**
- `attempts`: `user_id`, `test_ref`, `content_version`, `mode`, `answers jsonb` (`{"<mã câu>": "B"}`), `score smallint` (owner chốt lưu điểm để thống kê nhanh), `started_at`, `submitted_at`. Bỏ bảng `attempt_answers`; `error_log` tính ra từ `answers`, không lưu riêng.
- Câu sai, chi tiết từng phần: tính lại từ `answers` + đề trong cache. Điểm tổng lưu sẵn ở `score`.
- Áp dụng tương tự cho bảng `*_progress`, `*_attempts` khác: chỉ lưu lựa chọn + vị trí đang học.

**Mục tiêu đo được**
- Mở đề lần đầu (đã cache server): tối đa 1 giây ra câu 1; audio tải xong trước khi bắt đầu.
- Chọn đáp án / chuyển câu: tối đa 50 mili giây, không có request mạng.
- Nộp bài: 1 request, tối đa 1 giây có điểm.
- Kiểm bằng Playwright: đếm request trong lúc làm bài = 0.

### 4. Biến môi trường

| Biến | Dùng ở |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Cá nhân (như hiện tại) |
| `CONTENT_SUPABASE_URL`, `CONTENT_SUPABASE_ANON_KEY` | Nội dung, app chỉ đọc |
| `CONTENT_SUPABASE_SERVICE_ROLE_KEY` | Chỉ script nạp nội dung trên máy, không đưa lên Vercel |

### 5. Chạy local và sao lưu

- Local: thêm thư mục `web/supabase-content/` (stack Supabase thứ 2, cổng 5443x, chỉ bật db, rest, storage, kong; không auth). Thêm khoảng 4 container.
- Sao lưu: chỉ project Cá nhân. Nội dung dựng lại được từ `content/` trong git + file audio gốc.
- Free: mỗi project 500 MB DB, 1 GB file, 5 GB tải ra; 2 project = đủ suất Free. Cả 2 tự tạm dừng nếu 7 ngày không dùng.

## Plan

- [x] `docs/decisions.md`: thêm decision 2 project + luật đặt tên không viết tắt (mục 6).
- [x] Viết `docs/specs/architecture/two-projects.md` từ mục Context trên; link từ `architecture/index.md`.
- [x] `database.md` + `sprint-N/design/db.md`: ghi project cho từng bảng; đổi cột tham chiếu chéo thành `<bảng>_ref` + `content_version`; thêm `archived_at` cho bảng Nội dung; tách `user_media`, `user_decks`.
- [x] Thêm mục Tốc độ (3b) vào `two-projects.md`; gộp `test_sections`/`question_groups`/`questions` vào `tests.body`; bỏ `attempt_answers`, `error_log` trong `database.md` + `sprint-2/design/db.md`.
- [x] Sơ đồ `exam-prep.architecture.json` + `.html`: vẽ 2 project.
- [x] Ghi kế hoạch code (task riêng, chờ duyệt): `contentDb()`, `ensureContent()`, `check:refs`, stack local thứ 2, tạo project Cloud, biến môi trường Vercel.
- Làm sau khi phiên `lean-docs` commit (đang sửa `database.md`, `sprint-1/design/db.md`).

### 6. Đặt tên trong code (owner 2026-11-05)

- Tên biến, hàm, bảng, cột: viết đủ chữ, không viết tắt khó hiểu. Giữ viết tắt phổ biến: `id`, `url`, `db`, `api`, `ai`, `srs`.
- Đổi tên bảng trong thiết kế: `ws_mistakes` → `writing_speaking_mistakes`, `pron_attempts` → `pronunciation_attempts`, `toeic_sw_prompts` → `toeic_speaking_writing_prompts`.
- Code đã có: chỉ đổi khi đụng tới file đó, không đổi hàng loạt.

## Kết quả

- 2026-11-05 · decisions.md thêm 2 dòng; tạo `architecture/two-projects.md`, link từ `architecture/index.md`. Bỏ `user_decks` (S3 không có bộ thẻ tự tạo); chỉ tách `user_media`.
- 2026-11-05 · `database.md` chia cột Nội dung / Cá nhân. S2 db.md viết lại: `tests.body` chứa cả đề; `attempts.answers` + điểm; bỏ `test_sections`, `question_groups`, `questions`, `attempt_answers`, `error_log`. S1, S3–S7 db.md: cột trỏ chéo đổi thành `*_ref` + `content_version`; đổi tên bảng/cột viết tắt; S6 tách `user_media`. Sửa theo: S2 F7, S2 index, S3 F2, S4 F8, S8 index.
- 2026-11-05 · Sơ đồ: JSON nguồn qua `archify validate` (0 lỗi). `exam-prep.html` giữ viewer tự làm (Navy/Graphite/Sáng), sửa khối: Người học → Web + API (Vercel) → Supabase Cá nhân / Nội dung; Gemini; Script nạp nội dung. Chụp 1440px và 390px: không vỡ, không cuộn ngang. Xoá luôn chữ thừa `/exam-prep-web` trong CSS.
- 2026-11-05 · Kế hoạch code: [2026-11-05-two-projects-code.md](2026-11-05-two-projects-code.md) (chờ duyệt).
- 2026-11-05 · Owner: mũi tên lệch → vẽ mũi tên bằng SVG, đo vị trí thật của khung (JS, vẽ lại khi đổi cỡ). Màn ≤ 900px giữ mũi tên dọc cũ. Chụp 1440px, 1024px: 5 mũi tên nối đúng khung, chữ không bị che.
- 2026-11-05 · Owner: kết quả Gemini chấm Viết/Nói lưu ở Cá nhân → ghi rõ trong two-projects.md (mục Cá nhân, Luồng chạy) và sơ đồ (nhãn mũi tên Gemini, chi tiết khung Cá nhân + Gemini).
- 2026-11-05 · Owner: cache cả ở web → two-projects.md thêm mục "Cache 3 tầng" (IndexedDB + service worker, CDN Vercel, server) + mục tiêu "mở lại đề = 0 request"; kế hoạch code thêm bước 5b.
- 2026-11-05 · Owner: thêm mũi tên Gemini → Supabase Cá nhân ("kết quả chấm → lưu feedback, ai_jobs"), đi vòng dưới + phải để không cắt khung khác. Chụp 1440px, 1024px: đúng.
- 2026-11-05 · Owner chọn tách web / API cách a → decisions.md, architecture/index.md (bảng đích), two-projects.md (luồng), sơ đồ: khung Web, REST API, App điện thoại (sau này) gọi chung /api/v1. Chụp 1440px, 1024px, 390px: mũi tên nối đúng, chữ không bị che. Kế hoạch code thêm bước 0 (Task 9c).
- 2026-11-05 · Owner: đổi "App điện thoại" → "Mobile app / tablet" (sơ đồ, index.md, two-projects.md, decision mới).
