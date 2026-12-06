# Danh sách lỗi giao diện (2026-12-03)

Việc: [ui-bug-audit](../../../wip/2026-12-03-ui-bug-audit.md). Mức: 🔴 thấy ngay / chặn · 🟠 gây rối, làm nản · 🟡 làm đẹp thêm. Nơi: W = web, M = mockup, W+M = cả hai. Cỡ: 390 / 768 / 1440, S = sáng, T = tối.

## Tổng hợp (2026-12-04)
Đã sửa (✅ trước mã lỗi): 40 lỗi (phần A, B2, B3, C1), release v0.2.0 ngày 2026-12-04; thêm 6 lỗi nhóm B1 ở Q35b (2026-12-06, chưa release). Còn mở: B-listen-4 (ô điền từ chưa gợi ý), B-c1-2 của [ui-bug-fixes](../../../wip/2026-12-04-ui-bug-fixes.md).

48 lỗi (1 dòng đã rút lại): **0 🔴 · 10 🟠 · 38 🟡**, đều ở web. Mockup: khung và bố cục sạch, chỉ có nút < 44 px (mục "Kiểm máy mockup").

Theo khu (🟠/🟡): auth 2/2 · onboarding 1/4 · shell 0/3 · road 1/4 · dashboard 1/3 · vocab 1/4 · grammar 1/4 · pronunciation 1/1 · listening 0/4 · write-speak 0/4 · tests 1/2 · account 1/3 · tutor 0.

Nhóm theo nguyên nhân chung (sửa 1 chỗ, hết nhiều lỗi):
1. **Hàng tab/chip tràn không báo cuộn** — B-test-1, B-vocab-4, B-ws-2, B-listen-1, B-gram-2, B-listen-4: cần 1 kiểu cuộn ngang có bóng mờ ở mép.
2. **Bản đồ tự cuộn làm đầu trang bị che** — B-road-1, B-pron-1.
3. **Con số không khớp nhau** (hôm nay, band, tiến độ) — B-dash-1, B-dash-3, B-acct-3, B-road-2, B-road-5, B-shell-1: cần một nguồn số chung + từ ngữ thống nhất ("bước" hay "ngày", "tự khai" hay "hiện tại").
4. **Dấu "~" giống dấu trừ** — B-onb-1 (mọi chỗ ghi thời lượng).
5. **Lẫn tiếng Anh** — B-dash-4, B-test-2, B-ws-1, B-ws-3, B-ws-4, B-onb-2.
6. **Trang 404 / mở thẳng URL** — B-vocab-2 (thiếu `not-found.tsx`), B-gram-4, B-road-4.
7. **Nút nhỏ khó bấm** — B-auth-3, B-auth-4, B-vocab-3 + 183 màn mockup.
8. **Nút ✨ đè nội dung / cột lệch** — B-shell-3, B-dash-2, B-pron-2, B-onb-3, B-onb-5.
9. **Lỗi render máy chủ / hydration** — B-acct-1, B-listen-3.
10. **Chữ giữ chỗ, chữ cũ** — B-auth-1 (email liên hệ, owner đã cho), B-auth-2 (TOEIC).

Chưa kiểm (cần bấm luồng thật, làm khi sửa): `/ielts/[skill]/[id]` + result, `exam/run/[id]` + review, `samples/[slug]`, `lessons/[code]`, `impromptu/run/[id]`, `writing/[id]`, `speaking/[id]`, `shadowing/[id]`. Chưa so từng màn web với ảnh mockup cùng màn.

## Kiểm máy web (lượt 1, 2026-12-03)
Chi tiết: [crawl-summary.txt](crawl-summary.txt), số liệu thô `crawl.json`. 366 lượt (61 route × 3 cỡ × 2 màu), user mới, server Docker local (chế độ dev nên thời gian tải chỉ để so sánh).
- Tràn ngang: 0. HTTP ≥ 400: 0.
- Chữ bị cắt: 43 route. Phần lớn là email dài ở thanh bên (ellipsis, chấp nhận được); thật sự cần xem: tiêu đề mục Hôm nay "Từ mới: …" bị cắt, chủ đề đề thi bị cắt (`/ielts/mock-tests`), nghĩa từ bị cắt (`/ielts/vocab/root/civ`).
- Bị che: 43 route. Đã kiểm tay 2026-12-04: nút ✨ "Mở Gia sư AI" bấm được ở mọi cỡ (công cụ báo nhầm vì góc nút tròn); nút phân trang ở tablet chỉ bị tab dưới che lúc chưa cuộn, cuộn hết trang thì thấy đủ → bỏ 2 loại này. Che nhiều nhất: tab dưới "Đề thi thử"/"Từ vựng", thanh "0 XP · Cấp 1", và khối "404 This page could not be found" (cần xem màn nào hiện 404 trong trang 200).
- Khối rỗng: `/guide`, `/guide/faq`, `/account/guide` (cả 6 lượt).
- Lỗi console: `/account` (hydration không khớp), `/ielts/dashboard` (server render lỗi → chuyển sang client), 1 bài chép chính tả (mất kết nối giữa chừng).
- Chậm > 5 s: `/account`, `/guide/*`, `/ielts/dashboard`, `/ielts/dashboard/notifications`.
- Chuyển hướng: `/account/guide`→`/guide`, `/ielts/plan/map`→`/ielts/plan`, `/ielts/plan/road`→`/ielts/plan/week`, `/onboarding`→`/ielts/plan` (đúng thiết kế).
- Lưu ý: `/ielts/vocab/word/family` và `/ielts/exam/run/<id>` trong `seeds.txt` là id đoán/cũ nên ra 404 — không phải lỗi app.
- Chưa quét được (Bước 3 mở bằng tay): `/ielts/grammar/[topic]`, `dictation/[id]`, `shadowing/[id]`, `speaking/[id]`, `writing/[id]`, `samples/[slug]`, `lessons/[code]`, `impromptu/run/[id]`, `[skill]/[id]/result`, `exam/run/[id]/review`. Nguyên nhân phía công cụ: id trong `seeds.txt` bị khớp nhầm vào `/ielts/[skill]/[id]` (hàm `templateOf` ưu tiên route nhiều tham số) nên bị bỏ qua.


## Kiểm máy mockup (2026-12-04)
548 trạng thái mockup. Số liệu: `mockup-touch.json`, `mockup-ux-audit.txt`, `mockup-shell.log`.
- Khung (thanh trên, sidebar, tab dưới) — `check-shell`: OK, không lỗi.
- `ux-audit` (tràn ngang, chữ cắt, khoảng trống): 0 lỗi.
- Nút nhỏ hơn 44 px: 183/548 màn, 1453 nút. Phần lớn là từ bấm được trong lời Shadowing (`s6:sh-word`, 1008 nút, cố ý là chữ trong câu) và link chữ (224, vd. "Quên mật khẩu?" 36 px cao). Đáng sửa: nút chọn ngày lịch `s1:calpick` (42), nút mở đề `s2:open` (44), `r:wday` (28), `pn:tog` (21), nút lọc/xoá của danh sách (`list:*`).
- Theo khu (màn · nút): s1-account 30·83, s2-tests 12·70, lists 25·88, s6-practice 27·1049, s4-write-speak 28·38, s6-pron 11·29, road7 22·26, s5-tiers 3·21, s3-grammar 5·18, s5-plan-stats 16·17, s3-vocab 3·7, road 1·7.

## Lỗi

| Mã | Khu | Màn / route | Cỡ | Mức | Nơi | Người dùng thấy gì | Ảnh |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ✅ B-auth-1 | auth | /privacy, /terms (mục Liên hệ) | mọi cỡ | 🟠 | W | Chữ giữ chỗ "[điền email liên hệ]" hiện thẳng cho người dùng (nguồn `packages/shared/src/legal.ts:116,213`). Owner đã cho email: danhbuidcn@gmail.com. | privacy-mobile-light.jpg |
| ✅ B-auth-2 | auth | /login /signup /forgot | mọi cỡ | 🟡 | W | Khẩu hiệu "Học IELTS và TOEIC mỗi ngày" nhắc TOEIC dù TOEIC đã ẩn (quyết định 2026-11-11, Q30); `i18n.ts:237 appTagline`. | login-mobile-light.jpg |
| ✅ B-auth-3 | auth | /signup | 390 | 🟠 | W | Ô tick đồng ý chỉ 13×16 px, khó bấm trên điện thoại (chữ bên cạnh có bấm được hay không cần thử). | signup-mobile-light.jpg |
| ✅ B-auth-4 | auth | /login /signup /forgot /privacy /terms | 390 | 🟡 | W | Link chữ ("Tạo tài khoản", "Quên mật khẩu?", "Quay lại"…) cao 18–20 px, dưới 44 px. Mockup cũng 36 px. | login-mobile-light.jpg |
| ✅ B-onb-1 | onboarding | /ielts/diagnostic, /ielts/onboarding/ready, thẻ gợi ý Tổng quan | mọi cỡ | 🟠 | W | Dấu "~" (khoảng) hiển thị giống dấu trừ: người dùng đọc "-10 phút", "Cần -600–1000 giờ". Nguồn `i18n-s5/plan.ts:109,121,124` + chuỗi giờ ở màn ready. Nên viết "khoảng 10 phút". Cùng lỗi ở mọi chỗ có "~" (vd. "~7 phút" ở /ielts/vocab): do phông chữ vẽ "~" thấp như gạch. | ielts-diagnostic-mobile-light.jpg |
| ✅ B-onb-2 | onboarding | /ielts/diagnostic/run | mọi cỡ | 🟡 | W | Tiêu đề "Đọc · Testlet 1/3": chữ "Testlet" khó hiểu với người mới; không có thanh tiến độ tổng (6 phần). | ielts-diagnostic-run-mobile-light.jpg |
| ✅ B-onb-3 | onboarding | /ielts/onboarding/ready | 1440 | 🟡 | W | Biểu đồ Hành trình phóng theo bề rộng nên nhãn ("Hiện tại 3.0", "7.0") to gấp đôi chữ thường, lệch cỡ với phần còn lại. | ielts-onboarding-ready-desktop-dark.jpg |
| ✅ B-onb-4 | onboarding | /ielts/onboarding/ready | mọi cỡ | 🟡 | W | 8 thẻ tuần giống hệt nhau ("Tiền IELTS · Trọng tâm Nghe"), không cho biết tuần nào học gì; thẻ "+57 tuần" không rõ có bấm được. | ielts-onboarding-ready-mobile-light.jpg |
| ✅ B-onb-5 | onboarding | /ielts/onboarding/ready | 390 | 🟡 | W | Hai nút cuối xếp lệch: "Bỏ qua" nhỏ nằm phải phía trên, nút chính bên dưới; nên cùng hàng hoặc nút chính rộng full. | ielts-onboarding-ready-mobile-light.jpg |
| ✅ B-shell-1 | shell | thanh trên (mọi màn trong app) | 390, 768 | 🟡 | W | Hai chỉ số tiến độ đứng cạnh nhau không nhãn: thanh "0 XP · Cấp 1" và vòng "0%". Người dùng không biết 0% là gì (ngày hôm nay? cả lộ trình?). | ielts-diagnostic-mobile-light.jpg |
| ✅ B-shell-2 | shell | tab dưới | 390, 768 | 🟡 | W | Màn không thuộc 4 tab (vd. /ielts/diagnostic, /ielts/onboarding/ready) làm tab "Thêm" sáng như đang chọn; số đỏ "1" (thông báo) nằm trên "Thêm" nên khó đoán là thông báo. | ielts-diagnostic-mobile-light.jpg |
| ✅ B-shell-3 | shell | nút ✨ Gia sư AI | 390, 768 | 🟡 | W | Nút nổi đè lên nội dung khi cuộn (vd. thẻ "Tuần 6" ở /ielts/onboarding/ready, nút "Học" ở /ielts/vocab); trang cần chừa khoảng dưới hoặc nút thu nhỏ khi cuộn. | ielts-onboarding-ready-mobile-light.jpg |
| ✅ B-road-1 | road | /ielts/plan | mọi cỡ | 🟠 | W | Mở bản đồ là trang tự cuộn tới nút hiện tại nên hàng đầu bị che nửa: chip "Đúng tiến độ" và nút "Hôm nay" nằm dưới thanh trên (390/768); dòng "Thi vượt chặng · 20 câu…" nằm dưới băng chặng dính (1440). Người dùng thấy chữ bị cắt ngang. | ielts-plan-mobile-light.jpg, ielts-plan-desktop-dark.jpg |
| ✅ B-road-2 | road | /ielts/plan (thanh trên + thẻ cột phải) | 1440 | 🟡 | W | Chưa có band thì hiện "– → 7.0" và "Band khai khi khảo sát — → 7.0": dấu gạch khó hiểu; nên ghi "Chưa có band · làm khảo sát". Icon của thẻ này bị nút ✨ đè. | ielts-plan-desktop-dark.jpg |
| ✅ B-road-3 | road | /ielts/plan, /ielts/plan/today | 1440 | 🟡 | W | Tên mục "Từ mới: Học hỏi, tài năng và tiến bộ" bị cắt "…" trong cột phải dù còn chỗ xuống dòng. | ielts-plan-desktop-dark.jpg |
| ✅ B-road-4 | road | /ielts/plan/exam (mở thẳng, không chọn chặng) | mọi cỡ | 🟡 | W | Trang trống chỉ có "Chỉ thi vượt được chặng đang học" dù người dùng đang ở chặng 1; nên tự mở bài thi của chặng hiện tại hoặc về bản đồ. | ielts-plan-exam-mobile-light.jpg |
| ✅ B-road-5 | road | /ielts/plan, /plan/today, /plan/week | mọi cỡ | 🟡 | W | Lẫn từ "ngày" và "bước": băng chặng "0/10 ngày", "Ngày 1 · Phát âm", "Ngày 1 / 364", "mở ngày sau" nhưng Hôm nay ghi "Bước 1 (1 bước)". Sau Q35 (học vượt) nên dùng một từ. | ielts-plan-today-mobile-light.jpg |
| ✅ B-dash-1 | dashboard | /ielts/dashboard ↔ /ielts/plan/today ↔ thông báo | mọi cỡ | 🟠 | W | Ba con số "hôm nay" khác nhau: Tổng quan "Kế hoạch hôm nay 0/7" (7 mục, trong đó "Học 10 từ mới" lặp 4 lần với 10/20/25/10 phút), Hôm nay của Lộ trình 3 mục · 44 phút, thông báo "còn 5 mục (~65 phút) để xong Bước 1". Người học không biết làm theo cái nào. | ielts-dashboard-mobile-light.jpg, ielts-plan-today-mobile-light.jpg, ielts-dashboard-notifications-mobile-light.jpg |
| ✅ B-dash-2 | dashboard | /ielts/dashboard | 1440 | 🟡 | W | Cột phải lệch: khoảng trống lớn giữa thẻ chào và thẻ "Xây nền tảng trước đã", thẻ "Xem thống kê" trôi xuống đáy và bị nút ✨ đè. | ielts-dashboard-desktop-dark.jpg |
| ✅ B-dash-3 | dashboard | /ielts/stats | mọi cỡ | 🟡 | W | "Band hiện tại 3.0" và mỗi kỹ năng 3.0/7.0 nhưng ngay dưới lại ghi "Chưa có bài chấm band" — mâu thuẫn (3.0 là band tự khai). Nên ghi "tự khai" thay "hiện tại". | ielts-stats-desktop-dark.jpg |
| ✅ B-dash-4 | dashboard | /ielts/stats | mọi cỡ | 🟡 | W | Chữ tiếng Anh lẫn trong giao diện tiếng Việt: "Mastery", "Opinion", "Two-part question", "Line", "Person"…; ô "Nhớ –". Hàng đầu 1440 bỏ trống cột thứ 3. | ielts-stats-desktop-dark.jpg |
| B-vocab-1 | vocab | — | — | ~~bỏ~~ | — | Rút lại: URL /ielts/vocab/word/family là id tự thêm trong `seeds.txt`; app không link tới từ chưa có mục từ (`root-overview.tsx` kiểm `hasEntry`). | — |
| ✅ B-vocab-2 | vocab, chung | mọi trang dùng `getOr404` | mọi cỡ | 🟡 | W | App không có `not-found.tsx` nên mọi trang không tìm thấy hiện trang 404 mặc định tiếng Anh của Next, không có nút quay lại. | ielts-vocab-word-family-mobile-light.jpg |
| ✅ B-vocab-3 | vocab | /ielts/vocab/group/[slug] (bài học nhóm) | 390 | 🟠 | W | Chấm chuyển bước "Về bước 1…" chỉ 19×6 px, gần như không bấm được trên điện thoại. Đầu bài học: thẻ "Chủ đề · Cấp A2 · 8 từ" của trang dưới lộ ra sau thanh tiêu đề bài, phía trên bỏ trống ~130 px (cần xem trên máy thật). | ielts-vocab-group-a2-education-learning-and-talent-mobile-light.jpg |
| ✅ B-vocab-4 | vocab | /ielts/vocab | 390 | 🟡 | W | Hàng tab "Nhóm từ · Ôn tập · Từ của tôi · Thư viện" tràn, chữ "Thư viện" bị cắt ở mép mà không có dấu hiệu cuộn ngang. | ielts-vocab-mobile-light.jpg |
| ✅ B-vocab-5 | vocab | /ielts/vocab/review | mọi cỡ | 🟡 | W | Người mới chưa có từ nào vẫn thấy "Hôm nay đã xong" — sai ý; nên là "Chưa có từ để ôn, học nhóm đầu tiên". | ielts-vocab-review-mobile-light.jpg |
| ✅ B-vocab-6 | vocab | /ielts/vocab/root/[root] | mọi cỡ | 🟡 | W | Nghĩa dài bị cắt "văn minh, lịch sự (cách vi…)"; từ chưa có mục từ hiện "chưa có mục từ" như một dòng bình thường. | ielts-vocab-root-civ-mobile-light.jpg |
| ✅ B-gram-1 | grammar | /ielts/grammar | 390 | 🟠 | W | Ô lọc thứ hai "Kỹ năng · Tất cả · 40" tràn ra ngoài mép phải màn hình (x 248→453), bị cắt mất nửa. | ielts-grammar-mobile-light.jpg |
| ✅ B-gram-2 | grammar | /ielts/grammar/[topic]/[n]/practice | 390, 768 | 🟡 | W | Hàng số câu 1…20 (nút 32 px) tràn mép phải không có dấu hiệu cuộn; câu 9+ khuất. Thanh trên có 2 nút quay lại ("‹" trái và "←" xám phải) gây rối. | ielts-grammar-to-be-1-practice-mobile-light.jpg |
| ✅ B-gram-3 | grammar | luyện tập ngữ pháp / vocab | 390, 768 | 🟡 | W | Nút "Kiểm tra · Enter" hiện gợi ý phím Enter cả trên điện thoại (không có bàn phím cứng). | ielts-grammar-to-be-1-practice-mobile-light.jpg |
| ✅ B-gram-4 | grammar | /ielts/grammar/check/result (mở thẳng) | mọi cỡ | 🟡 | W | Chưa làm bài kiểm tra mà mở trang kết quả thì ra 404 tiếng Anh (xem B-vocab-2); nên chuyển về trang bắt đầu kiểm tra. | ielts-grammar-check-result-mobile-light.jpg |
| ✅ B-gram-5 | grammar | /ielts/grammar/[topic]/[n] | mọi cỡ | 🟡 | W | Tiêu đề lặp "Am, is, are  Am, is, are" (tên Việt = tên Anh vẫn hiện cả hai). | ielts-grammar-to-be-1-mobile-light.jpg |
| ✅ B-pron-1 | pronunciation | /ielts/pronunciation | 390, 768 | 🟠 | W | Cùng lỗi B-road-1 (bản đồ tự cuộn): mở trang là tab "Chính tả · Shadowing · Phát âm" và dòng tiến độ bị đẩy lên dưới thanh trên, chữ bị cắt ngang. | ielts-pronunciation-mobile-light.jpg |
| B-pron-2 | pronunciation | — | — | ~~bỏ~~ | — | Rút lại: đo lại thì thanh dưới (`.pn-foot-in`, 720 px) thẳng hàng với thẻ bài; nhận định cũ do đọc nhầm ảnh ghép. | — |
| ✅ B-listen-1 | listening | /ielts/shadowing | mọi cỡ | 🟡 | W | Bộ lọc loại hiện cả mục rỗng: "Tin tức 0", "Trò chuyện 0", "Bài giảng 0", "Phát âm 0" — bấm vào chỉ ra trống. Ở 390 hàng chip tràn, "Truyện" bị cắt ở mép. | ielts-shadowing-mobile-light.jpg, ielts-shadowing-desktop-dark.jpg |
| ✅ B-listen-2 | listening | /ielts/dictation (và mọi danh sách có thanh phân trang dính) | 1440 | 🟡 | W | Thanh phân trang dính ở đáy ("30 mục · 1 2 3 · 12/trang") nằm đè lên hàng thẻ thứ 3, che nút "Chép câu/Điền từ" khi chưa cuộn; nền thanh trùng màu nền nên trông như thẻ bị cắt. | ielts-dictation-desktop-dark.jpg |
| B-listen-3 | listening | /ielts/dictation/[id] | 1440 | ~~🟡~~ không tái hiện | W | Lỗi console "hydration không khớp" (HTML máy chủ khác máy khách) — có thể làm nháy giao diện lúc mở bài. | — |
| B-listen-4 | listening | /ielts/dictation/[id] | 390 | 🟡 | W | Ô điền từ không có gợi ý (trống trơn, không chữ đầu/số chữ); hàng số câu 1…8 tràn như B-gram-2; nút "Chấm · Enter" như B-gram-3. | ielts-dictation-4442785c-ddf8-59bc-9791-5eb29d398759-mobile-light.jpg |
| ✅ B-ws-1 | write-speak | /ielts/error-log | 390 | 🟡 | W | Tab con "Câu sai · Bản đồ paraphrase · Viết & Nói" bị ép, chữ xuống 2 dòng, ô "Câu sai" hẹp lệch; "paraphrase" là chữ Anh. | ielts-error-log-mobile-light.jpg |
| ✅ B-ws-2 | write-speak | /ielts/feedback/writing/sample | 390 | 🟡 | W | Hàng tab "… · Dàn ý của tôi · Bài mẫu band 9" tràn ra ngoài mép phải (x 335→581), không có dấu hiệu cuộn. | ielts-feedback-writing-sample-mobile-light.jpg |
| ✅ B-ws-3 | write-speak | /ielts/tools (Máy tính band) | mọi cỡ | 🟡 | W | Tiêu đề lẫn Anh/Việt trong cùng màn: "Tổng · Nghe · Đọc" nhưng các thẻ dưới là "Listening · Writing · Speaking". | ielts-tools-mobile-light.jpg |
| ✅ B-ws-4 | write-speak | /ielts/impromptu, /ielts/impromptu/history | 390 | 🟡 | W | Màn không có thanh trên/tab dưới, chỉ một nút "‹"; chữ "Impromptu" không dịch, người mới không hiểu. | ielts-impromptu-mobile-light.jpg |
| ✅ B-test-1 | tests, chung | /ielts/mock-tests, /ielts/lessons, /ielts/vocab, /ielts/shadowing, /ielts/feedback/writing/sample | 390 | 🟠 | W | Lỗi lặp nhiều màn: hàng tab/chip tràn mép phải, chữ cuối bị cắt ("Speakin", "Theo d", "Generai", "Thư việ") mà không có bóng mờ hay mũi tên báo cuộn được. /ielts/mock-tests có tới 2 hàng tab như vậy chồng nhau. | ielts-mock-tests-mobile-light.jpg, ielts-lessons-mobile-light.jpg |
| ✅ B-test-2 | tests | /ielts/mock-tests | mọi cỡ | 🟡 | W | Chủ đề đề bị cắt "Động vật & Thiên nhiên · Tâm l…"; nhãn "Series", tab "Reading/Listening/Writing/Speaking" để tiếng Anh trong khi phần còn lại tiếng Việt. | ielts-mock-tests-mobile-light.jpg |
| ✅ B-test-3 | tests | /ielts/mock-tests ↔ /ielts/exam | mọi cỡ | 🟡 | W | Hai lối vào thi khác nhau ("Đề thi thử" có 2 đề Reading; nút "Chế độ thi" mở "Bộ mẫu A · Nghe + Đọc 80 câu") mà không giải thích khác nhau thế nào. | ielts-exam-mobile-light.jpg |
| B-acct-1 | account | /account | mọi cỡ | ~~🟠~~ không tái hiện | W | Máy chủ render lỗi (`password-row.tsx` bị nạp nhầm phía server) nên trang chuyển sang render phía trình duyệt: mở chậm 5–7 s, lỗi console, có hydration không khớp. | account-desktop-dark.jpg |
| ✅ B-acct-2 | account | /account | 1440 | 🟡 | W | Bố cục máy tính khác hẳn điện thoại: không có thẻ tên/ảnh đại diện, form đổi mật khẩu mở sẵn với ô nhập rộng ~1070 px (quá dài cho 1 mật khẩu). | account-desktop-dark.jpg, account-mobile-light.jpg |
| ✅ B-acct-3 | account | /settings | mọi cỡ | 🟡 | W | "Band từng kỹ năng – · – · – · –" toàn dấu gạch, trong khi Thống kê lại ghi mỗi kỹ năng 3.0 (xem B-dash-3). | settings-mobile-light.jpg |
| ✅ B-acct-4 | account | /guide | mọi cỡ | 🟡 | W | "Bắt đầu nhanh" và "Chủ đề" lặp cùng các mục (Bắt đầu, Hôm nay và Lộ trình…); ô "Mục lục" trông như ô nhập nhưng không rõ bấm để làm gì. | guide-mobile-light.jpg |
| ✅ B-c1-1 | listening, tests | /ielts/shadowing/[id], kết quả đề, thẻ đề | mọi cỡ | 🟡 | W | Lỗi console Base UI: nút `Button` vẽ thành `Link` mà thiếu `nativeButton={false}` (ở bản dev hiện "1 Issue"). | — |
| B-c1-2 | tests | /ielts/lessons/[code] | 1440 | 🟡 | W | Trang mở đầu bài học: thẻ nội dung hẹp bên trái, dàn bài bên phải, giữa trống lớn. | — |
| ✅ B-c2-1 | road | /ielts/plan/today | mọi cỡ | 🟠 | W | Link "Làm khảo sát" trỏ tới `/ielts/onboarding` (không có trang) → bấm ra 404; tìm thấy khi kiểm PROD, đã sửa thành `/ielts/diagnostic`. | — |

