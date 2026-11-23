# Thành phần dùng chung

Mockup: [demo/js/screens/s2-tests.js](demo/js/screens/s2-tests.js) (`paged()`) · [demo/css/s2-tests.css](demo/css/s2-tests.css) (`.s2pager`, `.s2pn`, `.s2psz`).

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

**Màn dùng:** Đề thi thử · Theo chủ đề · Theo dạng đề · Lịch sử · Nhật ký lỗi (Câu sai, Bản đồ paraphrase).

## Xem thêm

Dùng khi danh sách có thể dài (S3: Thư viện, Từ của tôi, Lỗi sai ngữ pháp). Không dùng thanh phân trang.

- Hiện 30 mục đầu. Còn mục → nút "Xem thêm N" ở giữa, cuối danh sách (N = 30, hoặc số mục còn lại nếu ít hơn). Bấm → hiện thêm N mục ngay dưới, nút đẩy xuống. Hết mục → ẩn nút.
- Đổi bộ lọc, ô tìm hoặc tab → về 30 mục đầu.
- Danh sách chắc chắn dưới 100 mục (Bộ từ, Collocations, Phrasal verbs, Chính tả): hiện hết, không dùng "Xem thêm".
- Điện thoại: nút rộng bằng màn, cao 44.
