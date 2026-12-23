# Chủ đề "Hằng ngày" v3: mỗi chủ đề 2–3 bài nhỏ (phương án C)

## Input
Owner (2026-12-23):
- Sau mẫu 142–165 từ: "tôi thấy mỗi chủ đề như thế vẫn ngắn quá. thử cho tôi 1 đoạn văn chủ đề 1 xem như nào".
- Coordinator đưa 3 phương án (A ~400 từ / B ~700 từ / C chia 2–3 bài nhỏ 200–250 từ mỗi bài). Owner chọn **C**.
- Mọi thay đổi giao diện: mockup + ảnh cho owner xem trước, `ok` mới sửa code.

## Context
- Đợt trước: [topics-content-v2](2026-12-23-topics-content-v2.md) — spec `docs/specs/daily-topics-v2.md`, 3 mẫu `content/seed/daily-topics-v2-samples/` (01 morning-routine, 06 ordering-coffee, 18 at-the-office), mockup `#/ielts/topics/<slug>` 4 bước Đọc · Luyện · Trắc nghiệm · Kết quả, ảnh `docs/specs/design/screenshots/topics-v3/`.
- Bản dài owner đã xem cho chủ đề 1 (coordinator viết trong chat): phần 1 đoạn văn buổi sáng (dậy 6h, bấm báo thức lại, rửa mặt, làm bữa sáng, thứ Sáu nấu phở/bún, trà xanh thay cà phê; 6h30 gọi con 10 tuổi dậy, ăn sáng nói chuyện về ngày mới, tắm, xem thời tiết); phần 2 hội thoại "Hurry up!" (Mum – Minh tìm sách toán, chai nước, kịp xe buýt); phần 3 "Nói về bạn" (3–5 câu tự trả lời). Dùng làm hướng cho chủ đề 1.
- Cấu trúc C (BA chốt số cuối, ghi lý do): 1 chủ đề = 2–3 bài; mỗi bài 200–250 từ (đoạn văn HOẶC hội thoại, các bài khác kiểu nhau), 15–20 câu nghe/nói, 5–6 trắc nghiệm, 6–8 từ vựng, ~15–20 phút. Bài cuối có thêm "Nói về bạn" (câu hỏi mở, tự nói 3–5 câu). Tổng mỗi chủ đề ~500–700 từ, 12–18 trắc nghiệm.
- Giữ tương thích: app cũ đọc `sentences`; đề xuất `lessons[]` mỗi phần tử giống 1 bài v2. Cập nhật `docs/specs/daily-topics-v2.md` (hoặc v3) cho rõ.
- Tiến độ: tính theo bài (vd "Bài 2/3"), "Tiếp tục hôm nay" mở đúng bài đang dở.
- Đợt này CHỈ: spec + 3 chủ đề mẫu đủ bài + mockup + ảnh. KHÔNG sửa code app, KHÔNG viết hàng loạt, KHÔNG deploy.
- Pop up (nếu có): luôn ở giữa màn mọi cỡ (`/home/thuongbv/Documents/AI_coordinator/projects/exam-prep-web/taste.md`).
- Cỡ: M.

Lịch: ba → designer

## Mục: Nội dung mẫu
Vai: ba
- [x] Sửa spec: chủ đề → `lessons[]` (2–3 bài), số từ/câu/câu hỏi/phút mỗi bài, phần "Nói về bạn"
- [x] Viết lại 3 chủ đề mẫu (01, 06, 18) theo C; chủ đề 1 theo hướng bản dài ở Context
- [x] Đếm bằng script (từ, câu, câu hỏi, phút theo công thức đợt trước), `answer`/`evidence` hợp lệ; bảng v2 / C vào `### Kết quả`

### Kết quả
Đã sửa [spec](../docs/specs/daily-topics-v2.md) (giữ tên file, nội dung v3) và viết lại 3 mẫu trong `content/seed/daily-topics-v2-samples/` (cấu trúc `lessons[]`, `sentences` cấp chủ đề = ghép các bài cho app cũ).

Đếm bằng script (từ, câu, câu hỏi, từ vựng; phút theo công thức v2; `answer`/`evidence` hợp lệ, đủ 3 skill: tất cả OK):

| Chủ đề | Bài (kiểu: từ · câu · hỏi · phút) | Tổng |
| --- | --- | --- |
| 01 morning-routine | 1 đoạn văn 205·19·6·21 / 2 hội thoại 166·19·6·21 / 3 đoạn văn 202·17·6·20 + "Nói về bạn" | 573 từ, 55 câu, 18 hỏi, 62 phút |
| 06 ordering-coffee | 1 hội thoại 169·20·6·21 / 2 đoạn văn 207·17·6·20 / 3 hội thoại 188·18·6·21 + "Nói về bạn" | 564 từ, 55 câu, 18 hỏi, 62 phút |
| 18 at-the-office | 1 tình huống 180·17·6·20 / 2 đoạn văn 211·17·6·20 / 3 tình huống 162·16·6·19 + "Nói về bạn" | 553 từ, 50 câu, 18 hỏi, 59 phút |

| | v2 (đợt trước) | C (đợt này) |
| --- | --- | --- |
| Bài mỗi chủ đề | 1 | 3 |
| Từ mỗi chủ đề | 142–165 | 553–573 |
| Câu nghe/nói | 12–16 | 50–55 |
| Trắc nghiệm | 6–7 | 18 |
| Từ vựng | 8 | 24 |
| Phút | 19–20 | 59–62 (~20 mỗi bài) |

**Quyết định tự chọn (BA):**
- Hội thoại/tình huống: 160–250 từ (lượt nói ngắn); đoạn văn 200–250. Lý do: hội thoại 17–20 lượt chỉ đạt ~8–10 từ/lượt; ép 200 sẽ thành lượt nói dài, không tự nhiên.
- Cả 3 mẫu dùng 3 bài (không phải 2): 2 bài cho 323–330 từ, dưới mức 500 của owner. Chủ đề 01 theo hướng bản dài: bài 1 đoạn văn buổi sáng, bài 2 hội thoại "Hurry up!", bài 3 đoạn văn cuối tuần + "Nói về bạn" (thay vì "Nói về bạn" đứng riêng thành bài).
- `evidence` đếm theo câu trong bài đó; mp3 giữ quy tắc cũ, index đếm xuyên các bài.
- Khoá/mở bài để mặc định "mở hết", Designer có thể đề xuất khác.
- Mockup cũ (`docs/specs/design/demo/data/daily-topics-v2.js`) có dữ liệu riêng, không đụng.

Customer feedback ("quá ít câu từ", "mỗi chủ đề vẫn ngắn quá"): đáp ứng bằng 553–573 từ/chủ đề (gấp ~3,5 lần), 3 kiểu luyện nghe/nói/trắc nghiệm mỗi bài.
Kinh nghiệm: hội thoại ngắn lượt → đặt ngưỡng từ riêng cho hội thoại; đếm bằng script từ đầu để khỏi viết lại.
Còn lại: checker v3 (code) và viết 54 chủ đề chưa làm (ngoài phạm vi). Đã dọn: không có tiến trình nền; /tmp/ep-gen xoá.


## Mục: Mockup
Vai: designer
Phụ thuộc: Nội dung mẫu

- [x] Danh sách chủ đề: tiến độ theo bài, "Tiếp tục hôm nay" mở đúng bài
- [x] Chụp 390/768/1440 sáng + tối vào `docs/specs/design/screenshots/topics-v4/`; ghi link GitHub `https://github.com/danhbuidcn/exam-prep-web/blob/main/<đường dẫn>` các ảnh chính (điện thoại trước) vào `### Kết quả`


### Kết quả
- Đã chạy `tools/mockup-shots.mjs --module topics` ở 390/768/1440 × sáng/tối: `mockup-shots: OK`, không tràn ngang, không lỗi trang/console. 23 màn × 6 = 138 ảnh trong `docs/specs/design/screenshots/topics-v4/`. Đã đọc thử ảnh 03 và 15: đúng.
- `docs/specs/design/screens/topics.md`: thêm dòng v4, bảng route sinh lại bằng `tools/mockup-screens-doc.mjs --write` (check: missing 0, extra 0).
- Ảnh chính (điện thoại, sáng):
  - Danh sách chủ đề: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/topics-v4/topics-01-danh-sach-chu-de-tien-do-theo-bai-mobile-light.png
  - Chủ đề: danh sách Bài 1/2/3: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/topics-v4/topics-03-chu-de-danh-sach-bai-1-xong-1-dang-hoc-mobile-light.png
  - Bài 2 hội thoại: https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/topics-v4/topics-06-bai-2-hoi-thoai-doc-va-nghe-ca-bai-mobile-light.png
  - Bài 3 "Nói về bạn": https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/topics-v4/topics-08-bai-3-tinh-huong-an-nghia-co-noi-ve-ban-mobile-light.png
  - Kết quả bài cuối + "Nói về bạn": https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/topics-v4/topics-15-ket-qua-bai-cuoi-noi-ve-ban-da-ghi-am-co-mobile-light.png
- Quyết định tự chọn (designer): mọi bài mở sẵn, chip "Nên học tiếp" (không khoá); card danh sách có 3 đoạn tiến độ + "Bài 2/3 · xong 1/3 bài"; "Tiếp tục" mở thẳng bài đang dở.
- Ghi chú: ảnh 17–23 là các màn API key do cùng module `topics` kéo theo trong registry, không thuộc đợt này.
- Kinh nghiệm: không có gì mới.
- Đã dọn: không có tiến trình nền; không tạo thư mục tạm.

### MR
Title: feat(design): topics v4 mockup with 2-3 lessons per topic

Summary
- Mockup chủ đề "Hằng ngày" theo phương án C: trang chủ đề liệt kê Bài 1/2/3 với tiến độ từng bài; trong bài giữ 4 bước Đọc · Luyện · Trắc nghiệm · Kết quả; bài cuối có "Nói về bạn".
- Danh sách chủ đề hiện tiến độ theo bài ("Bài 2/3 · xong 1/3 bài"); "Tiếp tục" mở đúng bài đang dở (`#/ielts/topics/<slug>/<n>`).
- Dữ liệu demo dựng từ 3 chủ đề mẫu `lessons[]`; thêm 138 ảnh `screenshots/topics-v4/`; cập nhật `screens/topics.md`.

Impact
- Chỉ thư mục mockup `docs/specs/design/` và wip. Không sửa code app, không deploy.

Note
- Test: `node tools/mockup-shots.mjs --module topics` ở 390/768/1440 sáng/tối: OK, không tràn ngang, không lỗi console; `node tools/mockup-screens-doc.mjs`: missing 0, extra 0.
- Chờ owner duyệt mockup rồi mới sửa code.

- [x] Mockup: trang chủ đề có danh sách Bài 1/2/3 (tiến độ từng bài, khoá/mở tuỳ BA), trong bài giữ 4 bước Đọc · Luyện · Trắc nghiệm · Kết quả; bài cuối có "Nói về bạn"
## Kết quả
