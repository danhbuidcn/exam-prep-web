# Thành phần dùng chung

Mockup: [demo/js/s2.js](demo/js/s2.js) (`paged()`) · [demo/css/s2.css](demo/css/s2.css) (`.s2pager`, `.s2pn`, `.s2psz`).

## Phân trang

Một thanh duy nhất cho mọi màn danh sách. Không màn nào tự làm kiểu riêng.

**Bố cục** (trái → phải): `N mục` · `‹ 1 2 3 ›` · ô chọn `20 / trang`.

**Quy tắc**
- Mặc định 20 mục / trang. Ô chọn: 20 · 50 · 100. Đổi cỡ → về trang 1. Cỡ chọn áp dụng cho mọi danh sách.
- Thanh dính đáy khung cuộn (luôn thấy khi kéo danh sách dài).
- Danh sách rỗng → ẩn thanh. Có mục → luôn hiện, kể cả chỉ 1 trang.
- Đổi bộ lọc hoặc tab → về trang 1.

**Trạng thái nút số:** thường · hover (viền + chữ màu chính) · đang chọn (nền màu chính) · tắt (‹ ở trang 1, › ở trang cuối, mờ).

**Điện thoại:** ẩn "N mục"; nút số và ô chọn dồn giữa, xuống dòng nếu hẹp.

**Màn dùng:** Đề thi thử · Theo chủ đề · Theo dạng đề · Lịch sử · Nhật ký lỗi (Câu sai, Bản đồ paraphrase). S3: Thư viện · Bộ từ · Collocations · Từ của tôi · Lỗi sai ngữ pháp · Chính tả ([screens S3](../../sprint-3/design/screens.md)).
