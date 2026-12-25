# Trang mục lục tra cứu mọi tài liệu của dự án (`docs/index.html`)

Nhánh: wip/docs-catalog

## Input
Owner (2026-12-25): "xong thì đưa tôi file index.html file này là quyển sánh danh mục để tra cứu tất cả các tài liệu của dự án".

Owner duyệt: 2026-12-25 "đưa tôi file index.html … quyển sách danh mục để tra cứu tất cả các tài liệu" — trang tài liệu nội bộ, không phải màn của app.

## Context
- Người đọc: owner, không chuyên kỹ thuật, muốn tìm nhanh "tài liệu X ở đâu". Như mục lục sách: có chương, mỗi tài liệu 1 dòng gồm tên dễ hiểu, 1 câu nói về gì, ngày.
- 1 file `docs/index.html` tự đủ (CSS/JS bên trong, không thư viện, không mạng), mở bằng cách bấm đúp (`file://`) chạy được; xem tốt trên điện thoại 390 và máy tính.
- Phủ mọi tài liệu ĐÃ commit: `.md` trong `docs/` (151), `wip/` (235), `playbook/` (14), `content/` (176), gốc repo + `apps/web/README.md`; 4 trang `.html` trong `docs/` (nhất là bản demo giao diện); thư mục ảnh trong `docs/reviews/` (1 dòng/thư mục, kèm số ảnh, không liệt kê 4.898 ảnh).
- Chương theo câu hỏi của người đọc, không theo tên thư mục. Gợi ý: Bắt đầu từ đây (5–8 tài liệu quan trọng nhất) · Yêu cầu và tính năng · Giao diện, mẫu · Quyết định · Phát hành · Kỹ thuật · Kết quả kiểm · Nhật ký công việc (theo tháng, mới trước) · Nội dung học. Chương dài gập lại được.
- Ô tìm: gõ không dấu vẫn ra ("quen mat khau" → "Quên mật khẩu"), tìm trong tên + mô tả + đường dẫn; lọc theo chương; hiện số kết quả; không có thì báo rõ.
- Bấm tên → bản dễ đọc trên GitHub (`https://github.com/danhbuidcn/exam-prep-web/blob/main/<path>`; repo công khai); link phụ "file trên máy" (đường tương đối). File `.html` → mở thẳng bản trên máy.
- Sinh bằng 1 script không thư viện `tools/build-doc-index.mjs` lấy danh sách từ `git ls-files` (không bao giờ lộ file bị git bỏ qua như `ENV`, `.env`, `ai_logs`), tên = tiêu đề `#`, mô tả = câu đầu có nghĩa. Tài liệu không có mô tả dùng được → viết tay trong bảng nhỏ cho nhóm "Bắt đầu từ đây". Thêm lệnh chạy lại vào `docs/index.md`.
- Giọng chữ tiếng Việt thường ngày. Đọc `/home/thuongbv/Documents/AI_coordinator/projects/exam-prep-web/taste.md`.
- Không sửa `apps/`, `packages/`. Không deploy. Không nặng máy. Cỡ: M.

Lịch: tech-writer → qa

## Mục: Làm
Vai: tech-writer
- [x] Script sinh trang + `docs/index.html`
- [x] Tìm không dấu, lọc chương, gập chương; 390 và 1440
- [x] Soát tay 30 dòng ngẫu nhiên: tên và mô tả đọc hiểu được, không phải mã hay câu cụt
- [x] Ghi cách tạo lại vào `docs/index.md`; `npm run check` không đỏ vì file mới

### Kết quả
- Đã làm: [tools/build-doc-index.mjs](../tools/build-doc-index.mjs) + mẫu [tools/doc-index-template.html](../tools/doc-index-template.html) sinh [docs/index.html](../docs/index.html) (448 dòng, 8 chương). Cách tạo lại: `node tools/build-doc-index.mjs` (đã ghi vào `docs/index.md`).
- Đã thử trên trình duyệt thật (qua http local, vì trình duyệt của worker chặn `file://`): "quen mat khau" → 4 kết quả đầu là tài liệu quên mật khẩu; "release" → 24; "xyzabc" → 0 + câu báo rõ; 390 px không tràn ngang (scrollWidth 390).
- Soát 30 dòng ngẫu nhiên: sửa 3 lỗi (mô tả bắt đầu bằng "Thuộc:", "Read /home/...", "Tạo:"); 5 file không có mô tả → viết tay trong bảng MANUAL.
- Quyết định tự chọn: (1) 174 file đề bài lô từ vựng gộp thành 1 dòng thư mục (đỡ nhiễu); (2) mẫu trang tách file riêng (script vẫn không thư viện); (3) thanh tìm chỉ dính đầu trang từ 700 px (điện thoại chiếm quá nhiều chỗ); (4) tên chương dùng gợi ý của plan.
- `npm run check`: không chạy trọn được vì worktree không có `node_modules`; chạy riêng `check-no-placeholders` ok; `check-doc-links` 10 link hỏng có sẵn, không dòng nào của file mới; `code-checks` chưa chạy được (thiếu typescript) nhưng không quét `tools/`/`docs/`. Chưa kiểm: bản 1440 chụp ảnh (QA làm).
- Không commit/push main: theo luật tác vụ, không push; commit trên nhánh `wip/docs-catalog`.
- Kinh nghiệm: không có gì mới.

## Mục: Kiểm
Vai: qa
Phụ thuộc cứng: Làm
- [x] Đối chiếu `git ls-files`: không sót, không thừa; mọi link trên máy có file thật; 10 link GitHub ngẫu nhiên 200
- [x] Mở `file://`: tìm "quen mat khau", "release", chữ không có; ảnh 390 + 1440 vào `docs/reviews/2026-12-25-docs-catalog/`
- [x] Kết luận

### Kết quả
- **Kết luận: ĐẠT** (có 2 lỗi nhỏ, không chặn).
- Đối chiếu `git ls-files`: 448 mục (31 là thư mục). Tài liệu cần phủ (`.md`/`.html` trong docs, wip, playbook, content, gốc repo, apps/web/README.md) = 587 file; sót 1 = chính `docs/index.html` (đúng ý). Thừa 0. Link "file trên máy" không có file thật: 0. Đường dẫn chứa `ENV`/`.env`/`ai_logs`: 0.
- 10 file ngẫu nhiên trên GitHub (raw): 10/10 trả 200; 3 link dạng `blob/` trả 200.
- Trình duyệt của worker chặn `file://` → kiểm qua `http://127.0.0.1` (cùng file, đã tắt server). Chưa kiểm: bấm đúp thật bằng `file://` (xem "Việc owner thử tay").
- Tìm: "quen mat khau" → 5 kết quả, đầu là "F6 — Đăng nhập"; "release" → mở ra, đầu là "Cách phát hành bản mới"; "xyzabc" → 0 + câu "Không có tài liệu nào khớp. Thử gõ ngắn hơn hoặc chọn “Tất cả”.". 390 px: không tràn ngang (scrollWidth 390). Console: chỉ lỗi thiếu favicon.ico (do server thử).
- Ảnh: [1440](../docs/reviews/2026-12-25-docs-catalog/1440-quen-mat-khau.png), [390](../docs/reviews/2026-12-25-docs-catalog/390-quen-mat-khau.png). Bố cục sạch, chữ đọc rõ, thanh lọc chương xuống dòng gọn.
- Lỗi nhỏ (không chặn): (1) mục "Recovery" (mẫu email quên mật khẩu) tên trơ, nằm chương Kỹ thuật; (2) ở 390 px chữ "file trên máy" bị ngắt giữa từ ("má/y"). Đều thuộc nội dung/giao diện trang tài liệu; DEV sửa nếu owner muốn.
- Chưa tạo lại trang sau khi thêm thư mục ảnh QA này, nên trang chưa liệt kê nó (chạy `node tools/build-doc-index.mjs` khi cần).
- Việc owner thử tay: bấm đúp `docs/index.html` trên máy → gõ "quen mat khau" → bấm "file trên máy" một dòng bất kỳ.
- Customer feedback: `grep` khớp "QA"/repo chỉ ra dòng chung về giao diện (taste.md): trang này là tài liệu nội bộ, không phải màn app; không vi phạm dòng nào (không popup, không khoá bí mật).
- Đã dọn: tắt server http (port 8765), xoá file tạm /tmp và `.playwright-mcp`.
- Kinh nghiệm: trình duyệt worker chặn `file://` → kiểm qua http cục bộ và ghi rõ phần chưa kiểm.

### MR
Title: docs: add searchable catalogue docs/index.html with generator script

#### Summary
- Add `docs/index.html`: one self-contained page (no libraries, no network) listing 448 committed documents in 8 chapters, with accent-insensitive search ("quen mat khau" finds "Quên mật khẩu"), chapter filter and collapsible chapters.
- Add `tools/build-doc-index.mjs` + `tools/doc-index-template.html`: regenerate with `node tools/build-doc-index.mjs`; list comes from `git ls-files`, so ignored files (`ENV`, `.env`, `ai_logs`) never appear. Command documented in `docs/index.md`.
- Add QA screenshots in `docs/reviews/2026-12-25-docs-catalog/` (390 px and 1440 px).

#### Impact
- Docs and tools only. `apps/` and `packages/` untouched; no deploy.

#### Note
- Tested: list vs `git ls-files` (0 extra, 1 missing = the page itself, 587 expected); 0 broken local links; 10 random GitHub links 200; search for "quen mat khau", "release", "xyzabc" in a real browser over local http; 390 px has no horizontal scroll.
- Not tested: opening via `file://` (worker browser blocks it).
- Known minor: "Recovery" entry has a plain name; "file trên máy" wraps mid-word at 390 px.
