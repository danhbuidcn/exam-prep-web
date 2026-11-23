# Mockup thật (0/5): gộp thành 1 mockup duy nhất, bỏ demo theo sprint

Nhánh: mockup/real
Tài khoản: miichi

## Input
Owner (2026-11-23): "tạo 1 mock up duy nhất thay vì chia theo sprint, phân mảnh".

## Context
- Đã có demo chung [design/demo](../docs/specs/design/demo/index.html). Còn 5 demo cũ `docs/specs/sprint-{1..5}/design/demo`, ảnh chụp theo sprint (~110 MB trong `sprint-N/design/screenshots`, `sprint-1/screenshots`), và `screens.md` theo sprint. Đây là phần phân mảnh cần bỏ.
- Quyết định (đề xuất Claude, owner đã yêu cầu gộp): **một** nơi duy nhất cho mockup = `docs/specs/design/` (demo + `screens/<phân hệ>.md` + `screenshots/`). Sprint chỉ giữ spec chức năng (`F*.md`); mục "Mockup" trong `index.md` của sprint chỉ trỏ tới route trong demo chung (`design/demo/index.html#/<route>`).
- Ảnh cũ theo sprint bị demo chung thay thế (ảnh mới sinh bằng `tools/mockup-shots.mjs`) → xoá, không di chuyển. File riêng có giá trị (`s2/components.md`, `s3/word-groups-pilot.md`, `s4/ai-result.md`, `s7/scoring.md`) chuyển vào `docs/specs/design/` hoặc nhập vào `screens/<phân hệ>.md` tương ứng.
- Chạy song song plan 3, 4: chỉ đụng `docs/` (trừ `docs/specs/design/demo/` và `screens/<phân hệ>.md` — đừng sửa), `tools/`, `README.md`, `wip` cũ không sửa.

## Plan
- [ ] Liệt kê mọi tham chiếu tới `sprint-N/design/demo`, `sprint-N/design/screens.md`, `sprint-N/design/screenshots`, `sprint-1/screenshots` trong `docs/`, `README.md`, `CLAUDE.md`, `tools/`, `scripts/` (khoảng 34 file) vào Kết quả
- [ ] Với từng route trong `screens.md` của sprint: đảm bảo route đó có trong demo chung (`EP.screens`); thiếu route nào → ghi vào Kết quả cho plan 3/4, không tự vẽ
- [ ] Chuyển 4 file riêng vào `docs/specs/design/`; sửa mọi link trong `docs/specs/sprint-*/*.md` trỏ vào demo chung hoặc file mới
- [ ] `git rm -r` 5 thư mục `demo`, `screenshots`, `screens.md` của sprint; `docs/specs/sprint-*/index.md`: mục Mockup trỏ vào demo chung + route
- [ ] `tools/demo-shots.mjs` (công cụ chụp demo cũ): xoá nếu chỉ phục vụ demo cũ, `tools/mockup-shots.mjs` là công cụ duy nhất; sửa tham chiếu trong CLAUDE.md/README
- [ ] Script `tools/check-doc-links.mjs`: mọi link tương đối trong `docs/**/*.md` trỏ tới file có thật; chạy xanh (link `wip/` cũ nhắc demo cũ giữ nguyên, bỏ khỏi kiểm)
- [ ] Ghi 1 dòng vào `docs/decisions.md`: mockup là 1 demo duy nhất ở `docs/specs/design/`, không làm demo theo sprint; commit từng bước, chỉ tiêu đề
## Kết quả
