# Nghiên cứu reel dạy tiếng Anh → ý tưởng cho màn Từ vựng

Nguồn: Facebook reel 2266301703932449 (kênh "English with Vincent", 13 phút 18 giây, 29K lượt xem; mô tả: "Hiểu rõ logic cốt lõi của -ING, phân biệt DOING và TO DO"). Ngày phân tích: 2026-11-18.

## Lưu ý quan trọng

- Video này là **ngữ pháp** (to do vs doing), **không phải từ vựng**. Phần dùng được là *cách dạy*: giải thích "vì sao", hình ảnh gợi nhớ, gom nhóm theo logic, cặp đối lập, tóm gọn một câu. Cách áp dụng cho từ vựng nằm ở bảng cuối.
- Cách làm: `yt-dlp` tải video (không cần đăng nhập, không dùng cookie) → ffmpeg tách audio → faster-whisper (model `small`, tiếng Việt) chép lời → ffmpeg cắt khung hình mỗi 12 giây, xem từng khung. Không có OCR; chữ trên hình đọc bằng mắt. Mốc giờ của whisper sau ~1:30 bị làm tròn 2 giây, chỉ dùng để định hướng; mốc giờ trên khung hình là chính xác.
- Whisper nghe sai vài chỗ tiếng Việt ("tu-du" = "to do", "du-ing" = "doing"); nội dung đã đối chiếu với chữ trên hình.

## Cấu trúc video (mốc theo khung hình)

| Mốc | Nội dung | Kỹ thuật |
| --- | --- | --- |
| 0:00 | Tiêu đề `"TO DO" vs "DOING"` + câu hỏi "Rốt cuộc sau động từ nên dùng gì?" | Nêu đúng nỗi đau người học |
| 0:12–0:57 | enjoy swimming / want to swim; remember doing / to do; stop smoking / stop to smoke. Câu: "học thuộc lòng máy móc căn bản chẳng có tác dụng gì" | Cặp đối lập nghĩa trái ngược; phá niềm tin "học vẹt" |
| 1:00–1:20 | Ẩn dụ: động từ = hòn đá lạnh bất động, `-ing` = làn gió xuân → "biến hóa" (ảnh `verb` đá → `verbing` hoa nở) | **Một hình ẩn dụ + một từ Việt** gói cả quy tắc |
| 1:20–1:55 | run → running, swim → swimming, fight → fighting: mỗi từ một ảnh + một câu mô tả cảnh ("người mồ hôi nhễ nhại chạy trên phố") | Ảnh minh họa cho từng ví dụ; mô tả cảnh bằng tiếng Việt |
| 2:00–3:30 | learn → learning, think → thinking, feel → feeling, suffer → suffering, belong → belonging. Mẫu cố định: câu EN + dịch → "Ở đây X không còn đơn thuần là hành động…, mà đã trở thành…" (ô viền đỏ nét đứt, dòng chốt tô nền vàng) | **Cùng một khuôn giải thích lặp lại 5 lần**, tăng dần độ trừu tượng |
| 3:36 | Chốt: "-ING chỉ làm hai việc: (1) hình ảnh sống động đang diễn ra, (2) tên gọi của một sự việc" | Tóm gọn còn 2 ý, ô vàng |
| 3:48–5:30 | Quay lại câu hỏi đầu: vì sao enjoy + doing, want + to do. "TO là mũi tên chỉ về phía xa" (ảnh biển chỉ đường `TO DO`, danh sách việc cần làm) | Dùng lại hình ảnh đã dạy; ví dụ ✗ I enjoy to cook (gạch chéo) vs ✓ I enjoy cooking |
| 5:30–6:25 | remember doing = nhớ mình đã làm (ảnh hồi tưởng) vs remember to do = nhớ phải làm (tờ giấy ghi chú) | Hai ảnh cạnh nhau, hai bong bóng suy nghĩ |
| 6:25–9:00 | Giải thích sâu: `to` trong `look forward to meeting` là giới từ → theo sau là danh từ/V-ing | Phần "vì sao" cho người muốn hiểu sâu |
| 9:36–10:20 | Thực tế: đọc hiểu không cần phân biệt; khi nói/viết chỉ cần **5 cụm đầu** trong bảng 8 cụm (look forward to, be/get used to, pay attention to, stick to, prefer…to) | **Giới hạn phạm vi: học 5 cái quan trọng nhất, phần còn lại tích lũy dần** |
| 10:24–11:48 | Ví dụ lại: look forward to meeting you, be used to smoking, stop to smoke; chốt `DOING is a real action. TO DO is a goal.` | Câu chốt tiếng Anh trên cuộn giấy + bóng đèn |
| 11:24–12:50 | Gỡ hiểu lầm "-ing chỉ hiện tại": was cooking / am eating / will be sleeping (ảnh quá khứ, hiện tại, tương lai) | Nêu và sửa quan niệm sai phổ biến |
| 12:58 | Hình dung `-ing` như **máy quay phim**; "bảng động từ đau đầu có lẽ cả đời không cần học thuộc nữa" | Kết bằng một hình dung dễ mang đi |

## Cách trình bày (bố cục, màu, hiệu ứng)

- Dọc 1080×1920. Nền xanh lá đậm; thanh đầu có khẩu hiệu "Learn the way & Find your own way!" + tên kênh + logo; thanh cuối hashtag. Giữa là "tờ giấy" màu kem có chữ mờ chìm (watermark tên kênh).
- Chia 2 nửa trên/dưới: **nửa trên chữ** (tiêu đề đỏ nhỏ `"TO DO" vs "DOING"` cố định, dưới đó lần lượt hiện các dòng); **nửa dưới một ảnh minh họa** kiểu anime, đổi theo ý đang nói (nhân vật chính xuyên suốt: chàng trai áo hoodie, tạo cảm giác cùng một câu chuyện).
- Màu chữ có nghĩa: **đỏ** = từ khóa/cấu trúc, **xanh lá** = ví dụ đúng, **nền vàng** = kết luận cần nhớ, **ô viền đỏ nét đứt** = giải thích "ở đây", ✗ đỏ trong vòng tròn = sai. Mũi tên đỏ `→` đứng đầu mỗi ý.
- Hiệu ứng: các dòng chữ hiện dần theo lời nói (mỗi 2–4 giây thêm một khối), dòng cũ nằm yên nên người xem theo kịp; đôi lúc ô vàng mờ dần khi chuyển ý. Không có animation phức tạp.
- Nhịp: ~13 phút / ~45 khối, mỗi khối một ý + một ảnh; luôn theo trình tự **nêu vấn đề → hình ảnh gợi nhớ → ví dụ có dịch → "ở đây…" → chốt một câu → quay lại vấn đề đầu**.

## Cách gom nhóm / giải thích nghĩa / mẹo nhớ

- **Gom theo một logic chung** thay vì rời rạc: cả chục động từ xếp dưới một ý (-ing = hình ảnh sống động hoặc tên gọi). Tương đương gom từ theo *họ từ* (learn → learning, feel → feeling).
- **Cặp tối thiểu** (minimal pair): stop smoking / stop to smoke — chỉ đổi một chỗ, nghĩa đổi hoàn toàn. Dùng để nhớ khác biệt.
- **Giải thích nghĩa theo khuôn "không còn chỉ là X, mà đã trở thành Y"**: nghĩa cơ bản trước, rồi nghĩa mở rộng, luôn kèm câu ví dụ có dịch tiếng Việt.
- **Hình ảnh = nghĩa**: mỗi từ khó gắn một cảnh cụ thể (một người đang bơi, một người ngồi khóc), mô tả cảnh bằng tiếng Việt, từ EN in nghiêng trong ảnh.
- **Một từ Việt / một ẩn dụ gói quy tắc**: "biến hóa", "mũi tên", "máy quay phim".
- **Giới hạn**: 5 cụm quan trọng nhất trước; nói rõ phần nào cần cho đọc hiểu, phần nào cho nói/viết.
- **Câu chốt tiếng Anh ngắn** để nhớ: "DOING is a real action. TO DO is a goal."

## Ý tưởng áp dụng cho app

Ví dụ dùng nhóm IELTS chủ đề Environment, gốc `pollute` (đã có trong [F9](../F9-word-groups.md)).

| Kỹ thuật trong video | Màn / thành phần trong app | Ví dụ với nhóm "Gây ô nhiễm" (pollute, contaminate, emit, dump, waste, fumes) |
| --- | --- | --- |
| Nêu nỗi đau đầu bài | Đầu phiên học nhóm: 1 câu "Vì sao ba từ này đều là 'làm bẩn' mà không thay nhau được?" | "pollute / contaminate / dump — khác nhau thế nào?" |
| Hình ảnh / cảnh cho mỗi từ | Thẻ từ có 1 ảnh minh họa hoặc 1 câu "cảnh" (VI) | `dump` = "đổ thẳng một đống rác xuống sông" |
| Cặp tối thiểu | Màn **Phân biệt** (`contrast`): 2 câu chỉ đổi một từ, kèm nghĩa | "emit CO₂" (thải ra khí) vs "dump waste" (vứt chất thải) |
| Một ẩn dụ / từ gói nghĩa | Dòng "Nhớ nhanh" trên thẻ | `contaminate` = "nhiễm bẩn thứ vốn sạch" (nước uống, thức ăn) |
| Khuôn "không chỉ… mà còn…" | Mục **Giải thích nghĩa**: nghĩa cơ bản → nghĩa mở rộng | `waste` (n) "rác thải" → (v) "lãng phí thời gian/tiền" |
| Họ từ như chuỗi biến hình | Hàng **Họ từ** có mũi tên | pollute → pollution → pollutant → polluter |
| Câu chốt một dòng | Cuối thẻ/cuối nhóm: "Ghi nhớ" 1 dòng, nền vàng | "pollute = làm bẩn môi trường nói chung; contaminate = làm nhiễm chất độc/vi khuẩn" |
| Giới hạn "5 cái quan trọng nhất" | Đánh dấu ★ từ cốt lõi trong nhóm (cần cho nói/viết); từ còn lại "nhận ra khi đọc" | ★ pollute, waste, emit; · contaminate, fumes (đọc hiểu) |
| Gỡ hiểu lầm | Mục "Lỗi hay gặp" (đã có `mistakes_vi`) | ✗ "pollute environment" → ✓ "pollute the environment" |
| Màu có nghĩa + nửa trên chữ / nửa dưới ảnh | Quy ước màu thẻ: đỏ = từ khóa, xanh = ví dụ đúng, vàng = ghi nhớ, ✗ = sai | Áp dụng cho mockup màn Từ vựng và phiên nhóm |
| Quay lại câu hỏi đầu | Cuối nhóm: lặp lại câu hỏi mở đầu, người học tự trả lời (1 câu trắc nghiệm) | "Dùng từ nào cho nước uống bị nhiễm vi khuẩn?" → contaminate |

Điều **không** áp dụng: video dài 13 phút, một giọng thuyết minh; app nên chia thành thẻ ngắn tương tác, có kiểm tra ngay.

## Tệp kèm theo

`vocab-reel/frame-*.jpg` — 9 khung hình tiêu biểu (540 px rộng, ≤ 100 KB): tiêu đề (0:00), stop smoking/to smoke (0:36), ẩn dụ đá–gió (1:12), run → running (1:24), learn → learning (2:00), tóm tắt hai việc (3:36), enjoy ✗/✓ (4:36), bảng 5 cụm quan trọng (10:00), câu chốt (11:12). Video và audio gốc không lưu trong repo.
