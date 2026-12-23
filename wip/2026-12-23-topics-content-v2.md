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
- [x] Viết định dạng JSON mới (giữ tương thích cũ: `sentences` vẫn có), ghi vào `docs/specs/` + ví dụ
- [x] Viết đủ 3 chủ đề mẫu khác loại (1 đoạn văn, 1 hội thoại, 1 tình huống công việc/du lịch), có số từ, số câu, số câu hỏi, phút ước tính
- [x] Ghi bảng cũ/mới (số từ, câu, bài tập, phút) vào `### Kết quả`

### Kết quả
- Spec: [daily-topics-v2.md](../docs/specs/daily-topics-v2.md). Mẫu: `content/seed/daily-topics-v2-samples/` (01 đoạn văn A2, 06 hội thoại A2, 18 tình huống công việc B1). Đã chạy node đo số từ/câu/câu hỏi, mọi `answer`/`evidence` hợp lệ.
- Bảng cũ/mới (mỗi chủ đề):

| | Cũ | Mới (01 / 06 / 18) |
| --- | --- | --- |
| Số từ cả bài | ~40 | 151 / 142 / 165 |
| Số câu nghe–nói | 6 (≤ 12 từ) | 14 / 16 / 15 (≤ 16 từ) |
| Trắc nghiệm | 0 | 7 / 7 / 7 |
| Từ vựng | 0 | 8 / 9 / 10 |
| Phút | ~3 | 19 / 20 / 20 |
| CEFR | A1–A2 | A2 / A2 / B1 |

- Quyết định tự chọn (BA): 120–180 từ, 12–16 câu, 7 câu hỏi, 8–10 từ vựng; 1 nguồn `sentences` cho cả bài và từng câu (tương thích app cũ); mẫu để ngoài `daily-topics/` để checker cũ không đổi; chưa sửa checker (chưa viết hàng loạt).
- Sổ lời khách "nội dung ngắn": đáp ứng bằng đoạn/hội thoại, đủ nghe + nói + trắc nghiệm, 3 bài mẫu cho owner duyệt trước khi viết 51 bài còn lại.
- Chưa làm: mp3 cho mẫu (mockup chưa cần), checker v2. Cả hai thuộc plan viết hàng loạt sau khi owner ok.
- Kinh nghiệm: ước phút học bằng công thức (nghe × 2 + 30 giây/câu + 1 phút/câu hỏi) thay vì đoán.
- Git: plan chỉ định nhánh `wip/topics-content-v2` và cấm push, nên commit trên nhánh này, không push.
- Đã dọn: không có tiến trình hay file tạm.

## Mục: Mockup
Vai: designer
Phụ thuộc: Nội dung mẫu

- [x] Mockup dùng 3 chủ đề mẫu: màn đọc/nghe cả đoạn (tô câu đang đọc), luyện Nghe → Nhắc lại → Nói từng câu, màn trắc nghiệm (đúng/sai, giải thích), kết quả chủ đề
- [x] Giữ các phần v2 đã có (tiến độ, "Tiếp tục hôm nay", lọc trạng thái); tiến độ tính cả trắc nghiệm
- [x] Chụp ảnh 1440/768/390 px sáng + tối vào `docs/specs/design/screenshots/topics-v3/`; ghi trong Kết quả link GitHub `https://github.com/danhbuidcn/exam-prep-web/blob/main/<đường dẫn>` cho từng ảnh chính (owner bấm được)

### Kết quả
- Mockup v3 chạy được: `#/ielts/topics/<slug>` có 4 bước Đọc · Luyện · Trắc nghiệm · Kết quả cho 3 bài mẫu (morning-routine, ordering-coffee, at-the-office). Danh sách v2 (tiến độ, "Tiếp tục hôm nay", lọc trạng thái) giữ nguyên; tiến độ tính cả trắc nghiệm (vd 17/21 bước).
- Ảnh: 18 màn × 390/768/1440/1920 × sáng/tối = 144 ảnh trong `docs/specs/design/screenshots/topics-v3/`. `mockup-shots`: OK (không tràn ngang, không lỗi JS); `check-tokens`: OK. Ảnh chính để owner bấm:
  - Đọc cả đoạn, tô câu đang đọc (desktop, sáng): https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/topics-v3/topics-03-doan-van-doc-va-nghe-ca-bai-desktop-light.png
  - Đọc cả đoạn, tô câu đang đọc (mobile, sáng): https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/topics-v3/topics-03-doan-van-doc-va-nghe-ca-bai-mobile-light.png
  - Luyện · Nghe (desktop, sáng): https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/topics-v3/topics-06-luyen-cau-nghe-desktop-light.png
  - Luyện · Nghe (mobile, sáng): https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/topics-v3/topics-06-luyen-cau-nghe-mobile-light.png
  - Luyện · Nói (chữ ẩn) (desktop, sáng): https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/topics-v3/topics-08-luyen-cau-noi-chu-an-desktop-light.png
  - Luyện · Nói (chữ ẩn) (mobile, sáng): https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/topics-v3/topics-08-luyen-cau-noi-chu-an-mobile-light.png
  - Trắc nghiệm sai + giải thích (desktop, sáng): https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/topics-v3/topics-10-trac-nghiem-tra-loi-sai-co-giai-thich-desktop-light.png
  - Trắc nghiệm sai + giải thích (mobile, sáng): https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/topics-v3/topics-10-trac-nghiem-tra-loi-sai-co-giai-thich-mobile-light.png
  - Kết quả chủ đề (desktop, sáng): https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/topics-v3/topics-12-ket-qua-chu-de-desktop-light.png
  - Kết quả chủ đề (mobile, sáng): https://github.com/danhbuidcn/exam-prep-web/blob/main/docs/specs/design/screenshots/topics-v3/topics-12-ket-qua-chu-de-mobile-light.png
- Đã đáp ứng dòng sổ khách "nội dung ngắn": mỗi bài 142–165 từ, 14–16 câu, 7 câu trắc nghiệm, ~19–20 phút; đủ nghe + nói + trắc nghiệm.
- Quyết định tự chọn (designer): tách 4 bước bằng tab (không ép đi tuần tự, người học nhảy được); câu trắc nghiệm trích lại câu trong bài kèm nút "Xem trong bài"; không sửa ảnh topics-v2 cũ.
- Cập nhật [topics.md](../docs/specs/design/screens/topics.md) (mô tả v3 + bảng route sinh bằng `mockup-screens-doc --write`; lệnh này cũng làm mới bảng route của vài file doc khác).
- Kinh nghiệm: worktree không có `node_modules` thì `npm i playwright-core` ở `/tmp` và đặt `PW_CORE=`.
- Chưa làm: ảnh chưa được owner xem; chưa sửa code app (theo phạm vi plan).
- Đã dọn: xoá `/tmp/pwcore` (xem bên dưới), không có tiến trình nền.

### MR
Title: docs(design): topics v3 mockup with passage, practice and quiz screens

Summary
- Mockup v3 for "Hằng ngày": each topic is a 120–180 word passage or dialogue with 4 steps (Read, Practice, Quiz, Result), using the 3 sample topics from `daily-topics-v2`.
- 144 screenshots in `docs/specs/design/screenshots/topics-v3/` (390/768/1440/1920 px, light and dark); updated `docs/specs/design/screens/topics.md`.

Impact
- Design docs and mockup only (`docs/specs/design/`). No app code, no content seed, no deploy.

Note
- Tested: `node tools/mockup-shots.mjs --module topics` (no overflow, no JS errors), `bash tools/check-tokens.sh`, viewed key screenshots.
- Waiting for the owner's `ok` before DEV builds the real screens and the other 51 topics are written.

## Kết quả
