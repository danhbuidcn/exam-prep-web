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
- [x] Liệt kê mọi tham chiếu tới `sprint-N/design/demo`, `sprint-N/design/screens.md`, `sprint-N/design/screenshots`, `sprint-1/screenshots` trong `docs/`, `README.md`, `CLAUDE.md`, `tools/`, `scripts/` (khoảng 34 file) vào Kết quả
- [x] Với từng route trong `screens.md` của sprint: đảm bảo route đó có trong demo chung (`EP.screens`); thiếu route nào → ghi vào Kết quả cho plan 3/4, không tự vẽ
- [x] Chuyển 4 file riêng vào `docs/specs/design/`; sửa mọi link trong `docs/specs/sprint-*/*.md` trỏ vào demo chung hoặc file mới
- [x] `git rm -r` 5 thư mục `demo`, `screenshots`, `screens.md` của sprint; `docs/specs/sprint-*/index.md`: mục Mockup trỏ vào demo chung + route
- [x] `tools/demo-shots.mjs` (công cụ chụp demo cũ): xoá nếu chỉ phục vụ demo cũ, `tools/mockup-shots.mjs` là công cụ duy nhất; sửa tham chiếu trong CLAUDE.md/README
- [x] Script `tools/check-doc-links.mjs`: mọi link tương đối trong `docs/**/*.md` trỏ tới file có thật; chạy xanh (link `wip/` cũ nhắc demo cũ giữ nguyên, bỏ khỏi kiểm)
- [x] Ghi 1 dòng vào `docs/decisions.md`: mockup là 1 demo duy nhất ở `docs/specs/design/`, không làm demo theo sprint; commit từng bước, chỉ tiêu đề
## Kết quả

**Đã làm**
- Tham chiếu cũ: ~30 file (docs/specs sprint-1..5 `index.md`, `F*.md`, `screens.md` cũ; `docs/specs/design/screens.md`; `tools/demo-shots.mjs`, `tools/check-tokens.sh`; `content/seed/vocab/word-groups-format.md`; `architecture/ai.md`, `db-personal.md`; `.superpowers/sdd/*brief.md` và `wip/` cũ giữ nguyên). Đã sửa hết trừ 3 link nằm trong file của plan khác (bên dưới).
- Chuyển vào `docs/specs/design/`: `components.md`, `word-groups-pilot.md`, `ai-result.md`, `scoring.md` → `toeic-scoring.md` (đổi tên để khỏi lẫn với chấm điểm IELTS).
- `git rm`: `sprint-{1..5}/design/` (demo, screenshots, screens.md; ~110 MB ảnh), `sprint-1/screenshots`, `sprint-4/screenshots-web` (ảnh cũ, cũng bị demo chung thay). Mục Mockup trong `index.md` mỗi sprint giờ trỏ demo chung + mục lục + tài liệu màn của phân hệ.
- `tools/demo-shots.mjs` xoá (chỉ phục vụ demo cũ); `check-tokens.sh` mặc định chỉ kiểm `docs/specs/design/demo`. CLAUDE.md/README không nhắc demo-shots nên không cần sửa.
- Thêm `tools/check-doc-links.mjs` (bỏ qua link vào `wip/`, code block) + dòng trong `docs/specs/design/README.md` + dòng trong `docs/decisions.md`.

**Route trong screens.md cũ so với demo chung**: đủ hết (route động như `/ielts/grammar/<chủ đề>/<n>` có trong `s3-grammar.js`), trừ:
- `#/toeic/dashboard` (khung TOEIC 7 mục), `#/toeic/vocab`, `#/toeic/grammar`, `#/toeic/dictation` ("Nội dung TOEIC sẽ có ở bản sau") → chưa có trong demo chung; việc cho plan 3/4 hoặc plan TOEIC, không tự vẽ.

**Còn lại cho plan 3/4 (file của họ, tôi không sửa)**: `node tools/check-doc-links.mjs` còn 3 link hỏng:
- `docs/specs/design/screens/s1-account.md`: `../../sprint-1/design/demo/index.html` (đổi thành `../demo/index.html`) và `../../decisions.md` (đúng là `../../../decisions.md`).
- `docs/specs/design/screens/s3-vocab.md`: `../../sprint-3/design/demo/index.html` (demo cũ đã xoá; bỏ link hoặc nói "xem lịch sử git").
Sau khi sửa, chạy lại check sẽ xanh.

**Quyết định**: ảnh `sprint-4/screenshots-web` cũng xoá; `screens.md` cũ của sprint xoá hẳn (nội dung có trong lịch sử git và `screens/<phân hệ>.md`); số "màn #N" trong spec F bỏ, thay bằng route/tài liệu phân hệ. Release (todo sprint) không áp dụng: plan này chỉ dọn tài liệu.
