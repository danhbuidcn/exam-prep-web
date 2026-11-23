# Luật chung cho mọi tính năng

Spec từng tính năng không lặp lại các luật này. Chỉ ghi chỗ khác luật.

## Tốc độ

- Danh sách: phân trang hoặc tải thêm (30 mục/lần). Không tải hết một lần.
- Nội dung chung (từ, đề, bài): cache trên server theo `id + version`.
- Làm bài: tải trước, trong lúc làm không gọi mạng ([one-project.md](architecture/one-project.md)).
- Một màn không gọi cùng dữ liệu hai lần. Ghép dữ liệu bảng Cá nhân + Nội dung bằng 2 truy vấn song song.
- Chỉ lấy cột cần dùng. Chỉ mục (index) cho cột lọc/tìm.

## Dùng lại code

- Trước khi viết mới: tìm trong `web/src/components/` và `web/src/lib/`.
- Thẻ, bộ lọc, ô tìm, tab, trạng thái tải/lỗi/rỗng: mỗi loại 1 component chung.
- Logic lặp ≥ 2 nơi → đưa vào `lib/`. Ví dụ `saveWord`.

## Ngôn ngữ và chữ hiển thị

- Code (tên biến, comment, log, lỗi, commit): chỉ tiếng Anh.
- Mọi chữ hiển thị đều qua i18n (`t('key')`), không viết chữ cứng trong component.
- Server trả về key lỗi, giao diện dịch ([decisions.md](../decisions.md) 2026-11-04).
- Thêm key mới → thêm đủ cho mọi ngôn ngữ đang hỗ trợ.

## API

- AI tự sinh theo kiểu `/api/v1` đang dùng (Hono). Spec không liệt kê endpoint.
- Lỗi trả `{ code, message_key }`. Có kiểm tra quyền (RLS) cho dữ liệu người dùng.

## Trạng thái giao diện

- Mọi màn có đủ: đang tải, lỗi (nút "Thử lại"), rỗng.
- Dùng chung component trạng thái, không tự viết.

## Kiểm tra

- Mỗi tính năng có test cho logic chính. `npm run build` và test phải qua.
