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
- [ ] Viết 17 chủ đề đầu theo thứ tự `daily-topics-list.md` (bỏ qua 3 mẫu đã có, chép mẫu vào cùng thư mục đích `content/seed/daily-topics-v4/`)
- [ ] Đếm bằng script, sửa tới khi đạt giới hạn spec; bảng tóm tắt vào `### Kết quả`

## Mục: Viết nhóm 2
Vai: ba
- [ ] Viết 17 chủ đề tiếp theo vào `content/seed/daily-topics-v4/`
- [ ] Đếm bằng script, sửa tới khi đạt; bảng vào `### Kết quả`

## Mục: Viết nhóm 3
Vai: ba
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
