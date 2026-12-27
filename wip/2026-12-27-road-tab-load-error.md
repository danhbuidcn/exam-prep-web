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
