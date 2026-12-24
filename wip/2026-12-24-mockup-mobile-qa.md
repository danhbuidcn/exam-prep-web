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
- [ ] Mở mockup `?d=mobile`, đi mọi luồng bấm (tab dưới, Hôm nay → bài, Lộ trình, Hằng ngày + phân trang, Luyện tập từng loại, Đề thi, Tôi/Thống kê lọc/Thông báo đã đọc/Cài đặt, Gia sư AI toàn màn): ghi nút chết / luồng sai và sửa luôn nếu nhỏ
- [ ] Đối chiếu từng góp ý owner (5 ảnh + phân trang + thông báo + chuỗi 🔥 + lọc Thống kê): đạt/chưa
- [ ] Gộp bảng 5 nhóm thành `docs/reviews/2026-12-24-mockup-mobile/index.md`: một danh sách "mockup khác app ở đâu" cho owner duyệt (mỗi dòng 1 thay đổi, link ảnh)
- [ ] `node tools/check-doc-links.mjs` sạch; ghi link mở mockup cho owner

### MR
