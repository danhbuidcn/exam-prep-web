# Chấm lại giao diện sau khi làm mới (Q39, bước 4)

Đo trên bản chạy thật (dev + Supabase local, tài khoản mới) bằng `node tools/ui-ux-pass.mjs`: 9 nhóm trang × 390/768/1440/1920 sáng + 390/1440 tối = **0 lỗi** (không tràn ngang, không lỗi console, không chữ lỗi, không trang trống, không khung lệch). Ảnh trong thư mục này. Thang và tiêu chí như [bảng điểm trước](../2026-12-08-ui-redesign-baseline/index.md). Điểm sau do worker chấm theo ảnh; Học thẻ và Kết quả bài chấm theo e2e [result-screen-e2e](../../../tools/result-screen-e2e.mjs) của Q39c (cần bài thật để chụp).

| Màn | Trước | Sau | Ảnh / lý do |
| --- | --- | --- | --- |
| Lộ trình (bản đồ) | 6 | **7,5** | [1440](road-1440-light.png): banner chặng, nút to, cột phải; bản đồ vẫn để trống hai bên |
| Hôm nay | 5,5 | **8,5** | [1440](today-1440-light.png) · [390 tối](today-390-dark.png): hero + 1 nút, ô icon màu kỹ năng, tick pop |
| Học thẻ (ngữ pháp) | 7 | **8** | thẻ xong bài có mầm + pháo giấy (Q39c) |
| Kết quả bài | 5,5 | **8** | "Tốt lắm!/Gần được rồi", ô XP + thời gian to, nút chính 52 |
| Từ vựng | 5,5 | **8** | [1440](vocab-1440-light.png) · [390 tối](vocab-390-dark.png): hero "Học nhóm mới", bộ lọc gập, thẻ có dải màu |
| Đề thi thử | 5,5 | **8** | [1440](exam-1440-light.png): thẻ bộ đề có nút "Bắt đầu thi" 52 riêng; nửa phải trang vẫn trống ở 1440 |
| Luyện tập | 5,5 | **8** | [1440](practice-1440-light.png): nhóm theo kỹ năng, ô icon màu |
| Tôi | 5,5 | **7,5** | [1440](me-1440-light.png): hàng 52 px, cột 880; khối danh tính vẫn là một hàng phẳng |
| Tài khoản | 6 | **7** | [1440](account-1440-light.png): cùng cột 880 với Tôi; ô nhập mật khẩu vẫn hẹp, viền nhạt |
| Tab dưới điện thoại | 6,5 | **8** | viên thuốc mục đang chọn, nhãn 12 px |
| Trạng thái trống/tải/lỗi | 5 | **8** | `StateCard` + skeleton lướt sáng + `error.tsx` |
| **Trung bình** | **5,9** | **7,9** | |

## Còn dưới 8 (để lần sau)

Lộ trình 7,5 (bản đồ trống hai bên ở 1440), Tôi 7,5 (khối danh tính), Tài khoản 7 (ô nhập hẹp, viền nhạt). Owner chỉ quan tâm cái người học thấy: ba màn này ít dùng hơn Hôm nay/Từ vựng/Luyện tập nên không chặn release.

## Chỗ lệch giữa các nhóm

Không có lỗi lệch đo được: cùng token, nút chính cao 52 ở Hôm nay, Từ vựng, Đề thi, Kết quả; Tôi và Tài khoản cùng cột 880; Luyện tập/Từ vựng/Hôm nay dùng khung rộng có cột phải. Không sửa code ở bước này.
