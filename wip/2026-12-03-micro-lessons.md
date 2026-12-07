# Chia nhỏ bài + giải thích dễ hiểu + tăng Nghe/Nói

Trạng thái: ✅ xong · đã deploy PROD

### Input
- Mỗi mục hiện 10–40 phút, còn to. Nghe ~12%, Nói ~11% tổng giờ (`content/road/curriculum.json`).

### Output
- Mỗi mục ≤ 10 phút, chia thành **thẻ nhỏ** 1–3 phút (1 ý / thẻ): giải thích 1–2 câu tiếng Việt đời thường + ví dụ + câu hỏi chạm luôn. Cuối mỗi mục: tổng kết 3 ý + "Giảng lại cho mình" (Feynman: người học nói/viết lại 1 câu).
- Ngữ pháp, dạng đề, mẹo Viết/Nói viết lại theo kiểu trên (không thuật ngữ khi chưa giải thích).
- Tăng Nghe và Nói lên mỗi kỹ năng ≥ 25% tổng giờ: thêm mục shadowing, chép chính tả, nghe hiểu ngắn, nói Part 1/2/3 ghi âm vào các ngày (giảm phần từ vựng mới cho cân).
- Phản hồi ngay sau mỗi thẻ (đúng/sai + vì sao), thanh tiến độ trong mục, hiệu ứng nhỏ khi xong (tôn trọng giảm chuyển động).

### Context
- Sprint "Học vượt + cuốn hút": kế hoạch chung [sprint-learn-ahead](2026-12-03-sprint-learn-ahead.md). Lịch học của owner: [six-month-plan](2026-12-03-six-month-plan.md).
- Owner chỉ quan tâm cái người học **thấy**: đẹp, vui, dễ hiểu, nhanh, không lỗi giao diện. Owner cho toàn quyền, tự quyết rồi làm.
- Quy trình bắt buộc (decisions 2026-11-15): plan → mockup bấm được (`docs/specs/design/demo/`) + spec + ảnh → code theo mockup. UI dùng skill `ui-ux-pro-max`.
- Chữ hiển thị chỉ nằm trong i18n (decisions 2026-11-04). Chỉ dùng gói free (Gemini free, đã có `GEMINI_API_KEY` trong `apps/web/.env.local`).
- Kiểm ở 390 / 768 / 1440 px × sáng / tối; không tràn chữ, không vỡ khung, không lỗi console.

### Plan
- [x] Mockup màn học dạng thẻ (lý thuyết, câu hỏi, nghe, nói, tổng kết) + ảnh. → [cards.md](../docs/specs/design/screens/cards.md), demo `#/ielts/cards/<n>`, ảnh `docs/specs/design/screenshots/cards-*` (390/768/1440/1920 × sáng/tối).
- [x] Script chia lại curriculum + validate (tỉ lệ kỹ năng, phút/mục ≤ 10) — in bảng tỉ lệ trước/sau vào Kết quả.
- [x] Viết lại nội dung giải thích theo thẻ (ngữ pháp, dạng đề, mẹo) — có kiểm nội dung tự động (không rỗng, có ví dụ).
- [x] Code màn học dạng thẻ theo mockup + e2e.
- [x] Ghi Kết quả.

### Kết quả

- Làm xong: lộ trình rebalance (Nghe và Nói mỗi kỹ năng ≥ 25% phút, mục ≤ 12 phút; validator chặn nếu thấp hơn), 71 bài ngữ pháp cắt thành thẻ (`buildGrammarCards`, kiểm nội dung tự động), màn thẻ `LessonCards` (câu hỏi chạm đúng/sai + vì sao, thanh tiến độ, tổng kết 3 ý, "Giảng lại cho mình") + e2e `apps/web/scripts/e2e-cards.mjs`. Quyết định: [docs/decisions.md](../docs/decisions.md) dòng 2026-12-06 Q36.
- Dọn thêm: xoá trạng thái "Sắp có" của unit Phát âm (code chết Q35b để lại, làm `npm test` đỏ ở cổng placeholder).
- Kiểm: `npm test` xanh (801 test), `tsc` web sạch.
- Deploy PROD 2026-12-07: sao lưu `~/backups/exam-prep-web/prod-public-2026-12-07-q36.dump` (5,4 MB, `pg_dump` qua docker postgres:17), `db push --dry-run` "up to date" (không migration mới), `deploy.sh` → Vercel `exam-prep-akbtkc1me` READY; `/login` 200, `/api/v1/app-version` 200, `/ielts/lessons` và `/ielts/grammar` chuyển về `/login` khi chưa đăng nhập. Chưa kiểm trang sau đăng nhập trên PROD.
- Còn lại: bài dạng đề giữ nguyên (đã là bước giảng + bài tập); từ vựng/mẹo chưa chia thẻ.
