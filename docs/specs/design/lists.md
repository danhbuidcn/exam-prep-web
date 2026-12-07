# Danh sách dài: lọc · tìm · phân trang

Chuẩn cho mọi màn có danh sách từ 21 mục trở lên (danh sách ở [completeness.md](../completeness.md#2-danh-sách-dài--20-mục)). Một component duy nhất; không màn nào tự làm kiểu riêng. Thay phần "Phân trang" và "Xem thêm" cũ trong [components.md](components.md).

Mockup bấm được, dữ liệu thật: [demo `#/kit/lists`](demo/index.html#/kit/lists) (mục lục) và `#/kit/lists/<mã>` cho từng danh sách L1–L20. Mã nguồn mockup: [demo/js/list.js](demo/js/list.js), [demo/js/screens/lists.js](demo/js/screens/lists.js), [demo/css/lists.css](demo/css/lists.css). Ảnh: [screenshots/lists-*](screenshots/).

## Bố cục

Từ trên xuống, trong khung trang của màn:

1. **Thanh công cụ** — ô tìm (rộng nhất) · các bộ lọc.
2. **Dòng kết quả** — "N kết quả" (`aria-live="polite"`) · mỗi bộ lọc đang bật là 1 chip có ✕ · nút chữ "Xoá bộ lọc" (chỉ hiện khi có bộ lọc hoặc ô tìm).
3. **Nội dung** — lưới thẻ hoặc danh sách hàng (kiểu của màn, không đổi).
4. **Chân** — thanh số trang (kiểu *Trang*) hoặc nút "Xem thêm N" + "Đang hiện a/b" (kiểu *Thêm*).

| Thành phần | Quy tắc |
| --- | --- |
| Ô tìm | Biểu tượng kính lúp bên trái, nút ✕ xoá bên phải khi có chữ. Tìm khi gõ, chờ 250 ms sau phím cuối; Enter tìm ngay. Cắt ở 60 ký tự. Không phân biệt hoa/thường và dấu tiếng Việt (gõ `thuc pham` ra "thực phẩm"). Khớp chuỗi con trên các trường ghi ở bảng từng màn. Placeholder nói rõ tìm gì: "Tìm từ hoặc nghĩa". |
| Bộ lọc | ≤ 5 giá trị và tổng nhãn ≤ 30 ký tự: nhóm nút chọn 1 (`seg`, có "Tất cả" đầu tiên). Nhiều hơn hoặc nhãn dài: ô chọn (`select`). Chọn nhiều giá trị trong cùng 1 bộ lọc: không dùng. Các bộ lọc kết hợp bằng "và". Giá trị hiện kèm số kết quả khi server trả `facets` (vd. "B1 · 412"). Giá trị 0 kết quả: mờ, không bấm. |
| Đổi lọc/tìm | Về trang 1 (hoặc 30 mục đầu), giữ vị trí cuộn ở thanh công cụ. |
| Sắp xếp | Mỗi màn 1 thứ tự cố định có ghi trong bảng (theo cấp, theo mới nhất, theo A–Z); trùng khoá thì xếp theo `id` để trang không nhảy. Không có ô sắp xếp trừ khi bảng ghi. |

## Chọn kiểu

| Kiểu | Dùng khi | Vì sao |
| --- | --- | --- |
| **Trang** (số trang) | Tập cố định, người học duyệt theo thứ tự hoặc cần nhảy tới đoạn khác; thẻ to (nhóm từ, gốc, đề, bài chính tả); cần chia sẻ link tới đúng trang. | Biết vị trí ("trang 3/9"), quay lại đúng chỗ, URL có `page`. Server cắt đúng 1 trang nên nhẹ. |
| **Thêm** ("Xem thêm N") | Danh sách quét từ trên xuống, mục nhỏ, rất dài hoặc tăng theo thời gian (thư viện 6.400 từ, từ của tôi, lỗi sai, thông báo). | Cuộn liền mạch trên điện thoại; không phải tìm nút trang. Server dùng `offset`. |

Số mục mỗi trang (mặc định `d`): thẻ lưới **12** (chia hết cho 1, 2, 3, 4 cột); hàng **10**; đề/lịch sử **10**; Thêm **30** (thông báo **20**, lưới "Xem tất cả" **24**). Ô chọn cỡ chỉ có ở kiểu Trang: `d` · `2d` · `4d`, lưu theo máy, áp cho mọi danh sách kiểu Trang; đổi cỡ → trang 1. Server giới hạn `size ≤ 100`.

## Thanh số trang

`‹ 1 2 … 7 8 9 … 24 ›` — luôn có trang đầu, trang cuối, trang hiện tại ± 1; chỗ bị cắt là "…". Trang hiện tại nền màu chính, `aria-current="page"`. ‹ tắt ở trang 1, › tắt ở trang cuối. Bên trái: "N mục". Bên phải: ô chọn cỡ. Danh sách ≤ 1 trang: ẩn thanh số trang (vẫn hiện dòng kết quả). Đổi trang: cuộn về đầu danh sách.

Điện thoại (390): rút gọn `‹  Trang 3/9  ›` (nút ≥ 44 px), ẩn "N mục" và ô chọn cỡ.

## Trạng thái

| Trạng thái | Hiện |
| --- | --- |
| Đang tải lần đầu | Thanh công cụ hiện đủ (tắt tương tác); nội dung là khung xương `d` thẻ/hàng. |
| Đang tải trang khác / đổi lọc | Giữ nguyên danh sách cũ, mờ 60%, `aria-busy="true"`; không nhảy bố cục. |
| Rỗng — chưa có dữ liệu | Màn rỗng chuẩn: biểu tượng + 1 dòng + nút làm việc đầu tiên ("Học nhóm mới"). Thanh công cụ ẩn. |
| Rỗng — lọc không ra | "Không có kết quả cho "abc"" + nút "Xoá bộ lọc". Thanh công cụ vẫn hiện. |
| Lỗi | "Không tải được danh sách" + nút "Thử lại"; thanh công cụ vẫn hiện, giữ lọc. Lỗi khi "Xem thêm": giữ các mục đã hiện, nút đổi thành "Thử lại". |

Không có chữ "Sắp có" trong bất kỳ trạng thái nào.

Ngoại lệ có lý do (Q36b): lưới có nhóm sẵn theo cấp (Ngữ pháp, 40 chủ đề) hiện **đủ mọi mục, không phân trang**, mỗi nhóm có tiêu đề; trang 12 mục trên lưới 5 cột làm hàng cuối lẻ và khó tìm. Chi tiết: [ui-ux-pass.md](ui-ux-pass.md#2-ngữ-pháp-luyện-tập).

## Hợp đồng URL + API

URL giữ trạng thái để chia sẻ/quay lại: `?q=thực phẩm&cefr=B1&topic=food&page=3&size=24`. Giá trị mặc định không ghi vào URL. Kiểu *Thêm* chỉ giữ `q` và bộ lọc (số mục đã hiện không vào URL). Trang vượt quá cuối → về trang cuối.

```
GET /api/v1/<tài nguyên>?q=&<khoá lọc>=&page=1&size=12      (kiểu Trang)
GET /api/v1/<tài nguyên>?q=&<khoá lọc>=&offset=0&limit=30   (kiểu Thêm)
→ { items: [...], total: 1030, page: 1, size: 12, facets?: { cefr: { A2: 210, B1: 412 } } }
```

- `q` trim, ≤ 60 ký tự, bỏ dấu + hạ chữ hoa ở server (cột/chỉ mục chuẩn hoá khi dữ liệu lớn).
- Khoá lọc lạ hoặc giá trị lạ → bỏ qua (không lỗi). `size`/`limit` > 100 → 100.
- Thứ tự ổn định (khoá sắp xếp + `id`).
- Trang web server-render lần đầu từ chính các tham số URL (không nhấp nháy), đổi lọc/trang đi qua điều hướng của Next.js (`router.replace`, `scroll=false`), dùng `loading.tsx` và `useTransition` để giữ danh sách cũ mờ.

## Truy cập · đáp ứng

- Ô tìm có `role="search"` ở khối công cụ, nhãn ẩn; nút số trang có `aria-label="Trang N"`; vùng kết quả `aria-live="polite"`.
- Vùng bấm ≥ 44 px ở 390; ≥ 36 px ở 768 và 1440.
- 390: ô tìm 1 hàng riêng; mọi bộ lọc thành ô chọn gốc của hệ điều hành (`select`, mở bảng chọn đáy của điện thoại), xếp 1 hàng cuộn ngang. 768/1440: ô tìm + bộ lọc cùng 1 hàng, bộ lọc ≤ 5 giá trị là nút chọn.
- Chỉ dùng token màu (`var(--…)`), không mã màu.

## Bảng từng danh sách

`Tìm trên` = trường được tìm. Kiểu/cỡ theo mục [Chọn kiểu](#chọn-kiểu). Mã L khớp [completeness.md](../completeness.md#2-danh-sách-dài--20-mục). Mockup: `#/kit/lists/<mã>`.

| Mã | Màn | Kiểu · cỡ | Tìm trên | Bộ lọc | Thứ tự |
| --- | --- | --- | --- | --- | --- |
| `groups` (L1) | Nhóm từ | Trang · 12 | tiêu đề VI/EN, từ trong nhóm | loại, CEFR, chủ đề, trạng thái (Chưa học · Đã học) | CEFR rồi thứ tự biên soạn |
| `roots` (L2) | Gốc từ | Trang · 12 | gốc, dạng khác, nghĩa | CEFR, trạng thái | CEFR rồi A–Z |
| `words` (L3) | Thư viện từ | Thêm · 30 | từ, nghĩa | CEFR, chủ đề | A–Z |
| `mine` (L4) | Từ của tôi | Thêm · 30 | từ, nghĩa | nguồn, loại | mới thêm trước |
| `colloc` (L5) | Collocations | Trang · 10 | cụm, nghĩa | chủ đề, CEFR | chủ đề rồi A–Z |
| `phrasal` (L6) | Phrasal verbs | Trang · 10 | cụm, nghĩa | loại, dùng khi viết/nói | A–Z |
| `mistakes` (L7) | Lỗi sai ngữ pháp | Thêm · 30 | câu, chủ điểm | chủ điểm | mới nhất trước |
| `grammar` (L8) | Chủ điểm ngữ pháp | Trang · 12 | tên chủ điểm VI/EN | cấp | cấp rồi thứ tự biên soạn |
| `dictation` (L9) | Chính tả | Trang · 12 | tên bài, chủ đề | cấp, chủ đề | cấp rồi số bài |
| `shadowing` (L10) | Shadowing · Xem tất cả | Thêm · 24 | tên bài | cấp, chủ đề, nguồn | mới thêm trước |
| `tests` (L11) | Đề thi thử | Trang · 12 | tên đề, series | kỹ năng, series | series rồi số đề |
| `history` (L12) | Lịch sử làm bài | Trang · 10 | tên đề | chế độ, kỹ năng | mới nhất trước |
| `writing` (L13) | Viết · đề | Trang · 12 | đề bài | dạng, chủ đề | dạng rồi số đề |
| `speaking` (L14) | Nói · đề | Trang · 12 | chủ đề, câu hỏi | part, chủ đề | part rồi số đề |
| `feedback` (L15) | Nhận xét Viết/Nói | Trang · 10 | tên đề | kỹ năng | mới nhất trước |
| `errors` (L16) | Nhật ký lỗi | Trang · 10 | lỗi, câu gốc | kỹ năng, loại lỗi | mới nhất trước |
| `samples` (L17) | Mẫu bài | Trang · 12 | tên, đề | kỹ năng, dạng | mới thêm trước |
| `notifications` (L18) | Thông báo | Thêm · 20 | tiêu đề, nội dung | chưa đọc | mới nhất trước |
| `sounds` (L20) | Bảng 44 âm | Không phân trang (44 ≤ 48) | âm IPA, từ ví dụ | họ âm | thứ tự bảng |

Màn không đổi (L19, L21, L22 trong completeness): dưới 21 mục hoặc đã chia theo chặng.
