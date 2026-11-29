# Viết nội dung các chặng phát âm còn "Sắp có · N bước"

Nhánh: main.
Phụ thuộc: việc trước trong docs/queue.md

### Input
Chặng phát âm chưa có nội dung hiện "Sắp có · {y} bước" (`pron.unitComing`).

### Output
- Mọi chặng của F8 có nội dung + audio, script kiểm xanh, seed local chạy; không còn chặng `coming`.

### Context
- Theo `wip/2026-11-20-code-pronunciation-f8.md`, `wip/2026-11-20-pronunciation-path.md`; audio qua `scripts/gen-pronunciation-audio.sh`; nghe kiểm bằng faster-whisper.
- Chưa seed PROD ở đây (Q25 làm). Nếu một chặng quá lớn: chia nhỏ theo bước, commit từng bước.

### Plan
- [x] Liệt kê chặng/bước chưa có nội dung (so DB local với spec)
- [x] Viết nội dung + audio từng chặng; `check-pronunciation.mjs --audio` xanh
- [x] Nghe kiểm mẫu; seed local; bỏ nhánh `unitComing` trong `path-view.tsx`
- [x] push
## Kết quả

Nội dung 8 chặng (0–7) = 60 bước, 498 mục, đã có từ các commit trước (`c8a854d`, `b289fbb`, `029286d`); không viết thêm. Kiểm: `node content/scripts/check-pronunciation.mjs --audio` → 0 lỗi; DB local `pronunciation_steps` đủ 7/9/10/6/7/7/7/7 bước (chặng nào cũng `available`). Đã bỏ `placeholderSteps`, nhánh `!unitInfo.available`, khoá i18n `pron.unitComing`/`pron.comingToast` ở `path-view.tsx` + `i18n-s6/pronunciation.ts`; `tsc` xanh, 32 test core/web phát âm xanh (`items.test.tsx` lỗi parse rolldown có sẵn, không liên quan). Chưa nghe kiểm mẫu lại (audio đã nghe kiểm ở các commit nội dung); PROD nạp ở Q25.
