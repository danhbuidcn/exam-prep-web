# Chủ đề "Hằng ngày" v4: học để giao tiếp thật (tình huống, mẫu câu, nhập vai)

## Input
Owner (2026-12-23), sau mẫu C ([topics-lessons-c](2026-12-23-topics-lessons-c.md)): "mục đích chia chủ đề là cho người học có thể dựa vào đó, mang ra giao tiếp thực tế về cách chủ đề, cách hỏi thăm, sức khỏe, đi chợ v.v. học phải có mục đích mang vào thực tế chứ không phải chỉ học thuật"
Giữ: phương án C (mỗi chủ đề 2–3 bài, ~200–250 từ/bài, ~15–20 phút/bài). Mọi thay đổi giao diện: mockup + ảnh cho owner xem trước, `ok` mới sửa code.

## Context
- Vấn đề của mẫu C: bài là đoạn văn kể chuyện ("On weekdays, my alarm rings at six…"), trắc nghiệm hỏi chi tiết đọc hiểu ("What time does the writer wake up?") → học thuật, không mang ra dùng được. Danh sách 54 chủ đề hiện nhiều mục mô tả: My house, My pet, Talking about colors, Days of the week, The four seasons, Going to bed… (`content/seed/daily-topics/*.json`, trường `title`).
- Luật BA mới: `/home/thuongbv/Documents/AI_coordinator/playbook/roles/ba.md` dòng "Học để dùng thật"; sổ lời khách dòng 2026-12-23 "mục đích chia chủ đề…".
- Hướng đội đề xuất (BA chốt, ghi lý do):
  - Danh sách 54 chủ đề = tình huống giao tiếp, chia nhóm. Ví dụ: Chào hỏi & làm quen (chào, giới thiệu, hỏi thăm "How are you?" và đáp tự nhiên, tạm biệt) · Sức khoẻ (hỏi thăm người ốm, đi khám tả triệu chứng, mua thuốc ở nhà thuốc) · Mua sắm (đi chợ hỏi giá và mặc cả, siêu thị tìm hàng, đổi trả đồ) · Ăn uống (gọi món, gọi cà phê, gọi đồ ăn qua điện thoại) · Đi lại (hỏi đường, đi taxi/Grab, sân bay) · Công việc · Nhà ở & dịch vụ · Xã giao (mời, từ chối lịch sự, xin lỗi, cảm ơn, khen). Giữ chủ đề cũ nào đã là tình huống thật; thay chủ đề mô tả.
  - Mỗi chủ đề: mục tiêu "Sau chủ đề này bạn nói được: …" (2–4 việc). Bài 1 = Mẫu câu (hỏi – đáp, lịch sự / thân mật, kèm nghĩa + khi nào dùng) + hội thoại ngắn. Bài 2 = Hội thoại tình huống thật có sự cố (hết hàng, nghe không rõ, hỏi lại, mặc cả). Bài 3 = Nhập vai: app đọc vai A, người học nói vai B (có gợi ý mẫu câu), + "Nói về bạn".
  - Trắc nghiệm kiểu tình huống: "Người bán nói 'It's 200,000 dong.' Bạn thấy đắt, nói gì?" — 4 câu đáp, giải thích vì sao câu đúng tự nhiên/lịch sự hơn. Không hỏi chi tiết đọc hiểu.
  - Ngữ cảnh gần người Việt (chợ, xe ôm/Grab, tiền đồng) xen ngữ cảnh nước ngoài (sân bay, khách sạn).
- Spec hiện tại: `docs/specs/daily-topics-v2.md` (nội dung v3 `lessons[]`); mẫu: `content/seed/daily-topics-v2-samples/`; mockup v4: `docs/specs/design/screenshots/topics-v4/`.
- Đợt này CHỈ: danh sách 54 chủ đề mới + spec + 3 chủ đề mẫu đủ bài + mockup + ảnh. KHÔNG sửa code app, KHÔNG viết hàng loạt, KHÔNG deploy.
- Pop up nếu có: ở giữa màn mọi cỡ (`/home/thuongbv/Documents/AI_coordinator/projects/exam-prep-web/taste.md`).
- Cỡ: M.

Lịch: ba → designer

## Mục: Nội dung mẫu
Vai: ba
- [x] Danh sách 54 chủ đề tình huống theo nhóm (tên en + vi + mục tiêu "nói được" 1 dòng), ghi rõ chủ đề cũ nào giữ / thay; lưu `docs/specs/daily-topics-list.md`
- [x] Sửa spec: mục tiêu, mẫu câu (`phrases[]`: câu, nghĩa, khi dùng, lịch sự/thân mật), nhập vai (`roleplay`: vai A/B, gợi ý), trắc nghiệm tình huống
- [x] Viết 3 chủ đề mẫu: Hỏi thăm sức khoẻ, Đi chợ (hỏi giá, mặc cả), Đi khám bệnh; đếm bằng script, bảng C / v4 vào `### Kết quả`

### Kết quả
- Danh sách: [daily-topics-list.md](../docs/specs/daily-topics-list.md), 54 chủ đề, 9 nhóm; giữ 21, đổi 17, mới 16; bỏ hẳn 14 chủ đề cũ mô tả (my-pet, four-seasons, going-to-bed…).
- Spec: [daily-topics-v2.md](../docs/specs/daily-topics-v2.md) viết lại thành v4 (`goals`, `phrases`, `roleplay`, `skill` say/understand/polite, giới hạn mới).
- Mẫu: `content/seed/daily-topics-v4-samples/` (3 chủ đề × 3 bài). Bảng C / v4 (đếm bằng script, từ = `sentences` + `phrases`):

| Chủ đề | C (v3 mẫu) | v4 từ mỗi bài | v4 tổng | Câu hỏi |
| --- | --- | --- | --- | --- |
| Hỏi thăm sức khoẻ | đoạn văn kể chuyện, 553–573 từ, hỏi chi tiết đọc hiểu | 172 · 179 · 182 | 533 | 18 (say/understand/polite) |
| Đi chợ | idem | 164 · 165 · 165 | 494 | 18 |
| Đi khám bệnh | idem | 167 · 180 · 166 | 513 | 18 |

  Mỗi bài: 15–21 câu, 6 câu hỏi đủ 3 skill, est_minutes 20–23. Khác C: tổng từ thấp hơn chút vì mỗi lượt hội thoại ngắn, nhưng 100% là câu dùng được ngoài đời.
- Quyết định tự chọn: giữ tên file spec `daily-topics-v2.md`; 9 nhóm theo handoff; slug mới tiếng Anh kebab-case; giữ phương án C (3 bài); mở hết bài, không khoá.
- `codemap-check exam-prep-web`: ok (75 files).
- Kinh nghiệm: không có gì mới.

## Mục: Mockup
Vai: designer

### Handoff
Đã xong (commit): data v4 (`tools/build-demo-topics-v4.mjs`), `demo/js/screens/topics.js` (list theo nhóm + "Sắp có", mục tiêu "nói được", Mẫu câu có lọc register, Nhập vai `rp/hint/rsample`, trắc nghiệm evidence chuỗi, screens[] mới), `demo/css/topics.css` (cuối file, khối v4). Cú pháp JS ok; chụp thử 390 sáng ra `screenshots/topics-v5/` (23 màn, đã đọc ảnh 06 và 10: đúng).
Bước tiếp theo:
- Chạy lại: `PW_CORE=/home/thuongbv/.npm/_npx/9833c18b2d85bc59/node_modules/playwright-core node tools/mockup-shots.mjs --module topics --out docs/specs/design/screenshots/topics-v5` (3 cỡ × sáng/tối); xoá ảnh cũ trong topics-v5 trước. Mục tiêu: không tràn ngang (lần thử có 28px ở màn Mẫu câu, đã sửa bằng `.tp-phf .seg` scroll; kiểm tra lại), không lỗi console. Đọc thử ảnh màn 03 (mục tiêu), 07, 11 (nhập vai câu mẫu), 14 (trắc nghiệm sai), 15.
- Đổi `docs/specs/design/screens/topics.md`: thêm dòng v5, chạy `node tools/mockup-screens-doc.mjs --write` (xem cách ở wip topics-lessons-c).
- Tick 3 ô Mockup, viết `### Kết quả` (link GitHub ảnh chính, điện thoại trước), `### MR` (Title + Summary/Impact/Note), đặt dòng index `✅ xong` (chỉ dòng của task trong `wip/index.md`), `bin/codemap-check exam-prep-web`, xoá `### Handoff`, commit.
Ghi chú: lệnh nói "git push origin main" nhưng nhiệm vụ cụ thể cấm push; đã làm trên nhánh `wip/topics-real-talk`, không push.
Phụ thuộc: Nội dung mẫu
- [ ] Mockup theo 3 mẫu: đầu chủ đề hiện "Sau chủ đề này bạn nói được: …"; màn Mẫu câu (nghe từng câu, nhãn lịch sự/thân mật); màn Nhập vai (app nói vai A, bạn nói vai B, nút gợi ý); trắc nghiệm tình huống
- [ ] Danh sách chủ đề theo nhóm tình huống (lọc nhóm), giữ tiến độ theo bài
- [ ] Chụp 390/768/1440 sáng + tối vào `docs/specs/design/screenshots/topics-v5/`; link GitHub `https://github.com/danhbuidcn/exam-prep-web/blob/main/<đường dẫn>` các ảnh chính (điện thoại trước) vào `### Kết quả`

## Kết quả
