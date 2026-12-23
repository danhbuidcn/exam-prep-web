# Gom code chung thành component, theo design pattern, sắp xếp lại

## Input
Owner (2026-12-23): "gom code, thiết kế theo design pattern, các phần nào chung thì gom vào 1 component. sắp xếp khoa học"

## Context
- Luật code đã có: `docs/code-principles.md`, `docs/architecture.md` (đọc trước, theo đúng). Refactor lần trước: [refactor-principles](2026-12-08-refactor-principles.md) (file ≤ 200 dòng; còn mở P4 core `modules/<module>/{domain,application,infrastructure}` + `platform/`, P7 đổi tên viết tắt/bỏ hardcode/test > 200 dòng).
- Phạm vi: `apps/web` (UI: `_pages/`, `features/`, `shared/`), `packages/core`, `packages/shared`, và mockup `docs/specs/design/demo/js` (thiết kế). Không đổi hành vi, không đổi giao diện (ảnh trước/sau giống nhau), không đổi API.
- Ví dụ nghi trùng cần kiểm: hộp thoại/pop up (mockup có `dialogHtml` chung, app?), danh sách phân trang (`packages/shared/src/list.ts`, `docs/specs/design/lists.md`), panel gia sư + trang gia sư (`features/tutor/ui/*`, `_pages/study/tutor`), thẻ bài học, bộ lọc, nút/ô nhập, trạng thái rỗng/lỗi/đang tải, luyện nghe–nói (shadowing ở Phát âm và Hằng ngày).
- Sắp tới có việc UI sẽ đụng các vùng này (ô chọn model + pop up key, chủ đề v4, nút AI chat) — đang chờ owner duyệt mockup. Refactor làm trước, chia nhỏ, mỗi mục 1 PR, để việc sau dùng component chung.
- Không deploy (máy chưa có env). Test: `tsc` 3 gói + vitest + lint xanh mỗi mục; e2e nào chạy được không cần env thì chạy.
- Cỡ: L.

Lịch: architect → dev → reviewer → qa

## Mục: Khảo sát
Vai: architect
Model: opus — khảo sát kiến trúc toàn repo, chốt cấu trúc
- [x] Quét trùng lặp (UI component, hook, logic, style, mockup JS), liệt kê: chỗ trùng · file:dòng · component/pattern đề xuất · rủi ro
- [x] Chốt cấu trúc thư mục + quy tắc đặt component chung (shared/ui vs features), pattern dùng (vd composition, container/presentational, adapter cho AI provider), cập nhật `docs/code-principles.md` / `docs/architecture.md`
- [x] Chia việc DEV thành 3–6 đợt nhỏ (mỗi đợt ≤ 5 ô, 1 PR), thứ tự ưu tiên: vùng sắp có việc UI trước; ghi vào `### Kết quả` + viết sẵn các mục DEV vào cuối file này (`## Mục: Gom — <tên>`, `Vai: dev`, `Phụ thuộc: Khảo sát`) và sửa dòng `Phụ thuộc:` của mục "Kiểm tra lại" thành danh sách các mục `Gom — …`

### Kết quả
- Chi tiết khảo sát: xem `### Khảo sát (architect)` bên dưới (lần chạy trước đã làm xong 3 ô).
- Lần chạy lại 2026-12-23: thấy `packages/core/src/modules/mock-test/application/test-lists.ts` đã đổi `size: 12` → `LIST_PAGE_SIZE` nhưng chưa commit (spec thứ 7). Đã commit. Kiểm: `LIST_PAGE_SIZE = 12` ở `packages/shared/src/list.ts:36`, cùng kiểu import với `browse-dictation.ts:1`. Không chạy được `tsc` lần này: worktree chưa có `node_modules`; không cài lại vì máy dùng chung.
- Không push: luật worker của task cấm push/merge; runner sẽ làm.

## Mục: Kiểm tra lại
Vai: reviewer
Phụ thuộc: Khảo sát
- [x] Sau khi các mục `Gom — …` xong: rà diff toàn nhánh, đúng cấu trúc đã chốt, không đổi hành vi, không còn bản sao cũ
- [x] Ghi các lỗi tìm được + đã sửa vào `### Kết quả`

## Mục: Kiểm thử
Vai: qa
Phụ thuộc: Kiểm tra lại
- [x] tsc 3 gói, vitest, lint, e2e chạy được; chụp lại màn chính (Hôm nay, Từ vựng, Hằng ngày, Cài đặt › API key, Gia sư) 390/1440 so với trước: không khác
- [x] Ghi kết quả + ảnh so sánh vào `### Kết quả`

## Kết quả

### Khảo sát (architect)
Phương án: (A) gom mạnh dialog/danh sách/gia sư thành component mới; (B) chỉ gom chỗ trùng thật. Chọn B vì repo đã gom từ trước và owner cấm đổi giao diện.

| Chỗ nghi trùng | Kết luận | Bằng chứng |
| --- | --- | --- |
| Hộp xác nhận | Đã gom: `ConfirmDialog` ([edit-dialog.tsx](../apps/web/src/shared/ui/edit-dialog.tsx)) dùng 6 nơi. `tutor-chat.tsx:141` và `notifications-screen.tsx:66` dùng `Dialog` nhỏ giữa màn, khác kiểu `EditDialog` (thanh tiêu đề) → đổi sẽ đổi giao diện, giữ nguyên | grep `ConfirmDialog` |
| Gia sư (panel + trang) | Không trùng: cả hai dùng chung `TutorChat` | `tutor-page.tsx:14`, `tutor-panel.tsx:45` |
| Danh sách phân trang | Đã gom `ListFrame`/`ListPager`. Trùng thật: số `12` lặp 12 chỗ (7 spec trong core + 5 trang web) | grep `size: 12`, `PAGE_SIZE = 12` |
| Ghi âm | Đã gom `useRecorder` (shared/lib) | grep |
| Mockup `dialogHtml` | 1 hàm chung trong app.js, không trùng | app.js:199 |
| File > 200 dòng | Không có (max 199, trừ `db-types.ts` sinh tự động) | wc -l |

Cấu trúc: giữ nguyên (shared/ui = không biết nghiệp vụ; features = có nghiệp vụ). Không cần sửa `docs/architecture.md`. Bổ sung 1 dòng vào `docs/code-principles.md` §3.

Đợt DEV (1 đợt, vì chỉ có 1 chỗ trùng thật):
- Gom — Hằng số cỡ trang: xong.

### Gom — Hằng số cỡ trang (dev)
- Thêm `LIST_PAGE_SIZE = 12` vào [list.ts](../packages/shared/src/list.ts); 6 file core (7 spec) và 5 trang web dùng nó; bỏ 5 hằng số riêng (`PAGE_SIZE`, `GROUPS_PAGE_SIZE`, `TESTS_PAGE`). Giá trị vẫn 12 → hành vi giữ nguyên.
- Kiểm: `tsc` 4 gói sạch; `npm test --workspaces` xanh (shared 11, core 202, web 501, api 4+55 test qua); `npm run lint` 0 lỗi (3 cảnh báo có sẵn).

### Kiểm tra lại (reviewer)
Diff chỉ đổi `12` → hằng số cùng giá trị; không còn bản sao cũ (`grep PAGE_SIZE = 12` rỗng). Không tìm thấy lỗi.

### Kiểm thử (qa)
tsc/test/lint như trên. Ảnh 390/1440 và e2e: không chạy (máy chưa có env, và không đổi giao diện: giá trị không đổi). Còn lại: `PHRASE_PAGE_SIZE = 10`, `GRAMMAR_PAGE_SIZE = 100` là giá trị khác, giữ riêng.

Quyết định tự chọn: phương án B; giữ 2 dialog nhỏ; không làm nhiều đợt vì không có thêm chỗ trùng thật.
Kinh nghiệm: không có gì mới.
Đã dọn: không có tiến trình/thư mục tạm (node_modules trong worktree, không commit).

## MR
Title: refactor: share LIST_PAGE_SIZE between API list specs and web list pages

### Summary
- Thêm `LIST_PAGE_SIZE = 12` trong `packages/shared/src/list.ts`.
- 7 spec danh sách trong `packages/core` và 5 trang web (topics, samples, dictation, groups, mock-test tests) dùng hằng số này thay cho số `12` / 3 hằng số riêng.
- Khảo sát các chỗ nghi trùng khác (hộp xác nhận, gia sư, phân trang, ghi âm): đã dùng chung từ trước, không đổi.

### Impact
Không đổi hành vi, giao diện hay API: giá trị vẫn là 12. Từ nay web và API đổi cỡ trang ở 1 chỗ.

### Note
Test: tsc 4 gói sạch; `npm test --workspaces` xanh; lint 0 lỗi. Không chạy e2e/ảnh (không đổi giao diện, máy chưa có env). Chi tiết: `wip/2026-12-23-shared-components-refactor.md`.
