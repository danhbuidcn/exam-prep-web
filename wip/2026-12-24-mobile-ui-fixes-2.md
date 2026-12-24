# Giao diện khổ điện thoại, đợt 2: rà + sửa mọi màn sau đăng nhập

Phụ thuộc: 2026-12-24-apk-0.7.2-rebuild.md

## Input
Owner (2026-12-24): "giữ web chạy, chỉ sửa giao diện khổ điện thoại. sửa bug trên điện thoại, phần AI assistent. và một số phần giao diện khác trên mobile không hợp lý"

## Context
- Đợt 1 ([mobile-ui-fixes](2026-12-24-mobile-ui-fixes.md), commit `18381190` trên `main`): chỉ sửa Gia sư AI (nút × 44px, vùng an toàn trên/dưới); không rà được màn nào khác vì không đăng nhập được. Quyết định "chỉ khổ điện thoại, web giữ chạy" đã ghi `docs/decisions.md`.
- Cách đăng nhập: chạy Supabase local bằng `docker compose up -d` (README dòng ~41: API :54421, DB :54422, app :3002), nạp migration + `supabase/seed.sql`, tạo 1 tài khoản thử TRÊN LOCAL. KHÔNG tạo/sửa dữ liệu hay tài khoản PROD. Env local: chép `apps/web/.env.example` → `.env.local` trong worktree, trỏ Supabase local (không dùng khoá PROD). Nội dung bài học thiếu → nạp bằng script seed trong `content/scripts/` (xem `docs/release.md` dòng ~16) vào DB local.
- RAM máy ít (≈ 2–3 GiB trống): tắt stack docker khi xong (`docker compose down`), không để chạy nền.
- "Không hợp lý" = lỗi người dùng điện thoại thấy ngay: chữ/nút bị che, tràn ngang, nút < 44px, bàn phím che ô nhập, cuộn lồng nhau, khoảng trống thừa, nút nổi che nội dung, thanh dưới che nút.
- Khổ 1440 không sửa thêm nhưng không được vỡ.
- Không deploy (chờ owner duyệt). Cỡ: M.

Lịch: devops → qa → dev → qa

## Mục: Dựng môi trường thử
Vai: devops
- [x] `docker compose up -d`, nạp migration + seed + nội dung vào DB local, tạo tài khoản thử local; dev server :3002 đăng nhập được
- [x] Ghi các bước + tài khoản thử (chỉ local) vào `### Kết quả` để QA dùng lại

### Kết quả
Môi trường chạy: web http://127.0.0.1:3002, Supabase local :54421 (DB :54422). Đã đăng nhập thật bằng trình duyệt: `/login` → `/`.
- Tài khoản thử (chỉ local): `owner@example.com` / `examprep123` (từ `supabase/seed.sql`, đã onboard). Còn `qa-me@example.test` từ lần trước.
- Nội dung: volume DB local đã có sẵn từ trước, không cần nạp lại (words 8848, word_groups 1032, grammar_lessons 89, dictation 84, pronunciation 498, speaking_prompts 41, tests 21).
- Các bước đã làm:
  1. `docker compose up supabase` (áp migration + seed).
  2. Tạo `apps/web/.env.local` (git bỏ qua) từ `.env.example`: khoá anon/service lấy từ `docker compose run --rm supabase npx supabase status -o env` (khoá local mặc định), `AI_KEYS_SECRET`/`CRON_TOKEN` giả, bỏ token PROD. Không có khoá PROD.
  3. Chạy web KHÔNG dùng Turbopack: `docker compose up -d web` lỗi 500 ở `/login` vì `apps/web/app/favicon.ico` là PNG RGB (Turbopack đòi RGBA). Dùng file ghi đè ngoài repo: `docker compose -f docker-compose.yml -f /tmp/ep-override/web.yml up -d web` (file đó chạy `npm run dev -w apps/web -- -H 127.0.0.1 -p 3002`). Không sửa repo. Bản build/APK dùng webpack nên không ảnh hưởng.
- Quyết định tự chọn: giữ stack đang chạy cho QA (QA cần ngay). Mục cuối (hoặc QA khi xong) phải tắt: `docker compose -f docker-compose.yml -f /tmp/ep-override/web.yml down` rồi `docker compose run --rm supabase npx supabase stop`. RAM trống chỉ ≈ 3 GiB.
- Gợi ý (chưa làm): đổi `favicon.ico` sang RGBA nếu muốn dùng Turbopack.
- Kinh nghiệm: không có gì mới.
- Đã dọn: đóng trình duyệt, xoá `.playwright-mcp`; stack docker cố ý để chạy (xem trên).

## Mục: Rà lỗi
Vai: qa
Phụ thuộc cứng: Dựng môi trường thử
- [x] Chụp ở 390×844 mọi màn: Hôm nay, Lộ trình, Từ vựng, Ngữ pháp, Phát âm, Shadowing/Hằng ngày, Chủ đề, Đề thi, Nói, Tôi, Cài đặt, Gia sư AI (mở/đóng/đang gõ có bàn phím); ảnh vào `docs/reviews/2026-12-24-mobile/`
- [x] Danh sách lỗi trong `### Kết quả`: mỗi lỗi 1 dòng = màn · thấy gì · ảnh · mức (nặng/vừa/nhẹ); Gia sư AI đầu tiên
- [x] Chia lỗi thành ô việc ở mục Sửa (≤ 5 ô; sửa ô có sẵn)

### Kết quả
Đã chụp 20 màn + Gia sư AI (mở, gõ dài với bàn phím giả 390×480) ở 390×844, ảnh trong [docs/reviews/2026-12-24-mobile/](../docs/reviews/2026-12-24-mobile/) (`today, plan, vocab, grammar, pron, shadowing, dictation, topics, exam, mock, practice, me, settings, account, tutor, tutor-open, tutor-typing-keyboard, dashboard, lessons, tools, stats, home`). Môi trường: web :3002 đã chết khi mình vào, bật lại bằng `docker compose -f docker-compose.yml -f /tmp/ep-override/web.yml up -d web`; đăng nhập `owner@example.com` OK. Đo bằng script: không màn nào tràn ngang trang (scrollWidth ≤ 390).

Danh sách lỗi (màn · thấy gì · ảnh · mức):
1. Gia sư AI (khung chat đang gõ, bàn phím giả cao 480) · ô nhập `textarea` cao 144px, không giới hạn chiều cao, chiếm ~30% màn, che hết lời chào/gợi ý · `tutor-typing-keyboard.png` · vừa
2. Mọi màn có nút nổi (Hôm nay, Lộ trình, Từ vựng, Ngữ pháp, Shadowing, Đề thi, Tôi, Cài đặt) · nút nổi ✨ Gia sư AI (56px, x318–374, y708–764) đè lên nội dung: nút "Vào học"/"Học" của thẻ, dòng "Dự kiến xong 22/12/2027", mục cuối Cài đặt · `vocab.png`, `grammar.png`, `today.png`, `settings.png` · nặng (che nút bấm chính)
3. Nhiều màn · nút/link nhỏ hơn 44px: "Hôm nay 0/3 việc" 138×36, "Đúng tiến độ" 126×30, tab con (Chính tả/Shadowing/Phát âm, Đọc/Nghe/Viết/Nói, Tổng quan/Thống kê) cao 36, "Xem tất cả ›" 85×20, link "làm khảo sát" 18–20px, dòng chủ điểm ở Ngữ pháp cao 20 (44 phần tử nhỏ ở `/ielts/grammar`), "Đặt lại" 90×36 ở Công cụ · `today.png`, `shadowing.png`, `me.png`, `grammar.png` · vừa
4. Hôm nay · tiêu đề thẻ "Phát âm: Chữ và âm" xuống dòng thừa ("âm" 1 mình), 3 thẻ việc đều 2 dòng; chữ "Hôm nay" ở thanh dưới bị nhãn dev "N" của Next.js che (chỉ khi chạy dev, không có ở bản build) · `today.png` · nhẹ
5. Mọi màn · thanh tab con kéo ngang (Ngữ pháp "Động từ bất quy tắc", Từ vựng "Từ của tôi", Shadowing "Đọc…") bị cắt nửa chữ, không có gợi ý còn tab; Đề thi: nhãn "Xem theo / Theo chủ đề" cũng cắt · `grammar.png`, `vocab.png`, `mock.png` · nhẹ
6. Ô chọn (select) "Tất cả · 40"/"Tất cả · 10" ở Ngữ pháp, Đề thi chỉ rộng ~200/155px, lệch với ô tìm kiếm full-width ngay trên · `grammar.png`, `mock.png` · nhẹ

Chưa kiểm (ghi rõ): bàn phím thật (chỉ giả bằng co chiều cao viewport; không có bàn phím ảo trong Chromium desktop); màn trong `(take)` (làm bài từ vựng/phát âm/nói) và Nói; màn Gia sư AI khi có tin nhắn dài và "đang trả lời" (cần khoá AI, môi trường local không có). Nhận định: Gia sư AI mở/đóng đúng, nút × 44×44, vùng an toàn trên/dưới đúng (sau đợt 1).

Tự phản biện: kết luận = lỗi nặng chính là nút nổi đè nút bấm. Giả định (bằng chứng 4 = đã chụp + đo toạ độ): nút nổi cố định ở góc phải dưới, cách thanh dưới 16px. Thử phá: so ảnh Tôi/Cài đặt cho thấy nó đè cả danh sách. Phương án: A) nâng nội dung thêm `padding-bottom` ~80px để cuộn qua được nút (rẻ, chưa hết che khi đứng yên); B) chuyển nút vào thanh dưới/đầu trang (đổi thiết kế, tốn hơn); C) ẩn nút ở màn đã có thẻ hành động. Chốt đề xuất A + đẩy nút lên một chút khi cuộn tới cuối; B chờ owner.

Ô việc cho mục Sửa (4 ô, sửa ô có sẵn "Sửa lỗi nặng" / "Sửa lỗi vừa"):
- Ô nặng: lỗi 2 — nút nổi Gia sư AI không che nút bấm (thêm khoảng đệm dưới cuối trang, hoặc dời nút); file liên quan `apps/web/src/features/tutor/ui/` (nút nổi), layout `(app)`.
- Ô vừa 1: lỗi 1 — giới hạn chiều cao ô nhập chat (vd. `max-h` ~ 96px, cuộn trong ô) ở `apps/web/src/features/tutor/ui/tutor-panel.tsx`.
- Ô vừa 2: lỗi 3 — nâng vùng bấm lên ≥ 44px cho pill "Hôm nay 0/3 việc", tab con, "Xem tất cả", "làm khảo sát" (thêm `min-h-11` hoặc `py` — không đổi chữ/bố cục desktop; dùng lớp chỉ cho khổ điện thoại).
- Ô nhẹ (làm nếu rẻ, còn lại ghi việc sau): lỗi 4, 5, 6.
Kinh nghiệm: không có gì mới.
Đã dọn: đóng trình duyệt. Stack docker + web :3002 cố ý để chạy cho mục Sửa/Kiểm lại (mục cuối tắt).

## Mục: Sửa
Vai: dev
Phụ thuộc cứng: Rà lỗi
- [ ] Sửa lỗi nặng
- [ ] Sửa lỗi vừa (nhẹ: sửa nếu rẻ, còn lại ghi việc sau)
- [ ] tsc + lint + test xanh; chụp Hôm nay ở 1440 không vỡ

### Kết quả

## Mục: Kiểm lại
Vai: qa
Phụ thuộc cứng: Sửa
- [ ] Chụp lại đúng các màn có lỗi ở 390×844, so trước/sau; ghi lỗi nào hết / còn
- [ ] Kết luận đạt / chưa đạt; `docker compose down`

### MR
