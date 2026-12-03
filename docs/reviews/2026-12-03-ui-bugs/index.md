# Danh sách lỗi giao diện (2026-12-03)

Việc: [ui-bug-audit](../../../wip/2026-12-03-ui-bug-audit.md). Mức: 🔴 thấy ngay / chặn · 🟠 gây rối, làm nản · 🟡 làm đẹp thêm. Nơi: W = web, M = mockup, W+M = cả hai. Cỡ: 390 / 768 / 1440, S = sáng, T = tối.

## Tổng hợp
- (điền ở bước 4)

## Kiểm máy web (lượt 1, 2026-12-03)
Chi tiết: [crawl-summary.txt](crawl-summary.txt), số liệu thô `crawl.json`. 366 lượt (61 route × 3 cỡ × 2 màu), user mới, server Docker local (chế độ dev nên thời gian tải chỉ để so sánh).
- Tràn ngang: 0. HTTP ≥ 400: 0.
- Chữ bị cắt: 43 route. Phần lớn là email dài ở thanh bên (ellipsis, chấp nhận được); thật sự cần xem: tiêu đề mục Hôm nay "Từ mới: …" bị cắt, chủ đề đề thi bị cắt (`/ielts/mock-tests`), nghĩa từ bị cắt (`/ielts/vocab/root/civ`).
- Bị che: 43 route. Che nhiều nhất: tab dưới "Đề thi thử"/"Từ vựng", thanh "0 XP · Cấp 1", và khối "404 This page could not be found" (cần xem màn nào hiện 404 trong trang 200).
- Khối rỗng: `/guide`, `/guide/faq`, `/account/guide` (cả 6 lượt).
- Lỗi console: `/account` (hydration không khớp), `/ielts/dashboard` (server render lỗi → chuyển sang client), 1 bài chép chính tả (mất kết nối giữa chừng).
- Chậm > 5 s: `/account`, `/guide/*`, `/ielts/dashboard`, `/ielts/dashboard/notifications`.
- Chuyển hướng: `/account/guide`→`/guide`, `/ielts/plan/map`→`/ielts/plan`, `/ielts/plan/road`→`/ielts/plan/week`, `/onboarding`→`/ielts/plan` (đúng thiết kế).
- Chưa quét được (Bước 3 mở bằng tay): `/ielts/grammar/[topic]`, `dictation/[id]`, `shadowing/[id]`, `speaking/[id]`, `writing/[id]`, `samples/[slug]`, `lessons/[code]`, `impromptu/run/[id]`, `[skill]/[id]/result`, `exam/run/[id]/review`. Nguyên nhân phía công cụ: id trong `seeds.txt` bị khớp nhầm vào `/ielts/[skill]/[id]` (hàm `templateOf` ưu tiên route nhiều tham số) nên bị bỏ qua.


## Lỗi

| Mã | Khu | Màn / route | Cỡ | Mức | Nơi | Người dùng thấy gì | Ảnh |
| --- | --- | --- | --- | --- | --- | --- | --- |
