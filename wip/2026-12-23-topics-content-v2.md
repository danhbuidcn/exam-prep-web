# Chủ đề "Hằng ngày" v2: đoạn văn dài hơn, nghe nói + trắc nghiệm

## Input
Owner (2026-12-23):
- Chọn A: làm theo mockup v2 ([topics-mockup](2026-12-23-topics-mockup.md): tiến độ x/6, "Tiếp tục hôm nay", Nghe → Nhắc lại → Nói, "Nghe cả bài").
- "tôi thấy chủ đề có nội dung ngắn. tăng số câu hỏi và nội dung nên. quá ít câu từ để dùng. Mỗi chủ đề 6 câu dễ => có thể là đoạn văn . cho nghe nói , làm bài tập trắc nghiệm"
- Mọi thay đổi giao diện: mockup + ảnh cho owner xem trước, `ok` mới sửa code.

## Context
- Hiện có: 54 chủ đề × 6 câu ≤ 12 từ, A1–A2, file `content/seed/daily-topics/<NN-slug>.json` (`title`, `title_vi`, `cefr`, `topic`, `sentences[{text, vi}]`), mp3 ở `content/seed/daily-topics-audio/`, kiểm bằng `node content/scripts/check-daily-topics.mjs --audio`. Chi tiết: [user-api-keys-shadowing-topics](2026-12-22-user-api-keys-shadowing-topics.md) mục "Nội dung chủ đề".
- Sổ lời khách: `/home/thuongbv/Documents/AI_coordinator/playbook/customer-feedback.md` dòng 2026-12-23 "nội dung ngắn"; luật BA "Nội dung học: đủ dùng" (≥ 10–15 phút/chủ đề, có đoạn văn/hội thoại, đủ nghe + nói + trắc nghiệm, làm mẫu trước).
- Đề xuất của đội (BA chốt số cuối, ghi lý do): mỗi chủ đề = 1 đoạn văn hoặc hội thoại 2 người 120–180 từ (A2–B1, người học đang 2–3 → mục tiêu IELTS 6.5), tách 12–16 câu để nghe/nói, 6–8 câu trắc nghiệm (hiểu nội dung + từ vựng), 8–10 từ/cụm từ chính kèm nghĩa. Giữ 54 chủ đề.
- Đợt này CHỈ: định dạng + 3 chủ đề mẫu đầy đủ + mockup v2 có đoạn văn và trắc nghiệm + ảnh. KHÔNG sửa code app, KHÔNG viết hàng loạt, KHÔNG deploy. Owner ok → plan riêng: viết 51 chủ đề còn lại + mp3, DEV làm mockup v2, QA, release.
- App mobile = vỏ WebView mở web (decisions 2026-12-13): mockup mobile = web 390 px trong vỏ app.
- Cỡ: M.

Lịch: ba → designer

## Mục: Nội dung mẫu
Vai: ba
- [ ] Viết định dạng JSON mới (giữ tương thích cũ: `sentences` vẫn có), ghi vào `docs/specs/` + ví dụ
- [ ] Viết đủ 3 chủ đề mẫu khác loại (1 đoạn văn, 1 hội thoại, 1 tình huống công việc/du lịch), có số từ, số câu, số câu hỏi, phút ước tính
- [ ] Ghi bảng cũ/mới (số từ, câu, bài tập, phút) vào `### Kết quả`

## Mục: Mockup
Vai: designer
Phụ thuộc: Nội dung mẫu
- [ ] Mockup dùng 3 chủ đề mẫu: màn đọc/nghe cả đoạn (tô câu đang đọc), luyện Nghe → Nhắc lại → Nói từng câu, màn trắc nghiệm (đúng/sai, giải thích), kết quả chủ đề
- [ ] Giữ các phần v2 đã có (tiến độ, "Tiếp tục hôm nay", lọc trạng thái); tiến độ tính cả trắc nghiệm
- [ ] Chụp ảnh 1440/768/390 px sáng + tối vào `docs/specs/design/screenshots/topics-v3/`; ghi trong Kết quả link GitHub `https://github.com/danhbuidcn/exam-prep-web/blob/main/<đường dẫn>` cho từng ảnh chính (owner bấm được)

## Kết quả
