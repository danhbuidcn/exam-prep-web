# API key của người dùng + Shadowing theo chủ đề hằng ngày

Chạy: tại chỗ
Nhịp: lớn

## Input
Owner (2026-12-22):
1. Người dùng tự quản lý API key: tối đa 5 key; chọn Gemini, OpenAI, Claude hoặc "khác"; chọn model.
2. Thêm 1 mục ở nav để học shadowing (nghe, nói) theo chủ đề hằng ngày, độc lập với lộ trình. Ít nhất 50 chủ đề, có phân trang, từ đơn giản.

## Context
Owner đã `ok` plan này ngày 2026-12-22. Không chờ `ok` lại. Cỡ: L.

Đã chốt (owner):
- Chưa có key → không dùng AI. Không lấy key Gemini của máy chủ để thay. Màn hình báo "Thêm API key để dùng" kèm link tới chỗ thêm.

Giả định của đội (owner đã xem, không phản đối):
- Áp dụng "không key → không AI" cho mọi tính năng AI (chấm Viết, chấm Nói, gia sư, từ vựng, bài học).
- Key lưu ở máy chủ, mã hoá; khoá mã hoá là biến môi trường. Không trả key về trình duyệt, chỉ hiện 4 ký tự cuối. Không ghi key ra log hay lỗi.
- Tối đa 5 key mỗi người, chọn 1 key đang dùng. Không tự đổi sang key khác khi lỗi.
- "Khác" = dịch vụ kiểu OpenAI, nhập thêm địa chỉ. Chỉ nhận https công khai, chặn địa chỉ nội bộ (máy chủ không được gọi vào mạng nội bộ).
- Model: chọn từ danh sách, hoặc gõ tên.
- Mục mới là mục chính thứ 5 trong menu, cạnh Hôm nay, Lộ trình, Luyện tập, Tôi.
- 50 chủ đề trở lên, câu trình độ A1–A2, chia trang. Dùng lại màn luyện shadowing đang có. Không đụng lộ trình.
- Âm thanh: mp3 tạo sẵn như phần Phát âm.

App điện thoại (owner 2026-12-22, sau khi ok: "sửa cả bản web và app nhé"):
- `apps/mobile` là vỏ WebView mở web PROD (decisions 2026-12-13). Màn mới của web tự có trong app sau khi deploy web. Không viết màn native.
- `AndroidManifest.xml` chưa có `RECORD_AUDIO`, nên ghi âm trong app có thể không chạy. Cần kiểm và sửa; xem `app.config.ts`, `src/features/web/WebShell.tsx`.

Ràng buộc:
- Repo GitHub công khai: không commit key, `.env*`.
- Owner đổi ý (2026-12-22): "làm xong thì tự commit và push lên git. và release". Chỉ 2 mục Release ở cuối được đụng PROD, và chỉ khi Kiểm thử đạt.
- Mọi mục khác: KHÔNG deploy, KHÔNG `db push` hay chạy migration/seed lên DB cloud. Kiểm trước khi chạy: DB đang trỏ tới phải là local. Migration chỉ thêm, không xoá/đổi cột cũ. Release: xem 2 mục cuối.
- Theo `docs/decisions.md`: mockup trước, code UI sau (2026-11-15); kiểm 390/768/1440 px, sáng + tối; chữ hiển thị nằm trong i18n (vi + en).

Đọc:
- AI: `packages/core/src/platform/ai/ai-provider.ts` (`getProvider` đọc `GEMINI_API_KEY`), `gemini-ai-provider.ts`, `ai-jobs.ts` (việc chạy nền: phải lấy key theo người tạo việc).
- Nơi gọi AI: `apps/api/src/routes/{tutor,lesson,vocabulary,vocabulary-groups,account}.routes.ts`, `apps/web/app/api/ai/run/route.ts`.
- Menu: `apps/web/src/shared/config/navigation.ts` (`menuFor`), `navigation.test.ts`, `packages/shared/src/nav.ts`.
- Shadowing: `apps/web/src/_pages/pronunciation/shadowing*`, `packages/core/src/modules/shadowing/`.
- Âm thanh: `content/scripts/gen-pronunciation-audio.py`.
- Danh sách phân trang: `packages/shared/src/list.ts`, `docs/specs/design/lists.md`.
- Phạm vi hiện tại chỉ hiện IELTS (`packages/shared/src/nav.ts`, `PROGRAMS`).

## Mục: Mockup
### Handoff
Chưa viết code nào (phiên 1 chỉ đọc). Bước tiếp theo: viết mockup. Mockup là 1 demo chung ở `docs/specs/design/demo/` (xem `docs/specs/design/README.md`: luật đăng ký `EP.register`, kiểm tra cuối).
Kế hoạch đã chốt:
- File mới `demo/js/screens/topics.js` (id `topics`, prefix `tp`) + `demo/css/topics.css` (class `tp-…`, chỉ `var(--…)`, không mã màu). Thêm `<link>`/`<script>` vào `demo/index.html`: script đặt TRƯỚC `s1-account.js` (để chặn route `settings?tab=keys`), sau `list.js` không cần vì chỉ gọi `EP.list` lúc chạy.
- Route: `#/ielts/topics` (52 chủ đề, 8 nhóm, câu A1–A2; dùng `EP.list.view(A, q, {id:'topics', kind:'page', size:12, filters:[nhóm], ...})`, thẻ như `card()` trong `screens/lists.js:40`); `#/ielts/topics/<slug>` (màn luyện: 8 câu, nghe / ghi âm / chấm; dùng lại kiểu màn shadowing `screens/s6-practice.js` `shPlayer` ~dòng 266; chỉ vài chủ đề có câu thật, còn lại dùng mẫu + ghi chú); `#/settings?tab=keys` (quản lý key: tối đa 5, chọn Gemini/OpenAI/Claude/Khác, ô địa chỉ https cho "Khác", chọn model từ danh sách hoặc gõ, chỉ hiện 4 ký tự cuối, nút Dùng/Xoá, báo đủ 5 key); `#/ielts/nokey?from=writing` (trạng thái "Thêm API key để dùng" + link tới `#/settings?tab=keys`; màn luyện chủ đề và chấm bài hiện đúng khối này khi kho key rỗng).
- Kho key mẫu: `A.store('topics')` (mẫu có sẵn 1 key; xoá hết → thấy trạng thái chưa có key); `reset` xoá kho.
- Menu: `demo/js/data.js` thêm mục `['topics','Hằng ngày','headphones']` vào `NAV` (cạnh `plan`, `practice`, `me`) và `['topics','Hằng ngày']` vào `TABS` (5 tab); thêm bản EN. Tab Cài đặt: thêm `['keys','API key']` vào mảng tab ở `screens/s1-account.js` `settingsPage` (~dòng 581); module `topics` tự vẽ thân trang + thanh tab.
- Quyết định tự chọn (ghi vào Kết quả): nghe mp3 không cần key; chỉ bước chấm giọng bằng AI cần key. Tên mục nav "Hằng ngày" (route `/ielts/topics`).
- Sau khi xong: chạy `tools/check-tokens.sh docs/specs/design/demo`, `node tools/check-shell.mjs`, `node tools/check-doc-links.mjs`, `node tools/mockup-screens-doc.mjs --write`, `node tools/mockup-audit.mjs`, `node tools/mockup-shots.mjs --module topics --only mobile|tablet|desktop` (390/768/1440 × sáng/tối, 1 trình duyệt, không song song). Cập nhật `docs/specs/design/screens/` (thêm `topics.md`, nhắc trong `README.md`) và 1 dòng `docs/decisions.md`. Đừng sửa `wip/index.md`.
- Phiên 2 đã làm (đã commit, dưới `docs/specs/design/demo/`): `js/data.js` (NAV thêm `topics` "Hằng ngày"/headphones, TABS 5 tab, EN `Hằng ngày`, `API key`), `index.html` (thêm `<link css/topics.css>` + `<script js/screens/topics.js>` trước `s1-account.js`), `js/screens/s1-account.js` (tab `keys` trong `settingsPage`).
- CHƯA có: `js/screens/topics.js` và `css/topics.css` (index.html đang trỏ tới file chưa tồn tại, nên viết ngay đầu phiên sau). Đã đọc xong các API cần: `A.ui.btn/chip/field/seg/note/empty/examFrame/pageTitle`, `A.store(id).get/set`, `EP.list.view(A,q,cfg)` (xem `js/screens/lists.js` dòng 40 `card()`, 276 cách gọi), token CSS: `--card --border --muted-fg --primary --primary-text --foreground --muted --success --destructive --radius --radius-card --input`. Đọc ô nhập trong `act` bằng `document.getElementById('f-<name>')`. Player dùng `examFrame({back,title,q:{bar,label},body})`, tự viết gọn (8 câu, nghe/ghi âm/chấm giả lập), khi kho key rỗng chỉ khối chấm hiện "Thêm API key để dùng".
- Bước tiếp: viết 2 file trên → kiểm bằng các lệnh ở trên → `docs/specs/design/screens/topics.md` + `README.md` + 1 dòng `docs/decisions.md` → tick 3 ô, viết `### Kết quả`, xoá Handoff này.

- [ ] Mockup màn quản lý API key (trong Cài đặt) + trạng thái "chưa có key" ở màn chấm bài
- [ ] Mockup mục nav mới + danh sách 50 chủ đề có phân trang + màn luyện
- [ ] Kiểm 390/768/1440, sáng + tối; cập nhật docs thiết kế; ghi quyết định vào `docs/decisions.md`
### Kết quả

## Mục: Nội dung chủ đề
- [ ] Xem định dạng bài shadowing đang có, chọn định dạng cho chủ đề
- [ ] Viết ≥ 50 chủ đề hằng ngày, từ A1–A2
- [ ] Script kiểm (đủ số chủ đề, đủ câu, không trùng) + tạo mp3
### Kết quả

## Mục: Key phía máy chủ
Phụ thuộc: Mockup
- [ ] Migration bảng key: mã hoá, tối đa 5, chỉ chủ tài khoản truy cập (RLS); thử trên DB local
- [ ] API thêm / xoá / chọn key đang dùng + chọn model (không trả key)
- [ ] Nhà cung cấp Gemini, OpenAI, Claude, "khác"; chặn địa chỉ nội bộ
- [ ] Mọi nơi gọi AI dùng key của người dùng; không key → báo cần key, không tạo việc chấm; test
### Kết quả

## Mục: Giao diện key
Phụ thuộc: Key phía máy chủ
- [ ] Màn quản lý key theo mockup
- [ ] Trạng thái "Thêm API key để dùng" ở mọi chỗ có AI
- [ ] Test component; cập nhật hướng dẫn trong app
### Kết quả

## Mục: Trang chủ đề
Phụ thuộc: Mockup, Nội dung chủ đề, Giao diện key
- [ ] Mục nav mới + route
- [ ] Danh sách chủ đề phân trang + màn luyện theo mockup
- [ ] Test; `npm test` + lint xanh
### Kết quả

## Mục: App điện thoại
Phụ thuộc: Trang chủ đề
- [ ] Xin quyền micro trong app (Android), để ghi âm shadowing/nói chạy trong WebView
- [ ] Kiểm phát mp3, ghi âm, menu 5 mục, màn API key trong WebView (giả lập nếu chạy được; không chạy được thì ghi rõ là chưa thử)
- [ ] `npm test` + typecheck của `apps/mobile`; dựng APK thử trên máy, KHÔNG phát hành
### Kết quả

## Mục: Soát bảo mật
Vai: tech-lead
Phụ thuộc: App điện thoại
- [ ] Soát: key lộ ra trình duyệt/log, người này đọc key người khác, gọi vào mạng nội bộ, secret bị commit
- [ ] Sửa lỗi nặng và vừa; ghi phần còn lại
### Kết quả

## Mục: Kiểm thử
Vai: qa
Phụ thuộc: Soát bảo mật
- [ ] Trên máy (docker, AI giả/không key thật): thêm 5 key, key thứ 6 bị từ chối; không key → không chấm được
- [ ] Mục mới: ≥ 50 chủ đề, chuyển trang, nghe và luyện được; lộ trình không đổi
- [ ] Chụp 390/768/1440 sáng + tối; ghi việc owner cần làm trước khi deploy (biến môi trường, migration)
### Kết quả

## Mục: Release chuẩn bị
Vai: devops
Phụ thuộc cứng: Giao diện key, Trang chủ đề, App điện thoại, Soát bảo mật, Kiểm thử
Deploy: có
- [ ] Đọc `### Kết quả` của Soát bảo mật và Kiểm thử. Còn lỗi nặng/vừa hoặc tiêu chí không đạt → dừng, ghi lý do, KHÔNG release
- [ ] Đọc `docs/release.md`; tăng `version` 0.6.0, `versionCode` 9 (`apps/mobile/app.config.ts`, `package.json`); commit `chore(release): v0.6.0`, push; `scripts/release.sh 0.6.0 9 --dry-run`
- [ ] Sao lưu DB PROD vào `~/backups/exam-prep-web/`, kiểm file mở được; rồi `db push --dry-run`: chỉ được có migration của đợt này
- [ ] Tạo khoá mã hoá ngẫu nhiên cho API key người dùng, đặt vào env PROD trên Vercel và `apps/web/.env.local`. Không in ra log, không commit. Đã có khoá thì giữ, không tạo lại
### Kết quả

## Mục: Release
Vai: devops
Phụ thuộc cứng: Release chuẩn bị
Deploy: có
- [ ] `db push` migration; nạp chủ đề + mp3 lên PROD bằng script (chỉ thêm, không xoá dữ liệu cũ)
- [ ] `scripts/release.sh 0.6.0 9` từ worktree sạch ở commit đã push (web → APK → tag + GitHub Release → `app_config`)
- [ ] Kiểm PROD bằng tài khoản thử: đăng nhập, mục Hằng ngày chuyển trang + nghe được, thêm/xoá key giả, chưa key thì báo cần key. Xoá dữ liệu thử của mình
- [ ] Web lỗi nặng → quay về bản deploy trước trên Vercel, ghi rõ; không xoá bảng, không khôi phục DB
- [ ] Cập nhật `docs/decisions.md`, dòng `wip/index.md`; commit, push; ghi link web + APK vào Kết quả
### Kết quả
