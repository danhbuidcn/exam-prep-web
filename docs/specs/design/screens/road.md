# Màn hình — S5 · Đường học (F11)

Code: [road.js](../demo/js/screens/road.js) · [road.css](../demo/css/road.css). Spec: [F11](../../sprint-5/F11-road.md). Mở: `docs/specs/design/demo/index.html#/ielts/plan`. Ảnh: `screenshots/road7-*` (bản đồ ngày + Hôm nay), `screenshots/road-*` và `flow-road-*` (bản đồ 46 chặng cũ).

## Lộ trình 0→7.0 = bản đồ F11 + Hôm nay là lối tắt (Q20b, 2026-11-29)

Quyết định: **bản đồ "Đường học" (F11) là màn Lộ trình** (`#/ielts/plan`, mục menu "Lộ trình"), chạy trên chương trình ngày `content/road/curriculum.json`. **Hôm nay** (`#/ielts/plan/today`) là lối tắt: tab cạnh "Lộ trình" + nút "Hôm nay" ở thanh trên bản đồ. Dạng danh sách 52 tuần ở `#/ielts/plan/week` (link "Dạng danh sách" cuối đường, "Về bản đồ" để quay lại). `#/ielts/plan/road` chuyển hướng sang danh sách (web: `/ielts/plan/road` → `/ielts/plan/week`, `/ielts/plan/map` → `/ielts/plan`). Bản đồ 46 chặng × 10 bước cũ chỉ còn qua `?s=<kịch bản>` / `?s=live` để code cũ tham chiếu. Code: [road7.js](../demo/js/screens/road7.js) (bản đồ + Hôm nay + danh sách) · [road7.css](../demo/css/road7.css) + [road.css](../demo/css/road.css) (nút 3D, dải chặng, thẻ ngày, cột phải dùng chung); dữ liệu `data/road.js` (`node tools/build-demo-data.mjs road`).

- **Mô hình**: 1 ngày = 1 Bước = 1 nút; 1 `unit` = 1 chặng (36 chặng, 10 ngày + ngày 11 Kiểm tra mốc ở chặng 14/26/31/36); tầng → màu nút (`u-s/u-p/u-l/u-r`). Chỉ vẽ **chặng đang chọn** (10–11 nút), không dựng 364 nút. Ngày cuối chặng = cúp "Kiểm tra chặng"; ngày chỉ có ôn = biểu tượng ôn; ngày `milestone_check` = cúp lớn + vạch "Mốc N · Band X". Ngày bị khảo sát bỏ qua = nút ✓ mờ.
- **Nút**: 3D 76×68, xếp lượn ±44/72 px quanh giữa; ngày hiện tại to hơn, có vòng đoạn x/y mục và nhãn nhún "BẮT ĐẦU / TIẾP TỤC · x/y mục"; ngày sau khoá (bấm → rung + toast "Xong Ngày N và sang ngày mới để mở"); không chữ dưới nút trừ Ôn tập / Kiểm tra chặng / Kiểm tra mốc.
- **Cuộn (Q36d)**: chỉ có một thanh cuộn (của trang). Cột phải dính dưới thanh trên khi đủ chỗ; cao hơn khung thì đáy cột dính thay, cột cuộn theo trang (không `overflow:auto` lồng). Từ 1024 px thanh trên chỉ còn chip tiến độ + nút **Hôm nay** (band, mốc, chuỗi, mục tiêu hôm nay đã ở cột phải, không lặp lại). Band chưa khai: "Chưa có band" + link "làm khảo sát" xuống dòng nguyên cụm.
- **Thanh trên dính**: band khai ở khảo sát → 7.0 · "Mốc N · Chặng c/tổng" + thanh · chuỗi · "Đạt hôm nay" / "Hôm nay: xong mục bắt buộc là đạt" · nút **Hôm nay**. **Dải chặng dính**: "CHẶNG N · TẦNG · tên chủ đề · x/y ngày ▾" + ‹ › + danh sách 36 chặng nhóm theo Mốc. Cuối chặng: vạch "Chặng N+1 · …", "Xem (trước) chặng N+1", "Dạng danh sách".
- **Thẻ ngày**: dưới 1024 px hiện dưới nút (pop-up + scrim); từ 1024 px nằm ở **cột phải** (không pop-up), mặc định = ngày hiện tại. Gồm tên ngày, thanh x/y mục, mục tiêu `goal_vi`, các mục (Bắt buộc/Thêm, phút, nút Bắt đầu; mục kế tiếp có nhãn "Gợi ý"). Cột phải còn thẻ **Hôm nay** (chuỗi, 7 ngày, mục kế tiếp + nút Bắt đầu = cùng việc với nút nhún, link "Mở Hôm nay") và thẻ **Mục tiêu** (band → 7.0, tiến độ Mốc).
- **Hôm nay** (lối tắt): "Ngày N / 364 · tầng", tên bài, ≤ 3 mục, một nút lớn "Bắt đầu" / "Làm tiếp"; xong mục bắt buộc → "Đã đạt hôm nay" + chuỗi ("Làm thêm"); xong hết → "Hôm nay đã xong". Từ 1024 px 2 cột (cột chính ≤ 880 px; cột phụ 360 px: Chuỗi ngày, Tuần này, Tiến độ 4 tầng). Ra khỏi bài làm xong luôn về bản đồ (`just=d<ngày>.<mục>` → toast).
- **Quy tắc (Q10/Q11, đổi ở Q35)**: ngày hiện tại = ngày đầu tiên chưa "qua"; **ngày qua ngay khi xong mục bắt buộc, ngày sau mở liền** (bỏ luật "1 ngày thật = 1 ngày học" và nút "Sang ngày mai"; vẫn không mở trước ngày chưa xong). Mục "Thêm" của ngày đã qua vẫn làm được (nút "Bắt đầu" ở thẻ ngày). Không XP/huy hiệu mới. Khảo sát quyết định ngày bắt đầu (band 4.0→chặng 5, 4.5→8, 5.0→15, 5.5→21, 6.0→27, ≥6.5→32); chưa khảo sát → ngày 1 + link "Làm khảo sát" (ở Hôm nay).
- **Trạng thái chụp ảnh** `?sc=first|mid|part|done|all|rest|check|survey|nosurvey|end` (+ `sheet=cur|<ngày>`, `unit=<n>`, `picker=1`, `lock=1`, `just=d<ngày>.<mục>`): ngày đầu, đang làm dở, đã đạt còn mục thêm, ngày xong, ngày khoá (rung), vừa xong 1 mục, danh sách chặng, chặng đã qua, xem trước chặng sau, ngày Kiểm tra chặng, Kiểm tra mốc, theo khảo sát, chưa khảo sát, hoàn thành toàn bộ.
- Luồng kiểm: [demo-flow-road7.mjs](../../../../tools/demo-flow-road7.mjs); ảnh `screenshots/flow-road7-*` và `screenshots/road7-*` (390/768/1440/1920 × sáng/tối).

## Học vượt, tốc độ, thi vượt chặng (Q35, 2026-12-03)

Mockup: [road7.js](../demo/js/screens/road7.js) · [road7.css](../demo/css/road7.css) (khối "Q35"); ảnh `screenshots/road7-19`, `-27` … `-39`. Quyết định: [decisions.md](../../../decisions.md) (2026-12-03).

- **Mở tự do (A)**: xong mục bắt buộc của bước → bước sau mở ngay, nút mới có hiệu ứng "arrive" + toast "Ngày N đã mở: học tiếp ngay" (ảnh 31). Kiểm tra chặng < 70% chỉ gợi ý ôn, không khoá.
- **Tốc độ**: 12 / 9 / 6 tháng (mặc định 12). Một màn chọn dùng chung ở khảo sát, Tài khoản, link "Tốc độ N tháng" ở Hôm nay (`#/ielts/plan/pace?from=survey|account|today|map`; ảnh 32, 33). Mỗi thẻ ghi nhịp, giờ mỗi ngày (≈ phút trung bình/ngày × nhịp) và ngày xong dự kiến. Số bước dự kiến cộng dồn sau n ngày: n ≤ 7 → 1 bước/ngày; tăng đều tới ngày 30; từ đó giữ nhịp r = 346 / (D − 18) với D = 364 / 270 / 180 ngày (12 tháng r = 1 · 9 tháng ≈ 1,4 · 6 tháng ≈ 2,1).
- **Hôm nay**: thẻ mục tiêu "Hôm nay: Bước 49 → 50 (2 bước)", "Tối thiểu N bước để giữ chuỗi", chip trạng thái, "Dự kiến xong dd/mm/yyyy", link đổi tốc độ (ảnh 19, 29, 30). Đã đạt mức tối thiểu → "Đã đạt hôm nay" + nút "Học tiếp Bước N" (không còn "Làm thêm").
- **Thanh trên bản đồ**: chip "Đúng tiến độ" / "Đi trước N ngày" / "Chậm N ngày" (bấm → màn tốc độ) + "Hôm nay: xong N bước là đạt" (ảnh 27, 28). Lệch = ngày lịch ứng với số bước đã học − mốc cuối hôm qua (hôm nay đã đạt thì mốc cuối hôm nay); "chậm" chỉ báo, không phạt, kèm lời gợi ý.
- **Chuỗi ngày**: ngày đạt = xong ≥ số bước tối thiểu (max(1, ⌊nhịp⌋) của ngày học thứ n).
- **Thi vượt (C)**: nút "Thi vượt chặng" dưới dải chặng, chỉ ở chặng đang học (ảnh 34). Giới thiệu (ảnh 35) → 20 câu trộn (nghĩa từ + ngữ pháp của chặng), 10 phút (ảnh 36) → kết quả. **Đạt ≥ 80% (16/20)**: cả chặng thành ✓ màu riêng `--exam` (khác "đã học"), chặng sau mở (ảnh 37, 39). **Chưa đạt**: nêu phần cần ôn, "Thi lại" (câu đổi mỗi lần) hoặc "Học bình thường"; không mất gì (ảnh 38).

## Hai chế độ (bản đồ cũ)

| Chế độ | URL | Dữ liệu |
| --- | --- | --- |
| **live** | `#/ielts/plan?s=live` | Chặng bắt đầu từ khảo sát; mục xong = `A.engine.progress.isDone('road', <id>)`; chuỗi, "đạt hôm nay" từ engine |
| Kịch bản | `?s=new\|mid\|done\|stepdone\|f9\|ms\|msf\|rev\|m2\|fmt` | Trạng thái dựng sẵn để chụp ảnh; không ghi vào engine |

## Vòng học thật (live)

1. Bấm nút sáng → thẻ Bước → "Bắt đầu" ở 1 mục → vào bài (`?from=road&node=<id>`).
2. Bài xong bấm "Về Lộ trình" (`r:finish`): ghi `progress.done('road', id)`, về đường với `just=<id>` (toast, tick).
3. Xong hết mục của Bước → Bước sau sáng; xong 1 mục bất kỳ → "Đạt hôm nay", chuỗi +1.
4. Nút "Sang ngày mai" (thanh công cụ): vòng hôm nay về 0; từ tới hạn ôn xuất hiện ở Từ vựng.

Mục nào có bài thật thì mở bài thật: `vocab_new`, `vocab_review` (Từ vựng) · `grammar`, `grammar_check` (Ngữ pháp), đăng ký qua `EP.real[<kind>]`. Mục còn lại dùng màn làm bài rút gọn; XP của mục = phút ÷ 2 (tối thiểu 5), mục có bài thật không cộng thêm (bài tự cộng).

Luồng kiểm: [demo-flow-road.mjs](../../../../tools/demo-flow-road.mjs).

<!-- screens:begin (generated by tools/mockup-screens-doc.mjs) -->

## Danh sách route (khớp `EP.screens`)

| Route | Mô tả | Module |
| --- | --- | --- |
| `#/ielts/plan?s=new` | 1 · Người mới: Bước 1 | road |
| `#/ielts/plan?s=mid` | 2 · Giữa chặng: Bước 24 đang làm | road |
| `#/ielts/plan?s=done` | 3 · Đạt hôm nay (1 mục) | road |
| `#/ielts/plan?s=stepdone&just=b24m3` | 4 · Vừa xong bước → mở bước sau | road |
| `#/ielts/plan?s=mid&sheet=cur` | 5 · Chi tiết bước (dưới nút / cột phải) | road |
| `#/ielts/plan?s=done&sheet=cur` | 5b · Thẻ bước: đã đạt hôm nay | road |
| `#/ielts/plan?s=new&sheet=cur` | 5c · Thẻ bước: người mới | road |
| `#/ielts/plan?s=mid&sheet=b23` | 5d · Thẻ bước đã xong | road |
| `#/ielts/plan?s=mid&tap=locked` | 6 · Bấm bước khoá | road |
| `#/ielts/plan?s=mid&just=b24m2` | 7 · Vừa xong 1 mục (hiệu ứng) | road |
| `#/ielts/plan?s=mid&just=b24m2&rm=1` | 7b · Vừa xong · giảm chuyển động | road |
| `#/ielts/plan?s=mid&picker=1&focus=top` | 8 · Danh sách chặng (chọn chặng) | road |
| `#/ielts/plan?s=mid&unit=2` | 8b · Chặng đã qua (Chặng 2) | road |
| `#/ielts/plan?s=mid&unit=4&focus=top` | 9 · Xem trước chặng sau (Chặng 4) | road |
| `#/ielts/plan/week?s=mid` | 10 · Dạng danh sách | road |
| `#/ielts/graded/listening/voa-a2-07?from=road&node=b24m2&s=mid` | 11 · Màn làm bài từ đường (Nghe theo cấp) | road |
| `#/ielts/graded/listening/voa-a2-07?from=road&node=b24m2&s=mid&step=result` | 11b · Kết quả → Về Lộ trình | road |

<!-- screens:end -->

## Cấu trúc gọn: 4 tab, 1 "Hôm nay" (Q35b, 2026-12-06)

Mockup: [structure.js](../demo/js/screens/structure.js) · [structure.css](../demo/css/structure.css); khung `app.js` / `data.js` (menu), `road7.js` (hook `topbar`), `s6-pron.js` (`listPage`). Ảnh `screenshots/structure-*` (390/768/1440/1920 × sáng/tối). Đánh giá gốc: [ui-ux-audit](../../../reviews/2026-12-03-ui-ux-audit.md) mục #1–4, #8–10.

- **4 tab**: Hôm nay (`/ielts/plan/today`) · Lộ trình (`/ielts/plan`) · Luyện tập (`/ielts/practice`: Từ vựng, Ngữ pháp, Chính tả, Shadowing, Phát âm, Đề thi thử, Nhận xét, Nhật ký lỗi, Bài mẫu) · Tôi (`/ielts/me`: Tổng quan, Thống kê, Thông báo, Tài khoản, Cài đặt, Hướng dẫn). Điện thoại/tablet: thanh tab dưới (không còn "Thêm"); máy tính: menu bên 4 mục. Mở app vào thẳng Hôm nay. Trang cũ vẫn mở được (nằm dưới Luyện tập / Tôi và làm sáng tab tương ứng).
- **1 "Hôm nay"**: = bước hiện tại của Lộ trình (≤ 3 mục). Tổng quan, thông báo "còn N mục", thẻ cột phải và thanh trên dùng cùng một nguồn số (mục xong / tổng của bước hiện tại). Tổng quan không còn kế hoạch 7 mục riêng.
- **Thanh trên** (< 1024; máy tính: chân menu bên): chuỗi ngày 🔥 · thanh "Tới band 7.0 · x%" · chip "Hôm nay x/y việc" (bấm → Hôm nay) · nút Gia sư AI (✨ chỉ nổi ở ≥ 1024, dưới đó nằm trên thanh trên nên không đè nội dung). Không còn "XP · Cấp" và vòng % không nhãn.
- **Một từ "bước"** cho mỗi ngày của lộ trình: "Bước 12 / 364", "Bước 12 · Phát âm". "Ngày" chỉ còn cho ngày lịch (chuỗi ngày, ngày xong dự kiến).
- **Band**: tự khai ghi "(tự khai)"; chưa có → "Chưa có band · làm khảo sát" (không dùng dấu gạch).
- **Phát âm** không còn bản đồ riêng: các bước Phát âm đã nằm trong bản đồ chính; `/ielts/pronunciation` là danh sách luyện thêm (chặng đang học mở, chặng khác 1 dòng).
- **Danh sách tuần** (`/ielts/plan/week`): chỉ tuần hiện tại mở, tuần khác 1 dòng (đã có từ Q11).
