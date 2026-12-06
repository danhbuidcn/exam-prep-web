# Quyết định của khách hàng (owner)

Mỗi dòng: ngày · quyết định. Mới nhất ở trên. Claude ở máy khác đọc file này trước khi làm.

## Vai trò và cách làm

- 2026-12-03 · Học vượt: xong bước là mở bước sau ngay (bỏ luật 1 ngày thật = 1 ngày học); chọn tốc độ 12/9/6 tháng; thi vượt chặng ≥ 80%. Bài chia thẻ nhỏ, Nghe và Nói mỗi kỹ năng ≥ 25% giờ, thêm đề, AI giám khảo Nói (Gemini free). Mục tiêu UI và tốc độ ≥ 8/10; owner chỉ quan tâm cái người học thấy. Sprint [Q35–Q41](../wip/2026-12-03-sprint-learn-ahead.md).
- 2026-11-23 · Lộ trình đi từ begin tới 7.0, phát triển toàn diện 4 kỹ năng; "chữ ↔ âm" của từng từ (theo giảng viên) là mạch học bắt buộc ngay từ Tiền IELTS. Làm xong tất cả rồi release PROD, owner đã cho toàn quyền.
- 2026-11-15 · Worker exam-prep phải hiện trên panel AI_coordinator (localhost:4401): `tools/claude-worker.sh ... <wip-file>` (tham số thứ 7) tự gọi `register-external` lúc bắt đầu và `--end` lúc xong.
- 2026-11-15 · Mỗi chức năng đi đúng 3 bước: (1) plan trong `wip/` → (2) mockup bấm được + tài liệu (spec, `screens.md`, ảnh) → (3) code theo mockup. Không code giao diện khi chưa có mockup.

- 2026-11-11 · Owner cho phép Claude tự deploy PROD sau khi hoàn thành mỗi sprint (web + migration DB cloud). Thứ tự: deploy code trước, đẩy migration sau (trừ khi code mới cần bảng/cột mới thì ngược lại).

- 2026-11-04 · Không viết chữ tiếng Việt trong code: mọi chữ hiển thị nằm trong `web/src/lib/i18n.ts`; server trả về key, giao diện dịch bằng `t()`.

- 2026-11-04 · Bản chạy thật: Vercel Hobby + Supabase Cloud Free, tài khoản gmail của owner (không nối GitHub). Deploy bằng `web/scripts/deploy.sh`; máy chủ Vercel đặt ở Singapore (`sin1`) cạnh DB. Tắt tự đăng ký; chỉ tài khoản owner.

- 2026-11-04 · Supabase local của repo dùng cổng 5442x (API 54421, DB 54422) để chạy song song project `daynest` (5432x). Chỉ bật db, kong, auth, rest, storage (+ app) = 6 container.

- 2026-11-02 · Mọi thứ chạy bằng Docker: app qua `web/docker-compose.yml` (cổng 3002), Supabase qua `npm run db:start` (CLI tự dựng container). Không chạy `npm run dev` trực tiếp trên máy.

- 2026-11-02 · Làm theo agile: chia theo chức năng dọc (giao diện → API → DB). Mỗi chức năng xong phải chạy được trên máy và có ích cho người học, không làm phần nền rời rạc.

- 2026-10-31 · Owner là khách hàng, Claude là kỹ sư công nghệ cung cấp giải pháp. Claude đánh giá yêu cầu, nêu được/mất, đề xuất 1 phương án rồi làm theo phương án mặc định, không làm theo răm rắp.
- 2026-10-31 · Toàn quyền: 1 yêu cầu → Claude tự làm hết (khảo sát, spec, code), không chờ `ok` từng bước. Không mua, không nhập thông tin thanh toán, không xoá tài khoản.
- 2026-10-31 · Claude ở account đang chat làm leader: chỉ điều phối và review; code và review giao cho các account khác qua `tools/claude-worker.sh`. Theo dõi tại `python3 tools/agent-board.py` → http://localhost:4400 (trạng thái việc, % hạn mức và giờ reset từng account).
- 2026-10-31 · Chia nhỏ việc, mỗi việc 1 agent code + 1 agent review. Chỉ chạy song song khi không đụng chung file, bảng DB hay migration; còn lại tuần tự.
- 2026-10-31 · Việc lớn chia được thành phần độc lập (vd. sinh nghĩa tiếng Việt theo lô 500 từ, bài nghe theo cấp độ) → chạy nhiều agent cùng lúc trên 1 account: cùng lượng token nhưng xong nhanh hơn. Mỗi phần có kiểm tra tự động trước khi gộp. Việc nối tiếp (tải → gộp → xuất) thì không chia.
- 2026-10-31 · Lỗi Critical/Important từ review phải sửa trước khi làm việc tiếp theo.
- 2026-10-31 · Mọi log, brief, báo cáo, quyết định lưu trong repo và push lên GitHub để làm tiếp ở máy khác. Không commit khoá bí mật (`web/.env.local`, hồ sơ trình duyệt).
- Commit: chỉ 1 dòng tiêu đề + dòng `Co-Authored-By`.

## Sản phẩm

- 2026-12-06 · Mỗi việc của sprint Học vượt (Q35b–Q40) xong là deploy PROD ngay, không chờ Q41.
- 2026-12-06 · Repo GitHub `danhbuidcn/exam-prep-web` chuyển sang public để link APK trên GitHub Release tải được khi chưa đăng nhập (đã quét lịch sử git: không có khoá bí mật). Thay quyết định 2026-12-04 về `min_version_code` = 1.
- 2026-12-04 · Release v0.2.0 (web + migration Q35 + APK build 2). Owner: "tự động làm và release, chỉ quan tâm kết quả cuối". Repo private nên `min_version_code` = 1 (link APK cần đăng nhập GitHub).
- 2026-12-04 · Email liên hệ trên trang Chính sách bảo mật và Điều khoản: danhbuidcn@gmail.com (thay "[điền email liên hệ]" ở `packages/shared/src/legal.ts`, lỗi B-auth-1).
- 2026-12-03 · Q35: bỏ luật khoá ngày. Xong mục bắt buộc của bước thì bước sau mở ngay (không còn "1 ngày thật = 1 ngày học", không có "Sang ngày mai"). Tốc độ 12/9/6 tháng chỉ đặt mục tiêu mỗi ngày + chip "Đúng tiến độ / Đi trước / Chậm"; chuỗi ngày tính khi xong ≥ số bước tối thiểu của tốc độ. Thi vượt chặng: 20 câu trộn, ≥ 80% → cả chặng ✓ và mở chặng sau, chỉ ở chặng đang học. Chi tiết [road.md](specs/design/screens/road.md), [wip](../wip/2026-12-03-learn-ahead.md).

- 2026-11-29 · Q21 (kiểm kê + danh sách dài): không còn chữ "Sắp có" trong sản phẩm; chỗ nào của IELTS còn thiếu thì làm đủ (Q23–Q29), TOEIC/JLPT/HSK chưa có trang thì ẩn khỏi UI (Q30); bảng đủ 15 chỗ ở [completeness.md](specs/completeness.md). Mọi danh sách từ 21 mục có ô tìm + bộ lọc + phân trang ("Trang") hoặc "Xem thêm" ("Thêm"), một component và một hợp đồng URL/API (`q`, khoá lọc, `page`/`size` hoặc `offset`/`limit`, trả `total`): [lists.md](specs/design/lists.md); mockup bấm được dữ liệu thật ở `#/kit/lists/<mã>`. Q22 làm UI thật đúng mockup này. Thay quy tắc phân trang cũ ở [components.md](specs/design/components.md).

- 2026-11-29 · Q20b: Lộ trình = bản đồ F11 (nút 3D lượn theo ngày của `curriculum.json`, 1 chặng một lần) ở `/ielts/plan`; Hôm nay (`/ielts/plan/today`) chỉ là lối tắt (tab + nút ở thanh trên + thẻ cột phải); danh sách 52 tuần ở `/ielts/plan/week`; `/plan/road` → `/week`, `/plan/map` → `/plan`. Quy tắc mở khoá/XP giữ nguyên. Chi tiết [wip](../wip/2026-11-29-road-map-view.md), [road.md](specs/design/screens/road.md).

- 2026-11-29 · Q20: Hôm nay từ 1024 px là 2 cột (cột phụ: chuỗi ngày, tuần này, tiến độ 4 tầng); trang nào dùng `max-w-xl` cho cả trang thì để trống nửa màn desktop, nên khung trang rộng theo mockup (`--page-narrow` 880 px cho cột đọc, `--page-max` cho trang có cột phụ). Ô nhập chat tự cao tới 5 dòng; textarea `border-box` phải cộng viền khi gán `height = scrollHeight`. Chi tiết [wip](../wip/2026-11-28-ui-fixes-chat-today.md).

- 2026-11-29 · Q19 (sidebar chậm): mỗi trang đích trong `(app)` có `loading.tsx` riêng (re-export `components/shell/page-loading.tsx`), vì boundary ở cấp `(app)` không hiện khi đổi giữa các trang con; trang mới thêm vào `(app)` phải làm tương tự. KHÔNG đặt `staleTimes.dynamic` (dữ liệu cũ sau khi ghi) và chưa phân trang Từ vựng; chi tiết [wip](../wip/2026-11-28-nav-latency.md).

- 2026-11-28 · Q12 đã release PROD (web Vercel + 5 migration + nội dung từ vựng/phát âm). `deploy.sh` giữ `content/road` vì web import `curriculum.json`; sao lưu DB trước `db push` ở `~/backups/exam-prep-web/`.

- 2026-11-20 · Đường học theo [nghiên cứu lộ trình 0 → 7.0](specs/sprint-5/research/ielts-0-to-7-roadmaps.md): Tiền IELTS + Nền tảng không có dạng đề IELTS (từ, ngữ pháp theo thứ tự, phát âm F8, chính tả, viết câu → đoạn); Định dạng mỗi chặng 1 dạng đề chính; Kiểm tra mốc thêm điều kiện từng kỹ năng và số từ đã thuộc. Spec [F11](specs/sprint-5/F11-road.md#nội-dung-theo-tầng), [F6](specs/sprint-5/F6-weekly-plan.md).
- 2026-11-20 · Phát âm thành lộ trình ([F8](specs/sprint-6/F8-pronunciation-path.md)): âm ≠ chữ → IPA → cặp âm dễ nhầm → đuôi -s/-ed → 1 chữ nhiều cách đọc (read/read) → 1 cách đọc nhiều chữ → trọng âm → âm trong câu. Đề xuất Claude: 44 âm IPA Anh thay 42; F3 thành Bảng 44 âm.
- 2026-11-18 · Từ vựng: giải thích **vì sao** từ có nghĩa đó (gốc + tiền tố + hậu tố, ẩn dụ/cảnh) thay vì chỉ đưa nghĩa; nhóm theo gốc từ là kiểu chính (mẫu: -pend-/-pens-, [ảnh](specs/sprint-3/research/root-pend-example.png)), bên cạnh chủ đề, họ từ, collocation, đồng nghĩa.
- 2026-11-15 · Từ vựng: mục từ đầy đủ kiểu learner's dictionary (Claude tự viết, không chép Oxford) + học mới theo nhóm 6–8 từ có đoạn văn ngữ cảnh; ôn bằng câu ngữ cảnh, không "từ : nghĩa". Thêm từ B2–C1. Spec [F9](specs/sprint-3/F9-word-groups.md).
- 2026-11-18 · Đường học tham khảo Duolingo (xem trên tablet): dải chặng dính + ‹ › + danh sách chặng; chỉ hiện bước của chặng đang chọn (mặc định chặng hiện tại); 1 chặng = 1 chủ đề = 10 bước (8 học + Ôn tập + Kiểm tra chặng); mỗi bước = việc 1 ngày; < 1024 chi tiết bước hiện dưới nút, ≥ 1024 ở cột phải (không pop-up); không hình minh hoạ.
- 2026-11-18 · Đường học ([F11](specs/sprint-5/F11-road.md)) = chuỗi Bước không gắn ngày; 1 Bước nhiều mục; xong hết mục mới mở Bước sau; mỗi ngày xong 1 mục là đạt (chuỗi ngày). Bỏ sao, bỏ "bỏ lỡ/bù", bỏ "bỏ qua bài". Worktree đặt trong `.worktrees/` của repo (không còn thư mục `exam-prep-wt`).
- 2026-11-15 · Tab Lộ trình thành "Đường học" kiểu bản đồ màn chơi ([F11](specs/sprint-5/F11-road.md)): mở app vào thẳng đường, bấm nút sáng là vào đúng bài, xong tự quay về. Giai đoạn 1: S5 + F11 + deploy PROD để bắt đầu học; giai đoạn 2: code S4 (Viết/Nói) cắm vào đường.
- 2026-11-11 · C1 (XP phát âm S3): không chấp nhận rủi ro; làm audio từng câu trên server để chấm, thay cho giọng đọc trình duyệt. Làm trong đợt này, trước release.
- 2026-11-11 · Phạm vi hiện tại chỉ IELTS. TOEIC, JLPT, HSK để sau (thay quyết định 2026-10-31 "IELTS và TOEIC"). Màn S3 không cần trạng thái rỗng cho TOEIC.
- 2026-11-11 · Bỏ chức năng Tạm dừng học (Cài đặt, `user_settings.paused_until`, spec F2/F5/F9). Lượt chấm AI mỗi người mặc định 80/ngày như mockup (trước 8).
- 2026-11-05 · Tách web / API (cách a): code riêng `apps/web` (chỉ giao diện) + `apps/api` (Hono, REST `/api/v1`) + `packages/core` (logic). API gắn vào route Next.js → chung 1 project Vercel, 1 lần deploy. Web và mobile app / tablet cùng gọi `/api/v1`; web không gọi thẳng Supabase. Hono chạy độc lập được → sau tách `api.domain` không sửa code.
- 2026-11-23 · Supabase **1 project** (thay quyết định 2 project 2026-11-05; thật dưới 10 user): hai nhóm bảng Cá nhân + Nội dung cùng DB, nội dung chỉ đọc với app, ghi bằng script. Làm bài vẫn tải đề 1 lần, nộp 1 lần. Chi tiết: [one-project.md](specs/architecture/one-project.md).
- 2026-11-05 · Code: tên biến, hàm, bảng, cột viết đủ chữ, không viết tắt khó hiểu (giữ `id`, `url`, `db`, `api`, `ai`, `srs`). Code cũ chỉ đổi khi sửa tới file đó.
- 2026-11-05 · Mọi thiết kế phải responsive cho 3 loại máy: điện thoại 390px, tablet 768px, máy tính 1440px. Mockup mỗi sprint là 1 demo bấm được, có ô chọn 3 loại máy. Thiếu 1 loại → reviewer chặn. Quy tắc: [design-system.md](specs/design-system.md#responsive).
- 2026-11-06 · Làm xong web của tất cả sprint trước, rồi mới làm app mobile (`apps/mobile`, đã có tới màn Phiên bản, chưa thử trên giả lập). Release S1 chỉ làm khi có app; trong lúc đó không build APK. Chi tiết: [wip](../wip/2026-11-06-s1-part2-web-mobile.md).
- 2026-10-31 · Phạm vi: chỉ IELTS và TOEIC. JLPT, HSK để sau.
- 2026-10-31 · Có đăng nhập + khảo sát đầu vào. Thiết kế cho ≤10 người (thực tế 1). Supabase: local khi dev, Cloud Free khi dùng thật.
- 2026-10-31 · Chỉ dùng gói free (Supabase, Gemini, VOA, danh sách từ mở). Claude Code chạy bằng gói thuê bao, không phát sinh chi phí.
- 2026-10-31 · Tách FE/BE (monorepo `apps/web`, `apps/api`, `packages/core`, `packages/shared`) để sau làm app điện thoại dùng chung API.
- 2026-10-31 · Giao diện: làm giao diện thật bấm được với dữ liệu mẫu trước (không mockup tĩnh), owner bấm thử rồi mới nối dữ liệu.
- 2026-10-31 · Người học không thấy chữ kỹ thuật (biến môi trường, đường dẫn, lệnh, tên model). Cấu hình AI nằm ở Cài đặt → Quản trị.
- 2026-10-31 · Chế độ VI: tiếng Việt, trừ tên phương pháp quen thuộc giữ tiếng Anh (Impromptu, Shadowing) kèm 1 dòng giải thích tiếng Việt.
- 2026-10-31 · Mỗi màn giao diện phải có ảnh chụp (máy tính/điện thoại, sáng/tối) và test bấm thử; reviewer chặn nếu vỡ giao diện.
- 2026-11-05 · **Đề xuất, chờ duyệt** · Dữ liệu cá nhân (Luật BVDLCN 91/2025/QH15 + NĐ 356/2025/NĐ-CP, hiệu lực 01/01/2026): đăng ký phải tick đồng ý Điều khoản + Chính sách bảo mật (không tick sẵn); giọng nói gửi Google AI cần đồng ý riêng (mặc định tắt, rút lại ở Cài đặt → AI); lưu bằng chứng đồng ý ở bảng `consents`; Tài khoản có xoá tài khoản (hộp thoại xác nhận); quyền xem/sửa/xoá làm trong app, quyền còn lại qua email. Văn bản chính sách là bản nháp, cần người am hiểu pháp lý duyệt trước khi ra mắt.
- 2026-11-05 · Giao diện không có chữ phụ giải thích điều hiển nhiên (mô tả thẻ, ví dụ định dạng, "không bắt buộc"). Chỉ giữ chữ phụ khi liên quan quyền người dùng hoặc luật nhập liệu cần biết trước.
- 2026-11-05 · Bỏ chức năng sao lưu (F5, `backup.sh`, `restore.sh`); đã xoá khỏi spec và code.
- 2026-11-05 · Phút mỗi ngày, ngày mỗi tuần dùng chung IELTS + TOEIC, lưu ở `user_settings` (không còn ở `ielts_profiles`, `toeic_profiles`).
- 2026-11-15 · Worker headless (`tools/claude-worker.sh`) đi qua cổng tài nguyên chung của AI_coordinator (`bin/health --wait`, trần 5 worker, RAM/load/swap); board hiện "⏳ chờ máy". Máy không có AI_coordinator thì chạy ngay như cũ.
- 2026-11-23 · Mockup chạy bằng dữ liệu thật (đọc từ `content/` qua `tools/build-demo-data.mjs`) và bộ máy `engine.js` (tiến độ, XP, chuỗi, ôn Leitner, quy đổi band, chấm giả lập); lưu ở `localStorage`, vẫn mở bằng `file://`. Review chéo: [mockup-real-review](reviews/2026-11-23-mockup-real-review.md).
- 2026-11-23 · Mockup là 1 demo duy nhất ở `docs/specs/design/` (demo + `screens/<phân hệ>.md` + `screenshots/`, chụp bằng `tools/mockup-shots.mjs`); không làm demo, ảnh hay `screens.md` theo sprint. Sprint chỉ giữ spec `F*.md` và trỏ tới route trong demo chung. Kiểm link tài liệu: `node tools/check-doc-links.mjs`.
- 2026-11-28 · Docker một lệnh (Q13): `docker compose up -d` dựng Supabase local (service `supabase` chạy CLI trong container, gọi Docker host qua socket) + web; test/seed chạy bằng `docker compose run --rm tools ...`, không cần Node trên máy. Thay quyết định 2026-11-02 (`npm run db:start`).
- 2026-11-28 · Kiểm tra từ vựng (Q4): 6.371 mục từ / 875 nhóm đã viết, 84% phạm vi; 157 nhóm Đợt 2 plan-v2 chưa viết nên thêm Q4b trước Q9. Demo data từ vựng tách `vocab.js` + `vocab-1..4.js` (≤ 3 MB). Xem [review](reviews/2026-11-23-vocab-full-review.md).
- 2026-11-28 · Worker chạy tuần tự, 1 worker một lúc, commit thẳng `main`; hàng đợi ở [queue.md](queue.md), chạy bằng `tools/queue-run.py` (mỗi việc một worker, nối tiếp).
- 2026-11-28 · Owner: "lên lịch hoàn thiện sản phẩm, commit, push, deploy để user dùng sản phẩm thật" → Q12 (release PROD) tự chạy sau khi xong các việc trước; vẫn sao lưu DB trước `db push`, dry-run, kiểm PROD sau deploy. Hosting PROD vẫn là Vercel (Cloudflare chỉ bản preview, Q14).
- 2026-11-28 · Q14 (Cloudflare): build OpenNext chạy được nhưng gzip 3137 KiB > 3072 KiB của gói free; chờ owner chọn: giữ Vercel (mặc định), hoặc cắt giảm bundle, hoặc gói Workers trả phí. Chi tiết: [wip](../wip/2026-11-28-cloudflare-hosting.md).
- 2026-11-29 · Hàng đợi chuyển từ `tools/queue-run.py` sang `coord-run` của AI_coordinator (owner: "chuyển sang runner mới"): các dòng `todo` của bảng cũ thành mục `## Mục: Q<id>` trong [wip/2026-11-29-queue.md](../wip/2026-11-29-queue.md) (`Nhánh: main`, worker làm tại chỗ trên `main`, `Phụ thuộc:` mềm giữ thứ tự cũ, `Deploy: có` cho Q12/Q15/Q18–Q20 và việc 🚀). Chuyển không ngắt worker đang chạy bằng `tools/queue-cutover.sh`. Cách dùng: [queue.md](queue.md).
- 2026-11-29 · Q30: bản này chỉ hiện IELTS. `PROGRAMS` trong `packages/shared/src/nav.ts` là danh sách chương trình đã có đủ trang; TOEIC (chỉ có Luyện nói theo + Gia sư) bị ẩn: không có ở Cài đặt, `/toeic/*` trả 404, hồ sơ cũ để `toeic` vẫn vào IELTS. Trang "Sắp có" (`ComingSoon`) đã xoá; đường dẫn không có trang trả 404. Code TOEIC giữ nguyên; thêm `toeic` vào `PROGRAMS` khi đủ trang là hiện lại. App mobile chưa đổi (ngoài phạm vi Q30).
- 2026-11-29 · Q30b: điều hướng 2 chiều dùng chung hook `useStepNav` (`apps/web/src/components/take/`): Quay lại bằng nút, Alt+←, thanh tiến độ bấm được; bước đã làm giữ đáp án và chỉ xem; thông báo hoàn tác 5 giây sau khi sang bước. Áp cho phiên học nhóm từ, Ngữ pháp luyện tập, Chính tả. Khảo sát, thẻ Phát âm, Shadowing đã có Quay lại sẵn; Ôn từ (hàng đợi lặp ngắt quãng), Chẩn đoán (thích ứng theo máy chủ) và bài Phát âm theo câu hỏi chưa làm vì đáp án đổi lịch ôn / điểm theo từng bước. Chưa lưu bước ở máy chủ cho F5 (Chính tả đã có sẵn vị trí).
- 2026-11-29 · Q32: ngân sách hiệu năng: JS mỗi trang ≤ 250 KB gzip (byte thật, cache trống), TTFB document < 400 ms; kiểm bằng `tools/perf-budget.mjs` trên bản build production. Ngoại lệ: Cài đặt ≤ 255 KB. Chi tiết [wip](../wip/2026-11-28-performance-sweep.md).
- 2026-12-03 · Q34: Hướng dẫn sử dụng v2 là trang riêng `/guide` (+ `/guide/<chủ đề>`, `/guide/faq`), mục ĐẦU menu người dùng; `/account/guide` chuyển hướng. Nội dung có cấu trúc trong `apps/web/src/lib/guide-*.ts` (vi + en), ảnh minh hoạ sinh bằng `tools/guide-shots.mjs` (chạy lại khi giao diện đổi), "hữu ích?" chỉ lưu localStorage (không migration). Chi tiết [wip](../wip/2026-11-28-user-guide-v2.md).
- 2026-12-06 · Q35b: cấu trúc gọn. Menu 4 tab Hôm nay · Lộ trình · Luyện tập · Tôi (web: sidebar + tab dưới, không còn "Thêm"); mở app vào `/ielts/plan/today`. Chỉ có **một** "Hôm nay" = bước hiện tại của lộ trình (≤ 3 việc); Tổng quan, thông báo "còn N mục", thanh trên dùng chung `todayTasks()` (`packages/core/src/road/days.ts`). Thanh trên: chuỗi ngày · "Tới band 7.0 · x%" · "Hôm nay x/y việc"; bỏ XP/Cấp/vòng % khỏi khung. Một từ "bước" cho ngày của lộ trình ("ngày" chỉ cho ngày lịch). Band tự khai ghi "tự khai"; chưa có → "Chưa có band · làm khảo sát". Phát âm không còn bản đồ riêng (`/ielts/pronunciation` là danh sách luyện thêm). Nút ✨ chỉ nổi ở ≥ 1024 px; dưới đó nằm trên thanh trên. Trang cũ giữ nguyên route (nằm dưới Luyện tập / Tôi). Chi tiết: [wip](../wip/2026-12-06-simple-structure.md), mockup [road.md](specs/design/screens/road.md).
