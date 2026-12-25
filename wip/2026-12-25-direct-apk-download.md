# Bấm tải trong app là tải thẳng APK mới nhất, không qua trang GitHub

Nhánh: wip/direct-apk-download

## Input
Owner (2026-12-25): "tôi muốn click download ở app thì cho download latest version luôn thay vì redirect đến github tag. vì có thể tôi sẽ chuyển repo sang private."

## Context
- APK khoảng 87 MB, đang ở GitHub Release. Repo private → link `github.com/.../releases/...` trả 404 với người ngoài.
- **Hướng (coordinator chọn; đổi thì ghi lý do):** 1 đường cố định trên máy chủ của app, ví dụ `GET /api/v1/app-download` (`/api/v1/*` đã mở cho trình duyệt), trả 302:
  - Có env `GITHUB_RELEASE_TOKEN` (token chỉ đọc, chỉ ở máy chủ): gọi GitHub API lấy asset của tag, `Accept: application/octet-stream`, `redirect: manual` → chuyển tiếp tới link tạm có chữ ký GitHub trả về. File không chạy qua Vercel. Chạy được khi repo private.
  - Chưa có token: 302 tới link APK công khai (không gọi API GitHub, vì giới hạn 60 lần/giờ mỗi IP).
  - Tải đúng bản trong `app_config` (tag `v<version>`, file `exam-prep-<version>-<versionCode>.apk`), không lấy "latest" của GitHub. Lỗi → 503 JSON ngắn, không chuyển về trang GitHub. `cache-control: no-store`.
  - Không nhận tham số từ người gọi (tránh chuyển hướng tuỳ ý). Không để lộ token trong response, log, lỗi, bundle trình duyệt. Kiểm host của link nhận về thuộc GitHub.
- `app_config` updateUrl → đường trên. App đã cài (1.0.x) đọc link từ máy chủ nên KHÔNG cần APK mới; kiểm lại điều này trong code `apps/mobile/src/features/version/`.
- Bỏ mọi link `github.com/.../releases` mà người dùng gặp: trang chặn (`apps/web/middleware.ts`: `APK_URL` và điều kiện chỉ nhận `https://github.com/`), mục Phiên bản trong Cài đặt web, chỗ khác nếu có.
- Bấm link này TRONG WebView: cùng host nên `staysInApp` giữ lại trong app, sau đó 302 sang host khác. Đọc `WebShell.tsx`: phải mở ra trình duyệt để tải, không được ra trang trắng. Không chắc trên APK đã phát hành → cho nút trong Cài đặt web dùng cách chắc chắn hơn; ghi rõ phần chưa kiểm trên máy thật.
- `scripts/release.sh`, `docs/release.md`: bản sau ghi updateUrl = đường cố định; kiểm tải qua đường này thay link GitHub. Ghi mục "Trước khi chuyển repo sang private": đặt token, kiểm tải bằng token, thứ khác phụ thuộc repo public.
- KHÔNG đổi chữ, màu, vị trí, hộp thông báo. KHÔNG đổi repo sang private (owner tự làm). KHÔNG build APK, không mở máy ảo. Giữ `APP_ONLY=1`.
- Token owner sẽ đặt ở `/home/thuongbv/Documents/Projects/laboratory/ENV/Exam Prep Web/github-release.env`. Lúc này CÒN TRỐNG → làm hết phần không cần token; test nhánh có token bằng server giả. Có token lúc deploy → đặt vào Vercel Production (không in ra) rồi kiểm thật.
- Cỡ: M.

Lịch: dev → security → devops → qa

## Mục: Làm
Vai: dev
- [x] Test đỏ trước (có token, không token, GitHub lỗi, thiếu `app_config`, host lạ); code; `npm test`, tsc, lint xanh
- [x] Đổi trang chặn, Cài đặt web, `release.sh`, `docs/release.md`; ghi Kết quả

### Kết quả
- Đã làm: `GET /api/v1/app-download` ([app-download.routes.ts](../apps/api/src/routes/app-download.routes.ts)). Đọc `app_config` → tag `v<ver>`, file `exam-prep-<ver>-<code>.apk`. Có `GITHUB_RELEASE_TOKEN`: hỏi GitHub API (`redirect: manual`), chuyển tiếp 302 tới link có chữ ký, kiểm host (`github.com`, `*.githubusercontent.com`, https). Không token: 302 tới link công khai. Lỗi / thiếu `app_config` / giá trị lạ / host lạ → 503 JSON ngắn. `cache-control: no-store`, không nhận tham số, token không vào response.
- Test: 13 ca mới (token, không token, GitHub lỗi, mạng lỗi, thiếu asset, thiếu `app_config`, 4 host lạ, 3 giá trị `app_config` lạ). Chạy đỏ trước (thiếu module), rồi xanh. `npm test` (check + mọi workspace), tsc api/web xanh. Lint 0 lỗi.
- Trang chặn ([middleware.ts](../apps/web/middleware.ts)): nút trỏ `/api/v1/app-download`; bỏ đoạn script tra link GitHub và env `APP_APK_URL` (mã thừa). HTML không còn `github.com`. Chữ, màu, vị trí không đổi.
- `scripts/release.sh`: `update_url` = `<web>/api/v1/app-download` (mặc định host PROD, đổi bằng `APP_BASE_URL`). [docs/release.md](../docs/release.md): thêm bước kiểm tải, mục "Tải APK qua máy chủ của app" và "Trước khi chuyển repo sang private" (quyền token tối thiểu: `Contents: Read-only`, 1 repo).
- Kiểm thật: link công khai 1.0.3 trả 302 tới `release-assets.githubusercontent.com` (đúng host cho phép). Nhánh có token chỉ test bằng GitHub giả (token còn trống).
- Quyết định tự chọn: (1) "Cài đặt web" không có link GitHub nào (chỉ hiện số phiên bản) → không sửa gì, tránh đổi giao diện. (2) Màn "Cần cập nhật" của app dùng `Linking.openURL` (mở trình duyệt hệ thống), không qua WebView → app 1.0.x không cần APK mới. (3) Dùng `minVersionCode` làm versionCode trong tên file (khớp `release.sh`). (4) Repo mặc định `danhbuidcn/exam-prep-web`, đổi bằng `GITHUB_RELEASE_REPO`.
- Chưa kiểm: nút trên trang chặn khi mở TRONG WebView của APK đã phát hành (cùng host → `staysInApp` giữ lại, rồi 302 sang host khác; chưa rõ có ra trang trắng). Trang chặn chỉ hiện cho trình duyệt thường, nên đường chính không đi qua WebView. Tay thử trên máy thật: mở link `/api/v1/app-download` trong Chrome điện thoại → tải APK; màn "Cần cập nhật" bấm nút → tải APK. Nhánh có token: chờ owner đặt token, kiểm lúc deploy.
- Git: worktree nằm trên nhánh `wip/direct-apk-download` nên commit tại đây, không push (quy tắc "không push" của runner; dòng "làm trên main + push" mâu thuẫn với worktree).
- Kinh nghiệm: worktree mới chưa có `node_modules` → `npm ci --ignore-scripts` trước khi chạy test.
- Đã dọn: không có tiến trình/thư mục tạm còn lại.

## Mục: Rà bảo mật
Vai: security
Phụ thuộc cứng: Làm
- [x] Token không lộ; không chuyển hướng tuỳ ý; quyền token tối thiểu ghi trong docs

### Kết quả
- Kết luận: đạt, không cần sửa code.
- Token không lộ: chỉ gửi tới `api.github.com`. Lệnh gọi lần 2 dùng `redirect: "manual"`, nên token không theo link có chữ ký sang host khác. Lệnh gọi lần 1 dùng `redirect: "error"`. Response, lỗi (503 JSON cố định) không chứa token; route không có `console.*`; `catch` nuốt lỗi. Token chỉ ở `process.env` phía máy chủ (không `NEXT_PUBLIC_`, web không đọc).
- Không chuyển hướng tuỳ ý: route không đọc query/header. Tag và file lấy từ `app_config`, phải khớp `^\d+\.\d+\.\d+$` và số nguyên. Repo lấy từ env máy chủ. Link nhận về phải là https, host `github.com` hoặc `*.githubusercontent.com` (có dấu chấm đầu, nên `evilgithubusercontent.com` bị chặn). Test 4 host lạ xanh.
- Quyền token: [docs/release.md](../docs/release.md) ghi fine-grained token, 1 repo, chỉ `Contents: Read-only`, hạn ~90 ngày.
- Test: `vitest app-download.routes.test.ts` 13/13 xanh.
- Rủi ro còn lại (không sửa, ghi nhận): đường này công khai, không giới hạn tần suất. Mỗi lần gọi tốn 2 lệnh API GitHub; kẻ xấu gọi dồn có thể dùng hết hạn mức 5000 lệnh/giờ của token → tải APK trả 503 tới khi hết giờ. Không lộ dữ liệu. Nếu thành vấn đề: thêm giới hạn theo IP ở Vercel (WAF) hoặc cache ngắn ~60 giây. Đề xuất cho owner, không tự làm (đổi hành vi).
- Kinh nghiệm: không có gì mới.
- Đã dọn: không có tiến trình/thư mục tạm.

## Mục: Đưa lên
Vai: devops
Phụ thuộc cứng: Rà bảo mật
Deploy: có — owner (2026-12-25): "click download ở app thì cho download latest version luôn": deploy web PROD + đổi updateUrl trong `app_config`.
- [x] Deploy web từ worktree sạch; kiểm đường tải ra APK 1.0.3 SHA-256 `7ff0c3fe…81e0` TRƯỚC, rồi mới đổi updateUrl (giữ 1.0.3 / 17); ghi lệnh lùi cả hai

### Kết quả
- Đã làm: deploy web PROD (`apps/web/scripts/deploy.sh`, từ worktree sạch ở commit nhánh; `db push --dry-run` báo up to date) → https://exam-prep-one-phi.vercel.app. Kiểm TRƯỚC khi đổi updateUrl: `/api/v1/app-download` trả 302 (`no-store`) tới link công khai (chưa có token); tải về 87 479 925 byte, SHA-256 `7ff0c3fe…81e0` khớp APK 1.0.3.
- Rồi đổi `app_config` (1.0.3 / 17 giữ nguyên): `update_url` = `https://exam-prep-one-phi.vercel.app/api/v1/app-download`. `/api/v1/app-version` trả link mới; tải qua link đó, SHA-256 vẫn khớp.
- Lệnh lùi:
  - `app_config` (PATCH `$PROD_URL/rest/v1/app_config?id=eq.true` với service-role key, body `{"update_url":"https://github.com/danhbuidcn/exam-prep-web/releases/download/v1.0.3/exam-prep-1.0.3-17.apk"}`). Khoá lấy bằng `GET /v1/projects/lhgpruivqpxfnmqixtoc/api-keys?reveal=true`.
  - Web: Vercel → Deployments → Instant Rollback về bản trước.
- Chưa có token (`github-release.env` còn trống): nhánh có token chưa kiểm trên PROD.
- Quyết định tự chọn: lấy `.env.local` từ thư mục chính chép vào worktree để chạy `deploy.sh` (file bị git bỏ qua, đã xoá sau); không push (worktree ở nhánh, theo quy tắc runner).
- Kinh nghiệm: không có gì mới.
- Đã dọn: xoá `apps/web/.env.local` tạm và thư mục /tmp; không tiến trình nào còn chạy.

## Mục: Kiểm PROD
Vai: qa
Phụ thuộc cứng: Đưa lên
- [x] Trình duyệt giả điện thoại: bấm nút ở trang chặn → tải file ngay, không qua trang GitHub; `/api/v1/app-version` trả link mới; SHA-256 khớp
- [x] App mở ≥ 3 lần (có service worker) vẫn vào được; trình duyệt thường vẫn 403; HTML/JS người dùng nhận không còn link `releases/`
- [x] Phần cần điện thoại thật → ghi "chưa kiểm" + các bước. Kết luận

### Kết quả
- Kết luận: ĐẠT phần kiểm được bằng lệnh. Phần trong APK thật: chưa kiểm (xem dưới).
- Trang chặn (UA điện thoại, không có `ExamPrepApp`): `GET /` → 403; HTML chỉ có 1 link `href="/api/v1/app-download"`, 0 chữ `github`/`releases`.
- Nút tải: `/api/v1/app-download` → 302, `cache-control: no-store` → link APK công khai (chưa có token) → 200, 87 479 925 byte, SHA-256 `7ff0c3fe…81e0` = APK 1.0.3. Không qua trang web GitHub.
- `/api/v1/app-version` → `{"latestVersion":"1.0.3","minVersionCode":17,"updateUrl":"https://exam-prep-one-phi.vercel.app/api/v1/app-download"}`.
- App (UA có `ExamPrepApp`) tải 3 lần liên tiếp: cả 3 → 200 (`/login?next=%2F`, 19 423 byte). `sw.js` (cache `exam-prep-v3`) không đụng `/api/v1/app-download`. Trình duyệt thường: `/` và `/login` → 403.
- Bundle người dùng nhận: HTML + 21 file JS (1 015 555 byte): 0 chỗ `releases/download` hoặc `github.com/danhbuidcn`.
- Lưu ý: header `location` của nhánh không token vẫn là link `github.com/.../releases/download/...apk` (file trực tiếp, không phải trang). Khi repo private phải đặt `GITHUB_RELEASE_TOKEN`; nhánh có token chưa kiểm trên PROD (token còn trống).
- Chưa kiểm (cần điện thoại thật; không mở máy ảo). Tay thử: (1) Chrome điện thoại mở `https://exam-prep-one-phi.vercel.app/` → thấy "Chỉ dùng trong app" → bấm "Tải app (APK)" → file `.apk` bắt đầu tải. (2) App 1.0.x: vào màn "Cần cập nhật" → bấm nút → trình duyệt tải APK. (3) Mở app 3 lần, tắt mở lại → vào được. (4) Nút tải mở TRONG WebView của APK cũ (cùng host → `staysInApp`) có ra trang trắng không.
- Khách (customer-feedback): không có dòng khớp `exam-prep-web`/QA ngoài quy tắc "đường chính chưa chạy thật = không đạt": đường tải trên điện thoại thật chưa chạy → ô giữ nguyên là chưa kiểm, ghi `Cần PO:` chạy 4 bước tay trên.
- Tự phản biện: giả định 302→APK chạy trên điện thoại giống curl (bậc 3); thử phá: UA lạ/không UA → 403, link không nhận tham số. Phương án: kiểm bằng playwright (trùng curl, nặng RAM) hay curl (chọn). 
- Kinh nghiệm: `GET /` trả 307 sang `/login`; dùng `curl -L` khi đếm lần tải.
- Đã dọn: xoá thư mục /tmp tạm; không tiến trình nào còn chạy.

### MR
Title: feat: download the APK directly via /api/v1/app-download

Summary
- Add `GET /api/v1/app-download`: reads `app_config`, returns 302 to the APK of that version. With `GITHUB_RELEASE_TOKEN` it asks the GitHub API and forwards the signed link (works for a private repo); without it, it redirects to the public asset. Errors return a short 503 JSON, `no-store`.
- Block page button now points to this route; removed the GitHub lookup script and `APP_APK_URL`.
- `release.sh` writes `update_url` = `<web>/api/v1/app-download`; `docs/release.md` adds the download check and "before making the repo private" steps.

Impact
- Installed apps (1.0.x) read the link from the server: no new APK needed. PROD `app_config.update_url` already switched; 1.0.3 / 17 unchanged.
- No visible UI change (same text, colours, layout).

Note
- Tests: 13 new vitest cases (token, no token, GitHub error, missing `app_config`, foreign hosts); `npm test`, tsc, lint green.
- PROD check: block page 403 with one `/api/v1/app-download` link, no `github` in HTML/JS; download gives 87 479 925 bytes, SHA-256 `7ff0c3fe…81e0`; app loads 3 times OK.
- Not checked: token branch on PROD (token not set yet); tap on a real phone and inside the old APK WebView.
