# Nghiên cứu lộ trình IELTS 0 → 7.0 để áp vào Đường học

Trạng thái: 🔄 spec F11 + F6 đã sửa; chờ sửa code sau khi code F11 (ep-code-road-f11) gộp xong

### Input
Owner (2026-11-20): lấy roadmap 0 → 7.0 IELTS áp vào lộ trình học; trước tiên research các lộ trình được recommend nhất.

### Plan
- [x] Research (IDP, Prep, Mytour, IELTS↔CEFR, Cambridge giờ học) → [ielts-0-to-7-roadmaps.md](../docs/specs/sprint-5/research/ielts-0-to-7-roadmaps.md)
- [x] Sửa F11 + F6 (owner ok 2026-11-20): mục "Nội dung theo tầng", "Kiểm tra mốc" 3 điều kiện, mẫu tuần Tiền IELTS/Nền tảng bỏ dạng đề, thêm Phát âm F8 + Viết câu/đoạn
- [ ] Mockup (worker ep-road-tiers-mockup, chạy sau ep-pron-mockup vì chung file demo): nội dung tầng trên đường, màn Viết câu/đoạn, kết quả Kiểm tra mốc 3 điều kiện, chặng Ôn luyện, tuần Nền tảng
- [ ] Sửa `packages/core/src/road/curriculum.ts` (worker, sau khi F11 gộp)
