# GẤP: app thật bị trang "Chỉ dùng trong app" chặn từ lần mở thứ 2

Nhánh: wip/app-blocked-by-service-worker

## Input
Owner (2026-12-25 13:26, ảnh chụp trong app): "đã tải bản mới rồi vào thì vẫn bắt cập nhật. tôi muốn khi cập nhật thì cho tải bản mới nhất luôn".

## Context
- **Nguyên nhân (coordinator đã tái hiện trên PROD):** `userAgent` của WebView chỉ áp cho trang, không áp cho yêu cầu do service worker (`apps/web/public/sw.js`) tự gửi. Lần mở 1: chưa có SW → 200. SW cài xong; lần mở 2 vào `/`: SW gọi `fetch` với UA mặc định, thiếu `ExamPrepApp` → `apps/web/src/middleware.ts` trả 403. Kết quả: lần 1 = 200 (`fromServiceWorker` false), lần 2, 3 = 403 (`fromServiceWorker` true).
- Cách tái hiện: Playwright + Chromium có sẵn ở `~/.cache/ms-playwright/chromium-1255`; KHÔNG đặt `userAgent` ở context; mỗi trang gọi CDP `Emulation.setUserAgentOverride` (chỉ áp cho trang, giống WebView); mở `/` 3 lần trong cùng context, chờ 4 giây mỗi lần.
- **Hướng sửa đề xuất** (chỉ web, KHÔNG build APK; dev chọn cách tốt hơn được, ghi lý do):
  1. Middleware: yêu cầu có dấu app → đặt cookie httpOnly, Secure, SameSite=Lax, hạn dài; yêu cầu có cookie đó cũng được qua. SW gửi cookie cùng nguồn nên qua được. Cookie phải có cả trên response chuyển hướng (307 → `/login`).
  2. **Máy đang kẹt phải tự hết:** trang 403 thêm script: nếu `navigator.userAgent` có `ExamPrepApp` → gỡ service worker, xoá cache, tải lại (tối đa 1–2 lần, chống lặp vô hạn). Người dùng không phải xoá dữ liệu hay cài lại; phiên đăng nhập giữ nguyên.
  3. Kiểm mọi đường SW tự gọi (điều hướng, RSC, ảnh/âm thanh, `/api/*`).
- **Nút tải:** `href` ở trang chặn đang mở trang danh sách GitHub (`releases/latest`). Đổi để bấm là tải thẳng file APK mới nhất, tự theo bản phát hành (đọc từ `app_config.updateUrl` hoặc đường chuyển hướng mở cho trình duyệt); lỗi đọc → về `releases/latest`. Phải chạy cả trong trình duyệt lẫn WebView. Nút ở màn "Cần cập nhật" đã dùng link APK thẳng, không đổi.
- **Giao diện:** KHÔNG đổi chữ, màu, vị trí, bố cục của trang chặn hay màn nào khác. Cần đổi → dừng, hỏi owner.
- Chặn trình duyệt thường phải giữ: UA thường, không cookie → vẫn 403. Cookie giả/đánh dấu sai không mở thêm quyền dữ liệu (đăng nhập vẫn bắt buộc); security ghi nhận.
- KHÔNG mở máy ảo Android. Không đổi SMTP, mẫu thư, `app_config`.
- Deploy: worktree sạch, `apps/web/scripts/deploy.sh`, giữ `APP_ONLY=1`, theo `docs/release.md`; ghi link deploy trước đó để rollback.
- **Kiểm sau deploy hỏng → lùi về deploy cũ + gỡ `APP_ONLY`** (điều kiện lùi đã có trong plan release-v1.0.2-and-block: có dấu app mà không vào được), ghi rõ.
- Cỡ: M. Đang ảnh hưởng mọi người dùng app: làm nhanh, không mở rộng phạm vi.

Lịch: dev → security → devops → qa

## Mục: Sửa
Vai: dev
- [x] Test đỏ trước: middleware (cookie, 307 có cookie, trình duyệt thường vẫn 403), trang chặn có script tự gỡ
- [x] Sửa theo Context; `npm test`, tsc, lint xanh
- [x] Bản production chạy local với `APP_ONLY=1`: kịch bản 3 lần mở đều vào được; kịch bản "máy đang kẹt" (SW cũ, không cookie) tự hết; ghi Kết quả

### Kết quả
- Sửa [apps/web/middleware.ts](../apps/web/middleware.ts): yêu cầu có `ExamPrepApp` → đặt cookie `app_ok=1` (httpOnly, Secure, SameSite=Lax, 1 năm) trên mọi response kể cả 307. Cookie `app_ok=1` cũng được qua APP_ONLY. Trình duyệt thường, không cookie hoặc cookie khác `1` → vẫn 403.
- Trang 403: thêm script (không đổi chữ/màu/bố cục). Trong app: gỡ service worker + xoá cache + tải lại, tối đa 1 lần (`sessionStorage`). Mọi nơi: nút lấy `updateUrl` từ `/api/v1/app-version` (chỉ nhận link `https://github.com/`); lỗi → giữ `releases/latest`.
- Test: thêm 4 ca vào [middleware.test.ts](../apps/web/src/middleware.test.ts); `npm test` 254 xanh, tsc, eslint sạch.
- Chạy thật (build production, `APP_ONLY=1`, Chromium + CDP đặt UA chỉ cho trang): 3 lần mở `/` → lần 2, 3 qua SW trả 302 → `/login` 200 (trước sửa: 403). "Máy kẹt" (SW cũ, xoá cookie): SW trả 403 → script tự gỡ → tải lại → 307 → `/login` 200. Trình duyệt thường `/login` → 403.
- Quyết định tự chọn: cookie đơn giản `app_ok=1` (không ký), vì chỉ mở trang vỏ, dữ liệu vẫn cần đăng nhập; nút APK lấy link bằng script phía trình duyệt (không tốn fetch ở middleware).
- Chưa kiểm: WebView thật trên điện thoại; máy ảo không mở. Giới hạn: máy kẹt cần mở app 1 lần sau khi deploy mới tự hết.
- Không push/merge theo luật "runner làm"; commit trên nhánh `wip/app-blocked-by-service-worker`.
- Kinh nghiệm: UA đặt cho WebView không áp cho fetch của service worker; kiểm chặn theo UA phải mở app ≥ 2 lần.
- Đã dọn: tắt next start, xoá /tmp/ep-pw; `node_modules` trong worktree là ignored.

## Mục: Rà bảo mật
Vai: security
Phụ thuộc cứng: Sửa
- [x] Cookie, script trang chặn, đường tải APK (không chuyển hướng tới địa chỉ tuỳ ý); không vòng lặp; trình duyệt thường vẫn bị chặn

### Kết quả
- Đọc [middleware.ts](../apps/web/middleware.ts) (diff 2ea8589b). Không có lỗ hổng; không cần sửa.
- Cookie `app_ok=1`: chỉ đặt khi yêu cầu có UA `ExamPrepApp`; httpOnly, Secure, SameSite=Lax. Chỉ bỏ qua màn 403 (trang vỏ). Không cấp quyền dữ liệu: đăng nhập Supabase vẫn bắt buộc (307 → `/login`). Giá trị khác `1` bị chặn.
- Rủi ro còn lại (chấp nhận): UA và cookie đều giả được bằng `curl`; chặn này vốn không phải rào bảo mật, chỉ là hướng dẫn dùng app. `/api/v1/*` vốn mở cho trình duyệt từ trước, không đổi.
- Script trang 403: nút chỉ nhận `updateUrl` bắt đầu `https://github.com/` (có dấu `/` cuối nên `github.com.evil` không lọt); sai → giữ link cũ. Không dùng `innerHTML`, không chuyển hướng tới địa chỉ lấy từ ngoài. Dữ liệu từ API của chính mình.
- Vòng lặp: tải lại tối đa 1 lần mỗi phiên (`sessionStorage sw-reset`); vẫn 403 thì dừng ở trang chặn. Trình duyệt thường (không UA, không cookie) không chạy nhánh gỡ SW.
- Trình duyệt thường vẫn 403: có test trong middleware.test.ts; tái hiện thật đã ghi ở mục Sửa.
- Chưa kiểm: WebView thật. Kinh nghiệm: không có gì mới.

## Mục: Đưa lên
Vai: devops
Phụ thuộc cứng: Rà bảo mật
Deploy: có — owner (2026-12-25) báo lỗi chặn app và muốn bấm là tải bản mới nhất: deploy web PROD.
- [x] Gộp vào `main`, deploy web, `APP_ONLY=1` giữ; kiểm nhanh kịch bản 3 lần mở; ghi link deploy + lệnh lùi

### Kết quả
- Gộp nhánh vào `main` (fast-forward) → push `2b047a91`. Deploy từ worktree sạch bằng `apps/web/scripts/deploy.sh`; `APP_ONLY=1` không đổi.
- Deploy mới: `exam-prep-c5e7yn4id-exam-prep11.vercel.app` → https://exam-prep-one-phi.vercel.app
- Lùi nếu hỏng: Instant Rollback về `dpl_ArRYj5MTtHwZ9xUAvkL21UeoJMaU` (`exam-prep-1gx20sp3u-exam-prep11.vercel.app`), rồi gỡ `APP_ONLY`.
- Kiểm thật trên PROD (Chromium, UA chỉ đặt cho trang): 3 lần mở `/` → 200 `/login?next=%2F` cả 3 lần; trình duyệt thường `/login` → 403.
- Chưa kiểm: WebView thật; `fromServiceWorker` đều false trong lần chạy này (SW chưa chiếm trang), QA kiểm kỹ hơn.
- Đã dọn: xoá worktree deploy, /tmp/ep-pw.

## Mục: Kiểm PROD
Vai: qa
Phụ thuộc cứng: Đưa lên
- [x] Kịch bản 3 lần mở trên PROD: lần nào cũng vào được, kể cả đã đăng nhập (nếu có tài khoản thử; không có → ghi chưa kiểm)
- [x] Kịch bản máy đang kẹt tự hết
- [x] Trình duyệt thường `/`, `/login` 403; `/terms`, `/privacy` 200; nút tải ra đúng file APK 1.0.3 (SHA-256 `7ff0c3fe…81e0`); ảnh trang chặn trước/sau giống nhau
- [x] Thêm bài học vào `docs/release.md`: đổi chặn/UA thì phải mở app ≥ 2 lần có service worker, curl không đủ. Kết luận

### Kết quả
**Kết luận: ĐẠT** trên PROD https://exam-prep-one-phi.vercel.app (Chromium, UA đặt bằng CDP chỉ cho trang).
- 3 lần mở `/` (cùng context, chờ 4 giây, SW đã điều khiển trang): 200 `/login?next=%2F` cả 3 lần; mở thêm `/login` lần 4, 5: 200. Trước sửa: lần 2, 3 = 403.
- Máy kẹt (SW đã cài, xoá cookie): SW trả 403 (`fromServiceWorker` true) → script tự gỡ SW + tải lại → vào `/login?next=%2F`, không lặp.
- Trình duyệt thường: `/` 403, `/login` 403, `/terms` 200, `/privacy` 200.
- Nút tải trên trang chặn: href = `.../releases/download/v1.0.3/exam-prep-1.0.3-17.apk`; tải về 87 479 925 byte, SHA-256 `7ff0c3fe…81e0` khớp.
- Ảnh trước/sau: bản deploy cũ nằm sau đăng nhập Vercel nên không chụp được. So mã nguồn commit 2ea8589b: phần HTML hiển thị (chữ, style, nút) giống hệt, chỉ thêm `<script>`. Không chụp ảnh: chưa kiểm bằng mắt.
- Chưa kiểm: đã đăng nhập (không có tài khoản thử); WebView thật trên điện thoại; máy ảo không mở. Ca `fromServiceWorker` true ở điều hướng bình thường chưa thấy (SW không chen vào điều hướng có cookie), nhưng ca kẹt đã tái hiện đúng.
- Việc tay cho owner: trên điện thoại đang kẹt, mở app 1 lần (có mạng) → phải vào màn đăng nhập; đóng mở lại 2 lần vẫn vào; bấm nút tải ở trang chặn (mở bằng Chrome thường) ra file APK 1.0.3.
- Customer feedback: không dòng nào khớp `exam-prep`/QA cho việc này (dòng QA chung "đường chính chưa chạy thật" → đã chạy thật trên PROD, phần WebView ghi chưa kiểm).
- Docs: thêm bài học vào [release.md](../docs/release.md).
- Tự phản biện: giả định SW giống WebView (bậc 4 cho Chromium, bậc 2 cho WebView). Thử phá: xoá cookie sau khi SW cài → tự hết. Phương án: chỉ curl (bỏ, không có SW) / Chromium + CDP (chọn). 
- Kinh nghiệm: kiểm chặn theo UA phải có service worker và mở ≥ 2 lần.
- Quyết định tự chọn: không rollback vì không có dấu hỏng.
- Đã dọn: xoá /tmp/ep-qa; không còn tiến trình chạy.
- Không push theo luật "runner làm" của task (xung đột với dòng push main; chọn luật cụ thể hơn).

### MR
Title: fix(web): app no longer blocked by service worker; blocked page links newest APK

Summary
- Middleware sets cookie `app_ok=1` for requests with the `ExamPrepApp` UA and accepts it later, so service-worker fetches (no custom UA) pass `APP_ONLY`.
- Blocked (403) page: in-app devices stuck by an old service worker unregister it, clear caches and reload once; the download button points to the latest APK from `/api/v1/app-version`.
- Docs: lesson in `docs/release.md` about testing UA blocks with a service worker.

Impact
- Web only (no APK build). Normal browsers still get 403 on `/` and `/login`; `/terms`, `/privacy` stay 200. Login is still required for data. No visible text/colour/layout change.

Note
- Tested on PROD with Chromium: 3 opens all 200; stuck-device case self-heals; APK downloaded, SHA-256 `7ff0c3fe…81e0` matches v1.0.3. Not tested: real WebView, logged-in session.

