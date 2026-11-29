# Profile exam-prep-web cho AI_coordinator (mẫu từ codebase)

### Input
Owner (2026-11-29): "làm tiếp profile exam-prep-web". Việc chỉ ĐỌC repo này; ghi kết quả vào `~/Documents/projects/AI_coordinator/profiles/exam-prep-web.md`.

### Context
- Theo mẫu `AI_coordinator/profiles/_template.md` và `AI_coordinator/playbook/` (đọc trước, đặc biệt `playbook/context.md`: tối đa ~150 dòng, mỗi dòng là con trỏ `file:dòng`, không dán code).
- Mục đích: worker mới biết "cần làm X thì bắt chước file nào", quy ước tên/lớp/test, ranh giới (`apps/web`, `apps/api`, `packages/core`, `packages/shared`, `supabase/`), cách chạy test/e2e/mockup/deploy, cái cố ý khác thường (kèm tham chiếu `docs/decisions.md`). Chỉ ghi điều đã kiểm trong code, mỗi con trỏ phải đúng (mở file xác nhận).
- Nguồn: `CLAUDE.md`, `docs/decisions.md` (chỉ mục liên quan), `docs/queue.md` (loại việc hay gặp), code đại diện cho từng loại việc: màn web mới, endpoint API, logic core, migration, nội dung, mockup, e2e.
- Quy tắc owner (decisions): mỗi chức năng đi plan → mockup bấm được + docs → code; account chỉ `personal`; commit chỉ 1 dòng tiêu đề.
- Máy đang chạy hàng đợi worker khác: nhẹ tay, không chạy build/test nặng; chỉ đọc.
- Cuối cùng: ghi 1 dòng `Đã kiểm: <ngày> @ <git hash của exam-prep-web>` đầu profile để biết khi nào cũ.

### Plan
- [x] Đọc template + playbook của AI_coordinator, rồi cấu trúc repo này
- [x] Với mỗi loại việc, chọn 1 file mẫu tốt nhất (mở xác nhận) và ghi `file:dòng` + 1 câu "vì sao mẫu này"
- [x] Ghi quy ước (tên, thư mục, test, i18n key: không chữ Việt trong code), lệnh chạy/kiểm, các điểm cố ý khác thường kèm tham chiếu decisions
- [x] Viết `AI_coordinator/profiles/exam-prep-web.md` (≤ ~150 dòng); kiểm toàn bộ con trỏ còn đúng bằng script nhỏ
- [x] `git -C ~/Documents/projects/AI_coordinator add profiles/exam-prep-web.md`, commit riêng file đó (tiêu đề 1 dòng), `git push`; không đụng file khác ở repo đó

## Kết quả

Đã làm: [profiles/exam-prep-web.md](/home/thuongbv/Documents/projects/AI_coordinator/profiles/exam-prep-web.md) (72 dòng), commit `4f047c2` đã push lên AI_coordinator `main`; dòng `Đã kiểm: 2026-11-29 @ 6d0a07d` ở đầu file.
- Kiểm bằng script: mọi con trỏ `file:dòng` tồn tại và dòng không vượt độ dài file; các dòng quan trọng (`lists.js:279`, `i18n.ts:846`, `list.ts:7,65,102`, `app.ts:65`, ...) đã mở xác nhận.
- Quyết định: ghi CLAUDE.md "IELTS + TOEIC" lệch so với decisions "chỉ IELTS" vào mục cố ý lệch; chỉ đọc repo, không chạy build/test.
- Còn lại: không (mẫu e2e/mockup chỉ trỏ, chưa chạy thử vì máy dùng chung).
