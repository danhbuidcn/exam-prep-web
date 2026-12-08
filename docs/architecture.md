# Cấu trúc đích của codebase

Bản đích cho đợt dựng lại toàn bộ code ([wip](../wip/2026-12-08-refactor-principles.md)). Nguyên tắc chung: [code-principles.md](code-principles.md). Mọi file mới phải đúng cấu trúc này.

## 1. Chia theo chức năng (feature), không theo sprint hay loại file

Danh sách chức năng dùng chung cho cả 3 tầng (core, api, web):

| Chức năng | Gồm | Tên cũ bỏ đi |
| --- | --- | --- |
| `account` | hồ sơ, đồng ý, xoá tài khoản, thông báo | `me`, `profile` |
| `mock-tests` | đề Nghe/Đọc, lượt làm, chế độ thi, sổ lỗi | `attempts`, `take`, S2 |
| `vocabulary` | thư viện, từ của tôi, nhóm từ, gốc từ, ôn SRS | `vocab`, `study/*-service`, S3 |
| `grammar` | bài, luyện, lỗi, kiểm tra lỗ hổng | S3 |
| `dictation` | chép chính tả | S3 |
| `writing` | Writing Task 1/2, viết ngắn | `ws`, S4 |
| `speaking` | Speaking, Impromptu, giám khảo AI | `ws`, `examiner`, S4 |
| `feedback` | nhận xét AI, thẻ viết lại | `ws/feedback-service` |
| `study-plan` | lộ trình, hôm nay, tuần, mốc, thống kê | `plan`, `road`, S5 |
| `pronunciation` | lộ trình phát âm | `pron`, F8 |
| `shadowing` | shadowing | S6 |
| `lessons` | bài kỹ năng | S6 |
| `samples` | bài mẫu | S6 |
| `tutor` | gia sư AI | S6 |
| `ai` | gọi Gemini, hàng đợi, hạn mức (hạ tầng) | |

## 2. packages/core — logic

```
packages/core/src/
  <feature>/
    <feature>.types.ts         kiểu trả ra ngoài
    <feature>.repository.ts    chỉ truy vấn DB
    <feature>.rules.ts         logic thuần, không I/O (test không cần DB)
    <use-case>.service.ts      mỗi nhóm use-case một file: word-group.service.ts, srs-review.service.ts
    index.ts                   cửa công khai duy nhất của chức năng
  infrastructure/              db client, check(), content client, ai provider
  index.ts                     export * từ index của từng chức năng
```

- Chức năng chỉ import chức năng khác qua `index.ts` của nó.
- Core không trả chữ hiển thị: trả key i18n hoặc mã (`status: "few"`), web dịch.

## 3. apps/api — HTTP mỏng

```
apps/api/src/
  app.ts                       ghép middleware + routes
  http/errors.ts, http/request.ts
  middleware/auth.ts
  routes/<feature>.routes.ts   mỗi chức năng một file, ≤ 200 dòng
```

## 4. apps/web — giao diện

```
apps/web/src/
  app/                         chỉ route Next.js: page.tsx mỏng (lấy dữ liệu + vẽ 1 screen)
  features/<feature>/
    components/                <feature>-<part>.tsx, mỗi file 1 component
    hooks/                     use-<việc>.ts (trạng thái + gọi API)
    <feature>.api.ts           gọi /api/v1 của chức năng
    index.ts
  shared/
    ui/                        nút, hộp thoại, thẻ... (design system)
    layout/                    khung trang, sidebar, thanh trên
    lib/                       format, markdown, utils
    api-client.ts              fetch dùng chung
    routes.ts                  đường dẫn trang: routes.vocabulary.group(slug)
  i18n/
    index.ts                   t(), Locale, kiểu MessageKey
    vi/<feature>.ts            chữ tiếng Việt của 1 chức năng
    en/<feature>.ts            chữ tiếng Anh, kiểu bắt buộc đủ key như vi
```

- Mỗi màn: `<feature>-screen.tsx` (container: dùng hook) → các phần con (chỉ vẽ, nhận props) → `shared/ui`.
- `vi/` và `en/` là 2 file riêng; `en/<feature>.ts` khai báo `satisfies Messages<typeof vi>` để thiếu key là lỗi biên dịch.
- Key i18n có tiền tố chức năng: `vocabulary.group.title`, không dùng `ieltsHighlight`, `q39e`.

## 5. Đặt tên

| Loại | Quy tắc | Ví dụ |
| --- | --- | --- |
| Thư mục, file | kebab-case tiếng Anh, theo chức năng + vai trò | `word-group.service.ts`, `review-session-screen.tsx` |
| Hậu tố vai trò | `.service` `.repository` `.rules` `.types` `.schema` `.routes` `.api` `.test` | |
| Component | PascalCase danh từ | `ReviewSessionScreen`, `GroupCard` |
| Hook | `use` + động từ/danh từ | `useReviewSession` |
| Hàm | động từ đầu | `readGroup`, `completeGroup`, `buildCards` |
| Boolean | `is/has/can/should` | `isDone`, `hasAudio` |
| Hằng | UPPER_SNAKE | `DAILY_AI_LIMIT` |
| Kiểu | PascalCase danh từ, không tiền tố `I`/`T` | `WordGroup` |
| Cấm viết tắt | `ws`, `s3`–`s6`, `q39e`, `p3`, `pron`, `rd`, `ls`, `sp`, `tfng`, `cfg`, `res`, `e` (trừ `id`, `url`, `db`, `api`, `ai`, `srs`, `ipa`, `cefr`) | `speakingPart3Frames` thay `p3-frames` |
| Không comment | tên tự giải thích | |

## 6. Cách dời

- Dời file bằng codemod `ts-morph` (`tools/codemods/`), tự sửa mọi import; không dời tay.
- Mỗi chức năng một nhóm commit nhỏ; mỗi commit: type check 3 gói + test xanh.
- Máy kiểm thêm (trong `npm test`): file ≤ 200 dòng, không chữ tiếng Việt ngoài `i18n/vi`, không import chéo vào bên trong chức năng khác.
