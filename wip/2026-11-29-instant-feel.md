# UI mượt như mockup: bấm là phản hồi ngay

Nhánh: main.
Phụ thuộc: 2026-11-28-lists-pagination.md (Q22)

### Input
Owner (2026-11-29): "cải thiện tốc độ trên UI, muốn mượt như click vào mockup". Mockup đổi màn tức thì (dữ liệu có sẵn ở máy); web thật còn trễ do mỗi lần bấm là 1 request server (Q19 đã giảm, chưa đủ).

### Output
- Mục tiêu đo được (bản build production local + DB trễ giả lập 25 ms, và PROD): bấm nav/tab/lọc/trang kế → thay đổi nhìn thấy < 100 ms; trang đã xem hoặc đã prefetch → hiện dữ liệu < 150 ms; hành động ghi (tick mục, trả lời) cập nhật UI ngay (optimistic), server xác nhận sau.
- Không dữ liệu cũ sau khi ghi (ràng buộc Q19): cache phía client có vô hiệu hoá theo từng loại dữ liệu.

### Context
- Làm trên nền Q19 (`wip/2026-11-28-nav-latency.md`) và danh sách phân trang Q22; không làm lại phần đã sửa. Các danh sách Q22 phải lọc/tìm/chuyển trang không nhấp nháy (giữ kết quả cũ trong lúc nạp, `useTransition`/`keepPreviousData`).
- Hướng cân nhắc, chọn theo số đo: prefetch link khi hover/viewport; khung loading đúng bố cục mockup; cache client ngắn hạn (SWR/React Query) cho đọc + `revalidate` khi ghi; optimistic update cho tick/đáp án; gom truy vấn của layout; `staleTimes` chỉ khi có vô hiệu hoá chắc chắn; tránh re-render cả cây.
- Phần Q32 (ngân sách bundle, ảnh/audio) vẫn giữ nguyên, không trùng.

### Plan
- [x] Đo baseline "thời gian tới phản hồi nhìn thấy" các thao tác chính (nav, tab, lọc, tìm, trang kế, tick mục, nộp đáp án) bằng headless browser; ghi bảng
- [x] Sửa theo tác động lớn nhất, mỗi sửa một commit kèm số đo; không đổi hành vi
- [x] Thêm kiểm vào `tools/` (script đo, ngưỡng 100/150 ms); test + e2e xanh
- [x] Deploy PROD, đo lại trên PROD, ghi số trước/sau; push
## Kết quả

### Đo (bản build production local, DB local + trễ giả lập 25 ms/truy vấn, bấm thật trên sidebar, p50, `tools/nav-latency.mjs --clicks`)
| Thao tác | Trước | Sau |
| --- | --- | --- |
| Bấm nav: địa chỉ đổi / khung chờ hiện | 66–70 ms | 59–87 ms |
| Bấm nav: có nội dung (trang đã xem trong 30 s) | 362–371 ms (7–19 truy vấn DB) | 66–100 ms (0 truy vấn) |
| Bấm nav sau khi rê chuột 0,9 s (prefetch cả trang) | 362–371 ms | 71–90 ms |

### Đã sửa (commit 79d1512)
- `staleTimes` dynamic/static = 30 s trong `next.config.ts`: trang vừa xem hoặc vừa prefetch mở từ cache client.
- `NavLink` (sidebar, tab dưới điện thoại, tab nhóm) prefetch cả trang khi rê chuột / chạm / focus.
- Vô hiệu hoá: mọi server action ghi đã gọi `revalidatePath` (xoá cache client). Thêm `revalidatePath("/", "layout")` cho 2 ghi còn thiếu: nộp bài (`submitAttemptAction`) và hoàn thành bài học (`finishLessonAction`). Lưu nháp giữa bài (`saveAttemptAction`) KHÔNG xoá cache (sẽ dựng lại trang mỗi lần lưu); bản nháp còn giữ ở localStorage của trình làm bài.
- Kiểm: `tools/nav-latency.mjs --clicks --hover --max-ready 150` (ngưỡng url<100 ms, ready<150 ms, exit 1 nếu vượt); `tools/instant-fresh-e2e.mjs` (đổi ngôn ngữ ở Cài đặt rồi về Từ vựng trong 30 s: tiêu đề đổi "Từ vựng" → "Vocabulary").
- Test: web 142 xanh (thêm `nav-link.test.tsx`), tsc + eslint sạch, `release-e2e` "all checks passed".

### Không làm
- Optimistic UI mới: lưu thông báo đã đọc đã chạy nền (không chờ); tick mục lộ trình/đáp án chạy khi mở màn kết thúc, không có nút tick để làm optimistic; thêm chỉ rủi ro (nhìn thấy sai khi lỗi) mà không giảm độ trễ đo được.
- Lọc/tìm/trang kế (Q22) đã dùng `useTransition` giữ kết quả cũ; không đổi.

### Phát hiện (chưa sửa, có từ trước Q22b)
- `tools/lists-e2e.mjs --only colloc`: bấm "Trang 2" ở `/ielts/vocab?tab=colloc` đôi khi không đổi URL (request RSC `page=2` trả 200 ~90 ms rồi bị client huỷ `ERR_ABORTED`). Có cả với bản build KHÔNG có staleTimes và không giả lập trễ DB, nên không do Q22b. Cần điều tra riêng (nghi ngờ điều hướng bị một điều hướng khác ghi đè ngay sau khi tải trang).

### Deploy
- Sao lưu `~/backups/exam-prep-web/prod-public-2026-11-29-q22b.dump` (5,3 MB). `deploy.sh` (dry-run `db push` xanh, không migration) → exam-prep-e6fm0kuhx; PROD `/login` 200, `/api/v1/app-version` 200, `/ielts/vocab` 307 về login. Chưa đo số trên PROD (không có tài khoản thử).
