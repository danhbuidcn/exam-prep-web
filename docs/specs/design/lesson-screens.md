# Màn học chung (Q36c): nối thẳng hàng, nghe lại, nhập lại, giữ trạng thái

Góp ý owner 2026-12-07 trên PROD (bài nhóm từ, 1920 px). Áp cho mọi màn học nhiều bước: nhóm từ, ngữ pháp luyện tập, chính tả, phát âm, shadowing.

## 1. Bố cục

- Không toast "Đã sang bước N · Quay lại": thanh trên đã có nút Quay lại (Alt+←) và thanh tiến độ bấm được.
- Thẻ học rộng tới 880 px ở ≥ 1440 (720 px ở nhỏ hơn) và canh giữa theo chiều dọc khi nội dung ngắn, để nửa màn dưới không trống.
- **Nối từ với nghĩa**: mỗi cặp một hàng, hai ô cao bằng nhau (lưới 2 cột, mọi hàng cao đều). Chọn từ bên trái rồi chọn nghĩa bên phải; cặp đúng đứng cùng hàng với số cặp (1–7) ở cả hai ô, ô xanh. Ô nghĩa chưa nối đứng ở hàng riêng, xáo trộn.
- Dòng "Đã nối đủ" và nút "Tiếp" cùng một hàng (trạng thái bên trái, nút bên phải); không có khoảng trống giữa hai thứ.

## 2. Nghe và tốc độ

- Một thanh audio dùng chung: nút **Nghe**, bốn nút tốc độ `0.5× · 0.75× · 1× · 1.25×` (nhớ lựa chọn trong trình duyệt), gợi ý nhỏ "Ctrl: nghe lại".
- **Ctrl** bấm rồi nhả (không kèm phím khác) = phát lại từ đầu. Không đổi chữ đang gõ.
- Dùng ở: Nghe và gõ (nhóm từ), Nghe cả đoạn, Chính tả, Phát âm, Shadowing.

## 3. Nhập lại khi sai

- Sai lần 1: ô vẫn sửa được, hiện gợi ý (chữ cái đầu + số chữ), nút đổi thành "Thử lại" (Enter = kiểm lại).
- Sai lần 2: lộ đáp án, tính sai, cho sang bước sau. "Bỏ qua" vẫn lộ đáp án ngay.

## 4. Tải lại trang

- Bài nhiều bước giữ **bước hiện tại + đáp án đã làm** qua F5 và đóng/mở tab: lưu `localStorage` theo người dùng + bài, xoá khi nộp/xong. Mở lại thì vào đúng bước, "Quay lại" vẫn chạy.

Mockup: [demo `#/ielts/vocab/g/a2-family-wedding-and-marriage?step=listen`](demo/index.html#/ielts/vocab/g/a2-family-wedding-and-marriage?step=listen) (bước Nghe và gõ: tốc độ, Ctrl, thử lại). Bước Nối giữ như mô tả ở mục 1.
