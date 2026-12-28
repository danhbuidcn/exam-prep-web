# Mục chính tả "✓ Xong" mở lại đúng bài đã làm, rồi phát hành

Owner duyệt: 2026-12-28 08:47 "Owner trả lời "1A" (28/12 08:46) cho Change Request AC3 trong wip/2026-12-28-reopen-done-items.md (dòng 114): chọn A = lưu bài chính tả đã làm theo từng mục Lộ trình, để bấm mục "✓ Xong" mở lại đúng bài đó. Đi vào bản SAU 1.0.5: chỉ bắt đầu sửa code sau khi mục Phát hành 1.0.5 của plan đó xong, không chờ chung và không chen vào bản 1.0.5."

Chạy: tại chỗ
Nhịp: vừa
Lịch: dev → dev → tech-lead → qa → devops
Phụ thuộc cứng: 2026-12-28-reopen-done-items.md

## Input
Owner (2026-12-28 08:47): câu trích trên.

## Context
Ai · để làm gì · thành công: người học trên điện thoại · xem lại đúng bài chính tả đã làm ở một mục Lộ trình · bấm mục "✓ Xong" thấy tổng kết của đúng bài đó.

- Chờ: mục "Phát hành" (1.0.5) của [plan reopen](2026-12-28-reopen-done-items.md) phải xong. Đó là mục cuối file nên plan này chờ cả file. Chạy `coord-run` thì đưa cả 2 file.
- Nguyên nhân: `packages/core/src/modules/learning-road/application/road-targets.ts` (khoảng dòng 82) chọn bài "đang dở → chưa làm → đầu tiên" mỗi lần tải, không lưu mục nào dùng bài nào.
- Đã có sẵn từ plan reopen (mục "Kết quả chép chính tả"): màn tổng kết mở lại, nút làm lại, `lastDoneId` (`dictation/application/browse-dictation.ts`), `GET /ielts/road/items/:key/done`.
- Link Lộ trình đã kèm `from=road&node=<khoá mục>` (khoá dạng `d1i3`, `road-targets.ts` dòng 20).
- Đề xuất kỹ thuật (DEV được đổi, ghi lý do):

| Cách | Được | Mất |
| --- | --- | --- |
| A1 (khuyên): thêm cột `road_item_key` (cho phép trống) vào `dictation_attempts` | ít code, dùng RLS sẵn có | mục không có lượt làm thì không nhớ |
| A2: bảng riêng mục ↔ bài | nhớ cả bài chưa bấm làm | thêm bảng, RLS, code đọc ghi |

| Mã | Given / When / Then |
| --- | --- |
| AC1 | Given mục `d1i3` đã làm xong bài "Ở chợ" (8 câu) từ Lộ trình · When bấm mục "✓ Xong" · Then hiện tổng kết đã lưu của "Ở chợ", không tạo lượt mới |
| AC2 | Given 2 mục chính tả đã xong bằng 2 bài khác nhau X, Y · When bấm lần lượt · Then mục 1 mở X, mục 2 mở Y |
| AC3 | Given đang xem tổng kết · When bấm làm lại · Then chạy từ "Câu 1", cùng bài; mục vẫn "✓ Xong"; xong lượt mới thì mở lại thấy lượt mới nhất của mục đó |
| AC4 | Given mục làm dở (câu 3/8) · When quay lại từ Lộ trình · Then vào đúng bài đó, đúng chỗ dở |
| AC5 | Given người B · When bấm cùng khoá mục · Then không thấy bài hay lượt của người A |
| AC6 | Given mục xong trước bản này (chưa lưu bài) · When bấm · Then như 1.0.5, không lỗi |

| Trạng thái | Hành vi |
| --- | --- |
| Chưa làm | chọn bài như hiện nay |
| Bài đã lưu không còn trong nội dung | chọn bài như hiện nay |
| Lỗi mạng, đang tải, chưa đăng nhập | giữ màn và thông báo sẵn có |

Giả định (tầng 1–2, hoàn tác được):
- Không đoán lại bài cho mục xong trước bản này (AC6): đoán theo ngày giờ có thể mở sai bài.
- Chỉ lưu khi làm từ Lộ trình; làm ở trang luyện không gắn vào mục nào.
- Mục đạt "xong" bằng đường khác (vd thi chặng) không có bài đã lưu: như AC6.
- Phiên bản dự kiến 1.0.6, `versionCode` 20; DevOps kiểm số đang chạy trước khi dùng.

Ràng buộc:
- Không thêm hay đổi hình, chữ nào. Cần màn mới thì dừng, ghi `Cần owner/PO:`.
- Migration chỉ thêm, không sửa hay xoá dữ liệu cũ; client cũ không gửi khoá mục vẫn chạy.
- Commit + push sau mỗi ô. Mục dev chỉ chạy test phần mình sửa.
- Bản đồ mã: `/home/thuongbv/Documents/AI_coordinator/projects/exam-prep-web/codemap/README.md`.

| Yêu cầu | Tiêu chí | Mục | Kiểm |
| --- | --- | --- | --- |
| Lưu bài theo mục | AC2, AC5, AC6 | Lưu bài theo mục | test core + API |
| Mở lại đúng bài | AC1, AC3, AC4 | Mở đúng bài | test + QA |
| Bản sau 1.0.5 | AC1, AC2 trên PROD | Phát hành | kiểm PROD |

## Plan

## Mục: Lưu bài theo mục
Vai: dev
- [ ] 1. Migration theo cách A1, `npm run db:reset` + `db:types` (chạy trong docker, `docs/decisions.md` 2026-11-28). Commit, push.
- [ ] 2. Test đỏ rồi sửa core + API: tạo lượt nhận khoá mục (tuỳ chọn, kiểm đúng dạng); người khác không đọc được. Commit, push.
- [ ] 3. Web gửi khoá mục khi mở từ Lộ trình, cả khi làm lại (`use-dictation-run.ts`). Test, commit, push. `### Kết quả`.

## Mục: Mở đúng bài
Vai: dev
Phụ thuộc cứng: Lưu bài theo mục
- [ ] 1. Test đỏ rồi sửa `road-targets.ts`: mục có lượt đã lưu thì link tới bài đó (AC1, AC2, AC4, AC6). Commit, push.
- [ ] 2. Tổng kết mở lại lấy lượt xong mới nhất **của mục đó**, không lấy của bài nói chung (AC1, AC3); mục đã lưu bài không dùng lượt làm ở trang luyện. Test, commit, push. `### Kết quả`.

## Mục: Rà code
Vai: tech-lead
Phụ thuộc cứng: Mở đúng bài
- [ ] 1. Rà diff: migration an toàn, RLS giữ nguyên, không lộ lượt người khác, client cũ vẫn chạy, không đổi giao diện. Sửa lỗi nhỏ, push. `### Kết quả`.

## Mục: Kiểm thử
Vai: qa
Phụ thuộc cứng: Rà code
- [ ] 1. Web cục bộ, 390×844, bấm **từ màn Lộ trình**: AC1–AC6, mỗi AC ĐẠT/KHÔNG + ảnh vào `wip/assets/`. Tắt docker sau khi xong.
- [ ] 2. `npm test` + `npm run check`. Lỗi thì sửa nhỏ, kiểm lại; chưa đạt thì `## Handoff`. `### Kết quả`.

## Mục: Phát hành
Vai: devops
Phụ thuộc cứng: Kiểm thử
Deploy: có
- [ ] 1. Kiểm 1.0.5 đã phát hành; kiểm khoá ký, biến môi trường (`docs/release.md`). Ghi đường lùi.
- [ ] 2. Sao lưu DB PROD, `db push --dry-run`, rồi đẩy migration trước khi deploy web.
- [ ] 3. `scripts/release.sh <version> <versionCode>` (dry-run trước) theo `docs/release.md`.
- [ ] 4. Kiểm PROD: `app_config`, link tải, AC1 + AC2 bằng tài khoản thử. Không đạt thì lùi.
- [ ] 5. Ghi `docs/release.md`, quyết định 1A vào `docs/decisions.md`; commit, push. `### Kết quả`.

## Kết quả
