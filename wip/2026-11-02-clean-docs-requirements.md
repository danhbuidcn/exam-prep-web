# Dọn tài liệu: chỉ giữ requirement đủ để code, bỏ mọi tên app khác

## Handoff

- 2026-11-02 — Phiên trước: agent bước 1–2 không để lại file. Phiên này giao lại 7 agent (S2–S8). Xong hết. Còn chờ bạn: không chuyển dữ liệu học từ máy lên cloud (S8)?

## Input

- Bạn (2026-11-02): app tự phát triển, không nhắc tên web luyện thi khác. Chỉ giữ requirement đủ để implement; docs không quan trọng → xoá. Research không dùng nữa → xoá. Đổi tên thư mục + viết lại lịch sử git.

## Context

- Đánh giá hiện trạng: **requirement chưa đủ để code hết.** Chỉ S1 có spec chi tiết (`docs/specs/sprint-1/`). S2–S8 chưa có thư mục spec (link trong `docs/index.md` đang gãy). Yêu cầu chức năng S2–S8 hiện chỉ nằm ở `research/findings.md` (365 dòng) + 30 file khảo sát màn hình.
- → Không xoá `research/` ngay được: phải chuyển yêu cầu sang `docs/specs/` (viết lại, không nhắc app nào) rồi mới xoá.
- `research/sources.md`: phần nguồn nội dung + giấy phép còn cần cho S3/S8 → gộp vào `docs/specs/architecture/content.md`.
- `docs/superpowers/specs/…design.md`: bản gốc, đã được `docs/specs/` thay thế → gộp phần còn thiếu rồi xoá.
- `tools/browser/` (+ `shots/`, hồ sơ trình duyệt bị gitignore): chỉ dùng để xem app khác → xoá.
- Viết lại lịch sử git cách đơn giản nhất: tạo 1 commit mới chứa trạng thái sạch, đẩy đè (`force push`) `main`, xoá nhánh `s1-foundation` trên GitHub. Mất lịch sử 57 commit cũ. **Không hoàn tác được** sau khi đẩy đè.

## Output

- `docs/specs/` đủ yêu cầu S1–S8, không tên app khác. `research/`, `tools/browser/`, wip cũ đã xoá.
- grep tên web khác (trừ `ai_logs/`) = 0 kết quả.
- GitHub `exam-prep-web`: 1 nhánh `main`, lịch sử sạch.

## Plan

- [x] 1. Viết `docs/specs/sprint-2/` … `sprint-8/index.md`: mục tiêu, màn hình, logic, dữ liệu, tiêu chí xong — lấy từ `findings.md` + file khảo sát, viết lại bằng lời của app mình.
- [x] 1b. Đồng bộ việc mở (a)–(o) vào `architecture/ai.md`, `database.md`, `specs/index.md`, S1 F3 (1 agent).
- [x] 2. Gộp nguồn + giấy phép từ `research/sources.md` vào `docs/specs/architecture/content.md`; bỏ tên web khác.
- [x] 3. Gộp phần còn thiếu của `docs/superpowers/specs/…design.md` vào `docs/specs/index.md`; xoá file gốc.
- [x] 4. Bỏ tên web khác ở: `README.md`, `CLAUDE.md`, `docs/index.md`, `docs/decisions.md`, `docs/specs/*`, F7, `design-system.md`, plan S1. Sửa link trỏ vào `research/`.
- [x] 5. Xoá `research/`, `tools/browser/` (gồm `shots/`, `.browser-profile-*`), các file wip đã xong/không còn dùng (giữ `index.md`, `bugs.md`, file này); cập nhật `wip/index.md`.
- [x] 5b. Xoá `ai_logs/`, thêm vào `.gitignore`; sửa dòng nhắc `ai_logs/` trong `CLAUDE.md`, `README.md` (bạn chọn 2026-11-02).
- [x] 6. Kiểm tra: grep = 0; mọi link tương đối trong `docs/` mở được; `web/` build + test vẫn chạy.
- [x] 7. Viết lại lịch sử: commit sạch duy nhất trên nhánh mới → đẩy đè `main` → xoá nhánh `s1-foundation` trên GitHub.
- [x] 8. Đổi tên thư mục cũ → `exam-prep-web` (bạn làm sau khi đóng phiên, xem mục Cần bạn).

## Kết quả

- 2026-11-02 — Bạn duyệt `ok`. Bước 1–2 giao 7 agent song song (mỗi sprint 1 file).
- 2026-11-02 — Bước 4 xong: sửa README, CLAUDE.md, docs/index.md, specs/index.md (thêm §4 "Coi là thất bại" + nguyên tắc lấy từ thiết kế gốc), design-system, F7, ai.md, database.md, plan S1, content/vocab/TODO-vi.md. `.gitignore` có `ai_logs/`.
- 2026-11-02 — Bước 3: thêm mục "Làm rõ thêm" vào [specs/index.md](../docs/specs/index.md). Xoá file gốc sau khi agent xong (agent đang đọc).
- 2026-11-02 — Bước 5 (phần 1): xoá `tools/browser/`, 7 file wip 2026-10-30; viết lại [2026-10-31-autonomous-research-build.md](2026-10-31-autonomous-research-build.md) bỏ phần khảo sát. Còn: xoá `research/`.
- 2026-11-02 — Bước 5b: `git rm --cached ai_logs` (giữ trên máy cho hook), `.gitignore` đã có.
- 2026-11-02 — Bước 6 (web): `npm ci` (máy chưa cài), `npm test` 73 đạt · 13 bỏ qua · 2 lỗi (`backup.test.ts`: chưa bật Supabase local, container `supabase_db_web` không có — lỗi môi trường, không do thay đổi này). `npm run build` thành công.
- 2026-11-02 — S4 xong: [sprint-4/index.md](../docs/specs/sprint-4/index.md) (297 dòng, F1–F8). Việc mở: (a) thêm trường schema chấm mới vào `architecture/ai.md`; (b) S1 F3 chưa có XP cho nộp bài Viết/Nói → chưa tính chuỗi ngày.
- 2026-11-02 — S2 xong: [sprint-2/index.md](../docs/specs/sprint-2/index.md) (291 dòng, F1–F8, đủ bảng quy đổi band L/R-Academic/R-General theo bảng công khai). Việc mở: (c) thêm job `explain_why` vào `architecture/ai.md`.
- 2026-11-02 — S3 xong: [sprint-3/index.md](../docs/specs/sprint-3/index.md) (268 dòng, F1–F8). Việc mở: (d) `database.md` thêm `user_ideas` + 4 cột `profiles` (vocab_mode, vocab_batch, vocab_exercises, grammar_explain_lang); (e) `ai.md` thêm `vocab_lookup`, `grammar_check` nhận `target` trả `uses_target`.
- 2026-11-02 — S6 xong: [sprint-6/index.md](../docs/specs/sprint-6/index.md) (364 dòng, F1–F7). Việc mở: (f) `database.md` thêm `media_saves`, `tool_runs`, `samples`, cột `origin` ở bài Viết/Nói; (g) XP `lesson_done` = 30 vào S1 F3; (h) cột ghi nguồn: thống nhất `attribution` (S6) với `credit` (content.md); (i) `pron_word` chấm tại máy → bỏ khỏi danh sách job ở `ai.md`.
- 2026-11-02 — S8 + bước 2 xong: [sprint-8/index.md](../docs/specs/sprint-8/index.md) (262 dòng, F1–F10), [content.md](../docs/specs/architecture/content.md) (133 dòng, đủ nguồn/giấy phép/URL từ `sources.md`). Việc mở: (j) thêm job `transcribe` vào `ai.md`; (k) cần bạn duyệt: không chuyển dữ liệu học từ máy lên cloud.
- 2026-11-02 — S5 xong: [sprint-5/index.md](../docs/specs/sprint-5/index.md) (285 dòng, F1–F10). Việc mở: (l) `database.md` thêm `profiles.plan_start_date`, `milestone_ext`, `browser_notify`, `question_groups.diag_level`; (m) cột nguồn bài nộp Viết/Nói: S5 gọi `source`, S6 gọi `origin` → thống nhất 1 tên; (n) `specs/index.md`: band 4.5 thuộc tầng Định dạng (sửa "Nền tảng 3.5–4.5" thành "3.5–<4.5").
- 2026-11-02 — S7 xong: [sprint-7/index.md](../docs/specs/sprint-7/index.md) (395 dòng, F1–F11). Việc mở: (o) `ai.md` thêm `toeic_explain`, `toeic_grade_writing`, `toeic_grade_speaking`; `database.md` thêm cột `attempts.notes/scaled_score/is_review/section_deadlines`, `toeic_sw_prompt_id`, `program` ở plans/lessons/decks.
- 2026-11-02 — Bước 1 xong: 7 file, 2.223 dòng. grep tên web khác + `research/` trong `docs/specs` = 0.
- 2026-11-02 — Bước 1b xong: sửa `ai.md`, `database.md`, `content.md` (`credit`→`attribution`), `specs/index.md` (4.5 thuộc Định dạng), S1 F3 (+4 loại XP), S4 (XP khi nộp), sửa 6 chỗ lệch tên cột giữa S3–S8.
- 2026-11-02 — Bước 5 xong: xoá `research/`, `docs/superpowers/specs/`.
- 2026-11-02 — Bước 6 xong: grep tên web khác toàn repo (trừ `ai_logs/`, `node_modules`) = 0; không còn file nào mang tên cũ; link tương đối trong `docs/`, `wip/`, README, CLAUDE.md: 0 gãy (đã sửa 6 link mockup S2–S7 trong `design-system.md`). Web: build ok, test 73 đạt / 2 lỗi do Supabase local chưa bật.
- 2026-11-02 — Bước 7: bạn `ok`. 1 commit sạch, đẩy đè `main`, xoá nhánh `s1-foundation`. Bản sao lịch sử cũ (chỉ trên máy, tạm): file bundle trong scratchpad của phiên.
