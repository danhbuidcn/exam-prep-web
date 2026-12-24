# Mockup điện thoại — kiểm cuối (5 nhóm)

Phụ thuộc: 2026-12-24-mockup-a-shell-today-tutor.md, 2026-12-24-mockup-b-road-topics.md, 2026-12-24-mockup-c-me-stats.md, 2026-12-24-mockup-d-practice.md, 2026-12-24-mockup-e-tests-speaking.md

## Input
Owner (2026-12-24): mockup giống app điện thoại 100%, thao tác được như app, có góp ý owner + cải thiện UI/UX; owner duyệt mockup rồi mới sửa code.

## Context
- 5 nhóm vừa sửa song song `docs/specs/design/demo/` (plan: [2026-12-24-mockup-a-shell-today-tutor](2026-12-24-mockup-a-shell-today-tutor.md), [2026-12-24-mockup-b-road-topics](2026-12-24-mockup-b-road-topics.md), [2026-12-24-mockup-c-me-stats](2026-12-24-mockup-c-me-stats.md), [2026-12-24-mockup-d-practice](2026-12-24-mockup-d-practice.md), [2026-12-24-mockup-e-tests-speaking](2026-12-24-mockup-e-tests-speaking.md)); bảng thay đổi ở `docs/reviews/2026-12-24-mockup-mobile/*.md`.
- Đọc `Cần nhóm A:` trong `### MR` của các nhóm → tự làm phần đổi chung đó (file chung của mockup) nếu nhỏ.
- Chỉ mockup 390×844; không đụng `apps/`.
- Không deploy. Cỡ: M.

Lịch: qa

## Mục: Kiểm cuối
Vai: qa

- [x] Mở mockup `?d=mobile`, đi mọi luồng bấm (tab dưới, Hôm nay → bài, Lộ trình, Hằng ngày + phân trang, Luyện tập từng loại, Đề thi, Tôi/Thống kê lọc/Thông báo đã đọc/Cài đặt, Gia sư AI toàn màn): ghi nút chết / luồng sai và sửa luôn nếu nhỏ
- [x] Đối chiếu từng góp ý owner (5 ảnh + phân trang + thông báo + chuỗi 🔥 + lọc Thống kê): đạt/chưa
- [x] Gộp bảng 5 nhóm thành `docs/reviews/2026-12-24-mockup-mobile/index.md`: một danh sách "mockup khác app ở đâu" cho owner duyệt (mỗi dòng 1 thay đổi, link ảnh)
- [x] `node tools/check-doc-links.mjs` sạch; ghi link mở mockup cho owner

### Kết quả
- Quét ~22 nút/màn trên 27 route: không có nút chết. Đã chạy thật lại (cổng 8791, 390×844): Thống kê (5 lựa chọn lọc), Thông báo (chưa đọc 2 → 1, giữ sau khi tải lại), Lộ trình (sao giữa vòng, [ảnh](../docs/reviews/2026-12-24-mockup-mobile/qa-plan.png)), Gia sư (gửi → trả lời sau 4s), Đề thi thử (General → "Chưa có đề nào", Academic → có đề; lỗi sửa ở `f198e75c`).
- Bảng gộp cho owner: [index.md](../docs/reviews/2026-12-24-mockup-mobile/index.md). Link hỏng: 10 ở file cũ, 0 ở file mockup.
- **Quyết định tự chọn:** không sửa 3 mục "Cần nhóm A" (chip lọc trong `list.js` đụng ~25 màn; "Động từ bất quy tắc" là nội dung mới; icon robot/lấp lánh) → ghi vào mục 3 của index để owner chọn. Cổng 8765 do worker khác dùng → dùng 8791.
- **Chưa kiểm (ghi trong index):** nút "Chép câu" Chính tả, ghi âm giả lập từ đầu đến cuối, các thẻ Phát âm cần cuộn.
- Đã dọn: tắt server 8791, đóng trình duyệt, xoá `.playwright-mcp` và file tạm /tmp.
- Kinh nghiệm: kiểm cổng trống (`ss -ltnp`) trước khi mở server; cổng mặc định có thể là server của worker khác (cwd khác).

### MR
Title: docs(mockup): mobile QA pass, merged change list and empty-state fix

**Summary**
- Mock-tests list no longer crashes when "General" has no tests: it shows "Chưa có đề nào" (`s2-tests.js`, commit `f198e75c`).
- Added `docs/reviews/2026-12-24-mockup-mobile/index.md`: one table of where the 390px mockup differs from the app, the owner-feedback check, and the open items.

**Impact**
- Mockup and docs only (`docs/specs/design/demo/`, `docs/reviews/`, `wip/`). Nothing in `apps/`. No deploy.

**Note**
- Tested by hand in a 390×844 browser: Stats filter, Notifications read state, Plan star, Tutor reply, mock-tests General/Academic switch. `node tools/check-doc-links.mjs`: 0 broken links in the new files (10 older ones are unrelated).
- Not done, listed in index section 3: filter chips in `list.js`, "Động từ bất quy tắc" hub entry, FAB icon, Vocabulary/Grammar search and tabs.
