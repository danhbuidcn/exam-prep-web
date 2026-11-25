# Tự review · F8 Lộ trình phát âm (code)

Ngày 2026-11-23 · nhánh `wip/code-pronunciation-f8` · ảnh: [2026-11-20-pronunciation-f8/](2026-11-20-pronunciation-f8/) (11 màn × 390/768/1440 × sáng/tối, chụp bằng `node apps/web/scripts/e2e-pron.mjs --shots …`).

## Kiểm tra

- E2E [e2e-pron.mjs](../../apps/web/scripts/e2e-pron.mjs): người mới → lộ trình (Chặng 0 · Bước 1/7, bấm bước khoá) → chi tiết bước → 3 thẻ luật → 8 câu (câu 1 sai, server chấm) → vòng "Làm lại câu sai" → kết quả 7/8 = 88% đạt, "Xong Bước 1 · Đã mở Bước 2" → lộ trình (toast, Bước 2 sáng, sổ lỗi 1 từ) → danh sách chặng → link Đường học `step/next?from=road&node=…` → Bảng 44 âm (44 dòng, tab 8 nguyên âm đôi). 6 cỡ đều xanh, 0 tràn ngang, 0 lỗi trang.
- `npm test` xanh (web thêm [items.test.tsx](../../apps/web/src/components/pronunciation/items.test.tsx)), `tsc` web/api/core sạch, `npm run lint` 0 lỗi (4 cảnh báo cũ ở `apps/mobile`).
- So ảnh với mockup 01, 03 (tối), 05, 43: bố cục, màu `--pron`, thanh đáy ✓/✗ khớp.

## Phát hiện

| Mức | Việc | Xử lý |
| --- | --- | --- |
| — | Không có Critical/Important. | — |
| Nhỏ | Ảnh lộ trình sau khi đạt chụp giữa hiệu ứng "arrive" (trễ 1,1 giây) nên nút bước mới trông xám. | E2E chờ 2 giây trước khi chụp. |
| Nhỏ | Đọc to dùng bộ ghi của S4: tự dừng sau 5 giây im lặng (spec F3 ghi 1,5 giây). | Giữ, để chung một bộ ghi. |
| Để sau | Bảng 44 âm chưa có "Đã luyện x/44", thẻ "Âm cần luyện", trang âm và trang luyện (cần dữ liệu luyện F3). | Theo plan: làm cùng F3. |
| Để sau | Máy không có whisper: câu Đọc to không tính điểm (không phạt) và chưa nghe kiểm audio từ phiên âm bằng máy. | Ghi ở wip. |
