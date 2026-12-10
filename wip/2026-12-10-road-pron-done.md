# Lộ trình: bài Phát âm đã đạt mà bước không tích xong

### Input
Owner (ảnh Chặng 1 · Bước 2): đã làm xong "Phát âm: 1 chữ, nhiều âm" nhưng nút bước vẫn "Bắt đầu 0/3 mục".

### Plan
- [x] Tìm nguyên nhân: Lộ trình chỉ ghi xong khi mở bài từ Lộ trình (`?from=road&node=…`) và đạt; làm từ tab Phát âm thì không ghi.
- [x] Sửa: Lộ trình tự coi mục Phát âm là xong nếu bước Phát âm đó đã đạt (`pronunciation_progress.passed_at`), như cách đang làm với thi mốc / thi chặng.
- [x] Test `road-flow.test.ts` (đỏ → xanh), tsc core/api/web sạch.
- [ ] Commit, push, deploy web.

### Kết quả
- Sửa ở `road-days.ts` (`loadDays`) + `passedPronSteps()` trong repo Lộ trình.
