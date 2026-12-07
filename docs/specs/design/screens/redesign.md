# Làm mới giao diện "Mint Play" (Q39a)

Demo: `docs/specs/design/demo/index.html#/redesign/<màn>` (module `redesign`: [redesign.js](../demo/js/screens/redesign.js) · [redesign.css](../demo/css/redesign.css)). Ảnh: `screenshots/redesign-*` (390 / 768 / 1440 × sáng / tối). Điểm trước + lý do: [chấm điểm](../../../reviews/2026-12-08-ui-redesign-baseline/index.md). Kế hoạch: [wip](../../../../wip/2026-12-03-ui-redesign.md).

## Hướng

Thân thiện kiểu app học ngôn ngữ, **vẫn bộ màu Bạc hà + nền ấm**: hero nền gradient bạc hà nhạt bo 28, nút chính to 52, **màu kỹ năng** (sky Nghe · rose Nói · amber Viết · violet Đọc) cho ô icon/dải nhấn, hình minh hoạ "mầm cây" cho trống/xong, hiệu ứng nhỏ có nghĩa. Mỗi màn một việc chính.

## Luật (Q39b–e bám theo)

1. **Hero + một nút chính**: đầu màn "đi tiếp" (Hôm nay, Từ vựng, Đề thi) có khối `rd-hero`: vòng tiến độ + tiêu đề + 1 nút `btn pri` cao 52. Không hai nút nhấn ngang hàng.
2. **Ô icon theo kỹ năng**: ô 44×44, bo 14, nền = màu kỹ năng 14%, icon = màu kỹ năng. Mục không thuộc kỹ năng dùng `primary-text`.
3. **Khung**: màn hub/đọc (Tôi, Tài khoản, Kết quả) dùng cột `--page-narrow` (880) căn trái; màn danh sách dùng lưới tự giãn `repeat(auto-fill, minmax(…,1fr))`; không đặt cột 768 giữa màn.
4. **Chuyển động** (token `--dur-fast` 150 · `--dur-base` 240 · `--dur-slow` 480, `--ease-pop`): tick xong = "pop" 480 ms; mở khoá bước = xoay-nảy; bước đang học = vòng nhịp 1,8 s; xong bài = pháo giấy 900 ms. Mọi thứ tắt khi `prefers-reduced-motion`.
5. **Điều khiển ở đầu trang tối đa 1 hàng**: công tắc nhóm hoặc ô tìm, không xếp chip + lọc + công tắc cùng lúc (Từ vựng chuyển bộ lọc vào nút "Lọc").
6. **Trống / tải / lỗi**: cùng một thẻ `rd-state`: hình + 1 câu nói cách xử lý + 1 nút; khung chờ dùng `rd-skel` (lướt sáng).
7. **Tab dưới**: mục đang chọn có viên thuốc nền `primary/20` rộng 56 × cao 30; nhãn 12 px (không còn 11 px).

## Màn trong demo

| Route | Màn | Nhóm code |
| --- | --- | --- |
| `#/redesign/today` · `?s=half` · `?s=done` | Hôm nay: mới vào · đang làm dở · xong hết (chúc mừng) | Q39b |
| `#/redesign/road` · `?s=unlock` | Lộ trình: bản đồ · vừa mở bước | Q39b |
| `#/redesign/result` · `?s=low` | Kết quả bài: đạt · chưa đạt | Q39c |
| `#/redesign/vocab` | Từ vựng: hero + lưới nhóm từ | Q39d |
| `#/redesign/exam` | Đề thi thử: thẻ bộ đề | Q39d |
| `#/redesign/practice` | Luyện tập: nhóm theo kỹ năng | Q39e |
| `#/redesign/me` | Tôi (và Tài khoản cùng khung) | Q39e |
| `#/redesign/states` | Trống · lỗi · đang tải | Q39e |

Tab dưới (điện thoại/tablet) hiện đúng ở mọi màn trên khi mở ở 390/768.
