## Handoff
- 2026-12-11 (P7 web đang làm): đã tách thêm `list-frame`, `practice-runner`, `mock-tests-page` + `list-tabs`, `add-words-dialog`, `tutor-chat` + `tutor-message`, `onboarding-wizard` (bảng bước), `rewrite-cards`, `speaking-detail`, `writing-detail`, `impromptu`, `writing-screen` (trước đó: review/group-session, taker, day-map, speaking-screen, exam-room, stats, short-writing). Deploy PROD 98bdd7ec (READY). **Lưu ý:** dời file sau barrel → `deploy.sh --force`; dev 3099 phải tắt theo pid + `rm -rf apps/web/.next/cache` rồi bật lại. Script e2e cũ hỏng nhiều chỗ (e2e-s2/s3/s4: nhãn đổi) → kiểm bằng probe cắt từng đoạn. Lỗi có sẵn cần báo owner: (1) toast bước / thẻ kết quả mốc không hiện (sessionStorage `ROAD_JUST_KEY`, `ROAD_MILESTONE_KEY` không ai đọc); (2) nộp xong đề Reading, danh sách lại hiện bài "đang làm dở" 0/40. Tiếp: `settings-form`, `settings-list`, `milestone-screen`, `stage-exam-runner`… theo `file-size.txt`; sau cùng đổi tên `e2e-s2/s3/s4`, `s3Action/s4Action`.
- 2026-12-11 (P7 đang làm): core xong trừ `pronunciation.test.ts` (phiên khác đang sửa Phát âm, chừa cả `_pages/pronunciation/*`). Tiếp: web, file lớn nhất trước (`tools/baselines/file-size.txt`), mỗi file 1 commit; sau đó đổi tên script `e2e-s2/s3/s4`. Công cụ: script tách test theo `describe` (tự bỏ import thừa) — viết lại nếu cần.
- 2026-12-11: P6 xong, deploy PROD (e6c9f0cc, READY). Chữ Việt ngoài `packages/i18n/src/vi` chỉ còn 9 dòng hợp lệ (bỏ dấu `đ` khi tìm kiếm, tên "Tiếng Việt", mẫu đọc tiêu đề Việt của thẻ ngữ pháp). Đã chuyển vào i18n kèm bản en: chủ đề đề thi, trang pháp lý + Chính sách/Điều khoản (`legalContent`), Hướng dẫn (`guideContent`), bài học dựng sẵn (`lessonContent`, trang bài học theo ngôn ngữ người dùng), ghi chú bài mẫu (`sampleNotes`, bài văn vẫn ở core), lời nhận xét của AI demo (`demoAiText`, theo ngôn ngữ của prompt). Script e2e/shots/perf tính như test. Lưu ý: commit 52f32ccc (phiên khác, chưa push) làm hỏng `pron.css` dòng 205, dev server báo lỗi CSS. Tiếp: P7.
- 2026-12-10 (đêm, sau): P5 xong, deploy PROD (56a0f7db, READY; `/api/v1/health` 200). api: `routes/<module>.routes.ts` (module có > 1 file: `mock-test-exam`, `vocabulary-groups`, `writing-speaking-examiner`, `writing-speaking-tools`), `http/errors.ts` + `http/request.ts`, `middleware/auth.ts`; tên hàm mount theo module. Tiếp: P6 nội dung tiếng Việt → `packages/i18n` có bản en.
- 2026-12-10 (đêm): P4b xong 16/16 module, deploy PROD (edd1fdc7, READY). writing-speaking chia W1–W6: `domain/` (prompts, writing/speaking attempt, rewrite-cards, examiner, writing-tools) · `application/{writing,speaking,feedback}` nhận ports · `infrastructure/` Supabase + AI handler + speech · `composition/` nối `portsOf(ctx)` (vì index > 200 dòng; adapter cần gọi module khác như vocabulary `sentenceCheck` cũng nằm ở đây). Test AI local: chạy với `AI_DAILY_LIMIT=100000` thì xanh hết (core 555, api 97). Tiếp: P5 api.
- 2026-12-10 (khuya): P4b xong 15/16 module (thêm vocabulary 8ceba50a). Mẫu: `domain/` thuần + port · `application/` nhận `ports` (gọi module khác qua index hoặc `sources` đã bind ctx) · `infrastructure/` Supabase · `index.ts` nối `portsOf(ctx)`, giữ chữ ký `(ctx, …)`. Còn: writing-speaking (≈61 chỗ gọi DB trong 16 file). Test AI local báo `quota` (hết hạn mức AI chung trong ngày của DB local), không phải lỗi code.
- 2026-12-09 (khuya): P1–P3 xong + deploy PROD (381ff7df). `src/` chỉ còn `_app`, `_pages`, `features`, `entities`, `shared`; `components/`, `lib/` đã xoá. Máy kiểm mới: `missing-assets`, `server-code-in-shared-layers` (không cho baseline). Next `optimizePackageImports` tự lấy mọi slice (đo: trung vị JS tải lần đầu 200 kB, không có thì 321 kB). Lỗi E1 đã sửa: 404 ở Ngữ pháp/Từ vựng/Chính tả/Phát âm (c7fdd537). Tiếp: P4 core, P5 api, P6 nội dung tiếng Việt → `packages/i18n/src/vi`, P7 tách 73 file > 200 dòng + đổi tên viết tắt (`s3Action`, `s4Action`…).
- 2026-12-09 (tối): P1 xong, i18n thành package riêng. Tiếp: P2 (tách component > 200 dòng, trả `components/`, `lib/` về slice). Dev Docker có `node_modules` riêng: thêm package → `docker exec exam-prep-web-web-1 sh -c "cd /app && npm install"`.
- 2026-12-09: đang P1b. Mỗi khu vực: `importers.mjs` xem ai dùng file → TSV dời file (`move-files.mjs`) + TSV page (`page-to-slice.mjs`) → `normalize-imports.mjs` → tsc, steiger, vitest, `--write-baseline` (tổng không đổi), `route-smoke.mjs` → commit. Lỗi tìm thấy: link Cài đặt → `/ielts/placement` 404 (đã sửa b41872a3).
Đang chạy `/loop`: mỗi vòng lấy bước `[ ]` đầu tiên chạy được, làm, test xanh, commit nhỏ, tick. Thứ tự: (I1 xong) → P4 (core từng module) → P5 → web (P1–P3, khi phiên web rảnh). Đã chốt FSD + Clean Architecture; làm P0 → P7 theo [architecture.md](../docs/architecture.md). Đang ở đợt 1 (core), làm trực tiếp trên `main`, mỗi file tách = 1 commit, không comment code. Cách tách: thư mục cùng tên file cũ (`study/group-service/`) để đường import không đổi. Script cắt theo dòng: tự viết lại theo mẫu commit group-service. Bỏ qua `road/days*.ts`, `core/index.ts` khi phiên khác còn sửa dở.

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
- [x] Đợt 0 — Nguyên tắc + máy kiểm 200 dòng + nối vào `npm test`
- [x] Đợt 1 (cách cũ, sẽ dời lại theo cấu trúc đích) — core: tách 17 file > 200 dòng, `db/check.ts`
- [x] Đợt 2a — api: `request.ts`, `routes/` theo chức năng
- [x] Owner 2026-12-08: cách tách còn máy móc; dựng lại toàn bộ theo chức năng, i18n vi/en tách file, đặt tên lại → [architecture.md](../docs/architecture.md)
- [x] Owner chốt FSD (web) + Clean Architecture (core/api), cài skill `feature-sliced-design` (9f058a65); viết lại [architecture.md](../docs/architecture.md)
- [x] P0 — Máy kiểm trong `npm run check` (chạy trước `npm test`): Steiger (web), eslint-plugin-boundaries (core/api), `tools/code-checks.mjs` (≤ 200 dòng, không tiếng Việt, không comment; nợ cũ `tools/baselines/`). Đã thử: import ngang `_pages` và domain→infrastructure đều bị chặn
- [x] P0b — Xoá comment toàn bộ code bằng `tools/strip-comments.mjs` (baseline comment = 0)
- [x] P4a — core: hạ tầng chung vào `platform/` (database, ai, errors, user-context) bằng codemod `tools/codemods/move-files.mjs` (6d9882ec)
- [x] E1 — Mã lỗi quản lý tập trung (owner 2026-12-08): `packages/shared/src/errors/error-codes.ts` một bảng `mã → HTTP status + key i18n`; core ném `AppError(code)`; api ánh xạ theo bảng; web dịch `errors.<mã>` → xong: 83 mã ở `packages/shared/src/errors/error-catalog.ts`, 117 chỗ ném lỗi đổi sang `AppError`, `apps/web/src/lib/api.ts` ném lại `AppError` (ccbbf3fd, 114b4766, 05f0c145). Chữ dịch `errors.<mã>` làm cùng I1
- [x] I1 — i18n đổi tên có nghĩa (owner: `i18n-s6` → tên có nghĩa): `shared/i18n/vi/<khu-vực>.ts` + `shared/i18n/en/<khu-vực>.ts`, bỏ `i18n-s3..s6`, `i18n-q39e` → xong (544540f7): 43 file mỗi thứ tiếng trong `apps/web/src/shared/i18n/{vi,en}/` (lớn nhất 186 dòng), bản en `satisfies Messages<typeof …Vi>`; 2892 khoá vi/en so khớp 100% với bản cũ; `TOPICS` → `shared/config`. Dịch 10 dạng đề Viết bản en còn chữ Việt. `errors.<mã>`: chưa màn nào hiện chữ lỗi từ API → để khi có màn cần. Sửa lỗi do E1 (8c89b05e): Shadowing "đủ giới hạn/không hợp lệ" đọc `status` của lỗi, có test
- [x] P1 — web: route Next.js sang `apps/web/app/`, mỗi màn 1 slice `src/_pages/<khu-vực>/<màn>/`, page.tsx chỉ re-export
  - [x] P1a — dời `src/app` → `apps/web/app` (chỉ định tuyến), `src/middleware.ts` → gốc; codemod `move-files.mjs` hiểu alias `@/`; vitest, steiger, components.json theo đường mới. Kiểm: tsc, test, steiger, curl các route ở dev 3002 → xong (5467283f); công cụ [route-smoke.mjs](../tools/route-smoke.mjs) đăng nhập + mở mọi route tĩnh + 1 link động mỗi nhóm: 55/55
  - [x] P1b — mỗi khu vực 1 commit: thân page + file đi kèm (component, actions, test) → `src/_pages/<khu-vực>/<màn>/{ui,api,model}`, `index.ts` export màn; route chỉ còn `export { default } from` (+ `dynamic`/`metadata` giữ ở route vì Next đọc tĩnh). Thứ tự: ✅ auth + legal + onboarding + home · ✅ account + settings + guide (2f4f154c; codemod `page-to-slice.mjs`, `normalize-imports.mjs`, `importers.mjs`) · plan · dashboard + practice + me + stats · vocab · grammar · đề thi (skill, exam, mock-tests, diagnostic) · viết/nói (writing, speaking, impromptu, feedback) · còn lại (pronunciation, shadowing, dictation, lessons, samples, tools, tutor, irregular-verbs, error-log, toeic)
  - [x] P1c — `src/app` không còn; steiger sạch với `_pages` (8 nhóm khu vực, 49 màn) → 21b4a235. Action dùng chung tạm ở `shared/api`, bộ làm bài ở `features/test-taker`; `components/` + `lib/` cũ còn nguyên cho P2
- [x] L1 — owner 2026-12-09 "kiểm tra lint format code": Prettier (printWidth 140) cho mọi mã nguồn + typescript-eslint cho core/shared/i18n/api + ESLint web `--max-warnings=0`, tất cả trong `npm run check` (e4e28d2b, format 493fd98c, `.git-blame-ignore-revs`). Format làm 26 file mới vượt 200 dòng (baseline 47 → 73), sẽ giảm ở P2
- [x] I2 — owner 2026-12-09 "format i18n kiểu nav: { … }": mỗi file là cây lồng nhau, `t(locale, "nav.dashboard")` giữ nguyên, `MessageKey` sinh từ cây; 6 khoá vừa là chữ vừa là nhóm đổi thành `.label` (6f3f469a)
- [x] P2 — web: `components/`, `lib/` → `shared/` tạm, rồi trả code 1 màn dùng về màn; segment `ui/model/api`; tách component lớn
- [x] P3 — web: code ≥ 2 màn dùng → `features/`, `entities/`; `_app/` cho layout + provider
- [ ] P4 — core: `modules/<module>/{domain,application,infrastructure}` + `platform/`
  - [x] P4a — 211 file vào 16 module `packages/core/src/modules/<module>/`, mỗi module 1 `index.ts`, 184 import giữa module đi qua index; `DemoProvider` → `platform/ai` (lint ranh giới bắt được); `masteryOf` của kế hoạch → `planMasteryOf`. Test core 527, api 97, web 197; smoke 66/66
  - [x] P4b — trong từng module tách `domain` / `application` / `infrastructure`, application nhận repository qua tham số
    - [x] account, app-config (393b5efd, 75e454b8) · dictation (0f1c4234) · shadowing (29af3e3d) · progress (abffeb68) · grammar (46d92546) — deploy PROD READY
    - [x] pronunciation (e912dc71) · lesson (fc5e55b4) · mock-test (4aa73ce7) · kernel study (e7bd1ff4) · learning-road (960029df) — deploy PROD READY
    - [x] study-plan (2426889b)
    - [x] vocabulary (8ceba50a)
    - [ ] writing-speaking
- [x] P5 — api: `routes/<module>.routes.ts`, `http/`, `middleware/`
- [x] P6 — ✅ owner 2026-12-09 "tách i18n ra một folder, module riêng": package `packages/i18n` (`@exam-prep/i18n`) với `src/vi/`, `src/en/` (db063013). Còn: key có tiền tố; chuyển chữ Việt còn trong core/shared/guide (37 file trong baseline `vietnamese`) vào `vi/`
- [ ] P7 — đổi tên biến viết tắt, bỏ hardcode, test > 200 dòng; gỡ danh sách chờ linter
- [ ] Mỗi bước: tsc 3 gói + test xanh → baseline → commit nhỏ
- [x] Deploy web PROD (owner 2026-12-09: chưa làm APK) → 2026-12-09 commit 381ff7df, Vercel READY, `/login` 200

### Kết quả
- Đợt 1 xong: 17 file core > 200 dòng → 0 (trừ 3 file test, để đợt 5). Mỗi file 1 commit (cbc41831 → 5753c403). tsc core/api/web sạch, 523 test core pass.
- Đợt 1: `db/check.ts` thay 14 bản `check` (cbc41831); `group-service` 555 → 8 file ≤ 150 dòng. Test core xanh (lỗi `ws.int` chỉ do hết lượt AI/ngày ở DB local; `AI_DAILY_LIMIT=100000` → qua).
- Nghiên cứu: Fowler, ESLint, Hono, Vercel + skill cộng đồng; đề xuất cài thêm skill Vercel `react-best-practices`.
- Đợt 0: `node tools/check-file-size.mjs` → ok (76 file cũ trong baseline); thử file mới 201 dòng → exit 1.
