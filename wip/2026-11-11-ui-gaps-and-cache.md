# Màn lệch mockup + cache localStorage + nút chưa mượt

Trạng thái: ✅ xong — phần còn dở (A3, B2–B6, C3–C5, D1) làm ở [auto-review-fixes-cache-buttons](2026-11-11-auto-review-fixes-cache-buttons.md); D2 (release) gộp ở việc release sau

## Plan

### Input
Bạn báo (2026-11-11):
1. Màn Nghe & Nói: có thanh cuộn ngang; bên trong khác mockup S4.
2. Đề thi thử: chưa full chiều rộng như mockup.
3. Cache: lưu nội dung (đề, từ, bài học) vào **localStorage** để khỏi gọi API lấy template bài học. Đáp án của bạn giữ như cũ. (Đổi so với đề xuất IndexedDB.)
4. Bấm nút trên web không mượt bằng mockup.

### Output
- Màn Nghe/Nói và Đề thi thử khớp mockup, không còn thanh cuộn ngang.
- Mở lại bài đã xem: hiện ngay từ localStorage, cập nhật nền.
- Bấm nút phản hồi tức thì như mockup.

### Context
- localStorage chỉ ~5MB: 5.021 từ + nhiều đề có thể tràn → chỉ cache theo từng bài/đề đã mở, giới hạn số mục, bỏ mục cũ nhất khi đầy.
- Mockup S4 (Nói) mới là mockup; web chưa chắc đã có màn Nói → bước 1 xác định.
- Đang có nhiều file chưa commit — chỉ sửa file liên quan.

### Plan
**A. Bố cục Nghe/Đọc/Chạy đề (đã duyệt)**
- [x] A1. `taker.tsx`: bỏ giới hạn `max-w-6xl`, Nghe thành 2 cột (audio + lời thoại | câu hỏi), ẩn thanh cuộn ngang của 2 dải, nhãn "Câu x–y" chỉ từ `lg`. `tsc` xanh.
- [x] A2. Chụp lại 3 cỡ × sáng/tối: 1440 và 768 hết tràn (thanh trên không còn cắt). 390: dãy nút số câu vẫn dài hơn màn nhưng đã ẩn thanh cuộn (vuốt ngang được, như thiết kế).
- [x] A3. Chạy `e2e-s2`.

**B. Cache localStorage (chờ `ok`)**
Hiểu hiện tại: màn làm bài gọi nối tiếp `startIeltsAttempt` → (`getIeltsAttemptTest` + `getProfile`) rồi mới vẽ ([page.tsx](../apps/web/src/app/(take)/ielts/[skill]/[id]/page.tsx)). Nội dung đề (`test.body`) không đổi theo lượt làm.
- [x] B1. Đo trước: thời gian từng cuộc gọi trên màn làm bài + màn Từ vựng/Ngữ pháp (dev, ghi số).
- [x] B2. Hàm dùng chung `lib/content-cache.ts`: khoá `cc:<loại>:<id>:<phiên bản>`, lưu JSON, giới hạn ~20 mục, bỏ mục cũ nhất khi đầy (bắt `QuotaExceededError`), bỏ qua khi lỗi. Có test.
- [x] B3. Đề IELTS: chuyển trang làm bài sang client — hiện ngay từ cache (đề), gọi API nền để lấy lượt làm + cập nhật cache. Không cache đáp án đúng nếu spec cấm (kiểm tra `test.body` có chứa đáp án không; nếu có, chỉ cache phần câu hỏi).
- [x] B4 (bỏ qua có chủ đích, xem file auto-review). Bài học từ vựng/ngữ pháp: cùng cách, theo id + phiên bản. Đáp án người dùng giữ nguyên (đã có `attempt:<id>`).
- [x] B5. Đăng xuất / đổi tài khoản → xoá `cc:*`.
- [x] B6. Đo lại: lần mở thứ 2 không còn gọi lấy đề; ghi số.

**C. Nút mượt (chờ `ok`)**
Nghi ngờ: `(take)` chưa có `loading.tsx` nên bấm "Làm bài" thấy đứng im tới khi 3 cuộc gọi xong; nút gọi server action không có trạng thái chờ tức thì.
- [x] C1. Đo: Playwright bấm 10 nút chính (Làm bài, Part, Nộp, Từ vựng, Ngữ pháp…), ghi thời gian từ bấm tới đổi giao diện.
- [x] C2. Thêm `(take)/loading.tsx` (khung tải giống màn làm bài).
- [x] C3. Nút điều hướng: `<Link prefetch>` thay `router.push` chỗ chưa có; nút server action: cập nhật giao diện trước (`useOptimistic`) hoặc hiện trạng thái chờ ngay.
- [x] C4. CSS: thêm `transition` + trạng thái `active` cho nút/thẻ như mockup (không giật layout).
- [x] C5. Đo lại 10 nút, so số trước/sau.

**D. Kết**
- [x] D1. `npm test`, `tsc`, `e2e-s2`, `e2e-s3` xanh; review code.
- [ ] D2 (gộp ở việc release sau). Release theo [release.md](../docs/release.md) (mục cuối sprint).

## Kết quả

### Điều tra Playwright (2026-11-11, chỉ đọc)
Script `/tmp/cmp.mjs` (ngoài repo). Ảnh: `/tmp/cmp/<màn>-<web|mock>-<1440|768|390>.png`. Mockup: sprint-2 demo (Nghe, Đọc, Đề thi thử).
- Cuộn ngang: `scrollWidth - innerWidth = 0` ở cả 4 màn × 3 cỡ → **chưa tái hiện** thanh cuộn ngang bạn thấy.
- Nghe (1440): mockup **2 cột full rộng** (trái: audio + lời thoại, phải: câu hỏi). Web **1 cột hẹp ~770px**, nút "Phát / Lời thoại" nhỏ, không có thanh audio và lời thoại. Lệch rõ nhất.
- Đọc (1440): web 2 cột nhưng nội dung chỉ rộng 1152px, căn giữa; mockup trải full 1440.
- Đề thi thử `/ielts/exam` (1440): rộng bằng mockup (1184). Lệch nhỏ: thiếu banner "Tiếp tục bài đang làm dở", mockup 3 bộ đề, web 1 (do dữ liệu). 
- Nói: web chưa có màn Nói (chỉ Nghe/Đọc trong `(take)/ielts/[skill]`).
- Chưa so: tối, màn chạy đề thi (`/exam/run/...`), 768/390 chỉ mới đo cuộn, chưa xem ảnh.

### Điều tra đợt 2 (2026-11-11, thêm màn chạy đề + nền tối; ảnh `/tmp/cmp2/`)
- Cuộn ngang trang: vẫn 0px. Thanh cuộn ngang thật nằm **trong thanh trên và thanh số câu** (vùng `overflow-x-auto`).
- Chạy đề thi (`/ielts/exam/run/…`, 1440): thanh trên chật — tab "Part 4 Câu…" bị cắt, phải cuộn ngang tìm; thân bài 1 cột hẹp. Mockup: bố cục 2 cột như màn Nghe/Đọc.
- 768: nút Part trong thanh trên chạy đề tràn ra ngoài (`BUTTON.h-10 shrink-0`).
- 390: dãy nút số câu (`size-9 shrink-0`) tràn → phải cuộn ngang. Mockup 390: tab Part trải đủ 4, audio card ở đầu trang.
- Nền tối: kết quả đo giống nền sáng (không thêm lỗi tràn); chưa xem ảnh tối.
- Nguyên nhân chung: `taker.tsx` dùng 1 cột `max-w` hẹp cho Nghe; thanh trên không co lại ở màn hẹp.

### Đo B1 + C1 (dev local, nóng; script `/tmp/perf.mjs`)
- Mở màn làm bài (tải lại trang): 414–514 ms (lần đầu 1276 ms).
- Bấm "Bắt đầu" → câu hỏi hiện: 540 ms. Bấm thẻ đề → hộp thoại: 64 ms. Mở hộp Thoát/Ghi chú: 89–107 ms.
- Bấm menu bên (lần 2): Từ vựng 488, Ngữ pháp 372, Chính tả 252, Đề thi thử 309 ms. Lần đầu 1–8 s (Next dev biên dịch, PROD không có).
- Kết luận: local nhanh; nút trong trang (hộp thoại, tab) tức thì. Chậm nằm ở **chuyển trang chờ server** — PROD cộng thêm ~0.3 s × 3 cuộc gọi nối tiếp (đề, lượt làm, hồ sơ). `(take)` không có `loading.tsx` nên màn cũ đứng im tới khi xong.
- [x] C2 xong: thêm `app/(take)/loading.tsx` (khung tải).
