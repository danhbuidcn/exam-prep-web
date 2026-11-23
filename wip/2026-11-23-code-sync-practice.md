# Code đồng bộ: Shadowing, Bài học, Trợ lý, Kho mẫu/Công cụ (đang là "Sắp có")

Trạng thái: ✅ xong (worker ep-code-sync-practice, 2026-11-23), chờ merge. Độc lập các plan khác về file (thêm route mới + `packages/shared/src/nav.ts`).

## Input
Báo cáo [web vs mockup](../docs/reviews/2026-11-23-web-vs-mockup-gaps.md) (Major: màn mockup có, web rơi vào `ComingSoon`). Mockup chuẩn: [s6-practice.md](../docs/specs/design/screens/s6-practice.md), `demo/js/screens/s6-practice.js`; spec sprint-6 tương ứng.

## Context
- `app/(app)/[program]/[[...slug]]/page.tsx` trả `ComingSoon` cho `shadowing`, `lessons`, `tutor`, `samples`, `tools`.
- Menu "Nghe & Nói" đã có tab Chính tả · Shadowing · Phát âm; Phát âm do [F8](2026-11-20-code-pronunciation-f8.md) làm — không đụng.
- Chấm AI dùng lại hạ tầng S4; lượt 80/ngày; chữ qua i18n riêng (`lib/i18n-s6/`).
- **Cần owner chốt trước khi chạy:** làm cả 5 màn hay chỉ Shadowing + Bài học (Trợ lý/Kho mẫu lớn).

## Plan
- [x] Bước 0 (worker): đọc code, chốt phạm vi, dựng khung chung (i18n-s6, s6-routes, export core) → phạm vi ở mục dưới; khung: `apps/web/src/lib/i18n-s6/<tính năng>.ts`, `apps/api/src/s6-<tính năng>-routes.ts`, `packages/core/src/s6/<tính năng>/`; tsc 3 gói xanh
- [x] Shadowing: lộ trình + bài + chấm (theo mockup), nối Nghe & Nói → `/ielts/shadowing` (tab Nghe & Nói), `/ielts/shadowing/[id]`, `/toeic/shadowing`; bài = 30 bài chính tả (audio từng câu + bản dịch, loại "Truyện") + đề Nói Part 1/2/3 (giọng trình duyệt), như bản mockup chạy thật; chấm ở server `scoreShadowSentence` (whisper qua `/ielts/speaking/transcribe`), test `score.test.ts` 7/7; tra từ + Lưu từ dùng API từ vựng S3; `awardXpOnce` nay tự kiểm trùng (index unique DB chỉ phủ loại S3/S4)
- [x] Bài học (`lessons`): danh sách + bài theo dạng đề (`qtype/lesson` đã thuộc road-tiers — dùng chung, không làm lại) → `/ielts/lessons` (6 tab, `?criterion=`, Tiếp tục), `/ielts/lessons/[code]` chat toàn màn + Dàn bài + tổng kết +30 XP (`lesson_done`); 7 bài tĩnh trong `packages/core/src/s6/lessons/`; chấm `grade.ts` có test; bài mở gọi AI `lesson_check` (`POST /ielts/lessons/check`)
- [x] Trợ lý / Kho mẫu / Công cụ: làm theo phạm vi owner chốt; phần chưa làm giữ `ComingSoon` → Gia sư `/ielts/tutor` + `/toeic/tutor` (chat chạy dần `POST /ielts/tutor/chat`, tách `<meta>` có test, lượt AI/hết lượt/chưa cấu hình) + nút nổi mọi trang; Bài mẫu `/ielts/samples` + `/ielts/samples/[slug]` (3 Viết + 3 Nói, Hiện/Ẩn, Lưu từ, FAQ); Công cụ thêm nhóm Viết/Nói dẫn tới luồng chấm S4, Impromptu, Bài mẫu; dán bài chấm + sinh bài mẫu ghi "Sắp có". Không còn route nào của menu rơi vào `ComingSoon`
- [x] Đối chiếu Impromptu và phản hồi Viết/Nói với mockup, sửa lệch → Impromptu thiếu tab "Luyện | Lịch sử" (web dùng nút biểu tượng) → đã sửa (`components/ws/impromptu-tabs.tsx`); trang Nhận xét rỗng + 2 bài mẫu khớp ảnh `s4-write-speak-65`; chấm thật bằng AI (mockup giả lập 1,5 s) là chủ ý, giữ; link "Luyện đề" của Bài học sửa về `/ielts/mock-tests?skill=…` (`/ielts/writing` không có trang)
- [x] Chụp 390/1440 sáng so ảnh `s6-*`; `npm test`, `tsc`, `lint` xanh → 22 ảnh (11 màn × 390/1440, web thật + Supabase local, `apps/web/scripts/s4-shot.mjs`): 0 lỗi trang, 0 tràn ngang, bố cục khớp ảnh `s6-practice-01/19/56/80/114`; bấm thử bằng trình duyệt: bài học (bắt đầu → bài tập), gia sư gửi tin, tra từ "market" + Lưu từ, báo chặn micro; API: chấm 100% → +10 XP, lần 2 cùng ngày 0 XP, `lesson_done` +30 rồi 0, `/toeic/tutor` + `/toeic/shadowing` mở được. vitest: shared 45 · core 351 (có test tích hợp DB) · api 46 · web 97 xanh; `tsc` core/api/web sạch; `eslint` web sạch

## Kết quả

**Đã đổi**
- 5 màn hết "Sắp có": Shadowing (thư viện + trình phát ghi âm chấm từng từ), Bài học dạng chat, Gia sư AI (trang + nút nổi), Bài mẫu band 9, Công cụ (thêm nhóm Viết/Nói). TOEIC dùng chung Shadowing + Gia sư.
- Khung chung: `packages/core/src/s6/<tính năng>/`, `apps/api/src/s6-*-routes.ts`, `apps/web/src/lib/i18n-s6/<tính năng>.ts`.
- `awardXpOnce` tự tra trùng trước khi cộng (index unique trong DB chỉ phủ loại XP S3/S4, nên `shadow_sentence`, `lesson_done` trước đây có thể cộng 2 lần).
- Impromptu có tab "Luyện | Lịch sử" như mockup; link "Luyện đề" của Bài học trỏ về `/ielts/mock-tests?skill=…`.

**Tự chốt (owner không trả lời được)**
- Làm cả 5 màn, mức dùng được; **không thêm migration** vì plan single-db đang gộp DB. Tim, tuỳ chọn trình phát, tiến độ bài học, lịch sử chat lưu trên máy (localStorage).
- Bài Shadowing lấy từ 30 bài Chính tả (audio từng câu + bản dịch) và đề Nói Part 1/2/3 (giọng trình duyệt), như bản mockup chạy thật; bảng `media` VOA để S8. Mở 1 bài Shadowing gốc Chính tả sẽ đánh dấu các câu "đã xem hôm nay" để Chính tả không trả XP cho câu đó trong ngày (giữ quyết định C1).
- Chấm Shadowing ở server từ chữ whisper nghe được (không lưu ghi âm), không tốn lượt AI.
- Nội dung Bài học (7 bài) và Bài mẫu (3 Viết + 3 Nói) là dữ liệu tĩnh trong `core`, phần giải thích chỉ có tiếng Việt.
- Gia sư tính lượt vào trần chung 80/ngày giống `askNow` S3; trần riêng mỗi người (đếm theo `ai_jobs`) chưa đếm lượt chat.

**Còn lại**
- Shadowing "Bài của bạn" (tải tệp, whisper tách thời điểm từng từ), tra từ hỏi AI khi từ không có trong thư viện, IPA từng câu.
- Gia sư: panel 420px + panel ngữ cảnh (Viết/kết quả), 🎤 nói thành chữ, tự đọc, lỗi gần đây trong lời nhắc; lưu hội thoại ở DB (`chat_threads`).
- Bài học: ô "Hỏi thêm về bài này", khối "Gia sư biết gì về bạn", tiến độ lưu DB (`lesson_progress`).
- Công cụ: dán bài để chấm, sinh bài mẫu theo đề, lịch sử.
- Nhiều nội dung hơn (S8). Khi có migration S6: index unique cho XP S6 và các bảng `shadow_attempts`, `lesson_progress`, `chat_*`.
- Release cuối sprint thuộc plan release-all (coordinator).

### Phạm vi worker chốt (owner không trả lời được → tự chốt, toàn quyền)
Làm cả 5 màn ở mức "dùng được thật", phần cần hạ tầng mới để sau:
- **Không thêm migration** (plan single-db đang gộp DB cùng lúc). Dữ liệu người dùng nhỏ (tim, tuỳ chọn, tiến độ bài học, lịch sử chat) lưu trên máy; XP qua `award_xp` có sẵn (`awardXpOnce`, không cộng trùng).
- **Nội dung mẫu** nằm trong `packages/core/src/s6/*` (dữ liệu tĩnh), như mockup; nội dung thật nạp ở S8.
- **Shadowing:** thư viện (tab loại có đếm, trình độ, tìm, ≤ 5 phút, sắp xếp, tim) + trình phát (đọc bằng giọng trình duyệt vì chưa có audio VOA; tốc độ/lặp/chờ; bản dịch) + ghi âm → `/ielts/speaking/transcribe` (whisper, không tốn lượt AI) → chấm LCS tại `core` (DoD: 83%, `5`=`five`, rỗng 0%) → +10 XP lần đầu trong ngày. "Bài của bạn" (tải tệp) để sau: cần whisper tách thời điểm từng từ.
- **Bài học:** danh sách 6 tab + `?criterion=` + "Tiếp tục chỗ bạn dừng"; màn chat: thẻ mở đầu, dạy, bài tập choice/short/dictation (chấm tại máy, sai 1 gợi ý, sai 2 đáp án) + open (AI `lesson_check`, 1 lượt; không có AI → báo); Dàn bài; tổng kết +30 XP (`lesson_done`).
- **Gia sư AI:** trang `/ielts/tutor` chat chạy dần (`provider.chat`), mỗi tin 1 lượt AI, hết lượt / chưa cấu hình / lỗi; tách khối `<meta>` → thẻ hành động + 2 gợi ý (khối hỏng vẫn hiện trả lời); dừng; xoá hội thoại. Nút nổi + panel ngữ cảnh để sau.
- **Bài mẫu:** danh sách Viết/Nói, lọc loại, tìm; bài Viết (đề, bài, vì sao band 9, cụm từ Hiện/Ẩn, FAQ, bài khác) + bài Nói (Part 1/2/3, nhãn chiến thuật, 🔊 giọng trình duyệt, "Shadowing bài này").
- **Công cụ:** giữ Máy tính band; thêm nhóm Công cụ Viết / Nói dẫn tới luồng chấm S4 có sẵn; công cụ dán bài + sinh bài mẫu + lịch sử để sau (thẻ "Sắp có").
- `/toeic/shadowing`, `/toeic/tutor` dùng chung màn.
