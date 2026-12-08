# Động từ bất quy tắc

Trạng thái: ✅ xong (chưa deploy)

### Input
Owner 2026-12-08: "còn nữa. thiếu các động từ bất quy tắc". Owner cùng ngày: chỉ sửa code web (không làm mockup).

### Output
- Trang `/ielts/irregular-verbs` ("Động từ bất quy tắc"): bảng ~140 động từ hay gặp (V1 – V2 – V3 – nghĩa), chia theo kiểu biến đổi (A-A-A cut, A-B-B buy, A-B-C go, A-B-A come, A-A-B beat), ô tìm, nút nghe (giọng trình duyệt), dấu ✓ cho từ đã thuộc.
- Chế độ "Luyện": 10 động từ (theo nhóm đang chọn), cho V1 + nghĩa → gõ V2 và V3; sai lần 1 → Làm lại / Xem đáp án (luật retry-wrong); tổng kết x/10; từ đúng lần đầu ghi là đã thuộc (localStorage theo user).
- Lối vào: Luyện tập (nhóm Đọc · Viết) + dải tab Ngữ pháp · Bài học · Động từ BQT.

### Context
- Dữ liệu tĩnh `content/grammar/irregular-verbs.json`, đọc qua `packages/core/src/study/irregular-verbs.ts` (kiểu + nhóm + chấm đáp án có biến thể "learnt/learned").
- Không cần DB/API mới. Chữ hiển thị trong i18n. File ≤ 200 dòng.

### Plan
- [x] `content/grammar/irregular-verbs.json` 131 động từ + `core/src/study/irregular-verbs.ts` (nhóm, chấm có biến thể, vòng ngẫu nhiên); test kiểm mọi từ đúng nhóm theo dạng của nó.
- [x] Menu: `NAV_DEFS` (`irregular-verbs`, icon Shuffle), Luyện tập nhóm Đọc · Viết, dải tab Ngữ pháp · Bài học · Động từ bất quy tắc.
- [x] Trang bảng `components/irregular-verbs/` (tìm, lọc nhóm vuốt ngang được, nghe, ✓ đã thuộc).
- [x] Luyện 10 câu: gõ V2 + V3, sai → Làm lại/Xem đáp án, cột "Vòng này"; `verb-quiz.test.tsx`.
- [x] Web 191/191, core ok, kích thước file ok; chụp 1440 + 390, không tràn ngang; commit.

### Kết quả
