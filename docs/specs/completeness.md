# Kiểm kê chỗ chưa hoàn thiện + chuẩn danh sách dài

Nguồn: Q21 (2026-11-29). Quét bằng `grep -i "soon|coming|sắp có"` trên `apps/web/src`, `apps/mobile/src`, `packages/core/src`; mở từng route trong `apps/web/src/app`; đối chiếu số lượng với `docs/specs/design/demo/data` (nội dung thật của repo).

Nguyên tắc bản này (owner, 2026-11-28/29): sản phẩm hoàn thiện, **không hiện chữ "Sắp có"**; phạm vi là IELTS. Chỗ nào của IELTS còn thiếu thì **làm đủ**; chương trình/mục không thuộc phạm vi thì **ẩn khỏi UI** (không để màn "Sắp có"). Mọi danh sách dài có đủ **lọc + tìm + phân trang** ([chuẩn](design/lists.md)).

## 1. Chỗ "Sắp có" / chưa làm

Cột "Quyết định": **Làm** = hoàn thiện tính năng, bỏ chữ; **Ẩn** = bỏ khỏi UI (menu, nút, route); **Đổi** = đổi chữ/giao diện cho đúng trạng thái thật.

| # | Chỗ | Hiện gì | Nguồn | Quyết định | Việc |
| --- | --- | --- | --- | --- | --- |
| 1 | Chương trình TOEIC (12 mục menu: Tổng quan, Lộ trình, Đề thi thử, Theo phần, Viết, Nói, Khoá học, Ngữ pháp, Từ vựng, Chính tả, Phát âm, Tiến độ) | Trang trống "Sắp có / Tính năng này đang được xây dựng" | `app/(app)/[program]/[[...slug]]/page.tsx` → `components/coming-soon.tsx`, i18n `comingSoon`, `comingSoonDesc` | **Ẩn**: bỏ TOEIC khỏi chọn chương trình (Cài đặt, onboarding, trang chủ), `PROGRAMS` chỉ còn `ielts`, route `/toeic/*` → `notFound`; xoá `ComingSoon` | Q30 |
| 2 | `/toeic/shadowing`, `/toeic/tutor` | Trang có thật nhưng chỉ vào được từ menu TOEIC | `app/(app)/toeic/*` | **Ẩn** cùng #1 (giữ mã, không có đường vào) | Q30 |
| 3 | Nhóm "Gốc từ" — khối "Sắp có · 214 gốc" cuối tab Nhóm từ | Danh sách chip tên gốc chưa có nội dung | `components/vocab/groups-tab.tsx` (`soonRoots`: gốc `groupsTotal = 0`), i18n `grp.soon`, `grp.soonRoot` | **Đã làm (Q23)**: bỏ khối + `soonRoots` + `?soon=1`; 70 gốc còn lại không cần nhóm riêng (từ đã nằm trong nhóm khác) | Q23 xong |
| 4 | Phát âm — chặng chưa có bước | Thẻ chặng ghi "Sắp có · N bước", bấm ra toast "Chặng này đang được soạn" | `components/pronunciation/path-view.tsx`, i18n `pron.unitComing`, `pron.comingToast`; `available = đã có bước trong DB` (`pronunciation/service.ts:141`) | **Đã làm (Q24)**: 8 chặng / 60 bước đã có nội dung + audio, seed local đủ; bỏ nhãn + toast (PROD nạp ở Q25). Trước đó: viết đủ bước cho chặng còn trống (file nội dung đã có 7–10 bước/chặng 0–7; Q24 kiểm DB PROD), bỏ nhãn + toast | Q24 xong |
| 5 | Từ vựng — bộ lọc cấp CEFR chưa có từ | Mục lọc ghi "B2 · Sắp có" | `components/vocab/library-view.tsx`, i18n `vocab.levelSoon` | **Làm**: nội dung từ vựng đủ cấp (Q25 kiểm theo độ phủ); khi mọi cấp có từ thì mục lọc chỉ hiện số từ; không còn `levelSoon` | Q25 |
| 6 | Ngữ pháp — chủ điểm/bài chưa sẵn sàng | Chip "Sắp có" trên thẻ chủ điểm và dòng bài; bấm vô hiệu | `app/(app)/ielts/grammar/[topic]/page.tsx`, `components/grammar/overview-body.tsx`, i18n `grammar.soon` | **Làm**: bài `status != ready` viết nốt (hoặc ẩn bài chưa xong khỏi danh sách nếu chưa kịp, không để chip) | Q25 |
| 7 | Nhật ký lỗi — lỗi lặp trong bài Viết/Nói | Dòng "Sắp có — lỗi lặp trong bài Viết/Nói sẽ hiện ở đây" (key `errWsSoon` đã xoá; Q26: tab Viết & Nói có tìm, lọc kỹ năng, phân trang) | i18n `errWsSoon`; spec [s2-tests](design/screens/s2-tests.md) | **Làm**: gom lỗi lặp từ chấm Viết/Nói vào Nhật ký lỗi (tab mới) | Q26 |
| 8 | Công cụ — "Sắp có" cuối trang | Khối viền đứt "Sắp có · Dán bài có sẵn để chấm và tự sinh bài mẫu…" | `app/(app)/ielts/tools/page.tsx`, i18n `toolsMoreTitle`, `s6.tools.soonBody` | **Làm**: 2 công cụ (dán bài để chấm; sinh bài mẫu theo đề), xoá khối | Q27 |
| 9 | Shadowing — tab "Của tôi" | Màn rỗng ghi "Thêm audio riêng sắp có" | `components/shadowing/library.tsx`, i18n `s6.sh.emptyUser` | **Làm**: tải audio riêng lên (≤ 10 phút, Storage), danh sách "Của tôi" có xoá | Q28 |
| 10 | Đề thi thử — gói kết hợp | 3/4 ô (Đủ 4 kỹ năng, L+R+W, S) mờ + khoá "Sắp có" | `app/(app)/ielts/exam/exam-select.tsx` (`COMBOS.locked`), i18n `examSoon` | **Ẩn (Q29)**: chế độ thi chỉ còn Nghe + Đọc (chấm ngay); bỏ 3 ô khoá. Lý do: Viết và Nói đã có đường luyện + chấm AI riêng (tab Viết/Nói), thi 4 phần liền một lượt cần luồng nộp/chấm bất đồng bộ riêng, để sau | Q29 xong |
| 11 | Viết — dạng đề chưa có đề | Chip "Sắp có" thay nút "Luyện đề mới" ở dạng Task 1/Task 2 không còn đề | `components/ws/list-tabs.tsx`, i18n `s4.soon` | **Đã làm (Q29)**: dạng chưa có đề bị ẩn khỏi danh sách (hiện 100% dạng đều có ≥ 1 đề); bỏ chip | Q29 xong |
| 12 | Nhãn "Sắp có" của trang Đề thi thử | Key `ieltsSoonTab` (cả VI và EN) | i18n; không còn nơi dùng trong mã | **Xoá key** (rác) | Q33 |
| 13 | Bài học — danh sách rỗng | EN: "New lessons are coming soon." (key `s6.lessons.empty.desc`; VI: "Bài mới sẽ được thêm sớm."; không còn nơi dùng trong `.tsx`) | `lib/i18n-s6/lessons.ts` | **Đổi**: dùng trạng thái rỗng chuẩn ([lists](design/lists.md#trạng-thái)) không hứa "sớm"; xoá key nếu không dùng | Q33 |
| 14 | Mockup còn dòng "Sắp có" | `s2-tests.js` (ô Đề thi thử), `s3-grammar.js` (thẻ chủ điểm/bài), `s3-vocab.js` (mục "Sắp có · N nhóm", toast "Mục từ sắp có"), `s4-write-speak.js` (chip), `ui.js` (`soon()` cho mục TOEIC), `data.js` (dịch EN) | `docs/specs/design/demo/js/` | **Sửa theo từng việc Q23–Q29** (mockup trước, rồi code); danh sách nhóm Sắp có ở mockup bỏ cùng Q25 | Q23–Q29 |
| 15 | App di động (`apps/mobile`): `Soon.tsx`, `soon.tsx`, `moreItems.ts` | Màn "Sắp có" cho mục chưa làm | `apps/mobile/src` | **Ngoài phạm vi** (làm sau web, [quyết định 2026-11-06](../decisions.md)); ghi để không quên | — |

Không phải "Sắp có" (không đổi): `day.dot.later` ("Ngày N: sắp tới"), chữ "sooner" trong Hướng dẫn, `overview.upcoming` (lịch ôn).

### Chưa kiểm được bằng mã

- Trạng thái nội dung trên DB PROD (chặng phát âm nào còn trống, bài ngữ pháp `status != ready`, cấp CEFR chưa có từ) phụ thuộc DB, không đọc được từ repo. Việc Q24/Q25/Q29 mở đầu bằng 1 truy vấn đếm trên DB local + PROD (chỉ đọc) rồi mới viết nội dung.
- Mọi màn có chữ "soon" nằm trong key i18n đã được liệt kê ở trên; cuối Q33 chạy lại `grep -ri "sắp có\|coming soon"` trên `apps/web/src` + demo, kết quả phải rỗng.

## 2. Danh sách dài (> 20 mục)

Số lượng lấy từ nội dung thật (`docs/specs/design/demo/data`, sinh từ `content/seed`; 1.032 nhóm, 7.589 mục từ, 150 gốc, 240 collocation, 80 phrasal verb, 40 chủ điểm ngữ pháp, 30 bài chính tả, 5 đề Nghe/Đọc, 9 đề Viết, 6 đề Nói). "Hiện nay" ghi cái app/mockup đang có; **thiếu** = chưa đủ 1 trong 3 (lọc / tìm / phân trang). Kiểu phân trang: **Trang** = thanh số trang (server: `page` + `limit`); **Thêm** = nút "Xem thêm" (server: `offset` + `limit`) — chọn theo [chuẩn](design/lists.md#chọn-kiểu).

| # | Màn | Route | Số mục | Hiện nay | Thiếu | Kiểu | Khoá lọc | Việc |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| L1 | Từ vựng · Nhóm từ | `/ielts/vocab?tab=groups` | 1.032 nhóm | lọc theo loại; dựng hết 1 lượt | tìm, phân trang, lọc CEFR/chủ đề/trạng thái | Trang (24/trang) | `type`, `cefr`, `topic`, `status`, `q` | Q22 |
| L2 | Từ vựng · Gốc từ (trong tab Nhóm từ) | cùng route, loại `root` | 150 thẻ (+214 sau Q23 = 364) | dựng hết 1 lượt | tìm, phân trang, lọc | Trang (12/trang) | `cefr`, `status`, `q` | Q22 |
| L3 | Từ vựng · Thư viện từ | `/ielts/vocab?tab=lib` | 7.589 mục từ | tìm + CEFR + chủ đề; "Xem thêm 30" (offset) | — (đã đủ; chuẩn hoá chung component) | Thêm (30) | `q`, `cefr`, `topic` | Q22 |
| L4 | Từ vựng · Từ của tôi | `?tab=mine` | tới 5.000 | lọc nguồn/loại; "Xem thêm 30" | tìm | Thêm (30) | `source`, `kind`, `q` | Q22 |
| L5 | Từ vựng · Collocations | `/ielts/vocab?tab=colloc` | 240 | lọc chủ đề; dựng theo chủ đề | tìm, phân trang | Trang (20/trang) | `topic`, `register`, `q` | Q22 |
| L6 | Từ vựng · Phrasal verbs | `/ielts/vocab?tab=phrasal` | 80 | lọc loại + dùng; dựng hết | tìm, phân trang | Trang (20/trang) | `type`, `use`, `q` | Q22 |
| L7 | Ngữ pháp · Lỗi sai | `/ielts/grammar/mistakes` | không giới hạn | "Xem thêm 30" | tìm, lọc theo chủ điểm | Thêm (30) | `topic`, `q` | Q22 |
| L8 | Ngữ pháp · Chủ điểm | `/ielts/grammar` | 40 chủ điểm (55 bài) | nhóm theo cấp | tìm, phân trang | Trang (12/trang) | `tier`, `q` | Q22 |
| L9 | Chính tả | `/ielts/dictation` | 30 bài (sẽ tăng) | lọc cấp + chủ đề | tìm, phân trang | Trang (12/trang) | `level`, `topic`, `q` | Q22 |
| L10 | Shadowing · Thư viện | `/ielts/shadowing` | nhiều bài, hàng cuộn ngang | lọc + tìm + hàng "Xem tất cả" lưới | phân trang ở lưới "Xem tất cả" | Thêm (24) | `level`, `topic`, `tab`, `q` | Q22 |
| L11 | Đề thi thử · danh sách đề | `/ielts/mock-tests` (tab Nghe/Đọc) | 5 đề mẫu hiện nay (2 Nghe, 3 Đọc), tăng dần | lọc chuỗi đề; dựng hết | tìm, phân trang | Trang (12/trang) | `skill`, `series`, `q` | Q22 |
| L12 | Đề thi thử · Lịch sử | `/ielts/mock-tests?tab=history` | tăng theo thời gian | dựng hết | lọc, tìm, phân trang | Trang (10/trang) | `mode`, `skill`, `from/to`, `q` | Q22 |
| L13 | Viết · danh sách đề | `/ielts/mock-tests?skill=writing` | 9 đề + (Q29) | lọc chủ đề; chỉ dạng đề | tìm, phân trang khi > 20 | Trang (12/trang) | `topic`, `type`, `q` | Q22 |
| L14 | Nói · danh sách đề | `/ielts/mock-tests?skill=speaking` | 6 + 2 impromptu | lọc chủ đề | tìm, phân trang khi > 20 | Trang (12/trang) | `part`, `topic`, `q` | Q22 |
| L15 | Nhận xét · bài Viết/Nói đã chấm | `/ielts/feedback` | tăng theo thời gian | lọc Viết/Nói; phân trang phía server (20/trang, nút "Xem thêm" theo `?page=`) | tìm; chuẩn hoá về thanh số trang | Trang (20/trang, server) | `skill`, `q` | Q22 |
| L16 | Nhật ký lỗi | `/ielts/error-log` | tăng theo thời gian | lọc kỹ năng; phân trang client 10/trang | tìm; phân trang phía server | Trang (10/trang, server) | `skill`, `kind`, `q` | Q22 |
| L17 | Mẫu bài (Thư viện) | `/ielts/samples` | 6 hiện nay, sẽ tăng | tab Viết/Nói + lọc dạng + ô tìm (Enter) | phân trang khi > 20 | Trang (12/trang) | `skill`, `type`, `q` | Q22 |
| L18 | Thông báo | chuông trên thanh + `/ielts/dashboard/notifications` | tới 30 (cắt cứng ở `notifications.ts`) | nhóm theo ngày; không phân trang, không lọc | lọc (chưa đọc), phân trang | Thêm (20) | `unread`, `q` không cần | Q22 |
| L19 | Thống kê · bài làm gần đây | `/ielts/stats` | 10 (cắt cứng) | không | link "Xem tất cả" → L12 | — | — | Q22 |
| L20 | Phát âm · Bảng 44 âm | `/ielts/pronunciation/sounds` | 44 | lọc họ âm | tìm | Không phân trang (44 ≤ 48, hiện hết một lượt) — chỉ thêm ô tìm | `family`, `q` | Q22 |
| L21 | Cài đặt · Quản trị người dùng/AI | `/settings` | ≤ 10 người | — | không cần (≤ 10) | — | — | — |
| L22 | Đường học · bước theo chặng | `/ielts/plan/map` | 36 chặng, 10 bước/chặng | chặng hiện bước (đã theo chặng) | không cần (đã chia theo chặng) | — | — | Q20b |

Quy tắc đã đếm: danh sách chắc chắn ≤ 20 mục (Cài đặt, Đề impromptu, hàng chặng, Mục lục Hướng dẫn…) không cần phân trang. Từ 21 mục trở lên: đủ 3 thứ (ô tìm có thể bỏ riêng cho danh sách ≤ 50 mục không có tên để tìm — ghi rõ ở dòng).

### Tổng hợp việc cho Q22

- Chưa có cả 3 thứ: L1, L2, L5, L6, L9, L11, L12, L13, L14, L18 (10 màn).
- Thiếu một phần: L4 (tìm), L7 (tìm, lọc), L8/L20 (tìm), L10 (phân trang lưới), L15 (tìm), L16 (tìm, server), L17 (phân trang).
- Đã đủ: L3 (chuẩn hoá component).
- API: mọi endpoint danh sách nhận `page|offset`, `limit` (≤ 100), `q`, khoá lọc ở bảng; trả `{ items, total, page, pageSize }`. URL giữ trạng thái (`?q=&cefr=&page=`).

### Mockup

Mỗi danh sách ở bảng trên có mockup bấm được, dữ liệu thật, ở `#/kit/lists/<mã>` ([lists.md](design/lists.md)); danh sách có ít mục thật hơn 21 được nhân bản và ghi rõ ở đầu trang.
