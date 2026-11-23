# Mockup toàn project (demo chung)

Một demo bấm được cho cả project IELTS: [demo/index.html](demo/index.html) (mở bằng trình duyệt, không cần server). Thanh công cụ trên cùng có ô **Thiết bị** (390 / 768 / 1440 / 1920), **Màu** (sáng/tối) và **Màn** (liệt kê mọi màn theo sprint). Link: `#/<route>?d=mobile|tablet|desktop|wide&t=light|dark`. Token và quy tắc bố cục: [design-system.md](../design-system.md).

## Cấu trúc

| File | Việc | Ai được sửa |
| --- | --- | --- |
| `demo/js/app.js` | Khung app: menu bên, thanh tab dưới, thanh XP/chuỗi, sheet "Thêm", hộp thoại, toast, bộ định tuyến | Chỉ người điều phối |
| `demo/css/base.css` | Token màu + khung app + component dùng chung | Chỉ người điều phối |
| `demo/js/ui.js` | Component trả chuỗi HTML: thẻ, chip, nút, ô nhập, seg, thẻ chọn, vòng tiến độ, band, đồng hồ, bảng số câu, tải/rỗng/lỗi, **khung màn làm bài** | Chỉ người điều phối |
| `demo/js/data.js` | Dữ liệu mẫu chung: ngày hôm nay, thiết bị, menu, người dùng mẫu, bản dịch EN của menu | Chỉ người điều phối |
| `demo/js/registry.js` | `EP.register`, `EP.screens` | Không sửa |
| `demo/js/screens/<module>.js` + `demo/css/<module>.css` | Màn của 1 phân hệ | Worker của phân hệ đó |

Phân hệ: `s1-account` · `s2-tests` · `s3-grammar` · `s3-vocab` · `s4-write-speak` · `s5-plan-stats` · `road` (Đường học, S5) · `s6-practice` · `kit` (xem component). Mỗi worker chỉ chạm file của mình → chạy song song không đụng nhau. Cần component chung mới: ghi vào `wip/` cho người điều phối, trong lúc chờ tự viết trong CSS của phân hệ với tiền tố riêng.

## Luật đăng ký

Mỗi file `js/screens/<module>.js` gọi `EP.register` đúng 1 lần:

```js
EP.register({
  id: 's3-vocab', prefix: 's3v',            // prefix = tiền tố của data-act (mặc định = id)
  sprint: 'S3', title: 'Từ vựng',           // nhóm trong ô "Màn"
  screens: [['#/ielts/vocab', 'Danh sách nhóm từ'], ['#/ielts/vocab/review?kind=new', 'Học từ mới']],
  route: function (p, q, A) {               // p = các đoạn path, q = query; trả null nếu không phải route của mình
    if (p[0] !== 'ielts' || p[1] !== 'vocab') return null;
    return { active: 'vocab', html: '<div class="page">…</div>' };   // trong khung app
    // hoặc { full: true, html: A.ui.examFrame({...}) }                 // toàn màn hình (màn làm bài)
    // hoặc { redirect: '/ielts/vocab' } · { active, sub: true, html } cho màn phụ (Cài đặt, Tài khoản)
  },
  act: function (name, el, A) {},           // nhận data-act="s3v:<name>"
  overlay: function (A) { return ''; },     // HTML đè lên khung (sheet riêng của phân hệ)
  after: function (A) {},                   // chạy sau mỗi lần vẽ (cuộn, focus, toast)
  reset: function () {}                     // "Đặt lại dữ liệu mẫu"
});
```

- Chỉ nhận route của mình; route đầu tiên trả khác `null` thắng. Không trả `null` cho route của phân hệ khác.
- Mọi class CSS riêng bắt đầu bằng tiền tố phân hệ (`.s3v-…`), nằm trong `css/<module>.css`; chỉ dùng `var(--…)`, không viết mã màu.
- Dữ liệu mẫu riêng để trong file module. Lưu trạng thái bấm thử: `A.store('<id>').get/set`. "Đặt lại dữ liệu mẫu" xoá hết khoá `ep-demo:*`.
- Chữ hiển thị: tiếng Việt; thêm bản EN bằng `Object.assign(DATA.EN, {...})` khi màn cần.
- Chế độ English trong mockup chỉ dịch menu, Đăng nhập, Cài đặt, Tài khoản; các màn còn lại giữ tiếng Việt. Quyết định (2026-11-19, thay owner chưa trả lời): mockup giữ VI, dịch đủ toàn bộ khi code bằng `t()`; không dịch thêm ở mockup.
- Link đi tiếp: `A.go('/ielts/vocab')`; thông báo: `A.toast('Đã lưu')`; hộp thoại: `A.openDialog({ title, body, doneLabel, onDone })`. Xem `#/kit` để biết mỗi component trông thế nào.
- Màn làm bài: `A.ui.examFrame({ back, title, seg, timer, primary, q, body })`; thanh trên 1 hàng + hàng chuyển câu, đúng [design-system.md](../design-system.md) · Khung màn làm bài.
- Trạng thái đủ 3 loại cho màn có dữ liệu tải: `A.ui.loading()`, `A.ui.empty({...})`, `A.ui.error({...})`.

## Kiểm tra trước khi báo xong

```bash
tools/check-tokens.sh docs/specs/design/demo        # không có mã màu ngoài khối token
node tools/check-shell.mjs                         # khung trang thống nhất: lề, nền, font giống nhau ở mọi màn, 0 dải trống
node tools/check-doc-links.mjs                    # mọi link tương đối trong docs/**/*.md phải trỏ tới file có thật
node tools/mockup-shots.mjs --module <id>           # ảnh 3 cỡ × sáng/tối vào docs/specs/design/screenshots/, báo tràn ngang + lỗi console
```

`mockup-shots.mjs` cần `playwright-core` (có sẵn khi đã `npm install`; thiếu thì đặt `PW_CORE=/đường/dẫn/playwright-core`). Mỗi màn trong `screens` của module được chụp; đặt tên nhãn ngắn, có số thứ tự.
