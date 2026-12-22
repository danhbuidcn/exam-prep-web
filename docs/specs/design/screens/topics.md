# Mockup · Hằng ngày + API key

Phân hệ `topics`: [demo](../demo/index.html#/ielts/topics) · màn [topics.js](../demo/js/screens/topics.js) · [topics.css](../demo/css/topics.css) · dữ liệu [daily-topics.js](../demo/data/daily-topics.js) (54 chủ đề thật từ `content/seed/daily-topics/`).

- `#/ielts/topics`: danh sách chủ đề, phân trang 12 mục/trang (`EP.list`), lọc theo nhóm và cấp A1/A2, ô tìm.
- `#/ielts/topics/<slug>`: màn luyện, mỗi chủ đề 6 câu: nghe, ghi âm, chấm giọng đọc. Nghe mẫu không cần key; chỉ bước chấm cần key. Kho key rỗng → khối "Thêm API key để dùng".
- `#/settings?tab=keys`: quản lý key. Tối đa 5; chọn Gemini / OpenAI / Claude / Khác (Khác bắt buộc địa chỉ `https://`); chọn model trong danh sách hoặc gõ; sau khi lưu chỉ hiện 4 ký tự cuối; nút Dùng / Xoá; đủ 5 key thì ẩn nút thêm và báo.
- `#/ielts/nokey?from=writing`: trạng thái "Chưa có key" dùng cho màn chấm bài Viết/Nói.
- Kho key mẫu: `A.store('topics')`, có sẵn 1 key; xoá hết để thấy trạng thái chưa có key.
- Menu: thêm mục "Hằng ngày" (tab thứ 2); tab "API key" trong Cài đặt.
