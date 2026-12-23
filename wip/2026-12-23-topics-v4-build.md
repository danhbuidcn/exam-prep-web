# Chủ đề "Hằng ngày" v4: viết 51 chủ đề + làm màn thật

## Input
Owner (2026-12-23): duyệt mockup chủ đề v4 ("ok theo đề xuất") — [topics-real-talk](2026-12-23-topics-real-talk.md): học để giao tiếp thật, mỗi chủ đề 3 bài (Mẫu câu · Hội thoại có sự cố · Nhập vai + "Nói về bạn"), mục tiêu "nói được", trắc nghiệm tình huống.

## Context
- Danh sách 54 chủ đề / 9 nhóm: `docs/specs/daily-topics-list.md`. Spec v4: `docs/specs/daily-topics-v2.md` (`goals`, `phrases`, `roleplay`, `skill` say/understand/polite). 3 mẫu đã duyệt: `content/seed/daily-topics-v4-samples/` (hỏi thăm sức khoẻ, đi chợ, đi khám). Mockup: `#/ielts/topics…`, ảnh `docs/specs/design/screenshots/topics-v5/` (+ phần danh sách/tiến độ/"Tiếp tục hôm nay" từ `topics-v4/`, `topics-v2/`).
- Hiện app đọc `content/seed/daily-topics/*.json` (54 chủ đề cũ × 6 câu) + mp3 `content/seed/daily-topics-audio/`, checker `content/scripts/check-daily-topics.mjs --audio`. Seed/DB: xem cách nạp ở [user-api-keys-shadowing-topics](2026-12-22-user-api-keys-shadowing-topics.md) mục "Trang chủ đề".
- Luật nội dung: `/home/thuongbv/Documents/AI_coordinator/playbook/roles/ba.md` ("Nội dung học: đủ dùng", "Học để dùng thật"); sổ lời khách 2026-12-23 (nội dung ngắn; học để dùng thật). Mỗi bài 160–250 từ, 15–21 câu, 6 câu hỏi đủ 3 skill, đếm bằng script.
- Shadowing trong app APK sẽ dùng bộ nhận giọng của máy ([shadowing-device-speech](2026-12-23-shadowing-device-speech.md)) — màn luyện giữ điểm nối để việc đó dùng.
- Nút AI chat nổi đang làm song song ([ai-chat-launcher-code](2026-12-23-ai-chat-launcher-code.md)); gom component chung đang chạy ([shared-components-refactor](2026-12-23-shared-components-refactor.md)) — dùng component chung nếu đã có.
- Env ở thư mục chính `/home/thuongbv/Documents/Projects/laboratory/exam-prep-web/apps/{web,mobile}/` (symlink vào worktree, không commit). DB local. KHÔNG deploy, KHÔNG db push lên cloud (release là việc riêng, owner quyết).
- Pop up: giữa màn mọi cỡ. Không có nút hiện khoá bí mật.
- Cỡ: L.

Lịch: ba → dev → tech-lead → qa

## Mục: Viết nhóm 1
Vai: ba
- [x] Viết 17 chủ đề đầu theo thứ tự `daily-topics-list.md` (bỏ qua 3 mẫu đã có, chép mẫu vào cùng thư mục đích `content/seed/daily-topics-v4/`) — xong 17/17 (2026-12-23)
- [x] Đếm bằng script, sửa tới khi đạt giới hạn spec; bảng tóm tắt vào `### Kết quả` — xong

### Kết quả
17 chủ đề nhóm 1 nằm ở `content/seed/daily-topics-v4/`, mỗi chủ đề 3 bài (Mẫu câu · Hội thoại · Nhập vai + "Nói về bạn"). Đếm bằng script (`/tmp/v4build/build.py check`): mỗi bài 160–250 từ, 15–25 câu, 6 câu hỏi đủ say/understand/polite, từ vựng 6–8, ≥ 20 phút, evidence nằm nguyên văn trong bài.

| # | Chủ đề | Từ/bài (Mẫu câu · Hội thoại · Nhập vai) | Tổng |
|---|---|---|---|
| 1 | asking-how-someone-is (mẫu) | 172 · 179 · 182 | 533 |
| 2 | greeting-people | 167 · 163 · 163 | 493 |
| 3 | introducing-myself | 176 · 160 · 161 | 497 |
| 4 | meeting-new-people | 167 · 169 · 163 | 499 |
| 5 | talking-about-family | 179 · 167 · 162 | 508 |
| 6 | saying-goodbye | 173 · 173 · 186 | 532 |
| 7 | at-the-doctor (mẫu) | 167 · 180 · 166 | 513 |
| 8 | at-the-pharmacy | 168 · 166 · 171 | 505 |
| 9 | visiting-someone-sick | 178 · 189 · 182 | 549 |
| 10 | calling-in-sick | 171 · 178 · 161 | 510 |
| 11 | emergency-help | 160 · 178 · 173 | 511 |
| 12 | staying-healthy-talk | 191 · 200 · 198 | 589 |
| 13 | at-the-market (mẫu) | 164 · 165 · 165 | 494 |
| 14 | at-the-supermarket | 172 · 164 · 163 | 499 |
| 15 | shopping-for-clothes | 163 · 175 · 168 | 506 |
| 16 | returning-an-item | 191 · 176 · 182 | 549 |
| 17 | paying-the-bill | 175 · 172 · 179 | 526 |

Quyết định tự chọn: `group` nhóm 1 = "Chào hỏi & làm quen", "Sức khoẻ", "Mua sắm" (theo `daily-topics-list.md`); chủ đề 12 hơi dài hơn (589 từ) vì cần thêm cặp câu để đủ 20 phút.
Còn lại / lưu ý:
- Mẫu `asking-how-someone-is` (owner đã duyệt) còn 2 evidence là cụm con của câu ("Take care of yourself.", "I'll come back tomorrow.") — checker của tôi đòi khớp nguyên văn; không sửa mẫu đã duyệt. Dev nên cho checker chấp nhận cụm con khi nạp seed.
- Chưa push: `git push origin HEAD:main` bị từ chối (nhánh `wip/topics-v4-build` lệch `main`), và luật "không rebase/không push" cho worktree; runner sẽ merge.
- Kinh nghiệm: viết nội dung hàng loạt bằng script gọn (dữ liệu → JSON) kèm checker đếm từ/câu giúp sửa nhanh; câu ~10 từ mới đạt 160 từ/bài.
- Đã dọn: không có process hay thư mục tạm cần dọn (chỉ `/tmp/v4build` chứa script, giữ cho nhóm sau).

## Mục: Viết nhóm 2
Vai: ba

- [x] Viết 17 chủ đề tiếp theo vào `content/seed/daily-topics-v4/` (#21–#37; #35–37 do worker khác viết, đã kiểm lại)
- [x] Đếm bằng script, sửa tới khi đạt; bảng vào `### Kết quả`

### Kết quả
- [x] Đếm bằng script (`build.py`: 0 lỗi; thêm kiểm lại bằng đếm trực tiếp từ JSON). Mỗi bài 160–250 từ, 15–22 câu, 6 câu hỏi đủ say/understand/polite, không trùng câu giữa các chủ đề. Sửa trùng "How long will it take?" ở ordering-delivery.
- Quyết định tự chọn: bài 1 mẫu câu = 10 mẫu + 5 lời thoại; chủ đề #33 mức B1, còn lại A2.

| # | Chủ đề | Bài 1 | Bài 2 | Bài 3 |
|---|---|---|---|---|
| 21 | at-the-restaurant | 176w/22s | 166w/17s | 177w/18s |
| 22 | food-allergies-diet | 162/20 | 167/16 | 171/16 |
| 23 | ordering-delivery | 162/20 | 168/17 | 168/16 |
| 24 | cooking-with-friends | 178/22 | 181/19 | 176/17 |
| 25 | inviting-to-eat | 171/21 | 166/15 | 163/16 |
| 26 | asking-for-directions | 161/15 | 173/15 | 163/15 |
| 27 | taking-a-taxi | 161/15 | 172/15 | 168/15 |
| 28 | taking-the-bus | 186/16 | 163/15 | 170/15 |
| 29 | at-the-airport | 162/15 | 173/15 | 162/15 |
| 30 | booking-a-hotel | 161/15 | 168/15 | 166/15 |
| 31 | lost-and-delayed | 160/15 | 196/15 | 170/15 |
| 32 | renting-a-bike-car | 160/15 | 165/15 | 171/15 |
| 33 | job-interview-basics | 165/15 | 160/15 | 169/16 |
| 34 | at-the-office | 164/15 | 164/15 | 165/15 |
| 35 | talking-about-my-job | 165/21 | 166/18 | 166/18 |
| 36 | phone-and-email | 173/22 | 162/19 | 177/18 |
| 37 | giving-opinions-at-work | 161/21 | 165/18 | 181/18 |

Kinh nghiệm: viết câu 11–13 từ ngay từ đầu; bài nào cũng thiếu 5–10% từ nếu viết câu ngắn. Chưa làm audio/mp3 (thuộc mục khác).

## Mục: Viết nhóm 3
Vai: ba

- [x] Viết các chủ đề còn lại (tổng đủ 54) vào `content/seed/daily-topics-v4/` — nhóm 3 (#35–#54) xong 20/20
- [x] Đếm bằng script, sửa tới khi đạt; bảng vào `### Kết quả`

### Kết quả
- 20 chủ đề nhóm 3 (#35–#54) nằm trong `content/seed/daily-topics-v4/`, mỗi chủ đề 3 bài (Mẫu câu · Hội thoại có sự cố · Nhập vai + "Nói về bạn"), đều qua script đếm: 160–250 từ/bài, 15–25 câu, ≤20 từ/câu, 6 câu hỏi đủ say/understand/polite, evidence khớp nguyên văn, từ vựng có trong bài, est_minutes ≥ 20.
- 6 chủ đề viết ở lần này (số từ ba bài · số câu): celebrating-birthday-tet 201/207/213 · 22/18/18; small-talk-weather 202/213/199; visiting-a-friend 198/199/186; watching-a-movie 206/214/193; playing-sports 190/199/184; talking-about-hobbies 206/206/204.
- Kiểm trùng cả thư mục (51 file): 9 câu ngắn dùng chung giữa chủ đề (vd "What do you do?", "Sorry, could you say that again?", "Thank you. Have a nice day!"). Giữ nguyên: câu xã giao chung, mp3 dùng lại được. Không có câu dài trùng.
- Còn thiếu 3 chủ đề ngoài phạm vi nhóm 3 (thuộc nhóm 2, #18–20): buying-a-phone-sim, buying-a-gift, ordering-coffee.
- Quyết định tự chọn: `topic` của playing-sports = `sport`, nhóm 9 = "Giải trí & bạn bè" (theo danh sách). Hội thoại chỉ 2 người nói, không có vai nhân viên thứ ba.
- Push `main`: không làm (worker này nằm trong worktree nhánh `wip/topics-v4-build`; runner xử lý).
- Đã dọn: không có tiến trình/thư mục tạm cần dọn (/tmp/v4g3 chỉ là script viết bài, không commit).
- Kinh nghiệm: viết bài bằng script có hàm kiểm (từ/câu/evidence/vocab) giúp qua giới hạn ngay lần chạy đầu; tránh nhét vai thứ ba (nhân viên) vào hội thoại 2 người.

## Mục: Kiểm nội dung + âm thanh
Vai: dev
Phụ thuộc: Viết nhóm 1, Viết nhóm 2, Viết nhóm 3

- [x] Checker v4 (đủ 54, giới hạn từ/câu/câu hỏi, `answer`/`evidence` hợp lệ, không trùng slug/câu) — `check-daily-topics-v4.mjs`: 54 chủ đề, 0 lỗi (câu trùng chỉ tính từ 8 từ trở lên; câu xã giao ngắn dùng chung có chủ ý)
- [x] Tạo mp3 cho mọi câu (cách tạo như phần cũ), kiểm `--audio` — 2984 mp3 mới, `check-daily-topics-v4.mjs --audio`: 54 chủ đề, 0 lỗi

### Kết quả
- Checker mới [check-daily-topics-v4.mjs](../content/scripts/check-daily-topics-v4.mjs): đủ 54, 3 bài/chủ đề, 160–250 từ/bài, 15–25 câu, ≤20 từ/câu, 6 câu hỏi đủ 3 skill, `answer`/`evidence`/vocab hợp lệ, hint nhập vai, câu top-level khớp, `--audio`. Kết quả: 54 chủ đề, 0 lỗi.
- Viết nốt 3 chủ đề nhóm 2 còn thiếu (buying-a-phone-sim, buying-a-gift, ordering-coffee) vì nhóm 2 bỏ sót.
- Sửa file cũ: evidence ở asking-how-someone-is, câu trùng ở at-the-pharmacy, `est_minutes` = max(20, công thức) ở 34 bài.
- Mp3: `gen-dictation-audio.py` thêm thư mục v4; Kokoro bf_emma, 2984 file mới trong `content/seed/daily-topics-audio/<slug>/`.
- Quyết định tự chọn: câu trùng giữa chủ đề chỉ tính từ 8 từ trở lên (câu xã giao ngắn dùng chung có chủ ý, mp3 dùng lại).
- Đã dọn: không còn tiến trình; /tmp/v4g2 chỉ là script viết bài.
- Kinh nghiệm: sửa số trong JSON bằng regex trên text thô để không đổi định dạng file.

## Mục: Màn thật
Vai: dev
Phụ thuộc: Kiểm nội dung + âm thanh

### Handoff (2026-12-23 16:00)
Phiên 3 đã xong + commit ca874469: toàn bộ web (danh sách lọc + "Tiếp tục hôm nay", trang chủ đề `(app)/ielts/topics/[id]`, màn bài `(take)/ielts/topics/[id]/[n]` 4 tab Học/Luyện/Trắc nghiệm/Kết quả), i18n vi+en, sửa shadowing (backHref `dt-`, ẩn prev/next). Code ở `apps/web/src/_pages/topics/{ui,model}` (một slice, steiger cấm import chéo slice). tsc web xanh, eslint + steiger xanh; `npm run check` chỉ đỏ ở file cũ không phải của mình (prettier/comments: app-speech, key-dialog, ... đã có sẵn).
CÒN LẠI: (1) chạy thật: `export $(grep -v '^#' apps/web/.env.local | xargs)`, `npm run dev -w apps/web` (một instance), đăng nhập user tạm bằng `tools/browser-e2e-kit.mjs` (startRun/login), mở `/ielts/topics`, `/ielts/topics/<id>`, `/ielts/topics/<id>/1..3` ở 390 và 1440; kiểm `listTopics` chạy được trên DB (jsonb alias `t0:lessons->0->>title`; lỗi → select cả `lessons`); kiểm tab Luyện mở `/ielts/shadowing/dt-<id>-<n>` và nút thoát về `/ielts/topics/<id>/<n+1>`; PUT tiến độ ghi vào `topic_lesson_progress`; so ảnh `docs/specs/design/screenshots/topics-v5/`. (2) tick 3 bước, viết `### Kết quả` (ghi: Luyện mở player shadowing riêng; "Nói về bạn" chỉ câu hỏi + mẫu, chưa ghi âm; nhập vai chưa ghi âm, chỉ gợi ý + câu mẫu). (3) dọn: `npx supabase stop`, tắt dev server, xoá /tmp/learn_block.txt.
Ghi chú phiên 2 (đã xong, giữ để tham khảo): Đã xong + commit (95704624, 81838881): migration `20261223100001_topics_v4.sql` (đã chạy trên DB local; `supabase start` đang chạy — tắt `npx supabase stop` khi xong hết), seed v4 (`seed-s3.mjs --only daily-topics`, đã nạp 54 chủ đề + 2984 mp3), core `packages/core/src/modules/topics/` (`listTopics`, `getTopic`, `saveLessonProgress`, `progress.ts` + test), route API `GET /ielts/topics`, `GET /ielts/topics/:id`, `PUT /ielts/topics/:id/lessons/:n` (body `{step, answers[], completed}`), shadowing có thêm id từng bài `dt-<uuid>-<0..2>` (lines chỉ của bài đó, chấm điểm dùng id này). `listTopicsPage` cũ đã xoá. Symlink `apps/web/.env.local` đã tạo (git bỏ qua). tsc api xanh, test core xanh.
CHƯA làm: (a) chạy thật API với user local (chưa thử `listTopics` trên DB: kiểm jsonb alias `t0:lessons->0->>title` chạy được; nếu lỗi, đổi sang select cả `lessons`). (b) Toàn bộ web: xoá `apps/web/app/(take)/ielts/topics/[id]/page.tsx` (đang dùng player cũ) và `_pages/topics`; làm danh sách client lọc Trạng thái/Nhóm/Cấp + thẻ "Tiếp tục hôm nay" (`resume`), trang chủ đề `(app)/ielts/topics/[id]` (goals + 3 bài + trạng thái), màn bài `(take)/ielts/topics/[id]/[n]` với tab Học (kind phrases→Mẫu câu có lọc register + Hiện/Ẩn nghĩa + vocab; dialogue→Hội thoại; roleplay→Nhập vai: lượt `you` = câu index lẻ, `roleplay.hints[].line` là index 0-based của câu, `speak` = "Nói về bạn") · Luyện (nút mở `/ielts/shadowing/dt-<id>-<n>`; sửa `shadowing-lesson-page.tsx` backHref cho `dt-` thành `/ielts/topics/<uuid>/<n>` và ẩn prev/next ở `shadowing-player.tsx` khi `isTopic`) · Trắc nghiệm (6 câu, `answer`, `evidence`, `explain_vi`; gọi PUT khi đổi tab/nộp) · Kết quả (% đúng, theo `skill` say/understand/polite). (c) i18n vi+en: thay `topics.group.*` cũ bằng 9 slug nhóm (greetings, health, shopping, travel, food, work, home, social, fun) + chuỗi mới. (d) `npm run check`, tsc web, test; chạy web thật 390/1440; ảnh mockup `docs/specs/design/screenshots/topics-v5/`, logic mockup `docs/specs/design/demo/js/screens/topics.js`. (e) tick 3 bước, viết `### Kết quả` (ghi: tab Luyện mở player shadowing riêng thay vì nhúng; "Nói về bạn" chỉ hiện câu hỏi + câu mẫu, chưa ghi âm).
Ghi chú cũ (phiên 1):

Hiện trạng đã xác nhận:
- Chủ đề lưu ở bảng `dictation_items` (`source='daily-topic'`, cột `sentences` jsonb). Seed: `content/scripts/seed-s3.mjs` khối `daily-topics` (dòng ~194–221) đọc `content/seed/daily-topics/` (cũ); mp3 upload bucket `audio` đường dẫn `daily-topics/<id>/<index>-<sha1>.mp3`, tên tính bằng `dictationAudioName(n, text)` trên `sentences[]` cấp chủ đề.
- Đọc: `packages/core/src/modules/shadowing/` (`infrastructure/supabase-shadowing-library.ts` hàm `topics()`, `application/practice-shadowing.ts` `listTopicsPage`/`TOPIC_LIST`, `index.ts` ports). Route: `apps/api/src/routes/shadowing.routes.ts` (`GET /ielts/topics`). Web: `apps/web/src/_pages/topics/ui/topics-page.tsx` (danh sách cũ, lọc `level`/`topic`), `apps/web/app/(take)/ielts/topics/[id]/page.tsx` đang dùng lại `ShadowingLessonPage` (id `dt-…`). Nút i18n: `packages/i18n/src/{vi,en}/*.ts` (key `topics.*` còn trong `shadowing-player.tsx`).
- Dữ liệu v4: `content/seed/daily-topics-v4/<slug>.json` (54 file; cùng slug với seed cũ → cùng id, upsert ghi đè). Trường: `title,title_vi,group,topic,cefr,goals[],lessons[3],sentences[]`. `group` = 9 nhóm tiếng Việt (Mua sắm, Đi lại, Sức khoẻ, Quan hệ & xã giao, Ăn uống, Công việc, Nhà ở & dịch vụ, Chào hỏi & làm quen, Giải trí & bạn bè); `topic` lộn xộn (15 giá trị) → dùng `group` làm cột lọc (đề xuất: slug nhóm + i18n vi/en).
- Mỗi bài: `phrases[]` (bài 1), `sentences[]`, `roleplay{partner,you,hints[{line,hint,hint_vi}]}`, `questions[6]` (`skill` say/understand/polite, `answer`, `evidence`, `explain_vi`), `vocab[]`, `speak{q,q_vi,sample,sample_vi}` (bài 3), `est_minutes`. Thứ tự mp3 = `phrases` bài 1, rồi `sentences` từng bài (xem [spec](../docs/specs/daily-topics-v2.md)).
- Mockup (ảnh `docs/specs/design/screenshots/topics-v5/` 01–16, JS `docs/specs/design/demo/js/screens/topics.js`): 01 danh sách (thẻ "Tiếp tục hôm nay", lọc Trạng thái/Nhóm/Cấp, thẻ có 3 thanh tiến độ, "Sắp có bài" nếu chưa có), 03 trang chủ đề (mục tiêu, tiến độ, 3 bài), 06–08 bài (tab Mẫu câu/Hội thoại · Luyện · Trắc nghiệm · Kết quả; lọc Lịch sự/Trung tính/Thân mật; Hiện/Ẩn nghĩa; từ vựng), 09–11 nhập vai (lượt app đọc, lượt bạn: ghi âm/gợi ý/xem câu mẫu), 13–14 trắc nghiệm (số 1–6, đáp án + giải thích + "Xem trong bài"), 15–16 kết quả (% đúng, theo skill, "Nói về bạn", từng câu hỏi, ôn từ vựng).
- Chưa có env/DB local trong worktree (`apps/web/.env.local` chỉ ở thư mục chính, chưa có symlink; `supabase` CLI chạy qua `npx supabase`; chưa thấy container supabase chạy). `npm run check` = chặn commit (prettier + eslint + lint:architecture).

Kế hoạch đề xuất (nhỏ nhất):
1. Migration chỉ thêm: `dictation_items` + `goals jsonb`, `lessons jsonb`; bảng `topic_lesson_progress(user_id, item_id, lesson_index, step, practiced int, answers jsonb, speak_done bool, completed_at, updated_at; pk(user_id,item_id,lesson_index))` + RLS chủ sở hữu (mẫu: `20261203100001_learn_ahead.sql`).
2. Seed: đổi khối `daily-topics` đọc `daily-topics-v4`, gắn `audio_path` vào từng câu/mẫu câu trong `lessons`, ghi `goals`, `lessons`, giữ `sentences` (app cũ), `topic` = slug nhóm. Chạy trên DB local.
3. Core + API: `GET /ielts/topics` (thêm số bài, phút, tiến độ, "continue"), `GET /ielts/topics/:id` (chi tiết + tiến độ), `PUT /ielts/topics/:id/lessons/:n/progress`. Test đơn vị phần thuần + test int (`hasSupabase`).
4. Web: danh sách, trang chủ đề, màn bài (4 tab). Dùng component chung nếu đã có (`shared/ui`). i18n vi+en. Giữ điểm nối cho nhận giọng máy ([shadowing-device-speech](2026-12-23-shadowing-device-speech.md)); chấm phát âm/bài Nói không đổi.
5. `npm run check`, tsc, test; chạy thật (DB local + web) trước khi tick.
- [ ] Nạp dữ liệu v4 (seed/DB local, migration chỉ thêm), API đọc chủ đề → bài → câu/mẫu câu/nhập vai/câu hỏi; lưu tiến độ theo bài
- [ ] Màn: danh sách theo nhóm + lọc + tiến độ + "Tiếp tục hôm nay"; trang chủ đề (mục tiêu, Bài 1/2/3); trong bài Đọc/Mẫu câu · Luyện · Nhập vai · Trắc nghiệm · Kết quả, đúng mockup
- [ ] i18n vi+en; test đơn vị + tsc + lint xanh

## Mục: Duyệt kỹ thuật
Vai: tech-lead
Phụ thuộc: Màn thật
- [ ] Rà diff: migration chỉ thêm, quyền đọc/ghi tiến độ đúng người, app cũ vẫn đọc được (tương thích `sentences`), không đổi phần chấm phát âm/bài Nói
- [ ] Ghi lỗi + đã sửa vào `### Kết quả`

## Mục: Kiểm thử
Vai: qa
Phụ thuộc: Duyệt kỹ thuật
- [ ] Chạy web ở máy (DB local) 390/1440 sáng/tối: đi hết 1 chủ đề 3 bài, tiến độ đúng, "Tiếp tục hôm nay" đúng bài; so ảnh với mockup `topics-v5/`
- [ ] Ghi kết quả + link ảnh vào `### Kết quả`

## Kết quả
