# Nghiên cứu: nguyên tắc, pattern, skill cho refactor

Ngày 2026-12-08. Mục đích: chọn nguyên tắc và pattern có nguồn trước khi refactor ([wip](../../wip/2026-12-08-refactor-principles.md)). Kết luận áp dụng ở [code-principles.md](../code-principles.md).

## 1. Hiện trạng đo được (repo này)

| Chỉ số | Số | Ghi chú |
| --- | --- | --- |
| File code > 200 dòng | 76 / 689 | web 53, core 20, api 2, shared 1 |
| Chuỗi đường dẫn `"/ielts/..."` viết thẳng trong `.tsx` | 236 | `"/ielts/vocab"` 20 lần, `"/ielts/plan"` 17, `"/ielts/plan/today"` 14 |
| Giá trị Tailwind tuỳ ý `[NNpx]` | 309 | `[18px]` 39, `[20px]` 38, `[22px]` 23 → nên là token |
| Mã màu hex trong `.tsx` | 9 | nên dùng biến CSS của theme |
| `setTimeout(..., số ms)` | 9 | số thời gian nên là hằng có tên |
| Tên file theo sprint | `s3-routes`, `s4..s6-*`, `i18n-s3..s6`, `i18n-q39e` | khó tìm theo chức năng |

## 2. Nguyên tắc chung (có nguồn)

| Nguyên tắc | Nội dung chính | Nguồn |
| --- | --- | --- |
| Code smell → refactoring (Fowler) | Long Function → Extract Function; Large Class (ít gắn kết) → Extract Class. Đổi cấu trúc, không đổi hành vi, từng bước nhỏ có test | Fowler, *Refactoring* 2nd ed. ([tóm tắt smell→refactoring](https://courses.cs.duke.edu/compsci307d/current/resources/smellstorefactorings.pdf), [InformIT](https://www.informit.com/articles/article.aspx?p=2952392)) |
| Giới hạn độ dài file | ESLint: không có con số khách quan, khuyến nghị thường 100–500 dòng; `max-lines` mặc định 300, `max-lines-per-function` mặc định 50 | [ESLint max-lines](https://eslint.org/docs/rules/max-lines), [max-lines-per-function](https://eslint.org/docs/rules/max-lines-per-function) |
| SOLID · DRY · KISS · YAGNI | Áp dụng nhưng "không over-engineer"; luật ba lần cho DRY | [code-refactoring skill](https://raw.githubusercontent.com/sickn33/antigravity-awesome-skills/HEAD/skills/code-refactoring-refactor-clean/SKILL.md) |
| Functional core, imperative shell | Logic thuần không I/O; phần vỏ giữ mọi I/O (DB, HTTP, AI). Ranh giới giữ bằng quy ước + lint | [FCIS](https://dev.to/roalcantara/fcis-functional-core-imperative-shell-4haf) |
| Layered: route → service → repository | Route lo HTTP, service lo nghiệp vụ, repository lo truy cập dữ liệu | [Node large app structure](https://oneuptime.com/blog/post/2026-02-03-nodejs-large-app-structure/markdown), [services & repositories](https://tessl.io/registry/jbvc/backend-dev-guidelines/files/resources/services-and-repositories.md) |
| Feature-based / colocation | Code đổi cùng nhau nằm cùng chỗ; mỗi miền có `index.ts` làm public API, bên trong là riêng | [TkDodo: vertical codebase](https://tkdodo.eu/blog/the-vertical-codebase), [Nx folder structure](https://nx.dev/docs/kb/folder-structure), [freeCodeCamp Next.js](https://www.freecodecamp.org/news/reusable-architecture-for-large-nextjs-applications/) |
| Không hardcode | Đường dẫn, số đo, màu, thời gian, giới hạn → hằng có tên / token / config một nơi | Fowler: *Replace Magic Literal* (2nd ed.) |

## 3. Pattern theo tầng

### Web (Next.js App Router + React)
- **Server Component mặc định**, Client chỉ ở lá tương tác; lấy dữ liệu đặt gần nơi dùng + Suspense. ([Next.js patterns 2026](https://dev.to/teguh_coding/nextjs-app-router-the-patterns-that-actually-matter-in-2026-146), [awesome-copilot Next.js](https://awesome-copilot.github.com/instruction/nextjs/))
- **Custom hook giữ logic, component chỉ vẽ** — cách chính hiện nay; Container/Presentational vẫn dùng khi component cần quyết định vẽ gì. ([Telerik](https://www.telerik.com/blogs/react-design-patterns-best-practices), [react-patterns skill](https://raw.githubusercontent.com/sickn33/antigravity-awesome-skills/HEAD/skills/react-patterns/SKILL.md))
- **Compound component** (khung + phần con chung trạng thái qua context) cho màn nhiều phần: lesson, session, runner. ([Vercel composition patterns](https://cdn.jsdelivr.net/npm/@seungyeonwoo/pickit-agent@1.4.2/skills/vercel-composition-patterns/AGENTS.md))
- **Hiệu năng (Vercel)**: ưu tiên số 1 là bỏ waterfall (gọi tuần tự không cần) và giảm bundle (tránh barrel import, dynamic import cho phần nặng); truyền ít dữ liệu sang client; `React.cache()` khử trùng lặp trong 1 request. ([Vercel blog](https://vercel.com/blog/introducing-react-best-practices), [SKILL.md](https://raw.githubusercontent.com/vercel-labs/agent-skills/HEAD/skills/react-best-practices/SKILL.md))

### API (Hono)
- Ghép app lớn bằng `app.route()` từ các sub-app theo miền, không dùng controller class. ([Hono best practices](https://hono.dev/docs/guides/best-practices), [discussion #1717](https://github.com/honojs/hono/discussions/1717))
- Kiểm input bằng `zValidator` + đọc `c.req.valid()`; luôn có hook để lỗi trả JSON. Repo hiện tự `parse(await body(c.req))` lặp lại ở mọi route. ([freeCodeCamp Hono + Zod](https://www.freecodecamp.org/news/how-to-build-type-safe-apis-with-hono-and-zod/), [tessl hono-best-practices](https://tessl.io/registry/tessl-labs/hono-best-practices))

### Core
- Repository (truy vấn) + hàm thuần (luật học, SRS, XP, band) + use-case mỏng ghép hai thứ. Test logic thuần không cần DB.
- **Strategy / Registry** thay `switch` cho loại bài, kỹ năng, nhà cung cấp AI.

## 4. Skill có sẵn và đề xuất

| Skill | Ở đâu | Dùng cho |
| --- | --- | --- |
| `pstack:typescript-best-practices` | đã cài | mọi file `.ts/.tsx` |
| `pstack:principle-*` (laziness, minimize-reader-load, boundary-discipline, type-system-discipline, subtract-before-you-add, encode-lessons-in-structure) | đã cài | luật khi tách/gộp code |
| `pstack:thermo-nuclear-code-quality-review` | đã cài | review mỗi đợt (file lớn, spaghetti) |
| `ui-ux-pro-max` | đã cài (playbook) | token, component UI |
| `superpowers:test-driven-development`, `verification-before-completion` | đã cài | giữ hành vi không đổi |
| `vercel-labs/agent-skills` → `react-best-practices` | chưa cài, nguồn chính chủ Vercel | luật hiệu năng React/Next |
| `sickn33/.../code-refactoring-refactor-clean` | chưa cài, bên thứ ba | trùng nội dung với pstack → **không cài** |

Đề xuất: cài thêm 1 skill `react-best-practices` của Vercel (chính chủ, đúng stack); còn lại dùng skill đã có.

## 5. Giới hạn của nghiên cứu
- Phần lớn nguồn là blog/skill cộng đồng; Fowler, ESLint, Hono, Vercel là nguồn chính. Con số 200 dòng là quyết định của owner, chặt hơn mặc định ESLint (300).
