# Từ vựng: Gốc từ thấy ngay + Gia sư AI giống mockup (Q36e)

Trạng thái: 🔄 worker `ep-q36e` (account miichi), worktree `.worktrees/q36e`

### Input
Tách từ Q36b ([ui-ux-pass](2026-12-07-ui-ux-pass.md), mục 5 và 6), owner 2026-12-07:
- **Gốc từ**: "giao diện thiếu từ theo gốc từ, để ở đâu?". Danh sách gốc chỉ mở khi chọn ô lọc Loại = "Gốc từ" trong tab Nhóm từ (`components/vocab/groups-tab.tsx`, `root-overview.tsx`). Gốc từ là kiểu nhóm chính (decisions 2026-11-18). Việc #1 của "Hôm nay" trong Từ vựng là "Chưa có từ đến hạn" vẫn hiện thành việc.
- **Gia sư AI** (`/ielts/tutor`, 1920 px): khung chat kéo hết chiều ngang, tin người dùng dạt sát mép phải; câu trả lời còn Markdown thô (`>`, `*"..."*`); thẻ "Bài học · Mở trang này" không nói bài nào. Giao diện thật phải giống mockup. Có nút thu gọn / phóng to khung chat.

### Output
- Từ vựng: tab riêng "Gốc từ" cạnh Nhóm từ (hoặc lối vào nổi bật đầu tab Nhóm từ, theo mockup); thẻ nhóm hiện gốc của nó nếu có; khối Hôm nay không tính "Chưa có từ đến hạn" là việc.
- Gia sư AI: cột chat ~720–880 px ở giữa như mockup; Markdown hiển thị đúng (trích dẫn, nghiêng, đậm, danh sách); thẻ gợi ý nêu tên bài; nút thu gọn / phóng to (mặc định cột vừa, phóng to = hết vùng nội dung, nhớ bằng localStorage).
- e2e + ảnh 390 / 1440 / 1920 × sáng / tối; deploy PROD.

### Context
- Quy trình: mockup bấm được (`docs/specs/design/demo/`) + spec → code. Chữ hiển thị chỉ trong i18n. Skill `ui-ux-pro-max`.
- Chạy song song với Q36b (cùng repo): làm trong worktree riêng, không đụng sidebar/Tôi/Ngữ pháp/Nói ngay/Phát âm.

### Plan
- [ ] Mockup + spec: tab Gốc từ, Hôm nay không có việc rỗng, Gia sư cột giữa + thu gọn/phóng to.
- [ ] Code Từ vựng (Gốc từ, thẻ nhóm, Hôm nay) + test.
- [ ] Code Gia sư (độ rộng, Markdown, thẻ gợi ý, thu gọn/phóng to) + test.
- [ ] e2e + ảnh 3 cỡ × sáng/tối; gộp vào main; deploy PROD từ worktree sạch; ghi Kết quả.

### Kết quả
- (chưa có)
