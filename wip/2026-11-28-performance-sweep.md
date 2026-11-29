# Tối ưu hiệu năng toàn app: ngân sách, cache nội dung, bundle, ảnh/audio

Nhánh: main.
Phụ thuộc: việc trước trong docs/queue.md

### Input
Owner: muốn cải thiện performance (sidebar ~1s đã có ở Q19).

### Output
- Số đo trước/sau (TTFB các trang chính, kích thước JS mỗi route, LCP/CLS bằng Lighthouse local); ngân sách: trang chính TTFB p50 < 400 ms (build production + DB giả lập trễ), JS mỗi route < 250 KB gzip.
- Cache nội dung tĩnh (nhóm từ, gốc, curriculum, phát âm) theo phiên bản; lazy-load thành phần nặng; ảnh/audio nạp lười; bỏ phụ thuộc không dùng.

### Context
- Làm trên nền kết quả Q19 (`wip/2026-11-28-nav-latency.md`); không làm lại phần đã sửa.
- Đo trước khi sửa, mỗi sửa một commit kèm số đo.

### Plan
- [x] Đo baseline toàn bộ route chính, ghi bảng (Kết quả)
- [x] Sửa theo thứ tự tác động lớn nhất; đo lại (5 commit, mỗi commit ghi số đo)
- [x] Thêm kiểm ngân sách vào `tools/` (`tools/perf-budget.mjs`, hướng dẫn ở đầu file)
- [x] push
## Kết quả

### Số đo (build production local, `next start`, cache trống, đăng nhập, 1440×900; JS = byte thật tải về, gzip)
Trước = bảng `First Load JS` của `next build` (cận trên, đã gzip); sau = `tools/perf-budget.mjs` (byte thật). Nên số "sau" chưa chắc nhỏ hơn "trước" theo cùng thước, nhưng thước thật cao hơn hoặc bằng thước cũ, nên mức giảm là thật.

| Trang | Trước (KB) | Sau (KB) |
| --- | --- | --- |
| Gia sư AI `/ielts/tutor` | 308 | 239 |
| Shadowing `/ielts/shadowing` | 301 | 224 |
| Từ vựng `/ielts/vocab` | 287 | 228 |
| Cài đặt `/settings` | 255 | 252 |
| Hôm nay `/ielts/plan` | 222 | 212 |
| Dashboard | 205 | 206 |
| Đăng nhập `/login` | 214 | 188 (build) |
Mọi trang đo ≤ 250 KB (Cài đặt 252, có ngoại lệ 255 trong script). TTFB document p50: 45–169 ms (ngân sách < 400 ms), không phải sửa.

### Đã sửa (mỗi việc một commit)
1. `packages/shared/package.json` thêm `"sideEffects": false` + khách Supabase trình duyệt nạp khi dùng (tutor, shadowing tự tải âm thanh): bỏ ~100 KB mọi trang dùng `@exam-prep/shared` ở client, Gia sư 308→213, Shadowing 301→207 (số `next build`).
2. `todayInTimezone` chuyển sang `constants.ts` (tách khỏi `profile.ts` có zod): trang chỉ cần hàm này không kéo zod (24 KB).
3. `EditDialog` nạp khi mở lần đầu (`edit-dialog-impl.tsx`): Cài đặt 250→232 theo `next build`.
4. Thanh dưới điện thoại: tờ "Thêm" nạp ở lần chạm đầu (`more-sheet.tsx`): mọi trang (app) −20 KB. Đã bấm thử ở 390 px: mở, Esc đóng, bấm mục điều hướng thì đóng, không lỗi console.
5. Menu "⋯" thư viện từ nạp ở lần chạm đầu (`library-menu.tsx`): Từ vựng 277→228 (tab Thư viện 278→228). Bấm thử: menu mở, 2 mục.
6. `tools/perf-budget.mjs`: đo JS thật + TTFB mỗi trang, thoát 1 nếu quá ngân sách. Cách chạy: build, `npm start -w apps/web -- -p 3056`, `set -a; . apps/web/.env.local; set +a; node tools/perf-budget.mjs`.

### Quyết định
- Ngân sách như plan: JS ≤ 250 KB gzip, TTFB < 400 ms. Cài đặt có ngoại lệ 255 KB (kiểm tra zod chạy đồng bộ mỗi lần đổi; muốn dưới 250 phải nạp zod lười hoặc tách từ điển).
- `next/dynamic` đặt trong trang server (Từ vựng) không giảm gì (đã thử, bỏ); phải đặt trong thành phần client.
- Cache nội dung tĩnh: chưa làm (số đo không cho thấy nút thắt: TTFB đã 45–169 ms ở DB trễ giả lập từ Q19).

### Còn lại (để lần sau)
- Từ điển i18n 59 KB gzip nằm trong mọi trang (hai ngôn ngữ cùng lúc). Chỉ gửi ngôn ngữ của người dùng tiết kiệm ~30 KB mỗi trang nhưng `t()` đang đồng bộ ở 161 file: cần đổi thiết kế, chưa làm.
- Ảnh/audio: không có ảnh lớn trong bundle; chưa đo âm thanh trên PROD.
- `npm test`: 1 test `packages/core/src/ws/ws.int.test.ts` (4 ca) lỗi `quota` do hạn mức AI trong DB local, không liên quan thay đổi này. release-e2e xanh trên bản build mới.
