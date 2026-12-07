# Màn học: căn đều, nghe lại, nhập lại khi sai, giữ trạng thái (Q36c)

Trạng thái: ⏳ trong hàng đợi (Q36c)

### Input
Owner xem PROD 2026-12-07 (bài nhóm từ `/ielts/vocab/group/a2-family-wedding-and-marriage`, 1920 px). Tách từ [ui-ux-pass](2026-12-07-ui-ux-pass.md) (Q36b) để chạy song song.

7. **Bài học nhóm từ** (`/ielts/vocab/group/<id>`, bước "Nối từ với nghĩa", 1920 px): (a) toast "Đã sang bước 11 · Quay lại" thừa vì thanh trên đã có nút "Quay lại", lại đè lên thẻ → bỏ toast này ở mọi màn học có nút Quay lại; (b) thẻ 720 px giữa màn, nửa dưới trống; (c) cột từ (ô thấp) và cột nghĩa (ô cao 2 dòng) lệch hàng nhau → khó nhìn: mỗi cặp hàng cao bằng nhau, khoảng cách dòng đều; (d) nối xong cả 7 cặp thì mọi ô xanh nhưng không thấy từ nào nối với nghĩa nào (vẫn lệch hàng) → mỗi cặp đã nối đứng cùng một hàng (hoặc có số/màu cặp); dòng "Đã nối đủ" và nút "Tiếp" cùng một hàng, không có khoảng trống thừa giữa chúng. Owner 2026-12-07: "căn khoảng cách đều, không để trống quá nhiều".
8. **Nghe và gõ lại** (bài nhóm từ, bước 15/18): chỉ có nút "Nghe". Owner 2026-12-07: **phím Ctrl để nghe lại** và **chỉnh được tốc độ nói**. Áp dụng chung cho mọi chỗ phát audio khi đang gõ/làm bài (nghe gõ lại, chép chính tả, phát âm, shadowing): Ctrl (bấm rồi nhả, không kèm phím khác) = phát lại từ đầu, không làm mất chữ đang gõ; nút tốc độ 0.5× · 0.75× · 1× · 1.25×, nhớ lựa chọn (localStorage), dùng chung một component; ghi gợi ý "Ctrl: nghe lại" cạnh nút Nghe. **Cho nhập lại khi sai** (owner 2026-12-07): sai thì ô vẫn sửa được, có nút "Thử lại" (Enter = kiểm lại), chưa lộ đáp án ở lần sai đầu (chỉ gợi ý: chữ cái đầu / số chữ, tô từ sai); lộ đáp án sau 2 lần sai hoặc khi bấm "Xem đáp án"; điểm tính theo lần đầu, vẫn đi tiếp được. Áp dụng cho mọi bài gõ/điền (nghe gõ lại, chép chính tả, điền từ, ngữ pháp).
9. **Tải lại trang mất trạng thái** (owner 2026-12-07, bài nhóm từ đang ở bước 15/18 → F5 về 1/18): giữ vị trí bước + đáp án đã làm của mọi bài nhiều bước (nhóm từ, thẻ ngữ pháp, chính tả, phát âm, ôn tập, đề thi nếu chưa có) qua tải lại và đóng/mở tab: lưu `localStorage` theo user + bài (xoá khi nộp/xong), có thể kèm `?step=` trên URL; mở lại thì vào đúng bước, "Quay lại" vẫn chạy. e2e: làm tới bước 5 → reload → vẫn bước 5 và đáp án cũ còn.

### Output
- Màn học (từ vựng, ngữ pháp, chính tả, phát âm, shadowing): không toast trùng nút Quay lại; thẻ dùng chiều rộng/cao hợp lý ở ≥ 1440, không để nửa màn trống; bài nối hai cột thẳng hàng từng dòng, cặp đã nối cùng hàng, "Đã nối đủ" + "Tiếp" cùng hàng.
- Một component audio chung: Ctrl = nghe lại, tốc độ 0.5–1.25×, nhớ lựa chọn.
- Bài gõ/điền: nhập lại khi sai, gợi ý trước, đáp án sau 2 lần sai.
- Tải lại / đóng mở tab: đúng bước, còn đáp án.

### Context
- Quy trình: mockup bấm được (`docs/specs/design/demo/`) + spec + ảnh → code. UI dùng `ui-ux-pro-max`. Chữ hiển thị chỉ trong i18n. Kiểm 390/768/1440/1920 × sáng/tối.
- Không sửa điều hướng, Luyện tập, Từ vựng (danh sách/Gốc từ), Nói ngay, Gia sư AI (Q36b đang làm); không sửa đề thi (Q37).

### Plan
- [x] Mockup + spec cho màn học chung (nối, nghe gõ, sai → thử lại, thanh audio có tốc độ) + ảnh. → [lesson-screens.md](../docs/specs/design/lesson-screens.md), mockup bước Nghe và gõ (tốc độ, Ctrl, Thử lại) + 14 ảnh.
- [x] Component audio chung (Ctrl, tốc độ) + nhập lại khi sai, dùng ở mọi bài gõ/nghe; test. → `components/take/audio.tsx` (`AudioBar`, `SpeedPicker`, `useAudioRate`, `useCtrlReplay`) + `audio.test.tsx`; dùng ở nhóm từ (Nghe và gõ, Nghe cả đoạn, mọi nút `say`), Chính tả, Phát âm, bài chat gia sư. Toast "Đã sang bước" đã xoá (`StepToast`, `justMoved`). Shadowing đã có tốc độ lưu sẵn (`shadowing:options`), phát theo vòng nên không thêm Ctrl.
- [x] Bố cục màn học (bỏ toast trùng, căn đều, bớt trống, bài nối thẳng hàng) + giữ trạng thái qua reload; e2e (reload ở bước 5). → thẻ rộng 920 px và canh giữa dọc ở ≥ 1440; bài nối mỗi cặp một hàng (cặp đã nối lên đầu, đánh số), "Đã nối đủ" + "Tiếp" cùng hàng; `components/take/saved-state.tsx` (`SavedScope`, `useSavedState`) giữ bước + đáp án của nhóm từ và thẻ ngữ pháp, xoá khi xong; `tools/step-back-e2e.mjs` mở rộng (reload, hàng thẳng, tốc độ, Ctrl, thử lại): 33/33 ok.
- [ ] Toàn bộ test + quét 4 cỡ × sáng/tối; ghi Kết quả; deploy PROD.

### Kết quả
- (chưa có)
