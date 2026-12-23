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
### Handoff
- 2026-12-23: Bước 3 làm xong phần dữ liệu (chưa tick vì còn thiếu bảng C / v4 trong `### Kết quả`). 3 file mẫu đã có ở `content/seed/daily-topics-v4-samples/` (`asking-how-someone-is`, `at-the-market`, `at-the-doctor`), mỗi file 3 bài, đạt kiểm: 160–182 từ/bài, 19–25 câu, 6 câu trắc nghiệm, 6–8 từ vựng, ≥ 20 phút; 494–533 từ, 18 câu hỏi mỗi chủ đề.
- Cấu trúc JSON v4 (cho spec): chủ đề thêm `group`, `goals[]`; bài thêm `kind` = `phrases`|`dialogue`|`roleplay`; bài 1 có `phrases[]` {text, vi, use_vi, register: polite|casual|neutral}; bài 3 có `roleplay` {partner, you, hints[{line (chỉ số câu của vai bạn), hint, hint_vi}]} và `speak`; `questions[]` có `skill` ∈ say|understand|polite, `evidence` = đoạn câu tiếng Anh trong bài; `sentences` cấp chủ đề = phrases rồi sentences của từng bài. Giới hạn kiểm: 160–250 từ/bài (phrases + hội thoại), 15–25 câu, mỗi câu ≤ 20 từ.
- Bước tiếp: (1) viết `docs/specs/daily-topics-list.md` (54 chủ đề, 9 nhóm: Chào hỏi 6, Sức khoẻ 6, Mua sắm 7, Ăn uống 6, Đi lại 7, Công việc 5, Nhà ở & dịch vụ 7, Xã giao 6, Giải trí & bạn bè 4; giữ/thay so với 54 cũ trong `content/seed/daily-topics/`); (2) viết lại `docs/specs/daily-topics-v2.md` theo v4 (có thể đổi tên nội dung, đừng đổi tên file); (3) `### Kết quả` với bảng C / v4 (số từ, câu hỏi từ 3 file JSON), Quyết định tự chọn, Kinh nghiệm; (4) `<AI_coordinator>/bin/codemap-check exam-prep-web` nếu có codemap; tick 3 ô.
- Generator (/tmp) đã mất: không cần, JSON là nguồn. Sửa nội dung thì sửa tay JSON, rồi cập nhật `sentences` cấp chủ đề và `est_minutes` (công thức cũ: ceil(2×từ/110 + 0.5×số_câu + số_câu_hỏi + 0.2×từ_vựng)).

- [ ] Danh sách 54 chủ đề tình huống theo nhóm (tên en + vi + mục tiêu "nói được" 1 dòng), ghi rõ chủ đề cũ nào giữ / thay; lưu `docs/specs/daily-topics-list.md`
- [ ] Sửa spec: mục tiêu, mẫu câu (`phrases[]`: câu, nghĩa, khi dùng, lịch sự/thân mật), nhập vai (`roleplay`: vai A/B, gợi ý), trắc nghiệm tình huống
- [ ] Viết 3 chủ đề mẫu: Hỏi thăm sức khoẻ, Đi chợ (hỏi giá, mặc cả), Đi khám bệnh; đếm bằng script, bảng C / v4 vào `### Kết quả`

## Mục: Mockup
Vai: designer
Phụ thuộc: Nội dung mẫu
- [ ] Mockup theo 3 mẫu: đầu chủ đề hiện "Sau chủ đề này bạn nói được: …"; màn Mẫu câu (nghe từng câu, nhãn lịch sự/thân mật); màn Nhập vai (app nói vai A, bạn nói vai B, nút gợi ý); trắc nghiệm tình huống
- [ ] Danh sách chủ đề theo nhóm tình huống (lọc nhóm), giữ tiến độ theo bài
- [ ] Chụp 390/768/1440 sáng + tối vào `docs/specs/design/screenshots/topics-v5/`; link GitHub `https://github.com/danhbuidcn/exam-prep-web/blob/main/<đường dẫn>` các ảnh chính (điện thoại trước) vào `### Kết quả`

## Kết quả
