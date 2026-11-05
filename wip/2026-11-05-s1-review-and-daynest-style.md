# Review S1 + đồng bộ giao diện theo Daynest

Ngày: 2026-11-05 · Trạng thái: ✅ xong

## Handoff

Owner duyệt (2026-11-05): band khảo sát giữ 5.5–9.0 · nút chính (b) chữ tối trên mint · **giữ font Be Vietnam Pro** · xoá file cũ/outdated · gom DB thành 2 file.
Xong: A, B, C, D (index trỏ 2 file DB), E (0 link gãy), Plan 1 (sửa 6 lệch). Còn: Plan 2–6 (token Daynest trừ font, script kiểm token, sửa UX, ảnh chụp). Đã xoá: 7 `sprint-N/design/db.md`, `architecture/database.md`, `docs/superpowers/plans/2026-10-31-s1-foundation.md`.

## Input

- Review docs + mockup S1 (xem lỗi lệch bên dưới).
- Owner: thống nhất màu chữ, nền, thiết kế chung giống Daynest ([design-system](../../daynest/docs/specs/design-system.md)) để mockup mới không lệch.

## Context

Lệch giữa spec và mockup:
1. [s1-foundation.md](../docs/superpowers/plans/2026-10-31-s1-foundation.md) còn Sao lưu + "Quản trị" (đã bỏ).
2. F1 nói TOEIC 3 nhóm menu; mockup chỉ 2 nhóm.
3. Giờ nhắc 08:00–22:00 chỉ có ở F7 + mockup, thiếu ở F2/db.
4. Band mục tiêu: F2 4.0–9.0, F7 5.5–9.0.
5. F7: "không có nút bỏ qua" nhưng band hiện tại không bắt buộc.
6. Thứ tự menu IELTS ở F1 khác mockup.

So sánh style:

| | Exam Prep (mockup) | Daynest |
| --- | --- | --- |
| Primary | teal `#007B76` | mint `#5BBE98` |
| Nền / thẻ | `#F7FBFB` lạnh / trắng | `#FAF8F5` ấm / trắng |
| Chữ | `#101D21` | `#2F2D33` · phụ `#8C8794` |
| Viền | `#E3EAEB` | `#EFEAE3` |
| Font | Be Vietnam Pro | Nunito |
| Bo | thẻ 10 | thẻ 20, nút 16, hộp 24 |
| Nút | cao 36 | cao 48 |
| Icon | lucide | bộ riêng nét tròn |

Review dùng thử mockup (qua ảnh chụp):
- Ổn: bước khảo sát 1 câu/màn, thẻ chọn lớn, tab dưới điện thoại, lỗi dưới ô.
- Cần sửa:
  - Điện thoại bước 5: nút −/+ lệch trái phải giữa 4 hàng kỹ năng (độ rộng số khác nhau).
  - Máy tính Cài đặt: trang rất dài (6 thẻ), không có mục lục/neo để nhảy.
  - Ô ngày vẫn là `mm/dd/yyyy` kiểu Mỹ (đang chờ lịch tự viết, [custom-calendar](2026-11-05-custom-calendar.md)); nên hiện `dd/mm/yyyy`.
  - Nút "Lưu" mỗi thẻ: chưa rõ thẻ nào đã sửa chưa lưu.
  - Trang "Sắp có" trống; thêm nút "Về Tổng quan".
  - Nút chính nền mint + chữ trắng: tương phản ~2,2:1, dưới chuẩn 4,5:1 (xem quyết định).

## Plan

- [x] 1. Sửa 6 lệch docs ở trên (cần chốt band 5.5 hay 4.0 trước).
- [x] 2. Sửa [design-system.md](../docs/specs/design-system.md): đổi token sang bộ Daynest (màu, font Nunito, bo, cao nút), giữ phần responsive + thành phần web. Ghi "nguồn chung: Daynest design-system".
- [x] 3. Sửa `demo/css/app.css`: đổi biến màu/font/bo theo token mới; không còn mã màu rời ngoài khối `:root`. Thêm `docs/specs/design-system.md#tokens` làm nguồn duy nhất.
- [x] 4. Thêm script kiểm `tools/check-tokens.sh`: báo lỗi nếu CSS demo có mã màu ngoài danh sách token. Mockup sau chạy script trước khi báo xong.
- [x] 5. Sửa lỗi UX: căn nút −/+ bước 5, "Về Tổng quan" ở trang Sắp có, ô ngày dd/mm/yyyy, dấu "chưa lưu" ở thẻ Cài đặt.
- [x] 6. Chụp lại ảnh 3 máy × sáng/tối, kiểm không cuộn ngang, cập nhật `wip/index.md`.

## Cần bạn quyết

1. Band mục tiêu khảo sát: giữ 5.5–9.0 hay đổi 4.0–9.0?
2. Nút chính Daynest (mint + chữ trắng) không đạt tương phản. Chọn: (a) giữ y hệt Daynest; (b) chữ nút màu `text` tối trên mint (khuyến nghị); (c) mint đậm `#3E9E7A`.
3. Font Nunito thay Be Vietnam Pro: đồng ý?

## Investigation (review khắt khe, skill bmad-review-adversarial-general) — 2026-11-05

### Finding

Tài liệu (cấu trúc):
1. DB nằm rải ở 8 nơi: 7 file `sprint-N/design/db.md` (1.000+ dòng) + [database.md](../docs/specs/architecture/database.md) (bảng tóm tắt). Muốn biết "bảng `attempts` giờ có cột gì" phải đọc S2 rồi S4 ("`attempts` — sửa"), S3/S5/S7 ("thêm cột"). Không có chỗ nào cho thấy schema cuối cùng.
2. Cùng 1 bảng ghi ở nhiều chỗ: `user_settings` (S1, S3, S5), `toeic_profiles` (S1, S7), `attempts` (S2, S4). Dễ lệch.
3. `database.md` lặp lại danh sách bảng của từng `db.md` (2 nơi giữ cùng 1 thông tin, trái Rule 6).
4. Quy ước chung (version, archived_at, `_ref`) nằm ở `database.md` + `two-projects.md`, còn mỗi `db.md` không nhắc; dễ quên khi thêm bảng.
5. [two-projects.md](../docs/specs/architecture/two-projects.md) 113 dòng trộn 5 việc: chia project, tốc độ, cache, biến môi trường, chạy local. Khó tìm.
6. [architecture/index.md](../docs/specs/architecture/index.md) trộn "Code hiện tại" với "Đích": người đọc không biết thư mục nào có thật ngay hôm nay.
7. Plan [s1-foundation.md](../docs/superpowers/plans/2026-10-31-s1-foundation.md) còn Sao lưu + Quản trị (đã bỏ); thư mục `docs/superpowers/` cũng trái Rule 2.
8. S1 `index.md` DoD nói `minutes_per_day = 300` lỗi, nhưng test chưa tồn tại cho 3 màn khác; DoD kiểm "TOEIC 14 mục" nhưng không kiểm thứ tự nhóm.
9. 6 lệch spec–mockup đã nêu ở trên (nhóm menu TOEIC, giờ nhắc, band 5.5/4.0, "không có bỏ qua", thứ tự menu).
10. [design-system.md](../docs/specs/design-system.md) nói "giá trị token ở `globals.css`", mà mockup lại ghi "hex xấp xỉ từ oklch" → mockup và code có 2 nguồn màu, đã lệch.

Mockup:
11. Nút −/+ bước khảo sát 5 lệch hàng trên điện thoại.
12. Cài đặt máy tính: 6 thẻ, không mục lục/neo, không dấu "chưa lưu".
13. Ô ngày kiểu Mỹ `mm/dd/yyyy`, trái với người dùng VI.
14. Trang "Sắp có" cụt: không nút quay lại.
15. Tương phản: nút chính / chữ phụ Daynest chưa đạt 4,5:1 (xem quyết định).
16. Demo S1 xoá `mockups.html` cũ và dùng `demo/` (664 file ảnh + JS 60 KB): ảnh chụp lưu trong git làm repo nặng, và sẽ lệch ngay khi sửa CSS.
17. Mockup mỗi sprint mới sẽ tự viết CSS riêng nếu không có nguồn token chung → lệch (đúng nỗi lo của owner).

### Conclusion

Gom DB về 2 file là đúng hướng. Xem kế hoạch bên dưới.

## Kế hoạch gom tài liệu (owner yêu cầu: 2 file DB, kiến trúc chung)

- [x] A. Tạo `docs/specs/architecture/db-personal.md`: schema CUỐI của mọi bảng Cá nhân (gộp S1–S7), mỗi bảng 1 mục, cột "Sprint" ghi sprint thêm cột. Kèm trigger, RLS, dữ liệu mẫu.
- [x] B. Tạo `docs/specs/architecture/db-content.md`: schema cuối mọi bảng Nội dung (template/đề, từ, bài học…) + luật `version`/`archived_at`.
- [x] C. Xoá `sprint-N/design/db.md` (7 file) và `architecture/database.md`; sprint chỉ ghi "bảng nào dùng" và link sang 2 file trên.
- [x] D. Gộp `architecture/` còn: `index.md` (bản đồ + code hiện tại/đích), `two-projects.md` giữ luật chia + cache + tốc độ. Cân nhắc đổi tên theo yêu cầu "structure / architecture" (cần bạn chốt, xem dưới).
- [x] E. Sửa mọi link bị gãy (grep `design/db.md`, `database.md`), chạy kiểm link.
- [ ] F. Các việc ở Plan 1–6 phía trên (sửa lệch, token Daynest, script kiểm token, sửa UX).

## Kết quả

- [design-system.md](../docs/specs/design-system.md): bảng token sáng/tối theo Daynest (giữ Be Vietnam Pro); thêm `primary-foreground`, `primary-text` để đạt tương phản.
- Mockup `app.css`: đổi màu, bo 20/16, nút + ô cao 48; `tools/check-tokens.sh` → OK.
- UX: căn nút −/+ bước 5, "Về Tổng quan" ở trang Sắp có, sửa lỗi tiêu đề thẻ Cài đặt bị căn phải (trùng tên `.chead` với lịch → đổi `.calhead`). Ô ngày dd/mm/yyyy và dấu "chưa lưu" đã có sẵn.
- Chụp lại 60 ảnh (10 màn × 3 máy × sáng/tối).
- Chưa làm: mục lục nhảy nhanh trong Cài đặt (bỏ, vì chưa cần).
