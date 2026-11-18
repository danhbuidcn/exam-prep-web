# Review mockup toàn project (IELTS) — 2026-11-18

Nhánh `mockup/full`, demo chung [docs/specs/design/demo](../specs/design/demo/index.html). Chỉ review, **không sửa mockup**. Việc sửa: [wip/2026-11-18-mockup-review-fixes.md](../../wip/2026-11-18-mockup-review-fixes.md).

## Cách review

| Việc | Kết quả |
| --- | --- |
| Chụp lại toàn bộ (`node tools/mockup-shots.mjs`) | 411 màn × 3 cỡ × sáng/tối = 2466 ảnh · 0 tràn ngang · 0 lỗi console |
| `tools/check-tokens.sh docs/specs/design/demo` | OK (không mã màu ngoài token) |
| Quét tự động 411 màn × 3 cỡ (sáng): chữ lộ kỹ thuật, chữ bị cắt, nút nhỏ, link chết, lỗi JS | 0 link chết, 0 lỗi JS; kết quả nằm trong các mục bên dưới |
| Bấm thử bằng playwright | mọi loại nút (701 cặp hành động · nhãn), từng nút "Bắt đầu" của Đường học, hộp thoại thoát, đăng xuất, đổi ngôn ngữ EN |
| Xem ảnh | ảnh ghép toàn bộ phân hệ ở điện thoại (sáng); máy tính (sáng) của Đường học, S5, Từ vựng; tablet tối của Từ vựng, S2. Ảnh tối còn lại chỉ được quét tự động, chưa xem từng ảnh |

Ảnh chụp đủ 2466 không commit (nặng); chụp lại bằng lệnh trên. Ảnh bằng chứng của review: thư mục [2026-11-18-full-mockup-review/](2026-11-18-full-mockup-review/).

**Kết luận ngắn:** từng phân hệ làm chắc (không vỡ, không tràn ngang, đủ trạng thái trống/lỗi/tải, nút/thẻ cùng kiểu). Lỗi nằm ở **chỗ nối giữa các phân hệ** và vài chỗ chạy dở. Có **2 Critical**, **9 Major**, **9 Minor**.

## Trạng thái sửa (2026-11-19)

Việc sửa: [wip/2026-11-18-mockup-review-fixes.md](../../wip/2026-11-18-mockup-review-fixes.md). ✅ = đã sửa · ⏳ = để lại (có lý do).

| # | Trạng thái | Cách đã xử lý |
| --- | --- | --- |
| C1 | ✅ | S2: `from=road` → Thoát = `r:exit`; nộp bài → kết quả S2 có nút "Về Lộ trình" (`r:finish`, đánh dấu mục xong). Đọc, Nghe, Kiểm tra chặng đều vào đề thật |
| C2 | ✅ | S4 `sp-leave` gọi `A.go('/ielts/speaking')`; bấm Thoát rời được bài Nói |
| M1 | ✅ | S3 bỏ `if (q.node) return null`: Ngữ pháp, Chính tả, Ôn ngữ pháp từ Đường học vào màn thật, Thoát/Xong quay về đường. Bỏ dòng "Demo:" ở `road.js`. 9/9 loại mục vào màn thật (màn rút gọn của road chỉ còn là dự phòng) |
| M2 | ✅ | `app:logout` → `go('/login')` |
| M3 | ✅ | "Chưa có trong demo" → "Sắp có"; bỏ dòng "Demo:"; bỏ link "Mô phỏng: bị từ chối" (màn micro bị chặn vẫn mở được qua `?mic=denied`) |
| M4 | ✅ | `ui.skillTabs()` dùng chung, nhãn Đọc · Nghe · Viết · Nói ở S2 và S4 |
| M5 | ✅ | Điện thoại: `.btn.sm`, tab, `.qn`, chip lọc, nút lnk, ô từ Shadowing (40px, vì là chữ trong đoạn) ≥ 44px/40px; công tắc có vùng bấm mở rộng. Quét 411 màn × 390px: chỉ còn ô từ Shadowing (40px) và liên kết chữ nằm trong dòng |
| M6 | ⏳ | Ghi vào cuối [F1](../specs/sprint-3/F1-vocab-page.md) và [F3](../specs/sprint-3/F3-srs-session.md): các phần chưa vẽ lại là việc của bước code; 2 thẻ A2 ghi "Sắp có". Chờ owner chốt 4 tab của F1 |
| M7 | ⏳ | Chọn phương án (a): mockup giữ VI, dịch đủ khi code (ghi ở [README](../specs/design/README.md)); không dịch thêm ở mockup. Owner đổi ý sang (b) thì ẩn công tắc EN |
| M8 | ✅ | `.ex-top` giữ 1 hàng ≥ 768px; dải Part/Passage cuộn ngang, Nộp bài và đồng hồ không xuống hàng |
| M9 | ✅ | S4: "Cần trợ giúp?" ở màn Viết, "Hỏi gia sư" ở kết quả Viết/Nói (`EP.tutorOpen`). Đồng thời sửa `EP.tutorOpen` (gọi nhầm tên hành động `tutor-open`, nút "Hỏi Gia sư AI" của S2 trước đó cũng không mở) |
| m1 | ✅ | `app.js` gắn lớp `dup` cho h1 trùng tên hàng ‹ → ẩn dưới 1024 |
| m2 | ✅ | Chi tiết mục trong thẻ bước cho xuống dòng (bỏ cắt "…") |
| m3 | ✅ | `.un` → `.road-un` (cả `-c`, `-bub`, `-cap`) |
| m4 | ✅ | "Học 10 từ mới" → "Học nhóm từ" (road, S5) |
| m5 | ✅ một phần | Thêm token `--page-max`, `--page-narrow`, `--h1-size/-line/-weight`; trang, tiêu đề S1 pháp lý, Từ vựng, S4 dùng chung. ⏳ Khoảng đệm đầu thẻ (14/16/20/24) chưa gom: để bước code, khi có component thẻ chung |
| m6 | ✅ | S1 thêm màn 51 "Toast huy hiệu" và 52 "Toast lên cấp" (`?s1t=badge|level`) |
| m7 | ✅ | `exam` thêm vào mục phụ của Đề thi thử; design-system ghi đúng thứ tự tab (Lộ trình · Tổng quan · …) |
| m8 | ✅ | `openDialog` focus ô nhập đầu hoặc nút chính, không focus Huỷ; `.bsheet:focus` không viền |
| m9 | ✅ | Dải chip/tab cuộn ngang mờ dần mép còn nội dung (class `fade-l`/`fade-r` do `app.js` bật khi còn nội dung ẩn) |

## Critical

| # | Màn (module · nhãn) | Ảnh | Lỗi | Cách sửa |
| --- | --- | --- | --- | --- |
| C1 | `road` 11/11b · Đọc, Nghe, **Kiểm tra chặng** mở từ Đường học (`#/ielts/listening/cam15-t3?parts=3&from=road&node=…`) | [road-17](2026-11-18-full-mockup-review/road-17-ket-qua-ve-lo-trinh-desktop-light.png) (nhãn "Kết quả → Về Lộ trình" nhưng vẫn là màn làm bài) | Route `reading/` `listening/` của S2 bắt trước road (S2 đăng ký sớm hơn) và không biết `from=road`. Kết quả: nút **Thoát → Đề thi thử** (không về Đường học), **Hoàn thành → kết quả của S2**, mục không được đánh dấu xong, không có "Về Lộ trình". Đã bấm thử: 3/9 loại mục của Đường học (Nghe, Đọc, Kiểm tra chặng) hỏng vòng "bấm nút sáng → làm → tự quay về" (decisions 2026-11-15) | S2: khi `q.from==='road'` truyền `back:{href:'#/ielts/plan', act:'r:exit'}` và nộp bài gọi `r:submit` → `r:finish` (như `vocab` đã làm). Cách rẻ hơn: S2 trả `null` khi `from=road` để dùng màn rút gọn của road (nhưng mất đề thật, xem M1) |
| C2 | `s4-write-speak` 38 · Thoát · Tiếp tục (`#/ielts/speaking/<id>?exit=1`) | [s4-38](2026-11-18-full-mockup-review/s4-38-thoat-giua-chung-desktop-light.png) | Bấm **Thoát** trong hộp "Thoát giữa chừng?" không làm gì: `s4:sp-leave` chỉ gán `u.sp = null; return;` — không vẽ lại, không chuyển màn. Màn Nói là toàn màn hình (không có menu) và nút "Danh sách" cũng mở đúng hộp này → **không thoát được bài Nói**. Đã bấm thử: hộp vẫn mở, hash không đổi | `sp-leave`: `u.sp = null; return A.go('/ielts/speaking');` (hoặc `q.from==='road'` → `/ielts/plan`) |

## Major

| # | Màn | Ảnh | Lỗi | Cách sửa |
| --- | --- | --- | --- | --- |
| M1 | `road` · Ngữ pháp, Chính tả, Ôn ngữ pháp mở từ Đường học (`…/grammar/present-perfect/2/practice?from=road`, `dictation/d14`, `grammar/check/run`) | — (xem `road-16`: cùng khung rút gọn) | S3 trả `null` khi có `?node=`, nên Đường học vẽ **màn rút gọn của chính nó** (thẻ giả, có dòng "Demo: màn làm bài rút gọn…") thay vì màn thật của S3. Cùng với C1: chỉ Từ vựng và Kiểm tra đầu vào vào màn thật (2/9 loại mục); owner ghi "bấm nút sáng là vào đúng bài" | S3 grammar: cho `from=road` đi vào màn thật (dùng `r:exit`/`r:finish` như S3 vocab), bỏ `road.take` cho các loại có màn thật |
| M2 | khung · Đăng xuất (menu tài khoản, sheet "Thêm") | — | `app:logout` chỉ hiện toast "Demo không có đăng nhập thật · Màn đăng nhập do phân hệ Tài khoản (S1) làm." — chữ nội bộ, không quay về màn Đăng nhập dù S1 đã có `#/login` | `app.js`: `go('/login')` (người điều phối sở hữu `app.js`) |
| M3 | chữ nội bộ người học thấy | — | "Chưa có trong demo" (chip trên 2 thẻ nhóm A2 trong `s3-vocab` 1, và toast "Chưa có mục từ trong demo"); "Demo: màn làm bài rút gọn…" (road, `rtk-demo`); link "Mô phỏng: bị từ chối" ở màn xin quyền micro của Nói (`s4-write-speak.js`) | Đổi thành "Sắp có" (chip `soon`/`na`), bỏ dòng "Demo:", đặt link mô phỏng sau tham số `?mic=denied` thay vì link nhìn thấy được |
| M4 | `s2-tests` 1–2 so với `s4-write-speak` 1–5 · thanh tab kỹ năng của **Đề thi thử** | [s2-01](2026-11-18-full-mockup-review/s2-01-de-thi-thu-tablet-light.png) · [s4-01](2026-11-18-full-mockup-review/s4-01-de-thi-thu-viet-tablet-light.png) | Cùng một thanh tab nhưng đổi tab thì nhãn đổi: S2 "Reading · Listening · Writing · Speaking", S4 "Đọc · Nghe · Viết · Nói". Trang tiêu đề, nút, khoảng cách khác nhau (S2 có chip nguồn đề, S4 có chip Academic/General) | Chốt 1 bộ nhãn (đề xuất "Đọc · Nghe · Viết · Nói" như Đường học và S5), dùng chung 1 hàm vẽ thanh tab trong `kit`/`ui.js` |
| M5 | mọi phân hệ · điện thoại | [s6-41](2026-11-18-full-mockup-review/s6-41-gia-su-mobile-light.png) (ví dụ) | Vùng bấm < 44px (design-system: "Vùng bấm ≥ 44px"): `.seg button`, chip lọc, nút Part 1/2/3 cao 32px; ô từ của Shadowing cao 28px. 161/411 màn ở 390px có ít nhất 1 điều khiển thấp hơn 36px (S6 47, S4 43, S2 37, S3 17, S5 6, S1 4, road 2) | `base.css`: `.seg button`, `.segb` `min-height:44px` dưới 768px (đệm trong, không đổi chữ); chip lọc thêm đệm dọc; riêng ô từ Shadowing cho phép 36 + khoảng cách vì là chữ trong đoạn |
| M6 | `s3-vocab` · thiếu so với S3 F1–F3 (owner đã yêu cầu màn Từ vựng) | [s3-vocab-01](2026-11-18-full-mockup-review/s3-vocab-01-nhom-tu-tablet-light.png) | Phần mới (nhóm từ, giải thích vì sao, gốc -pend-) đủ và tốt, nhưng chưa vẽ lại: tab Bộ từ · Collocations · Phrasal verbs · Ý tưởng của F1, màn Thêm từ (nhập, tải file), 3 kiểu ôn Thẻ lật · Gõ từ · Đặt câu (còn ở demo cũ `sprint-3/design/demo`); chỉ 6/10 nhóm chơi được, 2 thẻ A2 ghi "Chưa có trong demo" | Bổ sung hoặc ghi rõ trong F1/F3 là để bước code; owner chốt 4 tab của F1 (xem mục Từ vựng) |
| M7 | mọi phân hệ · đổi sang **English** (Cài đặt → Giao diện) | — | Chỉ menu được dịch. Với 6 màn đầu mỗi phân hệ: S2 66/370 đoạn chữ vẫn tiếng Việt, S3 grammar 69/297, S3 vocab 118/511 (nghĩa tiếng Việt là đúng, nhưng tiêu đề, nút vẫn tiếng Việt), S4 78/394, S5 51/228, road 71/420, S6 38/365. Trang đăng nhập, Cài đặt, Tài khoản có EN; khảo sát và văn bản pháp lý chưa (S1 tự ghi) | Owner chốt: (a) dịch đủ khi code, mockup giữ VI; hoặc (b) tạm bỏ công tắc EN khỏi mockup để khỏi nhìn thấy nửa Anh nửa Việt |
| M8 | `s2-tests` · làm Đọc/Nghe ở **768px** | [s2-17](2026-11-18-full-mockup-review/s2-17-listening-tablet-light.png) | Thanh trên của khung làm bài (`examFrame`) quá dài: nút **Nộp bài xuống hàng 2** lệch trái, không cùng hàng với tên đề/đồng hồ (Listening 4 Part + đồng hồ; Reading tab Passage dài). S2 đã tự ghi | `ui.js`/`base.css`: `.ex-top` cho dải Part/Passage cuộn ngang (`min-width:0; overflow-x:auto; flex:1`) và giữ Nộp bài/đồng hồ không xuống hàng |
| M9 | `s4-write-speak` · Viết, kết quả Viết, kết quả Nói | — | Thiếu nút gia sư theo S6 F4: "Cần trợ giúp?" ở màn Viết, "Hỏi gia sư" ở kết quả Nói/Viết (S2 đã có nút ở kết quả Đọc/Nghe và gọi `EP.tutorOpen('result')`) | S4: thêm 2 nút gọi `EP.tutorOpen('write')`/`('speak')`; ẩn trong Chế độ thi |

## Minor

| # | Màn | Lỗi | Cách sửa |
| --- | --- | --- | --- |
| m1 | `s6-practice` Gia sư (9 màn), `s5` Thông báo (4 màn) trên điện thoại | Tên màn hiện 2 lần: hàng `‹ Gia sư AI` rồi h1 "Gia sư AI" ngay dưới (design-system: ẩn h1 trùng) | Ẩn h1 khi có `subhead` cùng chữ |
| m2 | `road` 5c · thẻ bước người mới (điện thoại) | Dòng chi tiết "10 phút · Đọc + Nghe · tự đổi độ khó" bị cắt | Cho xuống dòng hoặc rút gọn chữ |
| m3 | `road.css` `.un` (nút chặng, `position:absolute`) | Lớp không tiền tố đã từng đụng S5 (`.s5-nt.un`); còn nguy cơ với phân hệ khác | Đổi `.road-un` |
| m4 | Chữ nút "Học 10 từ mới" của Đường học (`K.vocab_new` trong road.js) | Nút giờ mở phiên **nhóm từ**, chữ vẫn là "10 từ" | Đổi "Học nhóm từ" |
| m5 | Cỡ chữ tiêu đề trang lệch: h1 24/600 ở hầu hết; 28/700 ở Đường học, 5 màn Từ vựng, 2 màn S1; 22px ở 2 màn S4. Khoảng đệm đầu thẻ 14/16/20/24px tuỳ phân hệ. Độ rộng trang: S5 680/1180, S6 880/1180, còn lại không giới hạn → chuyển trang thấy cột rộng hẹp khác nhau | Thêm `--page-max` và cỡ h1 vào `base.css`, các phân hệ dùng chung |
| m6 | S1 F3: **thiếu toast huy hiệu / lên cấp** (màn #8 "Toast huy hiệu" của S1 cũ không có trong demo chung; chỉ có toast "Xong Bước…" của road) | S1 thêm 1 màn toast huy hiệu ("Chuỗi 3 ngày · +10 XP") và 1 màn lên cấp, hoặc đưa vào screens.md S1 là chưa làm |
| m7 | `NAV` `data.js` chưa liệt `exam` ở mục phụ của "Đề thi thử" (S2 tự đặt `active: 'mock-tests'`); thứ tự tab dưới `data.js` là Lộ trình · Tổng quan · … còn design-system ghi Tổng quan · Lộ trình · … | Đồng bộ một trong hai (spec F1 ghi Lộ trình đứng đầu → sửa design-system) |
| m8 | Hộp thoại/sheet: nút đầu tiên (Huỷ/Đóng) tự nhận focus nên hiện khung đen quanh "Huỷ" ở ảnh chụp và khi dùng bàn phím | Focus vào ô nhập đầu hoặc nút chính; không focus nút Huỷ |
| m9 | Dải chip cuộn ngang trên điện thoại (`s6-lvs` Trò chuyện/B2…, `Lịch sử làm bài` của S2, tab Từ vựng) cắt chip cuối, không có gợi ý cuộn | Thêm mờ dần mép phải hoặc xuống hàng |

## Màn Từ vựng: đã giải thích nghĩa + học theo nhóm chưa?

**Có.** Đối chiếu yêu cầu owner 2026-11-18 và [vocab-reel](../specs/sprint-3/research/vocab-reel.md):

- **Giải thích vì sao ra nghĩa:** thẻ từ có khối "Cấu tạo và vì sao ra nghĩa này" trước nghĩa EN/VI: tách màu gốc (cam) / tiền tố, hậu tố (xanh), vd. `sus-` "dưới" + `pend` "treo" → treo lơ lửng → tạm hoãn; `expenditure` có ghi "Mẹo nhớ… không chắc là từ nguyên". Có Nhớ nhanh, cảnh, collocation, họ từ, lỗi hay gặp.
- **Học theo nhóm:** `/vocab` mặc định tab "Nhóm từ"; phiên nhóm: câu hỏi mở đầu + sơ đồ nhóm → đoạn văn ngữ cảnh → thẻ từ → bảng phân biệt → 5 kiểu luyện (nối, điền, chọn câu, đoán nghĩa từ cấu tạo, nghe-gõ) → viết câu → xong nhóm. 5 kiểu nhóm (gốc, chủ đề, họ từ, collocation, đồng nghĩa) mỗi kiểu một sơ đồ.
- **Gốc -pend-/-pens-:** màn tổng quan gốc (gốc to + bảng 14 từ, đúng ảnh mẫu) + 2 nhóm chơi được.
- **Thiếu / cần owner chốt:** xem M6 (4 tab F1, Thêm từ, Thẻ lật/Gõ từ/Đặt câu, 2 thẻ "chưa có"); nút "Học 10 từ mới" trên Đường học (m4). Vòng nối với Đường học chạy (vào phiên nhóm, "Về Lộ trình" quay về).

## "Thiếu gì" mà worker phân hệ ghi lại — đã gom

| Phân hệ | Điều worker ghi | Kết luận |
| --- | --- | --- |
| S1 | `app:logout` chỉ báo toast | Đúng → M2 |
| S1 | Khảo sát + văn bản pháp lý chưa có EN | → M7 |
| S2 | Nộp bài xuống hàng 2 ở 768 | → M8 |
| S2 | `NAV` chưa có `exam` | → m7 (menu vẫn đúng) |
| S3 grammar | `?node=` trả `null`, Đường học vẽ màn rút gọn | → M1 (nghiêm trọng hơn worker nghĩ) |
| S3 vocab | "Học 10 từ mới" → "Học nhóm từ"; chưa vẽ Bộ từ/Collocations/Phrasal/Ý tưởng/Thêm từ/Thẻ lật/Gõ từ/Đặt câu; chưa có EN | → m4, M6, M7 |
| S4 | Thiếu nút hỏi gia sư | → M9 |
| S4 | Link `#/ielts/mistakes` ↔ Nhật ký lỗi, tab Đọc/Nghe ↔ S2 | Đã nối, bấm được cả hai chiều |
| S5 | `.un` của road.css | → m3 |
| S6 | Thêm mục menu "Gia sư AI" vào `NAV` | **Không làm:** spec [S1 F1](../specs/sprint-1/F1-app-shell.md) ghi Gia sư AI không có mục menu, chỉ nút nổi |
| S6 | S2 vẽ `band-*`; `EP.tutorOpen`; Chấm → kết quả S4 | Đã nối: Công cụ có khối Máy tính band, các link chạy, 0 link chết |

## Đã kiểm, không có lỗi

- 0 tràn ngang, 0 lỗi console ở 2466 ảnh; 0 lỗi JS khi bấm thử.
- 0 link `href` chết trong 117 đường dẫn của đăng ký màn (đã loại nhầm lẫn do lớp `.soon` của chip "Sắp có" ở S3 grammar trùng lớp trang "Sắp có" của `base.css`; chỉ là tên lớp, không phải màn thật chưa làm).
- Nút chính/viền (cao 48, bo 16), chip (cao 24), thẻ (bo 20, bóng) giống nhau ở mọi phân hệ.
- Đủ trạng thái đang tải · rỗng · lỗi ở màn có dữ liệu; chữ kỹ thuật chỉ nằm ở Cài đặt → Quản trị (đúng decisions 2026-10-31); không còn "whisper" trên giao diện.
- Màn S2 → S4 → S5 → S6 bấm tới và quay về được (trừ C1, C2).
