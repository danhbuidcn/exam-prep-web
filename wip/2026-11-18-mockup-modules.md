# Mockup toàn project — các phân hệ (chạy song song)

Nhánh: mockup/full
Phụ thuộc: 2026-11-18-mockup-foundation.md

Luật chung mọi mục: chỉ sửa `js/screens/<module>.js` + `css/<module>.css` của mục mình và `docs/specs/design/screens/<module>.md`; không sửa `app.js`, `base.css`, `data.js` (thiếu gì → ghi vào Kết quả cho bước review). Bám spec sprint + quyết định trong `docs/decisions.md`; giao diện tiếng Việt, không chữ kỹ thuật, không chữ phụ thừa. Mỗi màn: 3 cỡ × sáng/tối, có trạng thái trống/lỗi khi spec nêu; bấm được từ Đường học/menu tới màn và quay về. Chụp ảnh bằng `tools/mockup-shots.mjs --module <module>`. Commit khi xong.

## Mục: S1 tài khoản
- [x] Đọc spec F2/F6/F7, demo sprint-1, khung mới (`app.js`, `ui.js`, `base.css`); chốt cách làm (xem Kết quả)
- [x] Đăng nhập, đăng ký (tick đồng ý), quên mật khẩu, kiểm tra email, đặt mật khẩu mới, Điều khoản, Chính sách (toàn màn, không khung app) — 14 màn, chạy thật (lỗi, giữ email, thư mẫu → khảo sát / đặt mật khẩu)
- [x] Khảo sát đầu vào 10 bước (toàn màn) + ô chọn ngày, ô giờ, ô chọn tự vẽ — 15 màn, chạy trọn 10 bước → `ielts/onboarding/ready` (S5)
- [x] Cài đặt (tab Học tập · AI · Quản trị) + Tài khoản (đổi mật khẩu, xoá tài khoản), điện thoại dạng danh sách + hộp thoại — 21 màn
- [x] Chạy `check-tokens.sh` + `mockup-shots.mjs --module s1-account`, sửa lỗi tràn/console — `check-tokens: OK`; 50 màn × 3 cỡ × sáng/tối (300 ảnh) `mockup-shots: OK`; bấm thử playwright 3 cỡ: ALL OK (58 kiểm tra)
- [x] `docs/specs/design/screens/s1-account.md` + ảnh — bảng màn, 12 điểm "Đã tự chốt", 132 ảnh của 22 màn tiêu biểu

### Kết quả
- **Làm:** `js/screens/s1-account.js` + `css/s1-account.css` (tiền tố `s1-`, data-act `s1:`), 50 màn: Đăng nhập/Đăng ký (2 ô tick)/Quên mật khẩu/Kiểm tra email/Đặt mật khẩu mới/Điều khoản/Chính sách (toàn màn); Khảo sát 10 bước; Cài đặt (tab Học tập · AI · Quản trị, máy tính/tablet thẻ + Lưu, điện thoại danh sách + hộp thoại); Tài khoản (đổi mật khẩu, Quyền của bạn, xoá tài khoản). Ô chọn, ô ngày (lịch), ô giờ `HH:MM` tự vẽ. Tài liệu: [s1-account.md](../docs/specs/design/screens/s1-account.md).
- **Tự chốt:** xem mục "Đã tự chốt" trong screens doc. Chính: bỏ TOEIC + Tạm dừng học; tab Quản trị có cấu hình AI + Báo lỗi nội dung (S8 F9); công tắc giọng nói lưu ngay; khảo sát xong → `/ielts/onboarding/ready`; thêm "Thư mẫu" để bấm tiếp ở màn Kiểm tra email; Điều khoản bỏ "TOEIC".
- **Không sửa** `app.js`, `base.css`, `data.js`, `ui.js`. Chỉ commit 132/300 ảnh (22 màn tiêu biểu).
- **Cho bước review / điều phối:** (1) `app:logout` chỉ báo toast, nên đổi thành `go('/login')`; (2) khảo sát và văn bản pháp lý chưa có bản EN (đăng nhập, Cài đặt, Tài khoản có).
- **Còn lại:** không có việc dở trong phạm vi S1.

## Mục: S2 Đọc Nghe đề thi
- [x] Đọc spec F1–F8, demo sprint-2 cũ, khung chung (`ui.js`, `base.css`, `app.js`); chốt cách làm: dữ liệu đề + lượt mẫu chuyển sang `js/screens/s2-tests.js` (chỉ ghi tên class `s2-…`), màn làm bài dùng `A.ui.examFrame`
- [x] `s2-tests.js` + `s2-tests.css`: Đề thi thử (danh sách, lọc, phạm vi, làm lại, theo chủ đề/dạng, lịch sử), làm Nghe, làm Đọc (+ hộp nộp/thoát, thanh số câu), Chế độ thi (chọn, làm, chờ, kết quả), kết quả (band + việc nên làm tiếp), Nhật ký lỗi, tính band — từ demo sprint-2 (`s2-tests`) — 61 màn; bấm thử bằng playwright 35/35 (gõ đáp án, cờ, nộp, kết quả, thoát lưu dở, chế độ thi, đổi lý do lỗi, máy tính band, phân trang)
- [x] Trạng thái trống/lỗi/đang tải, 3 cỡ × sáng/tối, `tools/check-tokens.sh` sạch — `check-tokens: OK`; 61 màn × 3 cỡ × sáng/tối (366 ảnh) `mockup-shots: OK` (0 tràn ngang, 0 lỗi console)
- [x] `docs/specs/design/screens/s2-tests.md` + ảnh (`tools/mockup-shots.mjs --module s2-tests`) — bảng màn, "Đã tự chốt", 144 ảnh của 24 màn tiêu biểu trong `docs/specs/design/screenshots/`

### Kết quả
- **Làm:** `js/screens/s2-tests.js` + `css/s2-tests.css` (tiền tố `s2-`, data-act `s2:`), 61 màn: Đề thi thử (Reading/Listening, lọc nguồn, hộp phạm vi, làm lại, theo chủ đề/dạng, lịch sử + phân trang), làm Listening/Reading bằng `A.ui.examFrame` (cờ, thanh số câu, Xem tất cả, nộp thiếu câu, thoát, hết giờ, kiểm tra ngay, đề 120 câu), Kết quả (band, Việc nên làm tiếp, xem lại), Chế độ thi (chọn, làm, chờ, kết quả một phần / đủ 4 phần), Nhật ký lỗi (câu sai, bản đồ paraphrase), 5 trang Máy tính band. Tài liệu: [s2-tests.md](../docs/specs/design/screens/s2-tests.md).
- **Tự chốt:** xem "Đã tự chốt" trong screens doc. Chính: thanh số câu dùng hàng chuyển câu của khung chung (cuộn ngang) + nút "Đã đánh dấu N · Xem tất cả" thay thanh đáy của F2; tổ hợp thi có Viết/Nói vẫn khoá "Sắp có"; Giải thích/Tra từ trong Reading chạy (đã có Gia sư AI); máy tính band tách thành 5 trang; đồng hồ đứng yên để ảnh giống nhau.
- **Nối phân hệ khác:** `?tab=writing|speaking` trả `null` để S4 chuyển trang; tab "Viết & Nói" của Nhật ký lỗi → `#/ielts/mistakes` (S4); S2 vẽ `/ielts/tools/band-*` (S6 trả `null`, không giữ `/ielts/tools`); "Hỏi Gia sư AI" gọi `EP.tutorOpen('result')`.
- **Không sửa** `app.js`, `base.css`, `data.js`, `ui.js`. Chỉ commit 144/366 ảnh (24 màn tiêu biểu).
- **Cho bước review / điều phối:** (1) cả đề Reading ở khung 768 có `Nộp bài` xuống hàng 2 của thanh trên (do `examFrame` dùng chung, tab Passage dài); (2) `NAV` của `data.js` chưa có `exam` trong mục phụ của "Đề thi thử" (S2 tự đặt `active: 'mock-tests'` nên menu vẫn đúng).
- **Còn lại:** không có việc dở trong phạm vi S2.

## Mục: S3 Ngữ pháp Chính tả
- [x] Ngữ pháp (chủ đề, bài, luyện, kiểm tra, lỗi sai), Chính tả — từ demo sprint-3; KHÔNG làm Từ vựng (file riêng) (`s3-grammar`)
  - [x] Đọc spec F4–F7, demo cũ `sprint-3/design/demo`, khung mới (`ui.js`, `base.css`, `road.js`). Chốt: route `grammar/*` + `dictation/*`; `?node=` (từ Đường học) trả `null` để Đường học tự vẽ màn rút gọn; `lessons` là của S6.
  - [x] `js/screens/s3-grammar.js` + `css/s3-grammar.css`: Ngữ pháp (trang chính, chủ đề, bài học, luyện, tổng kết), Tìm lỗ hổng (giới thiệu, làm, xong tầng, bản đồ), Lỗi sai (+ rỗng, luyện lại), Chính tả (danh sách, làm 2 chế độ, tốc độ/tự phát lại, lỗi âm thanh, tổng kết); trạng thái tải/lỗi — 667 + 195 dòng, 31 màn đã có từ lần chạy trước (commit d28f3b3); kiểm tra lại bằng bấm thử (luyện chọn + điền từ +10 XP, Tìm lỗ hổng, Chép câu → Chấm): 0 lỗi console
  - [x] `tools/check-tokens.sh docs/specs/design/demo` sạch; `tools/mockup-shots.mjs --module s3-grammar` 0 tràn ngang, 0 lỗi console — `check-tokens: OK`; 31 màn × 3 cỡ × sáng/tối (186 ảnh) `mockup-shots: OK`; đã xem ảnh trang chính, luyện, bản đồ, chính tả, bài học
- [x] screens.md + ảnh
  - [x] `docs/specs/design/screens/s3-grammar.md` (bảng màn, link, chức năng, "Đã tự chốt") — đã đối chiếu từng dòng với code
  - [x] Ảnh 3 cỡ × sáng/tối trong `docs/specs/design/screenshots/` — 14 màn tiêu biểu × 6 = 84 ảnh (chụp lại đủ bằng lệnh trong screens.md)

### Kết quả
- **Làm:** hoàn tất Ngữ pháp + Chính tả (`s3-grammar.js`/`.css`, tiền tố `s3g-`, 31 màn: trang chính, chủ đề, bài học, luyện 4 dạng, tổng kết, Tìm lỗ hổng, Lỗi sai, Chính tả 2 chế độ). Tài liệu: [s3-grammar.md](../docs/specs/design/screens/s3-grammar.md).
- **Tự chốt:** 7 điểm trong screens.md (1 bộ luyện mẫu 20 câu dùng chung; sai chính tả 1 ký tự cho sửa 1 lần; lỗi âm thanh có "Xem câu" không tính XP…). Không làm Từ vựng và các tab Bài học/Shadowing/Phát âm (S6, chỉ link). Không sửa `app.js`, `base.css`, `data.js`, `ui.js`.
- **Cho review:** `?node=` trả `null` để Đường học tự vẽ màn rút gọn; nếu Đường học cần màn S3 đầy đủ thì đổi bên `road.js`.
- **Còn lại:** nội dung bài thật (55 bài) và 30 bài chính tả để bước code; chỉ commit 84/186 ảnh để repo không phình.

## Mục: S4 Viết Nói
- [x] Đọc spec F1–F8, demo sprint-4 cũ (`docs/specs/sprint-4/design/demo`), khung chung (`app.js`, `ui.js`, `base.css`); chốt cách làm (xem Kết quả): 1 file `s4-write-speak.js` + `s4-write-speak.css` (tiền tố `s4-`), màn làm bài dùng `A.ui.examFrame`, route riêng `/ielts/writing`, `/ielts/speaking` (tab Viết/Nói của Đề thi thử), `/ielts/mistakes` (Lỗi lặp Viết & Nói)
- [x] Chọn đề Viết/Nói (F1: danh sách, theo dạng, hộp phạm vi, rỗng, hết lượt AI) + màn Viết (F2, 11 trạng thái) + kết quả Viết (F3, 4 tiêu chí, phản hồi chi tiết, trạng thái chờ/lỗi/ngắn/cả đề) — 67 màn trong 1 file JS; chạy được (chọn phạm vi, gõ đếm từ, nộp)
- [x] Nói (F4: xin micro, Part 1–3, ghi âm mô phỏng, im lặng, tải lỗi, giọng giám khảo lỗi, thoát) + kết quả Nói (F5) — bấm thử ghi/dừng/im lặng chạy đúng
- [x] Viết lại (F6: thẻ lỗi, kiểm tra, xem đáp án, nói lại, thẻ từ vựng, hết lượt) + Impromptu (F7: sẵn sàng, quay, Part 1–3, cài đặt, lịch sử) + danh sách Nhận xét, Lỗi lặp (F8) — Impromptu quay chủ đề, Lỗi lặp, Nhận xét chạy được
- [x] Trạng thái trống/lỗi/đang tải, 3 cỡ × sáng/tối, `tools/check-tokens.sh` sạch, `mockup-shots.mjs --module s4-write-speak` không tràn/không lỗi console — `check-tokens: OK`; 67 màn × 3 cỡ × sáng/tối (402 ảnh) `mockup-shots: OK`, 0 tràn, 0 lỗi console
- [x] `docs/specs/design/screens/s4-write-speak.md` + ảnh — 11 điểm "Đã tự chốt", 168 ảnh của 28 màn

### Kết quả
- **Làm:** `js/screens/s4-write-speak.js` (67 màn, từ lần chạy trước) + `css/s4-write-speak.css` (mới, tiền tố `s4-`, chỉ token, chuyển từ CSS demo sprint-4 cũ sang class `s4-…` và bỏ phần khung riêng vì đã dùng `A.ui.examFrame`). Tài liệu: [s4-write-speak.md](../docs/specs/design/screens/s4-write-speak.md).
- **Tự chốt:** 11 điểm trong screens.md. Chính: màn Viết trên điện thoại cuộn cả trang (đề trên, ô viết dưới); im lặng = dừng ghi dưới 2 giây; "whisper" đổi thành "Chờ nhận giọng"; hết giờ khi luyện vẫn viết/nộp được.
- **Kiểm tra:** `check-tokens: OK`; `mockup-shots` 67 màn × 6 = 402 ảnh, 0 tràn ngang, 0 lỗi console; bấm thử bằng playwright: chọn phạm vi → màn Viết → gõ đếm từ → đổi Task → hộp nộp, ghi/dừng Nói, mở tiêu chí kết quả, quay Impromptu, Lỗi lặp.
- **Không sửa** `app.js`, `base.css`, `data.js`, `ui.js`. Chỉ commit 168/402 ảnh (28 màn tiêu biểu); chụp lại đủ bằng lệnh trong screens.md.
- **Cho bước review / điều phối:** (1) chưa có nút "Hỏi gia sư" trong màn Viết/kết quả — cần `EP.tutorOpen(...)` hoặc link `?tutor=` của S6 nếu muốn; (2) route `mistakes` là tab "Viết & Nói" của Nhật ký lỗi: S2 cần link tới `#/ielts/mistakes` hoặc nhúng `EP.s4Mistakes(A, q)`; (3) tab Đọc/Nghe của Đề thi thử trong S4 link sang `#/ielts/mock-tests?tab=reading|listening` (S2 phải vẽ).
- **Còn lại:** không có việc dở trong phạm vi S4.

## Mục: S5 Kế hoạch Thống kê
- [x] Đọc spec F1–F10, khung chung (`ui.js`, `base.css`, `app.js`), `road.js`. Hiện trạng: `s5-plan-stats.js` (610 dòng, 36 màn) đã có từ lần chạy trước nhưng `s5-plan-stats.css` mới 1 dòng → còn thiếu CSS + kiểm tra + tài liệu. Chốt: giữ nguyên `road.js` (Đường học, không thuộc mục này), "kế hoạch tuần" = màn Lộ trình/`plan/week` của Đường học nên chỉ link sang.
- [x] Chạy thử `mockup-shots.mjs --module s5-plan-stats`, sửa lỗi JS/console (nếu có) — 34 màn, 0 lỗi console; sửa 2 chỗ JS: biểu đồ giờ học dùng `calc(% * px)` không hợp lệ → đổi sang biến `--v`; đổi lớp trùng `.s5-pt` (tiêu đề vs điểm biểu đồ) → `.s5-dot`
- [x] Viết `css/s5-plan-stats.css` (tiền tố `s5-`, chỉ token): kiểm tra đầu vào R/L + S/W, kế hoạch sẵn sàng, Tổng quan (chào, kế hoạch hôm nay, band dự đoán, chuông), Thông báo, Thống kê (biểu đồ, heatmap, độ thành thạo); 3 cỡ × sáng/tối — ~330 dòng; `.s5-nt.un` trùng `.un` của road.css (position:absolute) → đổi `.s5-unread`
- [x] `tools/check-tokens.sh` sạch, `mockup-shots.mjs --module s5-plan-stats` 0 tràn ngang / 0 lỗi console, xem ảnh để sửa vỡ bố cục — `check-tokens: OK`; 34 màn × 3 cỡ × sáng/tối (204 ảnh) `mockup-shots: OK`
- [x] `docs/specs/design/screens/s5-plan-stats.md` (bảng màn, "Đã tự chốt") + ảnh tiêu biểu vào `docs/specs/design/screenshots/` — 9 điểm đã chốt, 90 ảnh của 15 màn tiêu biểu

### Kết quả
- **Làm:** `css/s5-plan-stats.css` (mới, trước chỉ có 1 dòng) + sửa nhỏ `s5-plan-stats.js` (34 màn, từ lần chạy trước): Lộ trình sẵn sàng (F1), Kiểm tra đầu vào Đọc+Nghe (F2) và Viết+Nói (F3), Tổng quan có kế hoạch hôm nay, band dự đoán, chuông thông báo (F8/F5/F4), Thông báo (F9), Thống kê + độ thành thạo (F10/F7). Tài liệu: [s5-plan-stats.md](../docs/specs/design/screens/s5-plan-stats.md).
- **Tự chốt:** kế hoạch tuần (F6) = màn Lộ trình của Đường học, S5 chỉ link sang, không vẽ lại; Tổng quan 2 cột trên máy tính, 1 cột trên tablet/điện thoại; chuông là popover; biểu đồ band bằng SVG thật. Band 5.0 và Bước 24 khớp `road.js`.
- **Không sửa** `app.js`, `base.css`, `data.js`, `ui.js`, `road.js`. Chỉ commit 90/204 ảnh (15 màn tiêu biểu); chụp lại toàn bộ bằng `node tools/mockup-shots.mjs --module s5-plan-stats`.
- **Cho bước review / điều phối:** `road.css` có lớp chung không tiền tố `.un` (nút chặng, `position:absolute`) dễ đụng class của phân hệ khác — nên đổi thành `.road-un` khi review.
- **Còn lại:** không có việc dở trong phạm vi S5.

## Mục: S6 Luyện thêm (mới)
- [x] Đọc spec `docs/specs/sprint-6/` F1–F7, khung chung (`app.js`, `ui.js`, `base.css`, README); chốt: 1 file `s6-practice.js` + `s6-practice.css` (tiền tố `s6-`, data-act `s6:`); route `/ielts/shadowing[/id]`, `/ielts/pronunciation[/n[/practice]]`, `/ielts/tutor` + nút nổi/panel (overlay, mở từ module khác bằng `EP.tutorOpen(kind)`), `/ielts/lessons[/code]`, `/ielts/tools[/id|history]`, `/ielts/samples[/slug]`; màn trình phát/luyện/bài học dùng `A.ui.examFrame`/toàn màn; trạng thái xem trước qua tham số URL
- [x] Shadowing: thư viện (tab, lọc, thêm bài, rỗng) + trình phát (tuỳ chọn, ghi âm, chấm từng từ, tra từ) — 28 màn, 0 lỗi console, chấm bằng dãy con chung dài nhất thật
- [x] Phát âm: danh sách 42 âm, trang âm, luyện 10 từ, màn tổng — 12 màn
- [x] Gia sư AI: trang + panel nổi + panel ngữ cảnh (trống, trả lời, hết lượt, lỗi) — 15 màn, gửi tin thật chạy được
- [x] Bài học dạng chat: danh sách + màn chat (4 dạng bài tập) + tổng kết — 24 màn, chạy được cả bài
- [x] Công cụ (tổng, chấm Viết/Nói, bài mẫu, lịch sử) + Bài mẫu (danh sách, Viết, Nói) — 24 + 15 màn
- [x] Spec thiếu chi tiết → tự chốt theo design-system, ghi vào screens.md mục "Đã tự chốt" — 10 điểm đã chốt trong `docs/specs/design/screens/s6-practice.md`
- [x] `tools/check-tokens.sh` sạch, `mockup-shots.mjs --module s6-practice` 0 tràn ngang / 0 lỗi console — `check-tokens: OK`; 118 màn × 3 cỡ × sáng/tối (708 ảnh) đều `mockup-shots: OK`; kiểm tra bấm thử bằng playwright 14/14 (bài học trọn vòng, chấm shadowing, tra từ, gia sư, phát âm, công cụ, tìm kiếm)
- [x] `docs/specs/design/screens/s6-practice.md` + ảnh — bảng màn, "Đã tự chốt", 168 ảnh của 28 màn tiêu biểu trong `docs/specs/design/screenshots/`

### Kết quả
- **Làm:** `js/screens/s6-practice.js` + `css/s6-practice.css` (tiền tố `s6-`) với 118 màn: Thư viện Shadowing + trình phát (chấm từng từ bằng dãy con chung dài nhất thật, tra từ, tuỳ chọn, thêm bài), Phát âm 42 âm, Gia sư AI (trang + nút nổi + panel ngữ cảnh, gửi tin chạy được), Bài học chat (4 dạng bài tập, chạy trọn bài), Công cụ chấm/sinh mẫu + lịch sử, Thư viện bài mẫu (Viết, Nói). Tài liệu: [s6-practice.md](../docs/specs/design/screens/s6-practice.md).
- **Tự chốt:** 10 điểm (xem screens.md), chính: bỏ chữ "whisper" khỏi giao diện; nút nổi gia sư ẩn ở mọi màn làm bài toàn màn hình; dữ liệu mẫu dùng chung (1 hội thoại shadowing, 1 kịch bản bài học, 1 bài Task 2); chỉ 3 âm có bộ 10 từ riêng.
- **Không sửa** `app.js`, `base.css`, `data.js`, `ui.js`. Chỉ commit 168/708 ảnh (28 màn tiêu biểu) để repo không phình; chụp lại toàn bộ bằng lệnh trong screens.md.
- **Cho bước review / điều phối:** (1) thêm mục menu `tutor` ("Gia sư AI") vào `NAV` của `data.js`; (2) S2 vẽ `/ielts/tools/band-total|band-listening|band-reading|band-writing|band-speaking` (S6 trả `null` cho các route đó) và không giữ `/ielts/tools`; (3) S4/S2 mở panel ngữ cảnh bằng `EP.tutorOpen('write'|'result'|'speak')` hoặc link `?tutor=write|result|speak`; (4) S6 chuyển nút Chấm sang màn kết quả S4 `#/ielts/feedback/writing/f1`, `#/ielts/feedback/speaking/g1`.
- **Còn lại:** không có việc dở trong phạm vi S6.

## Kết quả
