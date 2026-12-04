# Điều tra kỹ lỗi giao diện: mọi màn web + mockup

Trạng thái: 🔄 đang làm

## Handoff
- Đang ở: Bước 1 + 2 xong (kiểm máy web + mockup ghi trong `ui-bugs/index.md`). Bước tiếp: Bước 3, khu `tutor` (auth → tests xong). Công cụ: lọc `crawl.json` theo route, bỏ cảnh báo email ở sidebar và nút ✨ (báo nhầm).
- Việc nhỏ cho công cụ: sửa `templateOf` trong `tools/ui-bug-crawl.mjs` để id trong `seeds.txt` khớp đúng route, rồi quét lại các route còn thiếu (`--match`).
- Bước tiếp: làm ô chưa tick đầu tiên trong Plan. Lỗi ghi vào [ui-bugs](../docs/reviews/2026-12-03-ui-bugs/index.md), mỗi lỗi 1 dòng có mã `B-<khu>-<số>`.
- Không sửa code trong việc này: chỉ điều tra và ghi lại (owner 2026-12-03: điều tra → ghi → plan → mới sửa).
- Session sau: đọc mục này, đọc bảng "Tiến độ theo khu" trong Plan, làm tiếp khu chưa tick. Ảnh chụp lưu ở `docs/reviews/2026-12-03-ui-bugs/shots/` (không commit ảnh > 300 KB).

### Input
- Owner muốn điều tra thật kỹ các màn web và mockup, liệt kê và ghi lại mọi lỗi, trước khi lên plan sửa. Đánh giá tổng quát đã có: [ui-ux-audit](../docs/reviews/2026-12-03-ui-ux-audit.md).

### Output
- `docs/reviews/2026-12-03-ui-bugs/index.md`: bảng lỗi (mã · khu · màn/route · cỡ màn · mức 🔴🟠🟡 · mô tả người dùng thấy · ảnh · web hay mockup hay cả 2 · lệch mockup?).
- Công cụ chạy lại được: `tools/ui-bug-crawl.mjs` (web) + `tools/ux-audit.mjs` / `tools/mockup-audit.mjs` / `tools/check-shell.mjs` (mockup).

### Context
- Web chạy local: Docker `http://localhost:3002`, Supabase local `54421`. Tạo user test như `tools/release-e2e.mjs`.
- Mockup: `docs/specs/design/demo/index.html`, 512 trạng thái liệt kê trong `docs/specs/design/screens/*.md` (`EP.screens()`).
- Web: 71 trang (`apps/web/src/app/**/page.tsx`).
- Cỡ kiểm: 390 × 844 (điện thoại), 768 × 1024 (tablet), 1440 × 900 (desktop); sáng + tối.

### Cách kiểm mỗi màn
1. Máy: tràn ngang, chữ bị cắt (`scrollWidth > clientWidth` khi `overflow: hidden`), phần tử bị thanh dính/nút nổi che, nút < 44 px, lỗi console, request 4xx/5xx, khối rỗng, khoảng trống > 72 px.
2. Mắt: xem ảnh 390 sáng + 1440 tối (và 768 khi bố cục đổi); so với ảnh mockup cùng màn; ghi chữ khó hiểu, thứ tự rối, trạng thái trống/đang tải/lỗi xấu.
3. Bấm thử luồng chính của khu (bắt đầu → làm → kết quả → quay lại).

### Plan
- [x] 1. Viết `tools/ui-bug-crawl.mjs`: đăng nhập user test, đi mọi route web (route động lấy id thật từ DB), 3 cỡ × 2 màu, chụp ảnh + kiểm máy → `docs/reviews/2026-12-03-ui-bugs/crawl.json`.
  - Lệnh: `set -a; . apps/web/.env.local; set +a; node tools/ui-bug-crawl.mjs` (~30 phút, cần Docker app :3002). Route động chưa có link: thêm id vào `docs/reviews/2026-12-03-ui-bugs/seeds.txt`. Ảnh ở `shots/` (gitignore).
  - Còn thiếu ảnh (phải mở bằng tay ở Bước 3): `/ielts/[skill]/[id]/result`, `/ielts/exam/run/[id]/review`, `/ielts/samples/[slug]`, `/ielts/lessons/[code]`, `/ielts/impromptu/run/[id]` (tạo khi bấm nút).
  - Kết quả lượt 1: 366 lượt, tràn ngang 0, HTTP lỗi 0, chữ cắt 43 route, bị che 43 route, khối rỗng 3, lỗi console 3, chậm > 5 s 6 route → `ui-bugs/index.md` mục "Kiểm máy web".
- [x] 2. Chạy kiểm máy mockup: `node tools/ux-audit.mjs --out docs/reviews/2026-12-03-ui-bugs/mockup-ux-audit.txt`, `node tools/mockup-audit.mjs --out docs/reviews/2026-12-03-ui-bugs/mockup-touch.json`, `node tools/check-shell.mjs > docs/reviews/2026-12-03-ui-bugs/mockup-shell.log` → ghi tóm tắt.
  - Kết quả: khung OK, ux-audit 0 lỗi, nút < 44 px ở 183/548 màn (1453 nút, 1008 là chữ Shadowing) → `ui-bugs/index.md` mục "Kiểm máy mockup".
- [ ] 3. Kiểm từng khu (máy + mắt + bấm luồng), tick khu xong và ghi số lỗi:

| Khu | Web route | Mockup | Xong | Số lỗi |
| --- | --- | --- | --- | --- |
| auth | /login /signup /forgot /privacy /terms | s1-account | [x] | 4 (0🔴 2🟠 2🟡) |
| onboarding | /onboarding /ielts/onboarding/ready /ielts/diagnostic/* | s1-account | [x] | 5 (0🔴 1🟠 4🟡) |
| shell | thanh trên, sidebar, tab dưới, nút ✨, thông báo | mọi màn | [x] | 3 (0🔴 0🟠 3🟡) |
| road | /ielts/plan /plan/map /plan/today /plan/week /plan/milestone/[m] | road | [x] | 5 (0🔴 1🟠 4🟡) |
| dashboard | /ielts/dashboard /dashboard/notifications /ielts/stats | s5-plan-stats | [x] | 4 (0🔴 1🟠 3🟡) |
| vocab | /ielts/vocab + group, root, word, review | s3-vocab, lists | [x] | 6 (0🔴 3🟠 3🟡) |
| grammar | /ielts/grammar/** | s3-grammar | [x] | 5 (0🔴 1🟠 4🟡) |
| pronunciation | /ielts/pronunciation /sounds /step/[code] | s6-practice | [x] | 2 (0🔴 1🟠 1🟡) |
| listening | /ielts/dictation/** /ielts/shadowing/** /ielts/[skill]/[id] (+result) | s6-practice | [x] | 4 (0🔴 0🟠 4🟡) · chưa xem: [skill]/[id], shadowing/[id] |
| write-speak | /ielts/writing/** /ielts/speaking/[id] /ielts/impromptu/** /ielts/feedback/** /ielts/error-log /ielts/samples/** /ielts/tools/** | s4-write-speak | [x] | 4 (0🔴 0🟠 4🟡) · chưa xem: writing/[id], speaking/[id], samples/[slug], impromptu/run |
| tests | /ielts/exam/** /ielts/mock-tests /ielts/lessons/** | s2-tests | [x] | 3 (0🔴 1🟠 2🟡) · chưa xem: exam/run/[id] (cần bấm Bắt đầu thi), review, lessons/[code] |
| tutor | /ielts/tutor /toeic/tutor /toeic/shadowing | — | [ ] | |
| account | /account /settings /guide/** /account/guide | s1-account, user-guide | [ ] | |

- [ ] 4. Tổng hợp: đếm theo mức và theo khu, nhóm lỗi cùng nguyên nhân, cập nhật đầu file `ui-bugs/index.md`.
- [ ] 5. Cập nhật Handoff → "xong", báo owner danh sách lỗi; plan sửa làm ở việc sau.

### Kết quả
- (chưa có)
