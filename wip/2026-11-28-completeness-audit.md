# Kiểm kê toàn bộ chỗ chưa hoàn thiện + chuẩn danh sách/phân trang (spec + mockup)

Nhánh: main.
Phụ thuộc: 2026-11-28-ui-fixes-chat-today.md

### Input
Owner (2026-11-28): "muốn 1 sản phẩm hoàn thiện, không hiện text 'Sắp có' → làm luôn; nhiều item mà chưa thiết kế phân trang; cải thiện UI/UX, performance". Ví dụ: danh sách ~100 thẻ Gốc từ hiển thị hết một lượt, cuối trang có khối "Sắp có · 214 gốc".

### Output
- `docs/specs/completeness.md`: bảng mọi chỗ "Sắp có"/"Coming soon"/trang trống/khối chưa làm, quyết định cho từng chỗ (làm đủ / ẩn khỏi UI), việc ứng với Q22–Q33.
- Danh sách mọi màn có danh sách dài (>20 mục) + kiểu phân trang chọn cho từng màn.
- Spec + mockup 1 component dùng chung: phân trang/"Tải thêm", ô tìm, bộ lọc, trạng thái rỗng/lỗi/đang tải; ảnh 390/1440 sáng/tối.

### Context
- Owner (2026-11-29, nhắc lại): MOCKUP SỬA TRƯỚC, UI thật làm theo đúng mockup. Mọi danh sách dài phải có **lọc, tìm kiếm, phân trang**; mockup phải chạy được 3 thứ này (bấm được, dữ liệu thật) cho từng màn trước khi Q22 viết code.
- Đã thấy bằng grep ở `apps/web/src`: i18n `comingSoon`, `ieltsSoonTab`, `examSoon`, `errWsSoon` (nhật ký lỗi Viết/Nói), `toolsMoreTitle` + `s6.tools.soonBody` (dán bài để chấm, sinh bài mẫu), `grammar.soon`, `vocab.levelSoon`, `pron.unitComing` (chặng phát âm chưa có nội dung), `grp.soon` (214 gốc từ chưa viết), `s4.soon`, shadowing "thêm audio riêng", trang `[program]/[[...slug]]` dùng `ComingSoon` cho chương trình/mục chưa làm.
- Quyết định đã chốt: phạm vi bản này là IELTS; mục của TOEIC/JLPT/HSK chưa có trang thì ẩn khỏi menu thay vì hiện "Sắp có" (ghi vào decisions). Mọi chỗ còn lại của IELTS: làm cho xong.
- Danh sách phải dựa vào quét thật (grep + mở từng màn trong demo), không chỉ danh sách trên.

### Plan
- [ ] Quét mã + i18n + demo, lập `completeness.md` đầy đủ
- [ ] Chốt kiểu phân trang cho từng danh sách dài (roots, nhóm từ, từ vựng, đề thi, lịch sử, nhật ký lỗi, thông báo…), ghi lý do (server-side vs tải thêm)
- [ ] Spec + mockup component danh sách dùng chung; `mockup-shots`, `check-shell.mjs`, `check-tokens.sh`, `check-docs-links` xanh
- [ ] Ghi `docs/decisions.md`, commit nhỏ, push
## Kết quả
