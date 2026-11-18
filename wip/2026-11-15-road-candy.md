# Đường học kiểu bản đồ màn chơi (F11) + release để bắt đầu học

## Input
Owner (2026-11-15): "thiết kế full hết chức năng để tôi có thể bắt đầu học IELTS sớm nhất. Chỉ quan tâm tab lộ trình (kiểu road, giống game candy), chỉ cần click và đi theo đúng road."

## Output
- Spec [F11-road.md](../docs/specs/sprint-5/F11-road.md); `/ielts/plan` = đường học; PROD có S5 + F11.

## Context
- Xây trên nhánh `worker/ep-auto-s5-dashboard-roadmap` (S5 xong code, còn test/review). Worker miichi chết lúc 20:05 (log rỗng).
- `plan_items.status` đã có `skipped`; chỉ thêm cột `stars`.

## Plan
- [x] Spec F11, dòng quyết định, dòng index S5
- [x] Worker: xong bước còn lại của S5 (test, tsc, e2e, tự review)
  - Merge main; test 423, tsc sạch, e2e s2/s3/s5 xanh; review 0 Critical, 2 Important đã sửa.
- [ ] Worker: code F11 (core + API + web + quay về từ màn làm bài) + e2e + ảnh 390/768/1440 × sáng/tối
- [ ] Worker review riêng; sửa Critical/Important
- [ ] Merge vào main, push
- [ ] Release PROD theo `docs/release.md` (web + migration cloud; không APK theo quyết định 2026-11-06)
- [ ] Giai đoạn 2: code S4 Viết/Nói, cắm vào đường

## Kết quả
