## Handoff
Đang ở đợt 1 (core), làm trực tiếp trên `main`, mỗi file tách = 1 commit, không comment code. Cách tách: thư mục cùng tên file cũ (`study/group-service/`) để đường import không đổi. Script cắt theo dòng: tự viết lại theo mẫu commit group-service. Bỏ qua `road/days*.ts`, `core/index.ts` khi phiên khác còn sửa dở.

# Nguyên tắc thiết kế + refactor toàn bộ code (file ≤ 200 dòng)

### Input
Owner 2026-12-08: "review toàn bộ source code. trước tiên, đưa ra các nguyên tắc thiết kế. DRY, v.v.. và áp dụng design pattern. file không vượt quá 200 line. tối ưu, refactoring."

### Output
- Nguyên tắc: [docs/code-principles.md](../docs/code-principles.md).
- Máy kiểm độ dài file trong `npm test`: [tools/check-file-size.mjs](../tools/check-file-size.mjs) + [baseline](../tools/file-size-baseline.txt).
- Cuối cùng: 0 file code > 200 dòng (trừ `db-types.ts` sinh tự động), hành vi không đổi, test xanh.

### Context
- 689 file code, ~62k dòng. Hiện 76 file > 200 dòng: web 53 (9 file i18n), core 20, api 2, shared 1; 7 file test/e2e.
- Đã ổn: phân tầng web → api → core, Strategy cho AI (gemini/fake), repo tách ở vài miền, có `check-no-placeholders` trong test.
- Cần sửa: service core 400–550 dòng (trộn truy vấn + logic + use-case), component web 400–570 dòng (trạng thái + gọi API + vẽ chung 1 file), tên theo sprint (`s3-routes`, `i18n-s4`, `i18n-q39e`), helper route (`body`, `list`, `offsetOf`) lặp giữa các file route.
- Việc 🔄 [open-signup-google](2026-12-08-open-signup-google.md) đang sửa dở trên `main` (i18n.ts, auth) → refactor làm trong worktree `.worktrees/refactor`; đợt i18n làm sau khi việc đó gộp.
- Refactor thuần: không đổi hành vi, không đổi API `/api/v1`, không đổi DB.

### Plan
- [x] Nghiên cứu nguồn: nguyên tắc, pattern, skill → [research](../docs/research/2026-12-08-design-principles-research.md)
- [x] Đợt 0 — Nguyên tắc + máy kiểm 200 dòng (baseline chỉ được giảm) + nối vào `npm test`
- [x] Đợt 1 — core (20 file): mỗi service tách thành `repo.ts` (truy vấn) + hàm thuần (logic) + file use-case nhỏ; `index.ts` re-export để nơi gọi không đổi. Thứ tự: study (group, vocab, grammar, srs, dictation) → plan → road → pronunciation → ws → attempts → s6
- [ ] Đợt 2 — api: đổi tên route theo miền (`s3-routes` → `vocab-routes`, `grammar-routes`, `dictation-routes`...), gom helper vào `route-helpers.ts`, schema zod dùng chung chuyển sang `packages/shared`, tách `app.ts`
- [ ] Đợt 3 — web component lớn (~35 file): tách `use-<việc>.ts` (trạng thái + API) + component con (Container/Presentational, Compound). Thứ tự theo độ dài: pronunciation/lesson, vocab/group-session, road-view, shadowing/player, vocab/review/session, road/day-map, dictation/runner, taker, stats/page...
- [ ] Đợt 4 — i18n + nội dung tĩnh: gộp `i18n.ts`, `i18n-s3..s6`, `i18n-q39e` thành `lib/i18n/<miền>/*.ts` (≤ 200 dòng/file), xoá chữ trùng; `guide-content.ts` tách theo mục. Sau khi open-signup-google gộp
- [ ] Đợt 4b — Bỏ hardcode: `lib/routes.ts` thay 236 chuỗi `"/ielts/..."`; 309 giá trị `[NNpx]` → thang Tailwind/token; 9 mã hex → biến theme; số ms/ngưỡng → hằng có tên
- [ ] Đợt 5 — test + script e2e > 200 dòng: tách theo màn/kịch bản, helper Playwright dùng chung
- [ ] Đợt 6 — rà tối ưu: N+1 trong core, `"use client"` thừa, code chết (import không ai dùng)
- [ ] Đợt 7 — Bỏ tiếng Việt khỏi code (owner 2026-12-08 "dùng i18n không dùng tiếng việt"): 403 dòng ở 18 file (legal 91, bài học s6 ~150, bài mẫu ~96, demo-provider 45, messages 9...). Core trả key, web dịch bằng `t()`; nội dung dài vào file i18n theo miền
- [ ] Mỗi đợt: `npm test` + type check + e2e liên quan xanh → `--write-baseline` → commit → review chéo
- [ ] Release theo `docs/release.md` (`scripts/release.sh`)

### Kết quả
- Đợt 1 xong: 17 file core > 200 dòng → 0 (trừ 3 file test, để đợt 5). Mỗi file 1 commit (cbc41831 → 5753c403). tsc core/api/web sạch, 523 test core pass.
- Đợt 1: `db/check.ts` thay 14 bản `check` (cbc41831); `group-service` 555 → 8 file ≤ 150 dòng. Test core xanh (lỗi `ws.int` chỉ do hết lượt AI/ngày ở DB local; `AI_DAILY_LIMIT=100000` → qua).
- Nghiên cứu: Fowler, ESLint, Hono, Vercel + skill cộng đồng; đề xuất cài thêm skill Vercel `react-best-practices`.
- Đợt 0: `node tools/check-file-size.mjs` → ok (76 file cũ trong baseline); thử file mới 201 dòng → exit 1.
