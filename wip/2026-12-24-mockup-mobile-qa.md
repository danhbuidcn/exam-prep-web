# Mockup điện thoại — kiểm cuối (5 nhóm)

Phụ thuộc: 2026-12-24-mockup-a-shell-today-tutor.md, 2026-12-24-mockup-b-road-topics.md, 2026-12-24-mockup-c-me-stats.md, 2026-12-24-mockup-d-practice.md, 2026-12-24-mockup-e-tests-speaking.md

## Input
Owner (2026-12-24): mockup giống app điện thoại 100%, thao tác được như app, có góp ý owner + cải thiện UI/UX; owner duyệt mockup rồi mới sửa code.

## Context
- 5 nhóm vừa sửa song song `docs/specs/design/demo/` (plan: [2026-12-24-mockup-a-shell-today-tutor](2026-12-24-mockup-a-shell-today-tutor.md), [2026-12-24-mockup-b-road-topics](2026-12-24-mockup-b-road-topics.md), [2026-12-24-mockup-c-me-stats](2026-12-24-mockup-c-me-stats.md), [2026-12-24-mockup-d-practice](2026-12-24-mockup-d-practice.md), [2026-12-24-mockup-e-tests-speaking](2026-12-24-mockup-e-tests-speaking.md)); bảng thay đổi ở `docs/reviews/2026-12-24-mockup-mobile/*.md`.
- Đọc `Cần nhóm A:` trong `### MR` của các nhóm → tự làm phần đổi chung đó (file chung của mockup) nếu nhỏ.
- Chỉ mockup 390×844; không đụng `apps/`.
- Không deploy. Cỡ: M.

Lịch: qa

## Mục: Kiểm cuối
Vai: qa

### Handoff
(2026-12-24, dừng vì hết ngân sách ngữ cảnh; chưa tick bước nào, chưa viết `### MR`, chưa đổi dòng index.)
- Cách chạy: `cd docs/specs/design/demo && python3 -m http.server 8765`, mở `http://127.0.0.1:8765/index.html?d=mobile#/ielts/plan/today` bằng playwright (viewport 390×844). Nhớ `kill` server + đóng trình duyệt khi xong.
- Đã quét tự động bấm ~22 nút/màn trên 27 route: không có nút chết thật (các "DEAD?" là tab đang chọn hoặc chip đã chọn). Chưa xem kỹ: nút "Chép câu" ở Chính tả (4 lần "không đổi gì" — có thể mở bài, cần bấm tay), các thẻ Phát âm bị CLICKFAIL (cần cuộn tới), "Gửi" Gia sư khi ô rỗng (đúng).
- Lỗi đã sửa + commit `f198e75c`: Đề thi thử bấm "Đổi sang General" → JS lỗi `reading 'id'` (không có đề) → nay hiện trạng thái rỗng (`s2-tests.js:429`). Chưa kiểm lại trên trình duyệt sau sửa (cần: bấm General → thấy "Chưa có đề nào" → bấm lại Academic; nhớ `localStorage.clear()` nếu kẹt state).
- Góp ý owner đã đối chiếu (bằng chứng chạy thật): Hôm nay có 🔥 chuỗi, không còn "26 chữ", "Tuần này", "chưa có khảo sát", không có thanh trên: ĐẠT. Gia sư: panel = đúng bằng khung (390×660), nút loa tiêu đề không còn ("Tự đọc câu trả lời" là công tắc, không phải loa tiêu đề — kiểm xem owner có coi là loa không): ĐẠT/cần xác nhận. Hằng ngày: "Trang 1/6" → bấm sau → "Trang 2/6", URL `?page=2`: ĐẠT. Tôi: "Phiên bản 0.7.2" ở đầu, không có tiêu đề "Tôi": ĐẠT.
- CÒN PHẢI KIỂM: (1) Thống kê `#/ielts/stats` — không thấy `<select>`; chữ "Tháng" có thể là nút/ô chọn tuỳ biến → mở ảnh `docs/reviews/2026-12-24-mockup-mobile/c-me-stats/dash.png` và bấm thử, xác nhận có lọc Tuần/Tháng/3 tháng/6 tháng/Tất cả và không cuộn ngang; (2) Thông báo bấm → đã đọc + số đỏ ở Tôi giảm (`#/ielts/dashboard/notifications`); (3) Lộ trình: ngôi sao nằm giữa vòng (xem ảnh); (4) gửi tin Gia sư → trả lời giả lập; (5) `Cần nhóm A:` còn lại: chip lọc Hằng ngày (nhóm B, trong `js/list.js`: nay là `<select>`), hub Luyện tập thiếu "Động từ bất quy tắc" (nhóm D, `screens/structure.js`), icon nút nổi robot vs lấp lánh (`s6-practice.js`), Từ vựng/Ngữ pháp thiếu ô tìm/tab (nhóm D, chưa làm).
- Còn lại theo plan: gộp bảng 5 nhóm → `docs/reviews/2026-12-24-mockup-mobile/index.md` (5 file `a-…e-….md` cùng thư mục, mỗi dòng 1 thay đổi + link ảnh trong thư mục con); `node tools/check-doc-links.mjs`; ghi link mở mockup; tick; viết `### Kết quả` + `### MR` (`Title:` tiếng Anh); đặt dòng index (wip/index.md, chỉ dòng "kiểm cuối 5 nhóm") thành `✅ xong` trong commit cuối.

- [ ] Mở mockup `?d=mobile`, đi mọi luồng bấm (tab dưới, Hôm nay → bài, Lộ trình, Hằng ngày + phân trang, Luyện tập từng loại, Đề thi, Tôi/Thống kê lọc/Thông báo đã đọc/Cài đặt, Gia sư AI toàn màn): ghi nút chết / luồng sai và sửa luôn nếu nhỏ
- [ ] Đối chiếu từng góp ý owner (5 ảnh + phân trang + thông báo + chuỗi 🔥 + lọc Thống kê): đạt/chưa
- [ ] Gộp bảng 5 nhóm thành `docs/reviews/2026-12-24-mockup-mobile/index.md`: một danh sách "mockup khác app ở đâu" cho owner duyệt (mỗi dòng 1 thay đổi, link ảnh)
- [ ] `node tools/check-doc-links.mjs` sạch; ghi link mở mockup cho owner

### MR
