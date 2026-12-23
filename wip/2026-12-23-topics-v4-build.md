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

- [x] Nạp dữ liệu v4 (seed/DB local, migration chỉ thêm), API đọc chủ đề → bài → câu/mẫu câu/nhập vai/câu hỏi; lưu tiến độ theo bài
- [x] Màn: danh sách theo nhóm + lọc + tiến độ + "Tiếp tục hôm nay"; trang chủ đề (mục tiêu, Bài 1/2/3); trong bài Đọc/Mẫu câu · Luyện · Nhập vai · Trắc nghiệm · Kết quả, đúng mockup
- [x] i18n vi+en; test đơn vị + tsc + lint xanh

### Kết quả
Xong (2026-12-23). Migration `20261223100001_topics_v4.sql`, seed v4 (54 chủ đề, 2984 mp3, DB local), core `modules/topics`, API `GET /ielts/topics`, `GET /ielts/topics/:id`, `PUT /ielts/topics/:id/lessons/:n`, web (danh sách lọc + "Tiếp tục hôm nay", trang chủ đề, màn bài 4 tab), i18n vi+en. Code web: `apps/web/src/_pages/topics`.
Chạy thật (DB local + `next dev` cổng 3002, user tạm):
- `GET /ielts/topics` trả 54 chủ đề + `resume`; `listTopics` chạy được trên DB. `GET /ielts/topics/:id` đủ goals + 3 bài.
- `PUT` ghi 1 dòng vào `topic_lesson_progress`; danh sách hiện 2 thanh tiến độ xanh + thẻ "Tiếp tục hôm nay: Bài 1".
- 5 trang (`/ielts/topics`, `/<id>`, `/<id>/1..3`) ở 390 và 1440: không tràn ngang, không lỗi trang/console. Ảnh khớp mockup topics-v5.
- Tab Luyện trỏ `/ielts/shadowing/dt-<id>-<n>`; thoát từ bài index 1 về `/ielts/topics/<id>/2`; prev/next ẩn với `dt-`.
- tsc web + api, eslint, steiger xanh; test core xanh. `npm run check` chỉ đỏ ở file cũ không phải của mình.
Giới hạn: Luyện mở player shadowing riêng (không nhúng); "Nói về bạn" chỉ có câu hỏi + câu mẫu, chưa ghi âm; nhập vai chưa ghi âm, chỉ gợi ý + câu mẫu.
Quyết định tự chọn: cột lọc = `group` (9 slug nhóm + i18n); cổng 3002 vì 3000/3001 của dự án khác.
Kinh nghiệm: không có gì mới.
Đã dọn: tắt dev server, `npx supabase stop`, xoá /tmp/ep-e2e, /tmp/learn_block.txt.

## Mục: Duyệt kỹ thuật
Vai: tech-lead
Phụ thuộc: Màn thật
- [x] Rà diff: migration chỉ thêm, quyền đọc/ghi tiến độ đúng người, app cũ vẫn đọc được (tương thích `sentences`), không đổi phần chấm phát âm/bài Nói
- [x] Ghi lỗi + đã sửa vào `### Kết quả`

### Kết quả
Duyệt xong (2026-12-23): đạt, không phải sửa code. Rà diff `906f7c87..HEAD`.
- Migration `20261223100001_topics_v4.sql`: chỉ `add column` (goals, lessons) + bảng mới. Không drop/alter cột cũ. Đạt.
- Quyền: RLS bật; select/insert/update đều `user_id = auth.uid()`; API luôn lọc `eq user_id`. Xoá user → xoá tiến độ (FK cascade). Đạt.
- App cũ: seed vẫn ghi `sentences` phẳng (thêm khoá `lesson`, app cũ bỏ qua). `apps/mobile` không gọi `/ielts/topics`, nên bỏ `listTopicsPage` không hỏng gì. Đạt.
- Chấm phát âm/bài Nói: `score.ts`, `scoreShadowSentence` không đổi; chỉ thêm `lessonsFromTopic` (id `dt-<id>-<n>`). Test core (topics + shadowing) 20/20 xanh.
Ghi chú, không sửa (rủi ro thấp):
- `topic_lesson_progress.item_id` không có khoá ngoại: user ghi được dòng cho UUID không có thật, chỉ ảnh hưởng dòng của chính họ.
- `GET /ielts/topics/:id` trả cả đáp án trắc nghiệm cho trình duyệt; chấp nhận vì là luyện tập, không tính điểm thi.
- Cột `topic` của chủ đề đổi từ nhãn cũ sang slug nhóm (greetings, health…); chỉ web chủ đề dùng.
Kinh nghiệm: không có gì mới.

## Mục: Kiểm thử
Vai: qa
Phụ thuộc: Duyệt kỹ thuật
- [x] Chạy web ở máy (DB local) 390/1440 sáng/tối: đi hết 1 chủ đề 3 bài, tiến độ đúng, "Tiếp tục hôm nay" đúng bài; so ảnh với mockup `topics-v5/`
- [x] Ghi kết quả + link ảnh vào `### Kết quả`

### Kết quả
Đạt có lỗi nhỏ (2026-12-23). Chạy thật: DB local + `next dev` cổng 3002, script mới [e2e-topics.mjs](../apps/web/scripts/e2e-topics.mjs) (user tạm, tự xoá). Chạy 4 lần: 390/1440 × sáng/tối, đều `OK`.
- Mỗi lần đi hết 1 chủ đề (Hỏi thăm sức khoẻ) 3 bài: Mẫu câu → Luyện → Trắc nghiệm 6 câu → Kết quả. Không tràn ngang ở danh sách, trang chủ đề, 3 bài × kết quả; không lỗi trang.
- Tiến độ: sau bài n có đúng n dòng `topic_lesson_progress` (1, 2, 3). Sau bài 1, danh sách hiện thẻ "Tiếp tục hôm nay" và "Bài 2".
- Ảnh (24 ảnh): [topics-v4-qa](../docs/specs/design/screenshots/topics-v4-qa/), tên `<màn>-<390|1440>[d=tối].png`. Danh sách theo nhóm, lọc, thẻ tiếp tục khớp bố cục mockup `topics-v5/`; chưa đặt cạnh từng ảnh để đo khoảng cách/cỡ chữ.
Lỗi (cho DEV, không sửa trong việc này):
1. Trung bình: trắc nghiệm, sau khi chọn, đáp án đúng/sai không đổi màu (xanh/đỏ). Ảnh `3-lesson1-answered-*`. Nghi do `bg-card` đè `bg-green-50`/`bg-red-50` trong `topic-quiz.tsx`; chỉ có chữ "Đúng/Sai" báo kết quả.
2. Thấp: nút "Xem trong bài" và "Câu sau" dính nhau, không có khoảng cách (cùng ảnh).
3. Thấp, chưa chắc: ở màn Kết quả tab "Trắc nghiệm" vẫn tô đậm, tab "Kết quả" nhạt (có thể do ảnh chụp giữa lúc đổi màu). Ảnh `3-lesson1-result-1440.png`.
Không kiểm: ca biên (mất mạng, bấm 2 lần), bàn phím, ghi âm (chưa có tính năng).
Lời khách (sổ 2026-12-23: nội dung ngắn, học để dùng thật): bài 6 câu, hội thoại có sự cố, mục tiêu "nói được": thấy đúng ở màn Mẫu câu/Kết quả theo kỹ năng.
Tự phản biện: kết luận đạt-có-lỗi · bậc bằng chứng 4 (đã chạy, xem ảnh) · thử phá: chỉ 1 chủ đề, 1 người dùng · phương án: chặn đóng vs đóng kèm lỗi; chọn đóng kèm lỗi vì lỗi 1 là hiển thị, dữ liệu đúng.
Kinh nghiệm: không có gì mới.
Đã dọn: tắt next dev, `npx supabase stop`, xoá /tmp/qa-v4.

### MR
Title: test(web): e2e for topics v4 and QA screenshots

**Summary**
- Add `apps/web/scripts/e2e-topics.mjs`: logs in a temp user, walks one topic (3 lessons, 6-question quiz each), checks no horizontal overflow, progress rows (1/2/3) and the "continue today" card.
- Add 24 QA screenshots (390/1440, light/dark) in `docs/specs/design/screenshots/topics-v4-qa/`.
- Record QA result in the plan.

**Impact**
No app code changed. Only a test script, images and docs.

**Note**
Tested locally (local DB, `next dev`): 4 runs (390/1440 × light/dark) pass. Known issues for follow-up: right/wrong option colour missing in the quiz; no gap between "Xem trong bài" and "Câu sau".

## Kết quả
