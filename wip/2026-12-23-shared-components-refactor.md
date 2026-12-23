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
- [ ] Quét trùng lặp (UI component, hook, logic, style, mockup JS), liệt kê: chỗ trùng · file:dòng · component/pattern đề xuất · rủi ro
- [ ] Chốt cấu trúc thư mục + quy tắc đặt component chung (shared/ui vs features), pattern dùng (vd composition, container/presentational, adapter cho AI provider), cập nhật `docs/code-principles.md` / `docs/architecture.md`
- [ ] Chia việc DEV thành 3–6 đợt nhỏ (mỗi đợt ≤ 5 ô, 1 PR), thứ tự ưu tiên: vùng sắp có việc UI trước; ghi vào `### Kết quả` + viết sẵn các mục DEV vào cuối file này (`## Mục: Gom — <tên>`, `Vai: dev`, `Phụ thuộc: Khảo sát`) và sửa dòng `Phụ thuộc:` của mục "Kiểm tra lại" thành danh sách các mục `Gom — …`

## Mục: Kiểm tra lại
Vai: reviewer
Phụ thuộc: Khảo sát
- [ ] Sau khi các mục `Gom — …` xong: rà diff toàn nhánh, đúng cấu trúc đã chốt, không đổi hành vi, không còn bản sao cũ
- [ ] Ghi các lỗi tìm được + đã sửa vào `### Kết quả`

## Mục: Kiểm thử
Vai: qa
Phụ thuộc: Kiểm tra lại
- [ ] tsc 3 gói, vitest, lint, e2e chạy được; chụp lại màn chính (Hôm nay, Từ vựng, Hằng ngày, Cài đặt › API key, Gia sư) 390/1440 so với trước: không khác
- [ ] Ghi kết quả + ảnh so sánh vào `### Kết quả`

## Kết quả
