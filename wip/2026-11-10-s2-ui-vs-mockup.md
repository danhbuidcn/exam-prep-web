# S2: giao diện web local lệch mockup

## Investigation

### Finding

Web local (build + `next start` cổng 3099, chụp bằng `apps/web/scripts/e2e-s2.mjs --shots /tmp/shots`) lệch mockup ở 4 chỗ. Gốc chung: S2 làm theo bộ màu/phông S1, không theo [design-system.md](../docs/specs/design-system.md).

| # | Lệch | Mockup | Web |
| --- | --- | --- | --- |
| 1 | Màu | Nền ấm `#FAF8F5`, sidebar be `#F4F0E9`, nút chính xanh bạc hà `#5BBE98` chữ tối | Nền xanh lạnh (hue 190), sidebar xanh nhạt, nút xanh đậm `oklch(0.52 0.1 190)` chữ trắng |
| 2 | Phông | Be Vietnam Pro (tròn, đậm) | Phông hệ thống (Noto) — Be Vietnam Pro không áp dụng |
| 3 | Trang danh sách đề | 5 tab ở góc phải · 2 nhóm Reading/Listening/Writing/Speaking + Academic/General · 2 thẻ to "Đang làm dở", "Đề ngẫu nhiên" | Bản gọn theo review UX hôm nay (cố ý): tab tách khác, Academic/General thành dòng chữ nhỏ, thẻ ngẫu nhiên thành nút |
| 4 | Màn làm bài Đọc | Câu dạng "___" nằm trong dòng, ô trả lời bên dưới; nhãn "Đánh dấu"; ô số câu tô xanh khi đã làm; thanh dưới gắn đáy | Ô nhập chen giữa câu làm câu bị ngắt dòng ("pence per day." xuống dòng); chỉ có icon cờ; ô số câu không tô |

### Evidence

- Ảnh web: `/tmp/shots/list-reading-general.png`, `take-reading-passage1.png`. Ảnh mockup: [hub-reading-desktop-light.png](../docs/specs/sprint-2/design/screenshots/hub-reading-desktop-light.png), [reading-desktop-light.png](../docs/specs/sprint-2/design/screenshots/reading-desktop-light.png).
- Màu: [globals.css:65-89](../apps/web/src/app/globals.css#L65-L89) (`oklch ... 190`) khác token mockup trong [app.css](../docs/specs/sprint-2/design/demo/css/app.css) dòng 3-5.
- Phông: [layout.tsx](../apps/web/src/app/layout.tsx) đặt biến `--font-sans`; `@theme inline` trong globals.css không ánh xạ `--font-sans`, nên `font-sans` dùng bộ mặc định của Tailwind.
- Ảnh mockup trong `screenshots/` chụp ngày 06-11, cũ hơn demo (sửa 10-11 14:29–14:39). Khác biệt mục 3 một phần do mockup mới đã gọn, ảnh cũ thì chưa.
- Trong ảnh web, thanh số câu nằm giữa trang chỉ do chụp cả trang; không phải lỗi.

### Conclusion

Lỗi có thật ở mục 1, 2, 4. Mục 3 do ảnh mockup cũ; cần so với demo sống, không so với ảnh. Mục 1+2 sửa 1 chỗ (globals.css + layout.tsx).

## Todo và kết quả

- [x] 1. Phông: `--font-sans` nối với Be Vietnam Pro ([globals.css](../apps/web/src/app/globals.css), [layout.tsx](../apps/web/src/app/layout.tsx)). Ảnh mới dùng đúng phông.
- [x] 2. Token màu sáng + tối theo [design-system.md](../docs/specs/design-system.md) (nền ấm, sidebar be, nút `#5BBE98` chữ tối). Ảnh mới khớp demo.
- [x] 3. Màn Đọc ([question-group.tsx](../apps/web/src/app/(take)/ielts/[skill]/[id]/question-group.tsx)): câu giữ nguyên "___", ô nhập nằm dưới; nhãn "Đánh dấu" (khoá `ieltsFlagShort`, ẩn trên điện thoại). Đính chính: ô số câu đã tô khi đã làm — ảnh trước chụp lúc chưa làm câu nào, không phải lỗi.
- [x] 4. So trang danh sách với demo sống (1440): cùng cấu trúc. Còn lệch nhỏ: (a) tên đề bị cắt "Reading General m…" vì nhãn "Mới" chiếm chỗ bên phải, demo đặt nhãn dưới dòng chủ đề; (b) chưa có thanh phân trang "5 mục · 20/trang"; (c) chữ nút "Chế độ thi" tối ở web, sáng ở demo (web theo design-system: chữ tối).
- [x] 5. Kiểm: core 122, api 26, shared 53, web 45 test xanh; `tsc` sạch; `e2e-s2.mjs` ALL OK 57. Chưa chạy ở 390 và 768, chưa kiểm chế độ tối bằng ảnh. Chưa commit, chưa deploy.

## Kết quả (2026-11-10 16:10)
- Bước 1: `--font-be-vietnam` + `--font-sans` trong `@theme`, class biến đặt trên `<html>` (layout.tsx).
- Bước 2: token màu sáng/tối theo design-system (globals.css), `--radius` 1rem. Chữ nhấn đổi `text-primary` → `text-primary-text` ở 15 file (nền mint trắng chỉ 2:1). `check-tokens` OK, `tsc` sạch, 45 test xanh.
- Bước 3: ô trả lời đã nằm dưới câu (có sửa trước); thêm nhãn "Đánh dấu" + cờ tô đặc, viền trái cam khi đánh dấu; ô số câu đã làm nền `primary` đặc, chấm cam khi đánh dấu.
- Chưa làm: bước 4–5 (cần chạy app + Supabase local để chụp ảnh).
- [x] 6. (owner: "xoá IELTS/TOEIC ở header, chọn ở chỗ khác" → chọn A, sửa cả docs + mockup) Gỡ [ProgramSwitch](../apps/web/src/components/shell/program-switch.tsx) khỏi [header.tsx](../apps/web/src/components/shell/header.tsx); thêm thẻ "Chương trình" đầu trang [Cài đặt](../apps/web/src/app/(app)/settings/settings-form.tsx) (chọn xong về Tổng quan của chương trình). Docs: [F1-app-shell](../docs/specs/sprint-1/F1-app-shell.md), [design-system](../docs/specs/design-system.md). Mockup S1–S4 (`demo/js/app.js`): bỏ nút ở header, thêm thẻ trong Cài đặt (máy tính + điện thoại); mở bản S2 ở 1440 và 390: header hết nút, Cài đặt có "Chương trình học", không lỗi script. Thêm test "switches the program" (web 54/54). `e2e-s2` ALL OK 57. Chưa commit, chưa deploy. Chưa bấm thử nút đổi trong mockup ở điện thoại. Mockup S5–S8 chưa có thư mục demo nên chưa sửa.

## Kết quả đợt 2 (2026-11-10 16:40)
- Chụp bằng `apps/web/scripts/ui-shots.mjs` (7 màn × 3 cỡ × sáng/tối → `/tmp/ui-shots`); `e2e-s2.mjs` 57 kiểm tra OK.
- Sửa: tên đề bị cắt (2 dòng), bỏ chữ mờ "Nhập đáp án", dải kỹ năng Đề thi thử tràn ngang trên điện thoại (nay cuộn trong dải).
- Còn lệch, chưa sửa: (a) Cài đặt dùng `<select>` và ô ngày gốc của trình duyệt (hiện "mm/dd/yyyy"), design-system cấm; (b) dải tab Tổng quan/Thống kê lệch lề trên trang "Sắp có"; (c) Dashboard, Từ vựng, Ngữ pháp chưa code (trang "Sắp có").
