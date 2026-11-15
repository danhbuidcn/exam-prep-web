# C1: audio từng câu trên server để chấm phát âm (S3)

## Input
Owner (2026-11-11): chạy tự động, dùng hết token 2 account để làm xong app. Toàn quyền theo `docs/decisions.md`.
Quyết định 2026-11-11 (decisions.md): C1 không chấp nhận rủi ro, làm audio từng câu trên server để chấm. Bối cảnh: [s3-followups bước 5](2026-11-11-s3-followups-release.md), [part-f lỗi C1/I1](2026-11-11-s3-part-f-release.md).

## Thiết kế (2026-11-15)
Lỗ hổng C1 thật ra nằm ở **Chính tả (F7)**, không phải phát âm: `getDictation` gửi chữ của mọi câu xuống trình duyệt (để `speechSynthesis` đọc) → mở devtools là chép được đáp án, lấy đủ XP. Gợi ý (`hints`) cũng do trình duyệt tự khai → khai 0 để không bị trừ XP.

Cách sửa:
1. **Audio**: script `content/scripts/gen-dictation-audio.py` chạy Kokoro (bản `kokoro-onnx`, chạy trong Docker `python:3.12-slim`, model tải vào `.cache/tts/` đã gitignore), giọng Anh-Anh `bf_emma`, MP3 mono 24 kHz. File lưu `content/seed/dictation-audio/<bài>/<n>-<sha1(câu)[:10]>.mp3` (commit vào git, ~2 MB, để máy khác nạp cloud không cần model). Tên file không chứa chữ của câu.
2. **Nội dung**: migration Nội dung tạo bucket công khai `audio`. `seed-s3.mjs` tải mp3 lên `audio/dictation/<item_id>/<n>-<hash>.mp3` và ghi `audio_path` vào từng câu trong `dictation_items.sentences`.
3. **API**: `getDictation` không gửi `text`, `words`, `vi`; mỗi câu chỉ gửi `audioUrl` + các mảnh (dấu câu trước/sau, độ dài từ; chữ chỉ có ở từ không phải ô trống trong chế độ Điền từ). `check` trả thêm `text`, `vi`. Gợi ý chữ cái đầu: `POST /attempts/:id/hint` (server đếm, cộng nguyên tử bằng RPC `dictation_add_hint`). Audio hỏng → `POST /attempts/:id/reveal` trả chữ câu, câu đó 0 XP. Số gợi ý client gửi lên bị bỏ qua.
4. **DB Cá nhân**: migration thêm cột `dictation_attempts.hints int[]` + hàm `dictation_add_hint` (security invoker, RLS vẫn áp dụng).
5. **Giao diện**: `useSentencePlayer` phát `<audio>` (playbackRate = tốc độ, giữ lặp lại tự động); hết giọng trình duyệt ở Chính tả.

Quyết định (tự chọn, ghi lại):
- Gửi độ dài từ (để vẽ ô vừa chữ) — không lộ đáp án, vẫn phải nghe.
- I1 (sessionId giả ở phiên ôn từ vựng) **không liên quan** audio → để lại, ghi ở mục Còn mở.
- Ngoài phạm vi nhưng phát hiện: policy `xp_events_all` cho người dùng tự ghi `xp_events`/gọi `award_xp` bằng JWT của mình qua PostgREST → ghi ở Còn mở để owner quyết.

## Plan
- [x] Đọc code + spec liên quan (S3 chính tả/phát âm, `docs/specs/architecture/speech.md`, content.md); viết thiết kế ngắn vào file này
  → xem mục Thiết kế ở trên.
- [x] Sinh audio từng câu (free: Kokoro TTS hoặc tương đương), lưu bucket project Nội dung, migration nếu cần
  → `scripts/gen-dictation-audio.sh` (Docker + kokoro-onnx 0.4.9, giọng `bf_emma`, 15 phút CPU): 240 file MP3 64 kbps mono, 5,4 MB ở `content/seed/dictation-audio/`. Migration Nội dung `20261115000001_audio_bucket.sql` (bucket `audio` công khai). `seed-s3.mjs --only dictation` local: 240 file tải lên, URL trả 200 `audio/mpeg`. Test `seed-s3.test.ts` kiểm đủ file cho mọi câu.
  → Ghi chú DB local dùng chung: migration `20261111100001_award_xp` có hàm nhưng chưa ghi vào bảng lịch sử → `migration up` sẽ báo lệch; mình chạy 2 migration mới bằng `psql` + ghi lịch sử bằng tay, không đụng migration khác.
- [x] API chấm/cộng XP dựa trên audio server, bỏ lỗ hổng XP C1; sửa I1 nếu liên quan
  → Migration Cá nhân `20261115000001_dictation_hints.sql`: cột `hints int[]`, hàm `dictation_add_hint`, bảng `dictation_seen`. `getDictation` chỉ gửi `audioUrl` + `boxes` + `pieces` (ô trống không có chữ); `check` trả `text`, `vi`; route mới `POST /attempts/:id/hint`, `/reveal`; `hints` client gửi bị bỏ qua. Xem trước câu ở lượt khác trong ngày → 0 XP (chống "xem ở lượt nháp rồi làm lại"). I1 không liên quan → để lại. Test tích hợp mới: không lộ chữ, gợi ý server đếm (9 XP), lộ câu → 0 XP, làm lại cùng ngày → 0 XP, câu chưa xem → 10 XP, chế độ Điền từ.
- [x] Giao diện dùng audio server thay giọng trình duyệt
  → `use-sentence-player.ts` phát `<audio>` (tốc độ = `playbackRate`, giữ lặp lại tự động; trình duyệt chặn tự phát thì chỉ hiện nút Phát, không báo lỗi). `runner.tsx` vẽ ô từ `pieces`, Gợi ý gọi server, "Xem câu" gọi `/reveal`, chữ + nghĩa câu lấy từ kết quả chấm.
- [x] Test unit + tích hợp + `e2e-s3` xanh; tự review diff
  → `npm test` xanh: core 248, web 81, API 26, shared 45. `tsc`: shared/API/web sạch; core còn 1 lỗi có sẵn ở `plan/data.ts:209` (S5, file mình không sửa). `e2e-s3` (build production, cổng 3102): **153 bước xanh** ở 1280px (thêm: trang không chứa chữ câu/nghĩa trước khi chấm, audio phát rồi dừng không lỗi, gợi ý điền chữ đầu, 1 gợi ý = +9 XP, chữ câu hiện sau khi chấm). Ở 390px: phần Chính tả xanh; e2e dừng sớm ở bước "map suggests where to start" (Kiểm tra ngữ pháp, không phải phần mình sửa) — xem Còn mở.
  → Tự review: không còn lỗi Critical/Important. Đã sửa trong lúc làm: thứ tự ô Điền từ giữa server và trình duyệt (trước đây server dùng `blanks` chưa sắp xếp, trình duyệt sắp xếp); số gợi ý ở tổng kết không tính 100 của "Xem câu".
- [x] Đánh dấu bước 5 trong `2026-11-11-s3-followups-release.md` là xong (trỏ sang file này)
- [x] Không deploy (release gộp ở việc release sau); ghi lệnh cần chạy để đẩy audio + migration lên cloud vào Kết quả
  → xem Kết quả.

## Kết quả
Xong trên nhánh `worker/ep-auto-c1-server-audio` (chưa merge, chưa deploy).

Lệnh khi release (theo thứ tự — code mới cần cột/bảng mới nên **đẩy migration trước, deploy sau**):
1. DB Cá nhân: `npx supabase db push --linked` (migration `20261115000001_dictation_hints`, `20261115000002_dictation_hint_days`).
   Review: [2026-11-15-c1-server-audio-review.md](../docs/reviews/2026-11-15-c1-server-audio-review.md).
2. DB Nội dung: `npx supabase db push --linked --workdir supabase-content` (migration `20261115000001_audio_bucket`).
3. Audio + câu: `node content/scripts/seed-s3.mjs --cloud --only dictation` (tải 240 file, 5,4 MB lên bucket `audio`; ghi `audio_path` vào 30 bài).
4. Deploy web như thường lệ (`scripts/release.sh`).
Sinh lại audio khi sửa câu: `scripts/gen-dictation-audio.sh` (Docker; model ~350 MB tải vào `.cache/tts/`, đã gitignore), rồi chạy lại bước 3.

## Còn mở (owner biết)
- **XP ghi trực tiếp bằng JWT**: policy `xp_events_all` (và insert vào `dictation_seen`, gọi RPC `award_xp`) cho phép người dùng tự ghi XP của mình qua PostgREST bằng JWT trong cookie. Chỉ ảnh hưởng XP của chính họ. Sửa đúng: bỏ quyền ghi của `authenticated` trên `xp_events`, chỉ cho server (service role / hàm `security definer`) ghi. Việc riêng, đụng mọi loại XP.
- **Làm lại bài cùng ngày (UTC) không cộng XP** cho câu đã xem — là luật mới để chặn "xem ở lượt nháp rồi làm lại".
- **Điền từ hiện sẵn các từ không phải ô trống** (đúng thiết kế): nhớ chúng rồi làm Chép câu cùng ngày vẫn được XP các từ đó. Chấp nhận (vẫn phải nghe để điền).
- I1 (sessionId tự đặt ở phiên ôn từ vựng): không liên quan audio, chưa sửa.
- e2e-s3 ở 390px dừng ở "map suggests where to start" (màn Kiểm tra ngữ pháp) — có từ trước, ngoài phạm vi.
- DB local dùng chung: `20261111100001_award_xp` chưa ghi vào lịch sử migration (hàm đã có) → `supabase migration up` sẽ báo lệch thứ tự.
