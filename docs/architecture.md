# Kiến trúc codebase

Owner chốt 2026-12-08: **web theo Feature-Sliced Design v2.1**, **core + api theo Clean Architecture** chia module theo chức năng. Nguyên tắc chung: [code-principles.md](code-principles.md). Skill: `feature-sliced-design` ([playbook](../playbook/skills/index.md#feature-sliced-design)). Linter chặn vi phạm trong `npm test` (mục 5).

## 1. Toàn cảnh

```
apps/web      giao diện (FSD)            → gọi /api/v1
apps/api      cổng HTTP (Hono, mỏng)     → gọi use-case của core
packages/core logic (Clean Architecture) → Supabase, Gemini
packages/shared kiểu + schema dùng chung 3 tầng (không logic)
```

## 2. apps/web — Feature-Sliced Design

Next.js giữ tên `app/` và `pages/`, nên theo hướng dẫn FSD chính thức: route Next.js đặt ở `apps/web/app/` (gốc, chỉ route), các tầng FSD ở `apps/web/src/` với tiền tố `_` cho 2 tầng trùng tên.

```
apps/web/
  app/                              route Next.js: page.tsx chỉ re-export từ _pages
    (app)/ielts/vocab/page.tsx      export { VocabularyHomePage as default } from "@/_pages/vocabulary-home"
  src/
    _app/                           provider, layout chung (sidebar, thanh trên), style toàn cục, middleware
    _pages/                         mỗi màn 1 slice; gom nhóm theo khu vực (nhóm chỉ để dễ tìm, không có index)
      vocabulary/
        vocabulary-home/  word-group-session/  review-session/  root-detail/  word-detail/
      grammar/  mock-tests/  writing/  speaking/  study-plan/  pronunciation/  ...
    features/                       hành động người học dùng ở ≥ 2 màn: answer-question, record-answer, rate-card...
    entities/                       đối tượng nghiệp vụ dùng ở ≥ 2 màn: word, word-group, test, attempt...
    shared/
      ui/        nút, hộp thoại, thẻ, danh sách có lọc (design system, không logic nghiệp vụ)
      api/       api-client, kiểu DTO của /api/v1
      config/    routes (đường dẫn trang), hằng giao diện
      lib/       format, markdown, hàm tiện ích không nghiệp vụ
      auth/      phiên đăng nhập
```

Bên trong mỗi slice chia **segment** theo mục đích:

```
_pages/vocabulary/review-session/
  ui/review-session-page.tsx        màn (ghép các phần)
  ui/review-card.tsx                phần con, chỉ vẽ
  model/review-session.ts           hook + trạng thái + luật hiển thị của màn
  api/fetch-review-session.ts       gọi /api/v1 của màn
  index.ts                          chỉ export thứ bên ngoài cần
```

Luật FSD (Steiger kiểm):
- Import chỉ đi xuống: `_app → _pages → features → entities → shared`. Cấm import ngang giữa 2 slice cùng tầng.
- Bên ngoài chỉ import qua `index.ts` của slice. `shared` có index theo từng segment.
- **Pages first**: code chỉ 1 màn dùng thì ở trong màn đó. Chỉ tách xuống `features`/`entities` khi ≥ 2 màn dùng, có lý do thay đổi riêng, trách nhiệm rõ.
- `shared` không chứa luật nghiệp vụ. Không dùng tầng `widgets`.
- Tên file theo nghiệp vụ (`review-card.tsx`, `fetch-review-session.ts`), cấm `types.ts`, `utils.ts`, `helpers.ts`, `components/`.

i18n:
- Package riêng `packages/i18n` (`@exam-prep/i18n`, web và mobile cùng dùng): `src/vi/<khu-vực>.ts` và `src/en/<khu-vực>.ts`, mỗi file ≤ 200 dòng; mỗi file là cây lồng nhau (`nav: { dashboard: "…" } }`), `src/index.ts` gộp sâu các file và cho `t(locale, "nav.dashboard")`, `Locale`, `MessageKey` (đường dẫn sinh từ cây), `validationMessages`; bản en khai báo `satisfies Messages<typeof vi>` → thiếu key là lỗi biên dịch.
- Key có tiền tố khu vực: `vocabulary.review.title`.
- Không chữ tiếng Việt ngoài `packages/i18n/src/vi/` (máy kiểm).

## 3. packages/core — Clean Architecture

```
packages/core/src/
  modules/<module>/
    domain/            kiểu nghiệp vụ, luật thuần, interface repository. Không import gì ngoài domain + @exam-prep/shared
    application/       mỗi use-case 1 file, đặt tên động từ: complete-word-group.ts. Chỉ import domain
    infrastructure/    repository Supabase, adapter Gemini: word-group-repository.ts. Import domain + platform
    index.ts           ghép use-case với repository thật, cửa công khai duy nhất của module
  platform/            hạ tầng dùng chung: supabase client, check(), content client, ai provider, lỗi, UserContext
  index.ts             export * từ index của từng module
```

Module (2026-12-10): `account`, `app-config`, `mock-test`, `study` (chấm đáp án, SRS, hàng đợi ôn dùng chung), `vocabulary`, `grammar`, `dictation`, `writing-speaking` (Viết, Nói, Nhận xét dùng chung giám khảo AI nên gộp 1 module), `study-plan`, `learning-road`, `pronunciation`, `shadowing`, `lesson`, `sample`, `tutor`, `progress`. `index.ts` của module chỉ export thứ bên ngoài dùng (sinh bằng `tools/codemods/core-module-api.mjs`).

Luật (eslint-plugin-boundaries kiểm):
- `domain` không biết DB, HTTP, AI. `application` không import `infrastructure`; nhận repository qua tham số (kiểu là interface ở `domain`).
- Module chỉ import module khác qua `index.ts` của nó.
- Core không trả chữ hiển thị: trả mã/key, web dịch.

## 4. apps/api — cổng HTTP

```
apps/api/src/
  app.ts                         ghép middleware + routes
  http/   errors.ts  request.ts
  middleware/   auth.ts
  routes/<module>.routes.ts      mỗi module core 1 file: đọc + kiểm input (zod) → gọi 1 use-case → trả JSON
```

## 5. Mã lỗi

- Một bảng duy nhất: `packages/shared/src/errors/error-catalog.ts` (`mã → HTTP status + câu tiếng Anh cho log`).
- Core và api chỉ ném `new AppError("<mã>", params?)`; không tạo lớp lỗi riêng, không viết câu lỗi tại chỗ.
- `apps/api/src/http/errors.ts` trả `{ error: { code, message, params? } }` với status theo bảng; lỗi zod → `validation_error`.
- Web nhận lại `AppError`, hiện chữ bằng `t("errors.<mã>")`.

## 6. Máy kiểm (trong `npm test`)

| Kiểm | Công cụ |
| --- | --- |
| Tầng + public API của web | Steiger (`apps/web/steiger.config.mjs`, `npm run lint:architecture -w apps/web`) |
| Tầng Clean Architecture của core, ranh giới module | `eslint-plugin-boundaries` (`eslint.config.mjs` ở gốc) |
| File ≤ 200 dòng · không chữ tiếng Việt ngoài `packages/i18n/src/vi` · không comment (nợ cũ ở `tools/baselines/`, chỉ giảm) | `tools/code-checks.mjs` |
| Không placeholder | `tools/check-no-placeholders.mjs` |

Trong lúc chuyển: linter chỉ kiểm thư mục đã theo kiến trúc mới; thư mục cũ nằm trong danh sách chờ, chuyển xong thì gỡ khỏi danh sách.

## 7. Đặt tên

| Loại | Quy tắc | Ví dụ |
| --- | --- | --- |
| Thư mục, file | kebab-case tiếng Anh, theo nghiệp vụ | `review-session-page.tsx`, `complete-word-group.ts` |
| Component | PascalCase | `ReviewSessionPage` |
| Hook | `use` + danh từ | `useReviewSession` |
| Hàm | động từ đầu | `completeWordGroup` |
| Boolean | `is/has/can/should` | `isDone` |
| Hằng | UPPER_SNAKE | `DAILY_AI_LIMIT` |
| Viết tắt | cấm (`ws`, `s3`, `q39e`, `p3`, `pron`, `res`, `e`...); được giữ `id`, `url`, `db`, `api`, `ai`, `srs`, `ipa`, `cefr` | |
| Comment | không viết | |

## 8. Thứ tự chuyển (theo hướng dẫn FSD "từ kiến trúc tự do")

1. Máy kiểm trước (Steiger, boundaries, tiếng Việt), chỉ áp vào thư mục mới.
2. Web: mỗi route thành 1 slice `_pages`, `app/*/page.tsx` chỉ re-export.
3. Phần còn lại vào `shared` tạm, rồi trả code chỉ 1 màn dùng về màn đó.
4. Chia segment `ui/model/api` trong từng slice; tách component lớn.
5. Code ≥ 2 màn dùng thật → `features`/`entities`.
6. Core: từng module sang `domain/application/infrastructure`; api: `routes/<module>.routes.ts`.
7. i18n tách vi/en + bỏ tiếng Việt khỏi code.
8. Gỡ danh sách chờ của linter; release.
