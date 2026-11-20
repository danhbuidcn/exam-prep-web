# Lộ trình phát âm: IPA → âm/chữ → 1 chữ nhiều cách đọc → đồng âm → trọng âm → âm trong câu

Trạng thái: 🔄 spec xong; mockup đang làm (worker ep-pron-mockup)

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
- [ ] Mockup (worker): lộ trình, bài từng dạng, kết quả, bảng 44 âm; screens.md; ảnh
- [ ] Review mockup, sửa
- [ ] Nội dung chặng 0–7 (worker nội dung, song song được)
- [ ] Code (sau release 2026-11-19)
