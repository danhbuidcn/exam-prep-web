# Mockup toàn project (demo chung)

Một demo duy nhất, bấm được, cho cả project IELTS: [demo/index.html](demo/index.html) (mở bằng trình duyệt, không cần server). Thanh công cụ trên cùng có ô **Thiết bị** (390 / 768 / 1440 / 1920), **Màu** (sáng/tối) và **Màn** (liệt kê mọi màn theo sprint). Link: `#/<route>?d=mobile|tablet|desktop|wide&t=light|dark`. Token và quy tắc bố cục: [design-system.md](../design-system.md).

Demo chạy như app thật: nội dung là dữ liệu thật của repo, tiến độ/XP/chuỗi/ôn lặp lại do bộ máy tính, trạng thái lưu trong `localStorage` (khoá `ep-demo:*`; nút "Đặt lại dữ liệu mẫu" xoá hết).

## Cấu trúc

| File | Việc | Ai được sửa |
| --- | --- | --- |
| `demo/js/app.js` | Khung app: menu bên, thanh tab dưới, thanh XP/chuỗi, sheet "Thêm", hộp thoại, toast, bộ định tuyến | Chỉ người điều phối |
| `demo/css/base.css` | Token màu + khung app + component dùng chung | Chỉ người điều phối |
| `demo/js/ui.js` | Component trả chuỗi HTML (thẻ, chip, nút, ô nhập, seg, vòng tiến độ, band, đồng hồ, bảng số câu, tải/rỗng/lỗi, khung màn làm bài) | Chỉ người điều phối |
| `demo/js/data.js` | Dữ liệu chung: ngày hôm nay, thiết bị, menu, người dùng mẫu, bản dịch EN của menu | Chỉ người điều phối |
| `demo/js/engine.js` | Bộ máy `A.engine` (không phụ thuộc DOM): tiến độ, XP, chuỗi ngày, ôn lặp lại Leitner (hộp 1–5: 0/1/3/7/16 ngày), quy đổi band, đồng hồ, nhận xét AI giả lập. Test: `node tools/engine.test.mjs` | Chỉ người điều phối |
| `demo/js/registry.js` | `EP.register`, `EP.screens` | Không sửa |
| `demo/data/*.js` | Dữ liệu thật (`window.REAL.<name>`): `vocab`, `grammar`, `tests`, `dictation`, `writing`, `speaking`, kèm `data/audio/`. **Sinh từ `content/seed/`, không sửa tay** | Chạy tool bên dưới |
| `demo/js/screens/<module>.js` + `demo/css/<module>.css` | Màn của 1 phân hệ | Worker của phân hệ đó |

Phân hệ: `s1-account` · `s2-tests` · `s3-grammar` · `s3-vocab` · `s4-write-speak` · `s4-short-writing` · `s5-plan-stats` · `s5-tiers` · `road` (Đường học) · `s6-practice` · `s6-pron` · `kit` (xem component). Mỗi worker chỉ chạm file của mình. Cần component chung mới: ghi vào `wip/` cho người điều phối; trong lúc chờ tự viết trong CSS của phân hệ với tiền tố riêng. Bảng route → mô tả từng phân hệ: [screens/](screens/).

## Dữ liệu thật

```bash
node tools/build-demo-data.mjs vocab                  # content/seed/vocab → data/vocab.js (nhóm từ, mục từ, gốc từ, collocation)
node tools/build-demo-data-exam.mjs [tests|dictation|writing|speaking|grammar|all]   # → data/<name>.js
node tools/demo-data-check.mjs                        # mỗi file ≤ 3 MB, trường bắt buộc không rỗng, file audio có thật
```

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
- Nội dung học lấy từ `window.REAL.*` (`demo/data/`), không chép tay vào module; dữ liệu phụ của riêng màn để trong file module. Tiến độ/XP/ôn lặp lại đi qua `A.engine`. Lưu trạng thái bấm thử: `A.store('<id>').get/set`. "Đặt lại dữ liệu mẫu" xoá hết khoá `ep-demo:*`.
- Chữ hiển thị: tiếng Việt; thêm bản EN bằng `Object.assign(DATA.EN, {...})` khi màn cần.
- Chế độ English trong mockup chỉ dịch menu, Đăng nhập, Cài đặt, Tài khoản; các màn còn lại giữ tiếng Việt. Quyết định (2026-11-19, thay owner chưa trả lời): mockup giữ VI, dịch đủ toàn bộ khi code bằng `t()`; không dịch thêm ở mockup.
- Link đi tiếp: `A.go('/ielts/vocab')`; thông báo: `A.toast('Đã lưu')`; hộp thoại: `A.openDialog({ title, body, doneLabel, onDone })`. Xem `#/kit` để biết mỗi component trông thế nào.
- Màn làm bài: `A.ui.examFrame({ back, title, seg, timer, primary, q, body })`; thanh trên 1 hàng + hàng chuyển câu, đúng [design-system.md](../design-system.md) · Khung màn làm bài.
- Trạng thái đủ 3 loại cho màn có dữ liệu tải: `A.ui.loading()`, `A.ui.empty({...})`, `A.ui.error({...})`.

## Kiểm tra trước khi báo xong

```bash
tools/check-tokens.sh docs/specs/design/demo        # không có mã màu ngoài khối token
node tools/check-shell.mjs                         # khung trang thống nhất: lề, nền, font giống nhau ở mọi màn, 0 dải trống
node tools/check-doc-links.mjs                     # mọi link tương đối trong docs/**/*.md phải trỏ tới file có thật
node tools/engine.test.mjs                         # test bộ máy
node tools/demo-data-check.mjs                     # dữ liệu thật hợp lệ
node tools/mockup-screens-doc.mjs                  # bảng route trong screens/*.md khớp EP.screens (in màn thiếu/thừa); --write để sinh lại
node tools/mockup-audit.mjs                        # vùng bấm < 44 px ở 390 px
node tools/mockup-shots.mjs [--module <id>] [--only mobile|tablet|desktop|wide] [--theme light|dark]   # chụp mọi màn
```

- `mockup-shots.mjs`: mỗi màn đăng ký × cỡ × sáng/tối → `screenshots/<module>-<số>-<nhãn>-<cỡ>-<màu>.png`; báo tràn ngang + lỗi console. Mặc định chụp cả 4 cỡ; ảnh đã lưu trong repo chỉ giữ 3 cỡ (`--only mobile|tablet|desktop`) để nhẹ.
- `demo-flow-<tên>.mjs` (`account`, `day`, `dictation`, `grammar`, `plan-stats`, `practice`, `road`, `tests`, `vocab`, `write-speak`; helper chung `demo-flow-run.mjs`, `demo-flow-lib.mjs`): chạy trọn luồng bấm thật (đăng nhập → làm bài → nhận XP …), kiểm tra bằng assert và chụp ảnh `screenshots/flow-*`.
- Các tool dùng `playwright-core` (có sẵn khi đã `npm install`; thiếu thì đặt `PW_CORE=/đường/dẫn/playwright-core`), mỗi lần chạy 1 trình duyệt, không chạy song song.
