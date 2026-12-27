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
- [ ] 1. Lộ trình: mục chưa xong trong bước hiện tại bấm được (mở bài như mục đã xong). Luật khoá: bước sau chỉ mở khi bước trước xong hết mục "Bắt buộc"; bước bị khoá hiện ổ khoá + nhắc ngắn "Xong bước trước để mở". Test component (bắt chước `road.test.tsx`).
- [ ] 2. Hằng ngày: thay 3 hàng chip bằng 3 ô chọn nhỏ trên 1 hàng (Trạng thái · Nhóm · Cấp), mỗi ô mở danh sách gọn ngay dưới ô (không popup lớn che màn hình), mặc định "Tất cả". Tìm xem trang khác có ô chọn dùng chung chưa; có thì dùng lại, và sửa luôn popup quá lớn của ô chọn đó. Test.
- [ ] 3. `npm test` xanh; chụp 390 px sáng/tối trước/sau → `wip/assets/2026-12-27/`. Commit. `### Kết quả sửa`.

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

## Mục: Phát hành
Vai: devops
Phụ thuộc cứng: Kiểm
Deploy: có — owner (2026-12-27): "xong thì tự build và release" · "Ok cho tự deploy và release".
- [ ] Đưa commit lên `origin/main`; deploy web PROD theo `docs/release.md` (worktree sạch); kiểm 2 màn trên PROD.
- [ ] Build + release APK theo `docs/release.md` (số phiên bản kế tiếp, khoá ký khớp, GitHub Release, link tải 200 rồi mới ghi `app_config`). Cập nhật `wip/index.md`. `### Kết quả phát hành` (bản web, tag, link, cách lùi).
