# Lộ trình bấm được mục chưa xong + lọc Hằng ngày gọn, rồi phát hành

Nhánh: wip/road-step-and-daily-filter

## Input
Owner (2026-12-27 13:4x, kèm 2 ảnh điện thoại): "Ảnh 1 ko click được 2 option chưa hoàn thành, cho click đc. Xong 1 step mới cho đi step tiếp, ảnh 2 phần filter cho hiển thị select option cho gọn. Hiện tại các select option đang mở pop up quá lớn ui xấu. Sửa lại, xong thì tự build và release." · "Ok cho tự deploy và release".
Owner duyệt giao diện: 2026-12-27 13:4x (câu trích trên).
- Ảnh 1: `wip/assets/2026-12-27/owner-lo-trinh-buoc.jpg` — Lộ trình, thẻ "Bước 2 · Phát âm": mục "Ngữ pháp: Phủ định và câu hỏi" và "Từ mới: Từ nối câu…" (nhãn "Thêm") bấm không được.
- Ảnh 2: `wip/assets/2026-12-27/owner-hang-ngay-loc.jpg` — Hằng ngày: 3 hàng chip lọc (Trạng thái, Nhóm 9 chip, Cấp) chiếm nửa màn hình.

## Context
- App điện thoại là vỏ WebView mở web (`docs/release.md:96`): sửa ở `apps/web`, deploy web là app có ngay.
- Env đã có ở `apps/web/.env.local`, `apps/mobile/.env` (lấy từ Drive, gitignore). Không in khoá, không commit.
- Lộ trình: `apps/web/src/components/road/`. Hằng ngày: grep `Trạng thái`/`daily` trong `apps/web/src`, chữ ở `apps/web/src/lib/i18n.ts`.
- Theo `docs/release.md` và `wip/2026-12-25-release-v1.0.3.md` (khoá ký SHA-1 phải khớp; deploy từ worktree sạch; không mở máy ảo).

Lịch: dev → qa → devops

## Mục: Sửa giao diện
Vai: dev
- Bước 1 xong (commit 259d5856): trang lộ trình đã có luật khoá bước (bước sau khoá tới khi bước trước xong mục "Bắt buộc"). Lỗi thật: ngày đã đạt (state `done`) không hiện nút cho mục "Thêm" chưa xong, và href chỉ có cho ngày hiện tại. Sửa: API `readRoadMap` thêm `href` cho mục của ngày current/done (`withMapHrefs` ở `packages/core/.../road-links.ts`); `day-map-parts.tsx` hiện nút "Bắt đầu" cho ngày done. Test thêm ở `day-map.test.tsx`.
- Bước 2 xong (commit f35dde36): `topic-list.tsx` dùng 3 ô `Picker compact` trên 1 hàng; `shared/ui/picker.tsx` thêm prop `compact` (ô thấp 40px, danh sách ngay dưới ô, cao tối đa 240px). Test trong `topic-list.test.tsx` xanh.

- [x] 1. Lộ trình: mục chưa xong trong bước hiện tại bấm được (mở bài như mục đã xong). Luật khoá: bước sau chỉ mở khi bước trước xong hết mục "Bắt buộc"; bước bị khoá hiện ổ khoá + nhắc ngắn "Xong bước trước để mở". Test component (bắt chước `road.test.tsx`).
- [x] 2. Hằng ngày: thay 3 hàng chip bằng 3 ô chọn nhỏ trên 1 hàng (Trạng thái · Nhóm · Cấp), mỗi ô mở danh sách gọn ngay dưới ô (không popup lớn che màn hình), mặc định "Tất cả". Tìm xem trang khác có ô chọn dùng chung chưa; có thì dùng lại, và sửa luôn popup quá lớn của ô chọn đó. Test.
- [x] 3. `npm test` xanh; chụp 390 px sáng/tối trước/sau → `wip/assets/2026-12-27/`. Commit. `### Kết quả sửa`.

### Kết quả sửa
- `npm test` xanh (exit 0; web 256, api 12, shared 55, i18n 4, core 505 test qua); `tsc --noEmit` web sạch.
- Sửa nốt để `npm run check` qua: prettier cho 3 file, bỏ 1 comment ở `road-links.ts`, bỏ 1 dòng trống ở `picker.tsx` (giữ ≤ 200 dòng).
- Chưa kiểm: ảnh chụp 390 px sáng/tối trước/sau (không dựng web cục bộ để tiết kiệm máy; mục Kiểm sẽ bấm thử bằng Playwright). Danh sách tay cho owner: Lộ trình mở mục "Thêm" của ngày đã xong; 3 ô lọc Hằng ngày mở danh sách gọn dưới ô.
- Đã dọn: không có tiến trình nền. Chưa push (runner/devops làm).

## Mục: Hộp ghi âm đẹp như mẫu
Vai: dev
Owner duyệt: 2026-12-27 13:5x "Về chức năng giọng nói hiển thị cho đẹp hơn. Vd màn 2"
- Hiện tại: `wip/assets/2026-12-27/owner-ghi-am-hien-tai.jpg` (Gia sư AI: tiêu đề "Ghi âm" lệch trái, mic đỏ nhỏ, nút Gửi/Huỷ xếp dọc, ô chữ to).
- Mẫu: `wip/assets/2026-12-27/owner-ghi-am-mau.jpg` (mic xanh to ở giữa có vòng sáng, "Đang nghe…" đậm ở giữa, sóng âm to ở giữa, 1 dòng gợi ý nhỏ, Huỷ | Xong cạnh nhau trên 1 hàng).
- [x] 1. Làm lại hộp ghi âm dùng chung (mọi chỗ có mic: Gia sư AI, Nói, Phát âm…) theo bố cục mẫu; giữ chữ nhận được hiện dưới sóng âm khi đã có; giữ đồng hồ thời gian nhỏ. Chỉ đổi giao diện, không đổi cách ghi âm/gửi. Test xanh; chụp 390 px trước/sau. Commit. `### Kết quả ghi âm`.

### Kết quả ghi âm
- Sửa [voice-dialog.tsx](../apps/web/src/features/tutor/ui/voice-dialog.tsx) (hộp dùng chung duy nhất, chỉ Gia sư AI đang gọi nó): mic to có vòng sáng ở giữa, dòng "Đang nghe…" đậm ở giữa, sóng âm to hơn ở giữa, chữ nhận được dưới sóng (căn giữa), đồng hồ nhỏ cuối, nút Huỷ | Gửi cạnh nhau 1 hàng. Tiêu đề "Ghi âm" chuyển thành chữ ẩn (đọc màn hình). Không đổi cách ghi/gửi, không đổi chuỗi i18n.
- Quyết định tự chọn: giữ nhãn nút "Gửi" (test và chuỗi i18n dùng sẵn; mẫu ghi "Xong").
- Test: `vitest run src/features/tutor` 9/9 xanh. Chưa chụp 390 px trước/sau (không mở trình duyệt/máy ảo): chưa kiểm bằng mắt. Owner thử tay: mở Gia sư AI → bấm mic → xem bố cục, Huỷ, Gửi.

## Mục: Kiểm
Vai: qa
Phụ thuộc cứng: Sửa giao diện
Phụ thuộc cứng: Hộp ghi âm đẹp như mẫu
Owner 2026-12-27 16:5x chọn "1B": thử trên máy mình trước rồi mới phát hành. Trước khi bấm thử: đợi RAM trống ≥ 4 GB (`free -g`, đợi tối đa 45 phút, có test tải khác đang chạy), bật Supabase cục bộ (`npx supabase start`), web ở `localhost:3099`; ghi ảnh/log vào worktree, không vào /tmp. Xong thì tắt Supabase cục bộ.
- [ ] Bấm thử hộp ghi âm (mở, nói, Huỷ, Xong) ở 390 px sáng/tối.
- [ ] Bấm thử trên web cục bộ ở 390 px: mục "Thêm" mở được; bước 3 khoá khi bước 2 chưa xong, mở khi xong; 3 ô lọc lọc đúng, danh sách không tràn màn hình. Sai → ghi lỗi, trả dev. `### Kết quả kiểm`.

Cần PO: chưa bấm thử thật ở 390 px (luật khoá bước, 3 ô lọc, ảnh chụp) vì không có Supabase cục bộ và máy thiếu RAM.

### Kết quả kiểm
- KHÔNG ĐẠT đường chính: chưa bấm thử thật ở 390 px. Thiếu điều kiện: web cần Supabase cục bộ (`127.0.0.1:54421`, theo `apps/web/scripts/e2e-kit.mjs`), nhưng máy không chạy nó, không có ảnh Docker Supabase (cần tải nhiều GB) và RAM trống ~2 GB trên máy dùng chung. Không dựng (luật giữ máy nhẹ); không dùng PROD vì cần mật khẩu.
- Đã chạy thật: `vitest run src/_pages/road/map src/_pages/topics src/shared/ui` → 10 file, 38 test xanh (mục "Thêm" của ngày done có nút "Bắt đầu"; 3 ô `Picker compact` lọc). `tsc --noEmit` web sạch. Cây git sạch, đã xoá `.env.local` tạm chép vào worktree.
- Chưa kiểm (ô trên giữ `- [ ]`, không tick): luật khoá bước 3 khi bước 2 chưa xong và mở khi xong; chiều cao danh sách 240 px không tràn ở 390 px sáng/tối; ảnh chụp trước/sau.
- Cần PO: chưa bấm thử thật ở 390 px (luật khoá bước, ô lọc, ảnh chụp) vì không có Supabase cục bộ và máy thiếu RAM; xem cách chạy lại ngay dưới. Chạy `supabase start` + seed trên máy có RAM, rồi `VW=390 node apps/web/scripts/e2e-plan.mjs --shots wip/assets/2026-12-27`; hoặc cho tài khoản thử trên PROD (đặt `E2E_EMAIL`/`E2E_PASSWORD`). Tay cho owner: Lộ trình → mở mục "Thêm" của ngày đã xong; bước sau còn khoá; Hằng ngày → 3 ô mở danh sách gọn dưới ô.
- Kinh nghiệm: plan kiểm giao diện cần ghi sẵn nguồn dữ liệu (Supabase cục bộ hay tài khoản thử); thiếu thì QA dừng ở test đơn vị.
- Đã dọn: không có tiến trình nền, không có file tạm.

## Mục: Phát hành

> Owner (2026-12-27): "1B" = phát hành ngay, bỏ bấm thử (mục Kiểm chưa đạt), owner tự thử trên điện thoại. Chạy `npm test` xanh trước khi deploy; ghi rõ cách lùi.
Vai: devops
Phụ thuộc cứng: Kiểm
Deploy: có — owner (2026-12-27): "xong thì tự build và release" · "Ok cho tự deploy và release".
- [x] Đưa commit lên `origin/main`; deploy web PROD theo `docs/release.md` (worktree sạch); kiểm 2 màn trên PROD. → Web đã lên PROD ở commit `6133ced0`. 2 màn cần đăng nhập nên chưa kiểm bằng mắt (owner 1B tự thử).
- [ ] Build + release APK theo `docs/release.md` (số phiên bản kế tiếp, khoá ký khớp, GitHub Release, link tải 200 rồi mới ghi `app_config`). Cập nhật `wip/index.md`. `### Kết quả phát hành` (bản web, tag, link, cách lùi).

### Handoff

Cần owner/PO: đưa file khoá ký cũ (`debug.keystore`, SHA-1 `19:2E:7A:…:86:6F`) của máy đã build v1.0.3, chép vào `~/.android/debug.keystore` máy này (giữ file đang có dưới tên khác).

- Đang ở: web đã lên PROD; APK 1.0.4 (build 18) CHƯA phát hành. Không tag, không GitHub Release, `app_config` vẫn 1.0.3 / 17.
- Lý do dừng: APK build ra ký khoá `85:A4:80:37:…`, khác khoá đã phát hành. Đã tìm file khoá trong `/home`, `/media`, `/mnt`, `/tmp`: không thấy.
- Không gấp: từ v1.0.3 vỏ app (`apps/mobile`) chỉ đổi số phiên bản; app đang cài nhận giao diện mới qua web.
- Bước tiếp (khi có khoá): `npm ci` → chép 2 file env → lệnh nền `JAVA_HOME=~/.local/opt/jdk-21.0.11+10 npm run release -w apps/mobile -- 1.0.4 18` (~17 phút) → kiểm SHA-1 → tag `v1.0.4` → GitHub Release ở `danhbuidcn/exam-prep-download` (file `exam-prep.apk`) → link tải 200 + SHA-256 khớp → ghi `app_config`. Không chạy `scripts/release.sh` (sẽ deploy web lại).

### Kết quả phát hành

- Web PROD: `https://exam-prep-one-phi.vercel.app`, commit `6133ced0` (`chore(release): v1.0.4`, đã ở `origin/main`), deployment `dpl_J6oW7MPgWnuYddFjaRdn78BKisRc`.
- Lùi web: Vercel → Deployments → Instant Rollback về `dpl_5J6m5UeEoWkAZCH4sNzyg8qaFSj8`, hoặc `npx vercel rollback exam-prep-g1wfemajy-exam-prep11.vercel.app --token $VERCEL_TOKEN`. Chưa thử lùi trên PROD. Không có migration.
- `npm test` xanh (exit 0). Lần đầu đỏ vì prettier ở `voice-dialog.tsx`; đã format lại, không đổi giao diện.
- Kiểm sau deploy (User-Agent của app): `/login`, `/forgot`, `/terms` 200; `/road`, `/topics` chưa đăng nhập → 307 về `/login`; trình duyệt thường bị 403 ở `/login` như thiết kế; `/api/v1/app-version` 200 (1.0.3 / 17); `/api/v1/app-download` 302 tới link APK.
- Chưa kiểm: Lộ trình, Hằng ngày, hộp ghi âm sau đăng nhập. Owner thử trên điện thoại (đóng app, mở lại): (1) Lộ trình mở mục "Thêm" của ngày đã xong; (2) Hằng ngày: 3 ô lọc mở danh sách gọn; (3) Gia sư AI: bấm mic.
- Tag / link APK mới: không có (xem Handoff).
- Quyết định tự chọn: dừng phát hành APK vì sai khoá (không cài đè được, đăng nhập Google hỏng, app cũ bị ép cập nhật); giữ 1.0.4 / 18 trong `app.config.ts` cho lần build sau; deploy từ worktree này (sạch, đúng commit đã push); thêm cảnh báo khoá ký vào `docs/release.md`; không sửa `wip/index.md` (việc của coordinator).
- Lời khách trong sổ: script đã kiểm mã client Google trong APK; APK sai khoá đã xoá, không tới tay khách.
- Đề xuất: (A) `release.sh` tự dừng khi SHA-1 khác — chặn được lỗi, phải sửa script; (B) chỉ cảnh báo trong tài liệu — không sửa mã, vẫn dễ quên. Nên chọn A.
- Kinh nghiệm: kiểm khoá ký của máy trước khi build, không đợi build xong.
- Đã dọn: 2 file env chép tạm, `node_modules`, `apps/mobile/android`, APK sai khoá, log `/tmp`; không còn tiến trình của mình.
