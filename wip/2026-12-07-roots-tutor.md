# Từ vựng: Gốc từ thấy ngay + Gia sư AI giống mockup (Q36e)

Trạng thái: ✅ xong, đã deploy PROD (Q36e)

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
- Chạy song song với Q36b trong cùng thư mục: chỉ `git add` file của mình, không đụng sidebar/Tôi/Ngữ pháp/Nói ngay/Phát âm.

### Plan
- [x] Mockup + spec: tab Gốc từ, Hôm nay không có việc rỗng, Gia sư cột giữa + thu gọn/phóng to.
- [x] Code Từ vựng (Gốc từ, thẻ nhóm, Hôm nay) + test.
- [x] Code Gia sư (độ rộng, Markdown, thẻ gợi ý, thu gọn/phóng to) + test.
- [x] e2e + ảnh 3 cỡ × sáng/tối; deploy PROD từ worktree sạch; ghi Kết quả.

### Kết quả
- Mockup: demo có tab Gốc từ (`?tab=roots`) + nút ⤢ Gia sư; spec s3-vocab / s6-practice cập nhật.
- Từ vựng: tab riêng "Gốc từ" (`?tab=roots`), bỏ ô lọc Loại trên tab này và bỏ lựa chọn "Gốc từ" khỏi lọc Loại của Nhóm từ; thẻ nhóm có gốc hiện "Gốc -x-"; Hôm nay không liệt kê/đếm việc "Chưa có từ đến hạn" (đếm n/1 hoặc n/2).
- Gia sư: cột ≤ 880 px ở giữa, nút phóng to/thu gọn (≥ 1024 px, nhớ bằng localStorage `s6.tutor.wide`); Markdown tự viết `lib/markdown.ts` (không thêm thư viện, có test); thẻ hành động nói rõ mở gì (`s6.tutor.actDesc.*`, thay "Mở trang này").
- Quyết định: thẻ gợi ý chỉ mang mã trang (không có id bài) nên thay chữ phụ chung bằng mô tả theo trang, không đổi định dạng `<meta>`; không thêm thư viện Markdown (ngân sách JS 250 KB).
- Kiểm: `apps/web/scripts/e2e-roots-tutor.mjs` 19 kiểm tra xanh (sáng + tối), vitest 174 xanh; ảnh 390/1440/1920 × sáng/tối ở `docs/reviews/2026-12-07-q36e-roots-tutor/`. `e2e-vocab-groups.mjs` đã lỗi thời từ trước (tìm `root-card`, `0/2 việc`), không sửa.
- Deploy PROD: sao lưu `~/backups/exam-prep-web/prod-public-2026-12-07-q36e.dump`, `deploy.sh` từ worktree sạch ở 4340379 (không migration). Vercel `exam-prep-9y30mvugs` READY, alias `exam-prep-one-phi.vercel.app`; `/login` 200, `/api/v1/app-version` 200. Chưa mở trang sau đăng nhập trên PROD.
