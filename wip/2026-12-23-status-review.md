# Rà việc đang làm / đang dở

## Input
Owner (2026-12-23): vừa clone lại repo vào `~/Documents/Projects/laboratory/exam-prep-web`. Cho worker tìm hiểu việc gì đang làm, việc gì đang dang dở.

## Context
- Chỉ đọc, không sửa code, không deploy, không push code.
- Nguồn: `wip/index.md` (bảng việc, nhiều dòng còn `🔄` / `⏳` từ 11–12/2026), các file `wip/*.md` có ô `- [ ]`, `git log`, nhánh `origin/*`, PR mở trên GitHub (`gh pr list`), `docs/` (decision, release).
- Ví dụ dòng nghi cũ: `2026-11-29 queue.md 🔄 đang chạy`, `2026-12-03 sprint-learn-ahead.md 🔄`, `2026-12-07 roots-tutor.md ⏳`.
- Env (`apps/web/.env.local`) chưa có; owner sẽ lấy từ Google Drive sau. Không cần env cho việc này.
- Cỡ: S.

## Plan
- [ ] Liệt kê mọi dòng `wip/index.md` chưa ✅ (🔄, ⏳, ⏸, "còn: …"); mở file wip tương ứng, đếm ô `- [ ]` còn lại
- [ ] Đối chiếu với `git log`, nhánh `origin/*`, `gh pr list --state open`: việc đã làm xong thật nhưng index chưa cập nhật, hay còn dở thật
- [ ] Phân 3 nhóm: Đang làm dở (có code/nhánh dở) · Chờ trong hàng đợi (chưa bắt đầu) · Index cũ (thực tế đã xong/bỏ)
- [ ] Ghi bảng kết quả vào `## Kết quả` (cột: việc, file, trạng thái thật, bằng chứng, việc còn lại, đề xuất bước tiếp)

## Kết quả
