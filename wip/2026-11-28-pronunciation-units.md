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
- [ ] Liệt kê chặng/bước chưa có nội dung (so DB local với spec)
- [ ] Viết nội dung + audio từng chặng; `check-pronunciation.mjs --audio` xanh
- [ ] Nghe kiểm mẫu; seed local; bỏ nhánh `unitComing` trong `path-view.tsx`
- [ ] push
## Kết quả
