# Thành phần dùng chung

Mockup: [demo/js/screens/s2-tests.js](demo/js/screens/s2-tests.js) (`paged()`) · [demo/css/s2-tests.css](demo/css/s2-tests.css) (`.s2pager`, `.s2pn`, `.s2psz`).

## Danh sách dài (lọc · tìm · phân trang · Xem thêm)

Chuẩn mới (Q21, 2026-11-29) nằm ở [lists.md](lists.md): một component cho mọi danh sách từ 21 mục, gồm ô tìm, bộ lọc, thanh số trang hoặc "Xem thêm", bốn trạng thái (tải · rỗng · lọc không ra · lỗi), hợp đồng URL + API. Mockup: [demo `#/kit/lists`](demo/index.html#/kit/lists) · [demo/js/list.js](demo/js/list.js).

Thay quy tắc cũ ở đây (cỡ trang 20·50·100, "Xem thêm 30 chỉ ở S3, danh sách dưới 100 mục hiện hết"). Màn S2 (`paged()` ở [s2-tests.js](demo/js/screens/s2-tests.js)) và các nút "Xem thêm" ở S3 còn dùng bản cũ trong mockup; Q22 chuyển cả mockup lẫn code sang `EP.list`.
