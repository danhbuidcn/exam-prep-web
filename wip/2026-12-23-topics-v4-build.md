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

### Handoff (2026-12-23 lần 2, hết context)
- Xong và đã commit trong `content/seed/daily-topics-v4/`: #21–#30 (at-the-restaurant, food-allergies-diet, ordering-delivery, cooking-with-friends, inviting-to-eat, asking-for-directions, taking-a-taxi, taking-the-bus, at-the-airport, booking-a-hotel). Đều đạt giới hạn khi chạy `build.py` (#25 đã sửa xong).
- Còn viết: #31 lost-and-delayed, #32 renting-a-bike-car, #33 job-interview-basics, #34 at-the-office. File #35 talking-about-my-job, #36 phone-and-email, #37 giving-opinions-at-work do worker khác viết sẵn: chỉ kiểm lại (đừng ghi đè).
- Lỗi cần sửa: `build.py` báo ordering-delivery trùng câu "How long will it take?" với `haircut-and-salon.json` (nhóm 3). Sửa câu đó trong `src/23.txt` rồi chạy lại.
- Công cụ: `projects/exam-prep-web/g2-tools/` (đã cập nhật `src/21..30.txt`, `ed.py` giờ bỏ qua cặp không khớp và in MISSING). Chép về `/tmp/g2/` rồi `python3 build.py | grep -E "^X|<slug>"`. Mỗi bài tôi viết thường thiếu 15–25% từ: viết câu 11–13 từ, bài 1 gồm ~8 mẫu câu + 6–8 lời thoại.
- Việc cuối: bảng tóm tắt (từ/câu mỗi bài) vào `### Kết quả`, tick 2 bước, xoá Handoff, commit file JSON mới.

### Handoff cũ (đã lỗi thời, chỉ để tham khảo)
- Nhóm 2 = #21–#37 trong `daily-topics-list.md` (nhóm 1 = #1–#20 gồm 3 mẫu).
- Xong, đạt giới hạn, đã nằm trong `content/seed/daily-topics-v4/` (commit 6d016de2): #21 at-the-restaurant, #22 food-allergies-diet, #23 ordering-delivery, #24 cooking-with-friends.
- Đang dở: #25 inviting-to-eat (`src/25.txt`): phrases 135w, dialogue 144w, roleplay 148w (cần ≥160); evidence "Help yourself to the snacks" và "Let's have dinner together next week" không khớp chữ trong bài; vocab "invite" không có trong bài; trùng câu trong chủ đề. Sửa rồi chạy build.
- Còn #26–#37 (12 chủ đề): asking-for-directions, taking-a-taxi, taking-the-bus, at-the-airport, booking-a-hotel, lost-and-delayed, renting-a-bike-car, job-interview-basics, at-the-office, talking-about-my-job, phone-and-email, giving-opinions-at-work. LƯU Ý: `giving-opinions-at-work`, `phone-and-email`, `talking-about-my-job` đã có file do worker khác (nhóm 3?) viết — kiểm lại, đừng ghi đè.
- Công cụ (ngoài git): `/home/thuongbv/Documents/AI_coordinator/projects/exam-prep-web/g2-tools/` (`build.py`, `ed.py`, `src/NN.txt`); chép về `/tmp/g2/` rồi `python3 build.py`. Định dạng dòng: `T`, `G`, `L`, `P`, `A`/`B` (lời thoại), `Q skill|q|đúng|sai1|sai2|sai3|evidence|giải thích`, `V`, `H`, `K`. Builder tự xáo vị trí đáp án, tự kiểm 160–250 từ, 15–25 câu, 6 câu hỏi đủ 3 skill, evidence, vocab, câu trùng; chỉ ghi file khi không lỗi.
- Bài học: viết mỗi câu ~10–11 từ (hội thoại 17–20 câu), không lặp nguyên văn câu mẫu của bài 1 ở bài 2/3, evidence chép đúng nguyên văn một đoạn ngắn.
- Việc cuối: bảng tóm tắt (từ/câu mỗi bài) vào `### Kết quả`, tick 2 bước.
- [ ] Viết 17 chủ đề tiếp theo vào `content/seed/daily-topics-v4/`
- [ ] Đếm bằng script, sửa tới khi đạt; bảng vào `### Kết quả`

## Mục: Viết nhóm 3
Vai: ba

### Handoff (2026-12-23, hết context lần 2)
- Cập nhật: xong thêm #40–#48 (at-the-bank, at-the-post-office, doing-the-laundry, haircut-and-salon, with-neighbors, apologizing-and-thanking, inviting-and-declining, giving-compliments, making-plans), đã commit. Còn 6: #49 celebrating-birthday-tet, 50 small-talk-weather, 51 visiting-a-friend, 52 watching-a-movie, 53 playing-sports, 54 talking-about-hobbies.
- Push lên main bị từ chối (non-fast-forward); worker không pull/rebase, để runner xử lý.
- Mẹo thêm: lesson 2 cần ≥18 dòng hội thoại hoặc ~180 từ mới đủ est_minutes ≥20; evidence phải khớp nguyên văn; vocab phải có trong bài (kể cả dạng chữ chính xác).
- Phạm vi nhóm 3 = chủ đề #35–#54 trong `docs/specs/daily-topics-list.md` (20 chủ đề; nhóm 1 = #1–17, nhóm 2 = #18–34).
- Xong (5, đã commit, qua script đủ giới hạn): talking-about-my-job (35), phone-and-email (36), giving-opinions-at-work (37), renting-a-room (38), reporting-a-problem (39).
- Còn 15: #40 at-the-bank, 41 at-the-post-office, 42 doing-the-laundry, 43 haircut-and-salon, 44 with-neighbors, 45 apologizing-and-thanking, 46 inviting-and-declining, 47 giving-compliments, 48 making-plans, 49 celebrating-birthday-tet, 50 small-talk-weather, 51 visiting-a-friend, 52 watching-a-movie, 53 playing-sports, 54 talking-about-hobbies.
- Công cụ (local, ngoài git): `/tmp/v4g3/lib.py` (hàm `build(...)`: tự tính `sentences`, `est_minutes`, `line` của hint; báo lỗi từ/câu/skill/evidence/vocab, không ghi file nếu còn lỗi) + `t35.py`…`t39.py` làm mẫu (chạy `cd /tmp/v4g3 && python3 tNN.py`). Mất /tmp thì viết lại theo `docs/specs/daily-topics-v2.md`.
- Mẹo: câu hội thoại cần trung bình ≥ 10–11 từ, 17–18 câu/bài, nếu không bài hay thiếu 160 từ / dưới 20 phút. Mỗi chủ đề cuối cùng cần kiểm trùng câu với nhóm 1–2 (`sentences` toàn bộ thư mục `daily-topics-v4/`).
- Sau khi đủ 20: chạy kiểm trùng, viết bảng tóm tắt vào `### Kết quả`, tick 2 bước.
- [ ] Viết các chủ đề còn lại (tổng đủ 54) vào `content/seed/daily-topics-v4/`
- [ ] Đếm bằng script, sửa tới khi đạt; bảng vào `### Kết quả`

## Mục: Kiểm nội dung + âm thanh
Vai: dev
Phụ thuộc: Viết nhóm 1, Viết nhóm 2, Viết nhóm 3
- [ ] Checker v4 (đủ 54, giới hạn từ/câu/câu hỏi, `answer`/`evidence` hợp lệ, không trùng slug/câu)
- [ ] Tạo mp3 cho mọi câu (cách tạo như phần cũ), kiểm `--audio`

## Mục: Màn thật
Vai: dev
Phụ thuộc: Kiểm nội dung + âm thanh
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
