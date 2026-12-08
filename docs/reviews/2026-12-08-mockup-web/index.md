# Mockup ↔ web: bảng lệch (2026-12-08)

Ảnh chụp cạnh nhau (trái mockup, phải web): chạy `node tools/mockup-vs-web.mjs <thư-mục> [lọc-route]` (cần app ở `localhost:3002` + Supabase local). Ảnh không lưu vào git, chạy lại là có.

Luật chọn (owner ok 2026-12-08, [decisions](../../decisions.md)): quyết định mới nhất của owner → hành vi theo web → màu/bố cục theo mockup, trừ chỗ mockup trống nhiều.

Nhận xét chung: **màu gốc hai bên trùng nhau**; mockup tụt hậu so với web ở hầu hết màn, vì web đã sửa theo góp ý owner (Q35b–Q36e) mà mockup không cập nhật. Phần lớn việc là **đưa mockup theo web**; vài chỗ mockup hay hơn thì **đưa web theo mockup**.

## Phần dùng chung (khung app)

| # | Chỗ lệch | Mockup | Web | Chọn | Lý do |
|---|---|---|---|---|---|
| S1 | Mục "Tôi" trong menu bên (máy tính) | có | không | web | owner 2026-12-08 · ✅ mockup đã sửa |
| S2 | Chip "IELTS" cạnh logo | có | không | mockup | cho biết đang học chương trình nào · ✅ web đã thêm |
| S3 | Chân thanh bên | chuỗi · XP · Cấp | chuỗi · "Hôm nay x/y việc" · "Tới band" · dòng Gia sư AI | web | cùng nguồn với Hôm nay; Gia sư AI có lối vào cố định · ✅ mockup đã sửa |
| S4 | Gia sư AI | nút nổi góc phải + khung bên phải | trang riêng `/ielts/tutor` | mockup (khung bên phải) | owner 2026-12-08; mở từ dòng "Gia sư AI" ở chân thanh bên thay nút nổi (Q36b bỏ nút nổi); nội dung co lại, không bị che · ✅ cả hai (web: `components/tutor/tutor-panel.tsx`) |
| S5 | Độ rộng trang (Luyện tập, Tôi, Gia sư) | cột hẹp 880 px giữa màn | rộng hết vùng nội dung | web | owner: "trống quá nhiều" · ✅ Luyện tập rộng hết; Tôi canh trái 880 px như web |

## Từng màn (1440 px)

| Màn | Lệch chính | Chọn | Việc |
|---|---|---|---|
| Hôm nay `/ielts/plan/today` | web: thẻ chính có nút Bắt đầu ở đầu, mục tiêu ngày ở dưới; mockup: mục tiêu ở đầu, nút Bắt đầu cuối trang | web | ✅ mockup đã sửa (thẻ chính + vòng %, icon kỹ năng, "bước" thay "ngày") |
| Lộ trình `/ielts/plan` | mockup có thanh trên (band → 7.0 · Mốc 1 · Chặng 1/14 · chuỗi · Hôm nay); web chỉ có chip tiến độ + nút Hôm nay; web có hàng "Thi vượt chặng"; chữ "ngày" ↔ "bước" | web | ✅ mockup: thanh trên ≥ 1024 chỉ còn chip + Hôm nay (Q36d, owner: không lặp cột phải); sửa lỗi `+ +` làm mất hàng "Thi vượt chặng"; "ngày" → "bước"; icon mục theo web; thẻ band "Chưa có band · làm khảo sát". Còn: mockup tự cuộn 37 px tới bước hiện tại, web không (🟡) |
| Luyện tập `/ielts/practice` | mockup: 9 ô 4 cột trong cột hẹp; web: 3 nhóm (Nghe·Nói / Đọc·Viết / Thi và rà lỗi) có mô tả, thêm Nói ngay, Công cụ, Bài học | web | ✅ mockup đã sửa (3 nhóm, mô tả, Nói ngay/Công cụ/Bài học) |
| Tôi `/ielts/me` | thứ tự mục khác; web có Đăng xuất, chấm thông báo; mockup có dòng "Chưa có band · làm khảo sát" | web + giữ dòng band của mockup | ✅ mockup: thứ tự, Đăng xuất, chấm thông báo, hàng 52 px; web: dòng band |
| Tổng quan `/ielts/dashboard` | mockup: Kế hoạch hôm nay dài + Tìm band khởi đầu; web: thẻ bước gọn + "Xây nền tảng trước đã" | web | sửa mockup |
| Từ vựng `/ielts/vocab` | khác cả bố cục: web có thẻ "Học nhóm mới", tab Nhóm từ/Gốc từ/…, ô tìm + Lọc, phân trang; mockup có Hôm nay 2 việc + chip lọc cấp/loại | web | sửa mockup |
| Ngữ pháp `/ielts/grammar` | web có tab "Ngữ pháp · Bài học", ô tìm, thẻ có nút "Vào học"; mockup có nhóm cấp gấp/mở được + thanh tiến độ trong thẻ | trộn | web: nhóm cấp gấp/mở + thanh tiến độ như mockup; mockup: tab nhóm, ô tìm, nút Vào học |
| Chính tả `/ielts/dictation` | web có tab Chính tả/Shadowing/Phát âm, ô tìm, chọn Chép câu/Điền từ trên thẻ, phân trang | web | sửa mockup |
| Chế độ thi `/ielts/exam` | mockup: thẻ "Tiếp tục bài thi đang làm dở", chọn bộ đề rồi 1 nút; web: mỗi bộ 1 thẻ có nút | web (+ thẻ "Tiếp tục" của mockup khi có bài dở) | sửa mockup; web kiểm có thẻ Tiếp tục chưa |
| Gia sư AI `/ielts/tutor` | trang riêng ↔ khung bên phải | mockup | xem S4 |

Còn lệch nhỏ chung: dải tab nhóm (mockup ô vuông · web viên thuốc trắng).

Chưa so (làm ở bước sau): Tuần, Tốc độ, Thống kê, Thông báo, Tìm lỗ hổng, Lỗi sai, Phát âm, Bản đồ âm, Shadowing, Bài học, Bài mẫu, Đề thi thử, Nhật ký lỗi, Công cụ, Viết, Nhận xét, Tài khoản, Cài đặt, Hướng dẫn, Nói ngay; cỡ 390 px.

## Lỗi thấy khi chụp
- Web `/ielts/plan/today`, `/ielts/vocab` (dev): "1 Issue" = lỗi hydration do bản dev giữ code thanh bên cũ (còn link "Tôi"). Khởi động lại container → hết; không phải lỗi code.
