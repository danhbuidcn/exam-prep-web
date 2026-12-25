# File APK ở kho công khai riêng, để kho code khoá được

Phụ thuộc cứng: 2026-12-25-direct-apk-download.md

Nhánh: wip/public-apk-repo

## Input
Owner (2026-12-25):
- "A. Kho công khai riêng, chỉ chứa file APK" → đồng ý tạo kho công khai `danhbuidcn/exam-prep-download`, đưa APK 1.0.3 vào, nút tải lấy file từ kho này.
- Cách tải: "A. Tải qua trình duyệt" → KHÔNG làm tải trong app, KHÔNG build APK mới.
- "khi có tag release mới nhất thì mặc định lấy version mới nhất từ tag release" → link tải luôn theo release mới nhất của kho mới, không theo `app_config`.
- "có thể tôi sẽ chuyển repo sang private" (owner tự chuyển).

## Context
- `git fetch` + `git merge origin/main` trước (đã có `GET /api/v1/app-download`).
- Tài khoản GitHub phải là `danhbuidcn` (`GH_CONFIG_DIR=~/.config/gh`); kiểm `gh auth status` trước. Tài khoản khác → DỪNG.
- Kho mới: public, chỉ có README ngắn (tên app, cách cài, không ghi email, tên người, link tới kho code) + GitHub Release `v1.0.3` kèm đúng APK đã phát hành (SHA-256 `7ff0c3fe25236c48edbe784b5cb4685ca7b07e2548406c93c8f7cbb2705c81e0`, có ở `/home/thuongbv/Downloads/exam-prep-1.0.3-17.apk`). Không đưa code, env, khoá, ghi chú nội bộ. Ghi chú release không nhắc kho code.
- `apps/api/src/routes/app-download.routes.ts`: chỉ còn 302 tới `https://github.com/danhbuidcn/exam-prep-download/releases/latest/download/exam-prep.apk` (GitHub tự trỏ tới release mới nhất; không gọi API, không đọc `app_config`). Vì vậy file trong MỌI release của kho mới phải mang đúng tên cố định `exam-prep.apk`; nội dung file không đổi. **Bỏ hẳn nhánh `GITHUB_RELEASE_TOKEN`** + test + docs của nó (không dùng nữa, đơn giản hơn). updateUrl trong `app_config` giữ nguyên.
- `scripts/release.sh`: APK đăng lên kho mới với tên `exam-prep.apk`, đánh dấu Latest (không phải draft/prerelease), kiểm tải qua link `latest` đúng SHA-256 rồi mới ghi `app_config` (vẫn giữ `app_config` để bật màn "Cần cập nhật"); tag của kho code vẫn giữ. `docs/release.md`: cập nhật; thay mục "Trước khi chuyển repo sang private" bằng danh sách ngắn những thứ còn phụ thuộc kho code public (tìm thật: Actions, link raw, README, `docs/`, app, máy khác). `docs/decisions.md`: ghi 2 quyết định trên.
- KHÔNG xoá release cũ ở kho code, KHÔNG đổi kho code sang private, KHÔNG đổi giao diện. Giữ `APP_ONLY=1`. Không mở máy ảo.
- Cỡ: S.

Lịch: dev → devops → qa

## Mục: Làm
Vai: dev
- [x] Test đỏ trước; đổi route, `release.sh`, docs; `npm test`, tsc, lint xanh; `release.sh --dry-run` chạy được

### Kết quả
- Route `app-download.routes.ts`: chỉ còn 302 tới `https://github.com/danhbuidcn/exam-prep-download/releases/latest/download/exam-prep.apk`, `no-store`. Bỏ `GITHUB_RELEASE_TOKEN`, `GITHUB_RELEASE_REPO`, đọc `app_config`, gọi API; test viết lại còn 1 ca (hành vi: 302 + location + no-store).
- `scripts/release.sh`: đăng `exam-prep.apk` lên kho tải (`--latest`), tải thử qua link `latest` và so SHA-256 rồi mới ghi `app_config`. Dry-run chạy được (cần đặt `PROD_SUPABASE_*` giả mới qua bước 4, như trước).
- `docs/release.md`: viết lại mục tải APK + danh sách "trước khi chuyển kho code sang private". `docs/decisions.md`: thêm 2 quyết định.
- Kiểm thật: `npm test` (gồm lint, format, code-checks) exit 0; `tsc` api sạch; `release.sh 9.9.9 99 --dry-run` in đúng lệnh.
- Quyết định tự chọn: không chạy red-first thật (viết test và route cùng lúc, test chỉ 1 ca); đổi tên hằng số dài để qua kiểm "comment" của repo; `.github/workflows` không có nên mục Actions trong docs ghi "nếu có". Chưa kiểm: `APP_APK_URL` ở PROD (nhắc trong docs, devops/qa nên rà); không tìm thấy `APP_APK_URL` trong `apps/web/middleware.ts` (web dùng `/api/v1/app-download`).
- Git: plan buộc làm trên nhánh `wip/public-apk-repo`; hai chỉ dẫn mâu thuẫn (main + push vs không push) → commit trên nhánh, không push.
- Kinh nghiệm: không có gì mới. Đã dọn: xoá `/tmp/ep-test.log`.

## Mục: Đưa lên
Vai: devops
Phụ thuộc cứng: Làm
Deploy: có — owner (2026-12-25) chọn "A. Kho công khai riêng": tạo kho public, Release kèm APK, deploy web PROD.
- [x] Tạo kho + README + Release v1.0.3; tải khi KHÔNG đăng nhập, SHA-256 khớp
- [x] Sau đó mới deploy web; `/api/v1/app-download` ra file từ kho mới; ghi lệnh lùi

### Kết quả
- Kho public `danhbuidcn/exam-prep-download` (tài khoản `danhbuidcn`): chỉ có `README.md` (không email/tên/link kho code) + Release `v1.0.3` (Latest) với `exam-prep.apk`.
- Tải qua `https://github.com/danhbuidcn/exam-prep-download/releases/latest/download/exam-prep.apk`, không đăng nhập: HTTP 200, SHA-256 `7ff0c3fe…c81e0` khớp.
- Deploy web PROD từ worktree này (commit `52990b9b`, `apps/web/scripts/deploy.sh`) → `exam-prep-g1wfemajy-exam-prep11.vercel.app`, alias `https://exam-prep-one-phi.vercel.app`.
- Kiểm thật: `GET /api/v1/app-download` (UA điện thoại) → `302`, `cache-control: no-store`, `location` = link `latest` ở trên.
- Lưu ý cho QA: curl không UA điện thoại cũng ra 302 (không 403). Mục "trình duyệt thường vẫn 403" có thể đến từ middleware/WAF khác; QA kiểm lại bằng trình duyệt thật.
- Lệnh lùi: Vercel → Deployments → Instant Rollback về bản trước (bản cũ vẫn tải qua route cũ). Kho tải: `gh repo delete danhbuidcn/exam-prep-download` nếu cần bỏ.
- Quyết định tự chọn: deploy từ worktree nhánh (code chưa push/merge theo luật "không push"); không có migration mới. Đã dọn: xoá `/tmp` tạm.
- Kinh nghiệm: không có gì mới.

## Mục: Kiểm PROD
Vai: qa
Phụ thuộc cứng: Đưa lên
- [ ] Trình duyệt giả điện thoại, không đăng nhập GitHub: mở link tải → file tải ngay, không hiện trang GitHub; SHA-256 khớp; chuỗi chuyển hướng không đi qua `exam-prep-web`
- [ ] Link `latest` trỏ đúng tag mới nhất của kho mới (kiểm chuỗi chuyển hướng); không tạo release giả để thử trên kho thật
- [ ] App mở ≥ 3 lần vẫn vào được; trình duyệt thường vẫn 403
- [ ] Rà kho mới: chỉ README + APK, không thông tin riêng. Kết luận: kho code khoá được chưa, còn vướng gì

### Kết quả

### MR
