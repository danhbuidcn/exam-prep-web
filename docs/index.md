# Tài liệu Exam Prep

Đọc từ trên xuống: tổng → sprint → chức năng → thiết kế.

```text
docs/
  index.md                  # file này
  specs/
    index.md                # spec tổng: sản phẩm, quyết định, kiến trúc, danh sách sprint
    design-system.md        # màu, chữ, khoảng cách, icon, thành phần dùng chung
    architecture/           # dữ liệu, AI, giọng nói, nội dung
    sprint-N/
      index.md              # mục tiêu, phạm vi, luồng tổng, DoD của sprint
      F<n>-<english-name>.md # từng chức năng: mục tiêu, logic, luồng, mô tả
      design/               # screens.md, db.md, mockups.html
  superpowers/plans/        # kế hoạch thực thi theo task; không phải tài liệu runtime
```

| Đường dẫn | Nội dung |
| --- | --- |
| [specs/index.md](specs/index.md) | Spec tổng — đọc đầu tiên |
| [specs/design-system.md](specs/design-system.md) | Design system dùng chung |
| [specs/architecture/](specs/architecture/index.md) | Kiến trúc: dữ liệu, AI, giọng nói, nội dung |
| [Sơ đồ kiến trúc](specs/architecture/exam-prep.html) | Sơ đồ tương tác: runtime hiện tại và API dự kiến |
| [specs/sprint-1/](specs/sprint-1/index.md) | S1: nền móng (khung app, đăng nhập, khảo sát đầu vào, cài đặt, XP, lớp AI, sao lưu) |
| [specs/sprint-2/](specs/sprint-2/index.md) | S2: Đọc + Nghe + đề thi thử + chế độ thi + nhật ký lỗi |
| [specs/sprint-3/](specs/sprint-3/index.md) | S3: từ vựng (SRS) + ngữ pháp + chính tả |
| [specs/sprint-4/](specs/sprint-4/index.md) | S4: Viết + Nói + chấm AI + Impromptu |
| [specs/sprint-5/](specs/sprint-5/index.md) | S5: bài kiểm tra đầu vào, dashboard, lộ trình 15 tháng, thống kê |
| [specs/sprint-6/](specs/sprint-6/index.md) | S6: shadowing, phát âm, gia sư AI, bài học, công cụ, bài mẫu |
| [specs/sprint-7/](specs/sprint-7/index.md) | S7: TOEIC |
| [specs/sprint-8/](specs/sprint-8/index.md) | S8: nạp nội dung thật |

Quy tắc:

- Tên file, thư mục: tiếng Anh kebab-case; nội dung `docs/` tiếng Việt.
- Mỗi file ghi "Thuộc: …" trỏ lên file cha.
- Gạch đầu dòng ngắn, bám mục tiêu; không lặp nội dung giữa các file.
