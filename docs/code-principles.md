# Nguyên tắc thiết kế code

Áp dụng cho `apps/web`, `apps/api`, `packages/core`, `packages/shared`. Code mới phải theo; code cũ sửa dần theo [kế hoạch refactor](../wip/2026-12-08-refactor-principles.md). Reviewer chặn PR vi phạm. Nguồn và số đo hiện trạng: [nghiên cứu](research/2026-12-08-design-principles-research.md).

## 1. Mỗi file một việc, tối đa 200 dòng

- File code ≤ 200 dòng. Máy kiểm: `node tools/code-checks.mjs` (chạy trong `npm test`, cùng kiểm chữ tiếng Việt và comment).
- Nợ cũ nằm ở [tools/baselines/](../tools/baselines/): chỉ được giảm. Sửa xong chạy `node tools/code-checks.mjs --write-baseline` để siết.
- Chỉ miễn file sinh tự động (`packages/shared/src/db-types.ts`).
- Tách theo trách nhiệm, không cắt đôi máy móc: một component, một hook, một use-case, một nhóm route.

## 2. Phân tầng một chiều (Layered architecture)

```
web (UI) → /api/v1 (Hono, mỏng) → core (logic) → db (Supabase)
shared: kiểu, schema, hằng số dùng chung mọi tầng
```

- Web không gọi Supabase trực tiếp (quyết định 2026-11-05); chỉ gọi `/api/v1` qua `lib/api.ts`.
- Route chỉ làm 3 việc: đọc + kiểm input (`zValidator` + `c.req.valid()`), gọi 1 hàm core, trả JSON. Không có logic nghiệp vụ trong route. App ghép từ sub-app theo miền bằng `app.route()`.
- Core theo "functional core, imperative shell": logic thuần (không DB/HTTP/AI) tách khỏi phần I/O.
- Kiểm dữ liệu ở biên (request, file nội dung, phản hồi AI); bên trong tin kiểu TypeScript, không kiểm lại.

## 3. DRY — không lặp, nhưng theo luật ba lần

- Cùng một đoạn xuất hiện lần thứ 3 → gom thành hàm/hook/component dùng chung. Hai lần thì chấp nhận.
- Kiểu và schema zod khai báo một nơi (`packages/shared`), API và web cùng import.
- Chữ hiển thị chỉ nằm trong i18n (quyết định 2026-11-04); không lặp chữ giữa các file i18n.
- Số dùng chung giữa API và web (vd cỡ trang `LIST_PAGE_SIZE`) khai báo 1 lần ở `packages/shared`.
- Không DRY những thứ chỉ giống bề ngoài nhưng đổi vì lý do khác nhau.

## 4. KISS · YAGNI · xoá trước khi thêm

- Giải pháp đơn giản nhất chạy được. Không thêm lớp, tham số, cấu hình "để sau dùng".
- Hàm một nơi gọi và chỉ chuyền tiếp → gộp vào nơi gọi.
- Code chết, cờ cũ, file không ai import → xoá trước khi refactor phần còn lại.

## 4b. Không hardcode

- Đường dẫn trang: một bảng `lib/routes.ts` (vd. `routes.ielts.vocab()`), không viết `"/ielts/vocab"` trong component (hiện 236 chỗ).
- Số đo giao diện: dùng thang Tailwind hoặc token trong theme; không `[18px]`, `[22px]` (hiện 309 chỗ). Màu: biến CSS của theme, không mã hex trong `.tsx`.
- Thời gian, giới hạn, ngưỡng (ms, số câu, % qua chặng): hằng có tên ở `packages/shared` hoặc đầu file, không số trần.
- Chữ hiển thị: i18n, kể cả nội dung bài học, bài mẫu, văn bản pháp lý; không có chữ tiếng Việt trong code (owner 2026-12-08). Core trả key, web dịch. Cấu hình: biến môi trường đọc một nơi. Đường API: chỉ trong `lib/api.ts`.

## 4c. Chia component

- Một component một việc; nhiều nhánh trạng thái → tách component con cho mỗi nhánh.
- Trạng thái + gọi API → `use-<việc>.ts`; component nhận props và vẽ.
- Khối giao diện xuất hiện ≥ 3 nơi (thẻ, nút, tiêu đề mục) → component trong `components/ui` hoặc của miền.
- Màn nhiều phần (lesson, session, runner) → Compound component: khung + phần con.
- File component nằm cạnh miền của nó (`components/<miền>/`), mỗi miền có `index.ts` làm cửa công khai.

## 5. Đặt tên theo nghiệp vụ, không theo sprint

- Không viết comment trong code (owner 2026-12-08): tên hàm, biến, file phải tự nói ý nghĩa.

- `s3-routes.ts`, `i18n-s4/`, `i18n-q39e.ts` → `vocab-routes.ts`, `i18n/writing/`... Người đọc tìm theo chức năng, không nhớ sprint.
- Tên đủ chữ, không viết tắt khó hiểu (quyết định 2026-11-05).

## 6. Mẫu thiết kế dùng trong repo

| Mẫu | Ở đâu | Quy tắc |
| --- | --- | --- |
| Repository | `core/<miền>/repo.ts` | Chỉ truy vấn DB, trả kiểu domain. Không logic. |
| Service / Use-case | `core/<miền>/<việc>.ts` | Mỗi file một nhóm use-case nhỏ; logic thuần tách thành hàm thuần để test không cần DB. |
| Strategy | AI (`ai/provider.ts`: gemini/fake), chấm điểm theo kỹ năng | Thêm loại mới = thêm 1 strategy, không thêm `if/switch`. |
| Registry (bảng tra) | Dạng bài, kỹ năng, loại mục học | `Record<Kind, Handler>` thay chuỗi `switch`; TypeScript bắt thiếu loại. |
| Adapter | Route Hono, `lib/api.ts` | Đổi dạng HTTP ↔ hàm core; không giữ trạng thái. |
| Custom hook (Container/Presentational) | Component lớn của web | Trạng thái + gọi API vào `use-<việc>.ts`; component chỉ vẽ. |
| Compound component | Màn học nhiều phần (lesson, session, runner) | Màn = khung + các phần con nhận props; không có component 500 dòng. |

## 7. Kiểu chặt (Type safety)

- Không `any`; dùng union có nhãn (`kind`) cho trạng thái nhiều nhánh, để trạng thái sai không viết được.
- Kiểu suy ra từ nguồn gốc (`db-types.ts`, schema zod), không khai báo tay song song.

## 8. Hiệu năng

- Web (ưu tiên theo Vercel): bỏ waterfall (gọi song song khi không phụ thuộc), giảm bundle (dynamic import phần nặng, tránh barrel import), truyền ít dữ liệu sang client.
- Web: Server Component mặc định; `"use client"` chỉ ở lá cần tương tác. Mỗi trang trong `(app)` có `loading.tsx` (quyết định Q19).
- Core: không truy vấn trong vòng lặp (N+1); gộp bằng `in (...)` hoặc join. Nội dung chỉ đọc đi qua cache.
- Không thêm thư viện khi vài dòng code tự viết được.

## 9. Test

- Test hành vi người dùng thấy, không test chi tiết bên trong. Refactor không được phải sửa test (trừ đường import).
- Mỗi lần tách file: `npm test` + type check xanh trước khi commit.
