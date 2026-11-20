# Lộ trình phát âm: IPA → âm/chữ → 1 chữ nhiều cách đọc → đồng âm → trọng âm → âm trong câu

Trạng thái: ✅ spec + mockup xong, đã merge main; chờ owner xem; code sau release 2026-11-19

### Input
Owner (2026-11-20): lộ trình đi từ học IPA, hướng dẫn khác nhau giữa sound và letter; 1 từ nhiều cách đọc (read hiện tại – read quá khứ); 1 cách đọc nhiều từ; v.v.

### Output
- Spec [F8-pronunciation-path.md](../docs/specs/sprint-6/F8-pronunciation-path.md): 8 chặng, 13 dạng bài chấm tại máy.
- Mockup bấm được trong demo chung + `screens.md` + ảnh 3 thiết bị × sáng/tối.
- Code: sau đợt release đang chạy (2026-11-19), đi cùng S6.

### Context
- S6 F3 cũ chỉ có danh sách 42 âm + luyện 10 từ; chưa có lộ trình, chưa dạy luật âm/chữ.
- Đề xuất: Phát âm thành lộ trình riêng (giao diện giống Đường học F11), F3 thành "Bảng 44 âm" tham khảo. Đổi 42 → 44 âm (IPA Anh, khớp từ điển Cambridge/Oxford mà IELTS dùng).
- Rủi ro: TTS đọc sai từ nhiều cách đọc khi đứng một mình → sinh audio từ phiên âm.

### Plan
- [x] Spec F8 + cập nhật S6 index, F3, decisions.md
- [x] Mockup (worker): lộ trình, bài từng dạng, kết quả, bảng 44 âm; screens.md; ảnh — demo `s6-pron` 48 màn (13 dạng bài đúng + sai), 288 ảnh `s6-pron-*`, vòng bấm lộ trình → bài → kết quả → lộ trình chạy được
  - [x] Module mới `js/screens/s6-pron.js` + `css/s6-pron.css` trong demo chung: lộ trình 8 chặng, bài (thẻ luật → 13 dạng bài → kết quả)
  - [x] F3 trong `s6-practice.js`: danh sách 42 âm → Bảng 44 âm `/ielts/pronunciation/sounds` (cột cách viết), trang âm chuyển vào `/sounds/<n>`
  - [x] Đường học `road.js`: mục "Phát âm: bước tiếp theo" ở bước học tầng Tiền IELTS / Nền tảng
  - [x] Ảnh `screenshots/s6-pron-*` 3 cỡ × sáng/tối, tự xem, sửa vỡ/tràn ngang; `check-tokens.sh` — 0 tràn ngang, 0 lỗi console, check-tokens OK
  - [x] `screens/s6-practice.md` + chỗ thiếu của spec F8 — thêm điểm lần đầu, câu sai hiện lại 1 lần, Ôn tập/Kiểm tra chặng, số bước 60, thanh trên, token `pron`, link `step/next` từ Đường học; F3 route `/sounds`
- [x] Review mockup (leader xem ảnh lộ trình, bài read/red, bảng 44 âm; IPA dùng đúng ː) → merge main 4eafe33. Giữ tên chặng "Âm khác chữ" (ký tự ≠ vỡ font).
- [ ] Nội dung chặng 0–7 (worker nội dung, song song được)
- [ ] Code (sau release 2026-11-19)
