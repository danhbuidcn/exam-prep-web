# Nghiên cứu lộ trình IELTS 0 → 7.0 để áp vào Đường học

Trạng thái: 🔄 spec + mockup xong, chờ owner xem; sửa code sau khi code F11 (ep-code-road-f11) gộp xong

### Input
Owner (2026-11-20): lấy roadmap 0 → 7.0 IELTS áp vào lộ trình học; trước tiên research các lộ trình được recommend nhất.

### Plan
- [x] Research (IDP, Prep, Mytour, IELTS↔CEFR, Cambridge giờ học) → [ielts-0-to-7-roadmaps.md](../docs/specs/sprint-5/research/ielts-0-to-7-roadmaps.md)
- [x] Sửa F11 + F6 (owner ok 2026-11-20): mục "Nội dung theo tầng", "Kiểm tra mốc" 3 điều kiện, mẫu tuần Tiền IELTS/Nền tảng bỏ dạng đề, thêm Phát âm F8 + Viết câu/đoạn
- [x] Mockup (worker ep-road-tiers-mockup, chạy sau ep-pron-mockup vì chung file demo): nội dung tầng trên đường, màn Viết câu/đoạn, kết quả Kiểm tra mốc 3 điều kiện, chặng Ôn luyện, tuần Nền tảng → 33 màn mới (`s5-tiers` 25 + `s4-short-writing` 8), 198 ảnh, spec mới [F9 Viết ngắn](../docs/specs/sprint-4/F9-short-writing.md), F11/F6 bổ sung; [s5-plan-stats.md](../docs/specs/design/screens/s5-plan-stats.md#đường-học-theo-tầng-s5-tiers-2026-11-20)
- [x] Leader review mockup tầng (ảnh chặng 3, kết quả mốc chưa đạt, nhận xét Viết câu) → đã merge main d5914f4. Kiểm tra mốc bản thật dùng Chế độ thi S2 `/ielts/exam`.
- [ ] Code: xem [code-road-tiers](2026-11-20-code-road-tiers.md) (coord-run)
