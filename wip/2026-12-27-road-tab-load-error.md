# GẤP: tab "Lộ trình" trên bản thật báo "Không tải được"

Owner duyệt: 2026-12-27 19:10 "Fix. Các trang khác vẫn hoạt động tốt"
Chạy: tại chỗ
Lịch: dev → devops → qa (quét bản đồ code chạy riêng, không chặn việc sửa)
Cỡ: S

## Input
Owner (2026-12-27 19:10): "Fix. Các trang khác vẫn hoạt động tốt"

Ảnh: `docs/owner-ref/2026-12-27-1910-intake-1.jpg` (18:52, app điện thoại, tab "Lộ trình": "Không tải được. Kiểm tra mạng rồi thử lại.", nút "Thử lại").

## Context
- Lỗi trên PROD `https://exam-prep-one-phi.vercel.app`; app điện thoại là WebView (khung web trong app) chạy từ đó. Các tab khác chạy tốt.
- Owner đã cho tự deploy và release việc này (điều phối chuyển lời, 2026-12-27 19:10). Không hỏi owner câu kỹ thuật.
- Nghi phạm, CHƯA kiểm: release v1.0.4 hôm nay (web ở `6133ced0`), nhất là `259d5856` (mục chưa xong của ngày đã xong mở được bài). File đổi: `road-days.ts`, `road-links.ts` (`apps/*/src/modules/learning-road/application/`), `day-map.ts` (`packages/core`), `day-map-parts.tsx` (`apps/web/src/_pages/road/map/ui/`). Kế hoạch cũ: [road-step](2026-12-27-road-step-and-daily-filter.md).
- Lỗi có thể chỉ hiện với dữ liệu thật (vd tài khoản đã có ngày "xong" còn mục chưa xong). Test cục bộ xanh chưa đủ.
- Đây không phải việc chuyển khoá ký (phiếu 185412).
- Giao diện: không đổi gì người dùng thấy. Chỉ sửa để trang tải lại như thiết kế đã duyệt.
- Kiểm PROD cần đăng nhập. Giả định: tạo 1 tài khoản thử trên PROD bằng khoá quản trị trong `apps/web/.env.local` (hoặc env `PROD_SUPABASE_*`), xong thì xoá. Không đọc/sửa dữ liệu người dùng thật ngoài đọc để tìm lỗi. `APP_ONLY` bật: trình duyệt kiểm phải có đuôi `ExamPrepApp` trong user agent.
- Deploy: `docs/release.md` (worktree sạch ở commit đã push). Lùi web: Vercel Instant Rollback; bản trước v1.0.4 là `dpl_5J6m5UeEoWkAZCH4sNzyg8qaFSj8`.

## Mục: Tìm nguyên nhân và sửa
Vai: dev
Model: opus — lỗi GẤP trên bản thật, chưa rõ nguyên nhân
### Handoff
Dừng 2026-12-27 vì phiên chạm giới hạn ngữ cảnh. **Chưa tìm ra nguyên nhân, chưa sửa code sản phẩm, chưa lùi web.**

Đã biết (đã chạy thật):
- Thẻ trong ảnh là `apps/web/app/**/error.tsx` (trang vỡ khi vẽ; chữ `state.errorTitle`), không phải `BlockError` (chữ khác, không có dòng "Kiểm tra mạng").
- Log Vercel 18:46–18:53: 4 lượt `/ielts/plan` đều 200 (18:51:43, 18:51:52 hai lượt, 18:52:22), không kèm dòng lỗi. API log này không trả dòng log nào cho mọi trang, nên chưa loại được lỗi phía máy chủ.
- PROD, tài khoản thử, 390 px, đuôi `ExamPrepApp`: tab tải được khi mới tạo, khi xong ngày 1 và khi xong ngày 2 (đang ở ngày 3, mỗi ngày xong còn 2 mục chưa xong; `href` đủ). Bấm link nội bộ vào tab: chỉ thử lúc chưa có tiến độ, tải được. Vậy `259d5856` không gây lỗi với dữ liệu này. Tài khoản thử đã xoá.
- 18:52:30 owner mở `node=d3i1`, nên owner có vẻ cũng ở ngày 3.

Giả thuyết đang theo, CHƯA kiểm: `apps/web/public/sw.js` (bộ nhớ đệm trong app, `exam-prep-v3`) trả bản trang cũ tới 24 giờ. Sau deploy v1.0.4, bản cũ gọi file JS của bản trước; file đó không còn trên máy chủ → trang vỡ. Skew protection (giữ file bản cũ) trên Vercel đang tắt. Tab khác không vỡ có thể vì file JS của chúng không đổi.

Phiên 2 (2026-12-27), đã chạy thật:
- Đã build sẵn 2 bản ở `/tmp/ep-sw-repro/{old,new}` (`old` = `52990b9b`, commit code ngay trước v1.0.4, giả định là bản trước trên PROD; `new` = `6133ced0`). Tên nhiều file JS khác nhau giữa 2 bản.
- Kịch bản "mở thẳng tab, file JS cũ còn trong bộ nhớ đệm": đổi sang bản mới, tab vẫn tải được, tải lại cũng được. Không vỡ.
- CHƯA có kết quả sau khi đổi bản cho 3 kịch bản còn lại: file JS cũ đã mất khỏi bộ nhớ đệm; bấm tab khi còn dữ liệu trang cũ; app mở sẵn lúc deploy.
- Kịch bản bấm tab ở bản cũ (chưa đổi bản): 1 lượt không thấy bản đồ sau 8 giây, 1 lượt chờ khoảng 30 giây vẫn chưa sang trang. Chưa biết do mạng máy này tới PROD hay do lỗi thật.
- Đọc diff `52990b9b..6133ced0`: chưa thấy chỗ nào làm vỡ khi vẽ. Lỗi API của tab bị `settle` bắt và hiện `BlockError`, nên không ra thẻ trong ảnh. `getProfile()` trong `road-map-page.tsx` không được bắt: nó lỗi thì ra đúng thẻ trong ảnh.

Bước tiếp theo:
1. Chạy tiếp `bash /tmp/ep-sw-repro/run.sh` (~75 giây, cổng 3977, dữ liệu PROD qua tài khoản thử tự xoá). Phần chuẩn bị quá chậm: riêng đăng nhập và mở trang đầu mất ~37 giây, nên hết giờ trước khi đổi bản. Tách mỗi kịch bản một lượt chạy (lọc mảng `all` trong `repro.mjs`), chạy lần lượt vì máy chỉ được mở 1 trình duyệt. Bị cắt giữa chừng → `bash /tmp/ep-sw-repro/run.sh clean` xoá tài khoản `qa-road-*` sót. Ghi nguyên văn lỗi trình duyệt.
2. Đúng → sửa `sw.js` (không đổi giao diện), viết test. Sai → so dữ liệu khác của owner: `sessionStorage` (`use-day-just.ts`, `use-road-just.ts`), survey, band, milestone.
3. Chưa nên lùi web: tài khoản thử trên bản hiện tại chạy tốt; nếu lỗi do bộ nhớ đệm thì lùi có thể không chữa được.

File tạm còn lại (lệnh dời/dọn bị từ chối quyền): `apps/web/scripts/tmp-prod-road.mjs` (script thử PROD, chưa commit; cần env `PURL`, `PKEY` lấy lúc chạy, tự xoá tài khoản), `/tmp/ep-vlog.sh "<từ>" "<đến>"` (lấy log Vercel), `/tmp/ep-win`, `/tmp/ep-l.json`, `/tmp/ep-l2.json`, `/tmp/ep-w.sh`, `/tmp/ep-sw-repro` (1,3 GB, giữ để khỏi build lại). Xong việc thì xoá. Không còn máy chủ, trình duyệt hay tài khoản thử nào sót.

- [ ] Lấy lỗi thật: log Vercel của trang Lộ trình (khoảng 18:52 27/12) hoặc mở PROD bằng tài khoản thử. Ghi nguyên văn lỗi và nguyên nhân.
- [ ] Viết test tái hiện (đỏ) với đúng kiểu dữ liệu gây lỗi, rồi sửa gốc (xanh). Gấp mà chưa sửa được trong phiên → lùi web theo Context và ghi lại.
- [ ] `npm test` và `npm run check` xanh. Commit, push. `### Kết quả sửa` (nguyên nhân, file, test, có migration không).

## Mục: Soát
Vai: tech-lead
Phụ thuộc cứng: Tìm nguyên nhân và sửa
- [ ] Soát diff bản sửa: đúng gốc lỗi, không đổi quyền/dữ liệu ngoài ý, không đổi giao diện. Sai → sửa nhỏ nhất, chạy lại test, push. `### Kết quả soát`.

## Mục: Deploy và release
Vai: devops
Phụ thuộc cứng: Soát
Deploy: có — owner đã cho tự deploy và release việc này (2026-12-27 19:10).
- [ ] Deploy web PROD theo `docs/release.md` (migration trước nếu có). Ghi commit, deployment, cách lùi.
- [ ] Release: chỉ build APK mới khi `apps/mobile` đổi; không đổi thì ghi "web đủ, app tự nhận" và không build. `### Kết quả deploy`.

## Mục: Kiểm trên PROD
Vai: qa
Phụ thuộc cứng: Deploy và release
- [ ] Mở tab "Lộ trình" trên PROD ở 390 px, user agent có `ExamPrepApp`, tài khoản thử có ≥ 1 ngày đã xong còn mục chưa xong: trang tải được, không có "Không tải được", mở được 1 bài. Tải lại 3 lần vẫn được.
- [ ] Mở 4 tab còn lại (Hôm nay, Hằng ngày, Luyện tập, Tôi): vẫn chạy. Xoá tài khoản thử. `### Kết quả kiểm` + 2–3 bước thử tay cho owner.

## Mục: Quét bản đồ code
Vai: dev
Cỡ: S (≤ 40 lượt)
- [x] Chỉ quét `apps/web/src`, `apps/api/src`, `packages/core/src`: ghi bản đồ vào `/home/thuongbv/Documents/AI_coordinator/projects/exam-prep-web/codemap/` (`README.md` có `## Bảng gốc`, thư mục chưa quét ghi `(chưa quét)`), mỗi bản đồ ≤ 120 dòng, mở file khi tên chưa đủ rõ (≤ 40 dòng đầu). Không sửa file trong repo.
- [x] `/home/thuongbv/Documents/AI_coordinator/bin/codemap-check exam-prep-web` exit 0. `### Kết quả bản đồ`.

### Kết quả
#### Kết quả bản đồ
- `codemap-check exam-prep-web`: `codemap ok: 1004 files`, exit 0.
- `README.md` + 10 bản đồ; cả 11 file 378 dòng, mỗi file ≤ 84 dòng. Quét ở `a940e1ce`. Khoảng 15 lượt.
- Còn `(chưa quét)`: `apps/mobile`, `apps/web/app`, `apps/web/scripts`, `apps/web/public`, `packages/shared`, `packages/i18n`, `content`, `supabase`, `scripts`, `tools`, `docs`, `wip`, `docker`, `playbook`.
- Quyết định tự chọn: mỗi dòng bản đồ là 1 thư mục (liệt kê tên file), không phải 1 file. Cách này giữ bản đồ ngắn; đổi lại mô tả từng file ít hơn. Mô tả dựa trên tên file và tên hàm xuất, chưa đọc hết code.
- Đã dọn: CHƯA xoá được thư mục `/tmp/cm.9cBYDD` và file `/tmp/cm_desc.py` (lệnh xoá bị từ chối quyền).
- Kinh nghiệm: không có gì mới.

## Kết quả
