# Sprint 6 — Shadowing, Phát âm, Gia sư AI, Bài học, Công cụ

Thuộc: [Spec tổng](../index.md) · S6.

## Mục tiêu

- Luyện nói theo câu: thư viện bài nghe VOA, trình phát karaoke (tô từng từ), ghi âm và chấm so từng từ tại máy.
- Luyện 42 âm IPA: video, mẹo khẩu hình, cặp từ tối thiểu, đọc 10 từ có chấm.
- Gia sư AI: chat hỏi đáp có cá nhân hoá, panel nổi mọi trang, panel có ngữ cảnh trong Viết và kết quả Đọc/Nghe.
- Bài học dạng chat: bài soạn sẵn, dạy từng phần, bài tập chấm ngay trong khung chat.
- Công cụ chấm nhanh / sinh bài mẫu Viết–Nói và thư viện bài mẫu band 9.

## Phạm vi

| Mã | Chức năng | Route (IELTS; TOEIC dùng chung module, đổi `/toeic/…`) |
| --- | --- | --- |
| F1 | Thư viện Shadowing | `/ielts/shadowing` |
| F2 | Trình phát Shadowing + ghi âm chấm | `/ielts/shadowing/[id]` |
| F3 | Phát âm 42 âm | `/ielts/pronunciation`, `/[id]`, `/[id]/practice` |
| F4 | Gia sư AI (trang + panel nổi + panel ngữ cảnh) | `/ielts/tutor` |
| F5 | Bài học dạng chat | `/ielts/lessons`, `/ielts/lessons/[code]` |
| F6 | Công cụ chấm / sinh mẫu + lịch sử | `/ielts/tools`, `/ielts/tools/[tool]`, `/ielts/tools/history` |
| F7 | Thư viện bài mẫu | `/ielts/samples`, `/ielts/samples/[slug]` |

Mọi chức năng không giới hạn lượt riêng. Việc nào gọi Gemini thì tính vào trần AI chung (80/ngày) và hạn mức mỗi người (8/ngày) của [lớp AI](../architecture/ai.md). Shadowing và Phát âm chấm bằng whisper tại máy, không tốn lượt AI.

## Luồng tổng

```text
Shadowing: Thư viện → lọc loại / CEFR / ≤5' → bài → nghe từng câu (tốc độ, lặp, chờ)
  → chạm từ: tra + Lưu từ (vào Từ vựng S3) → Ghi âm → whisper → so từng từ → % khớp (+10 XP)
Phát âm: 42 âm → video → Luyện: 10 từ → Nghe mẫu → ghi ≤10s → whisper → đạt/không + % → Avg, "Âm cần luyện"
Gia sư AI: nút nổi góc phải dưới (mọi trang) / trang Gia sư → hỏi → trả lời stream + thẻ hành động + 2 gợi ý
Bài học: danh sách theo tab → Bắt đầu → chat theo Dàn bài, phần 1 → n → bài tập → ✓ phần → xong bài (+30 XP)
Công cụ: chọn công cụ → dán đề + bài / ghi âm → job AI → kết quả (giống S4) → Lịch sử
Bài mẫu: lọc / tìm → bài band 9 → Vì sao band 9 · cụm từ (Hiện) → "Chấm bài của bạn"
```

## F1 — Thư viện Shadowing

**Màn hình (trên → dưới):**

- Tiêu đề "Shadowing", mô tả: nghe từng câu, đọc theo, ghi âm chấm để nhận +10 XP mỗi câu.
- Ô tìm "Tìm bài theo tên…": lọc tức thì theo `title` (không phân biệt hoa thường, bỏ dấu).
- Hàng tab loại (cuộn ngang, kèm số bài theo bộ lọc CEFR hiện tại): Tất cả · Tin tức · Trò chuyện · Truyện · Bài giảng · Phát âm · Speaking mẫu │ ♡ Đã lưu · Bài của bạn.
- Hàng "Trình độ": Mọi trình độ · A1 · A2 · B1 · B2 · C1 · C2. Lựa chọn nhớ trong `localStorage`.
- Tab "Tất cả": mỗi loại 1 hàng ngang (tên + số, mô tả 1 dòng, "Xem tất cả ›", tối đa 10 thẻ).
- Tab 1 loại: công tắc "≤ 5 phút"; sắp xếp Mới nhất / Ngắn nhất / Trình độ thấp → cao; lưới thẻ dọc. Loại "Speaking mẫu" có thêm lọc Part: Mọi part · Part 1 · Part 2 · Part 3.
- Thẻ bài: ảnh (hoặc ô màu theo loại nếu không có ảnh), ♡ góc trái, nhãn CEFR góc phải, thời lượng `m:ss`, tiêu đề, "N câu · <chuyên mục>".

**Loại bài (`media.kind`):**

| Mã | Nhãn | Nguồn |
| --- | --- | --- |
| `news` | Tin tức | VOA (As It Is, Science…) |
| `conversation` | Trò chuyện | VOA (Let's Learn English…) |
| `story` | Truyện | VOA (American Stories) |
| `lesson` | Bài giảng | VOA (Everyday Grammar, Words and Their Stories) |
| `pronunciation` | Phát âm | VOA (bài về âm, nối âm, trọng âm) |
| `speaking_mock` | Speaking mẫu | Bài mẫu Speaking (F7) đọc bằng Kokoro, có `part` |
| `user` | Bài của bạn | Người dùng tải lên |

**Hành vi:**

- Bấm ♡ → thêm/bỏ dòng `media_saves`; tim đỏ khi đã lưu.
- Tab "Đã lưu" trống: "Chưa lưu bài nào — bấm tim ở góc một bài để luyện sau." + nút "Xem tất cả".
- Lọc không ra bài: "Chưa có bài khớp bộ lọc — <loại> · <CEFR> · ≤ 5 phút" + nút "Bỏ lọc".
- **Thêm bài của bạn** (tab "Bài của bạn"): nút "+ Thêm bài" → hộp: tệp âm thanh (mp3/m4a/webm/wav, ≤ 10 phút, ≤ 20 MB), tiêu đề, CEFR (tuỳ chọn), transcript (tuỳ chọn).
  - Lưu file vào Storage, `media.status = 'processing'`, màn "Đang xử lý… thường mất 1–2 phút".
  - Server gửi whisper (timestamp từng từ) → tách câu theo dấu câu, câu > 25 từ tách tiếp ở dấu phẩy → ghi `media_sentences`. Có transcript dán vào thì dùng chữ của transcript, whisper chỉ để căn thời gian.
  - Xong → `status = 'ready'`, mở trình phát. Whisper không chạy → `status = 'failed'`, thẻ ghi "Chưa xử lý được — kiểm tra whisper" + nút "Thử lại".
  - Trống: "Bạn chưa thêm bài nào. Tải tệp âm thanh tiếng Anh ≤ 10 phút để luyện."
- Nút "←" từ trình phát quay về đúng tab + bộ lọc (giữ trên URL: `?kind=&level=&short=1&sort=`).

**Dữ liệu:** `media`, `media_sentences`, `media_saves`.

## F2 — Trình phát Shadowing

**Màn hình (trên → dưới):**

1. Thanh trên: "←", tiêu đề bài, nút "⚙ 1× · ×1" (tóm tắt tốc độ · lặp) mở bảng Tuỳ chọn.
2. Khối phát: `<audio>` từ Storage (không nhúng YouTube); thanh tiến độ cả bài.
3. "Câu n / N" + thanh tiến độ câu; công tắc "Bản dịch" (ẩn nếu bài chưa có dịch → nút "Dịch").
4. Transcript cả bài, mỗi câu 1 dòng. Câu hiện tại: khung màu nhấn, chữ to hơn, dòng IPA (nếu bật), dòng dịch VI (nếu bật). Từ đang đọc được tô (karaoke).
5. Thanh điều khiển đáy: "↻ Nghe lại" · ‹ câu trước · nút tròn giữa (▶/⏸ ở chế độ Nghe, 🎤 ở chế độ Ghi âm) · › câu sau · nút chuyển chế độ "🎤 Ghi âm" ↔ "🎧 Nghe".
6. Cuối transcript: "Bài trước" · "Bài sau" (trong cùng danh sách đã lọc).

**Bảng Tuỳ chọn** (lưu `localStorage`, áp cho mọi bài):

| Mục | Giá trị | Mặc định |
| --- | --- | --- |
| Tốc độ | 0.5× · 0.75× · 1× · 1.25× · 1.5× (`audio.playbackRate`) | 1× |
| Lặp lại | ×1 · ×2 · ×3 · ×5 · ×10 (số lần phát mỗi câu) | ×1 |
| Chờ sau câu | Tắt · Tay · 3s · 5s · 10s · 15s | Tắt |
| Hiện IPA | bật/tắt — "Phiên âm dưới câu đang học" | tắt |

**Logic phát (`lib/shadowing/player.ts`, thuần, có test):**

- Phát câu i: tua tới `start_ms`, dừng ở `end_ms`. Lặp đủ số lần → xử lý "Chờ sau câu":
  - Tắt: sang câu i+1 ngay. Tay: dừng, chờ người dùng bấm ›. 3–15s: dừng đúng số giây rồi sang câu sau.
- Câu cuối xong → dừng, hiện "Hết bài · Luyện lại từ đầu".
- Karaoke: mỗi khung hình (`requestAnimationFrame`) tô từ có `start_ms ≤ t < end_ms`; transcript tự cuộn giữ câu hiện tại ở giữa.
- Chạm một câu → nhảy tới câu đó và phát.
- Chạm một từ trong câu hiện tại → popup tra từ: từ, IPA, 🔊 (đọc bằng `speechSynthesis` en-US), từ loại + nghĩa VI, nút "Lưu từ" → "✓ Đã lưu".
  - Tra bảng `words` (S3) theo lemma; không có → job `generate_item` loại `lookup_word` (model `light`) trả `{ ipa, pos, meaning_vi }`, cache theo từ + câu.
  - "Lưu từ" → `user_words` với `source = 'shadowing'`, ngữ cảnh = câu; tạo thẻ SRS như S3.
- **Dịch**: bài VOA có sẵn `translation_vi` (seed). Bài người dùng → nút "Dịch" → 1 job `generate_item` loại `translate_sentences` (cả bài, ≤ 200 câu/job) → ghi `media_sentences.translation_vi`. "Đang dịch…", lỗi → "Dịch chưa được, thử lại".
- **IPA**: sinh lúc nạp từ CMUdict (đổi ARPAbet → IPA), từ không có trong CMUdict để trống.

**Ghi âm + chấm (`lib/shadowing/score.ts`, thuần, có test):**

- Chế độ Ghi âm: dòng "Bấm mic rồi đọc theo · tự dừng sau m:ss". Thời gian tự dừng = `min(30, ceil(độ dài câu × 1.5) + 1)` giây.
- Bấm 🎤 → "Đang ghi… đọc trọn câu", nút thành ■ (bấm để dừng sớm).
- Kiểm im lặng như [speech.md](../architecture/speech.md): im lặng → "Không nghe được giọng nói — hãy ghi lại và nói rõ vào micro.", không gọi whisper.
- Whisper (model `base` đủ cho câu ngắn) → transcript. Không lưu file ghi âm; chỉ lưu transcript và kết quả.
- So từng từ với câu gốc:
  - Chuẩn hoá: chữ thường, bỏ dấu câu (giữ `'` trong từ), số viết bằng chữ số đổi sang chữ (`5` → `five`).
  - Căn 2 dãy từ bằng LCS (dãy con chung dài nhất). Từ gốc có trong LCS = **đúng**; từ gốc không khớp nhưng ở vị trí đó người học nói từ khác = **sai**; còn lại = **thiếu**. Từ thừa của người học không trừ điểm.
  - `% khớp = round(số từ đúng / số từ câu gốc × 100)`.
- Kết quả hiện ngay dưới câu: câu gốc tô màu từng từ (xanh đúng · đỏ sai · xám gạch thiếu), dòng "Bạn nói: <transcript>", nhãn: ≥ 80% "Tốt" · 50–79% "Khá" · < 50% "Thử lại". Nút "Ghi lại" · "Câu sau ›".
- XP: lần đầu một câu đạt ≥ 50% trong ngày → `awardXp('shadow_sentence')` +10.
- Whisper không chạy → "Chưa chấm được: dịch vụ nhận giọng nói chưa chạy" + hướng dẫn 1 dòng.

**Dữ liệu:** `media_sentences` (`start_ms`, `end_ms`, `words` jsonb `[{ w, start_ms, end_ms }]`), `shadow_attempts`.

## F3 — Phát âm (42 âm)

**Danh sách âm `/ielts/pronunciation[?family=consonant|vowel|diphthong]`:**

- Tiêu đề "Phát âm — học từng nguyên âm, phụ âm qua video".
- Chỉ số: "Đã luyện x/42" · "Trung bình y%".
- Thẻ "Âm cần luyện": ký hiệu âm, trạng thái ("Chưa luyện" hoặc "z%"), nút "Luyện".
- Tab: Tất cả 42 · Phụ âm 24 · Nguyên âm 11 · Nguyên âm đôi 7.
- Lưới thẻ theo thứ tự `order` 1–42: ký hiệu IPA lớn, "Bài N", thời lượng video, "Âm /x/", điểm tốt nhất (nếu có), nút "Xem".

**Trang âm `/[id]`:** "← Tất cả âm"; video YouTube nhúng (`sounds.video_url`, link công khai, không lưu file); ô IPA lớn, "Bài N · Âm /x/"; mẹo khẩu hình (VI, 1–3 câu); thẻ "Luyện âm này — ghi âm và chấm từng từ" → trang luyện. Không có video → ẩn khung video, vẫn có mẹo.

**Trang luyện `/[id]/practice` (toàn màn, không sidebar):**

1. "Quay lại", ký hiệu âm, "Từ n/10", điểm từ hiện tại ("—" khi chưa chấm).
2. Hộp gấp "Cách phát âm /x/": mẹo khẩu hình, nút "Nghe âm", "Cặp từ tối thiểu": 4 cặp (vd ship / sheep), mỗi từ có nút phát.
3. "Đọc từ này": từ + IPA, nút "Nghe mẫu".
4. Nút micro tròn: "Bấm để ghi — tối đa 10 giây".
5. Chân: "Bỏ qua" (sang từ sau, không chấm).

**Logic chấm (`lib/pronunciation/score.ts`, thuần, có test):**

- Ghi ≤ 10 s, tự dừng khi im lặng ≥ 1,5 s sau khi đã có tiếng. Im lặng toàn bộ → "Không nghe được giọng nói", không tính.
- Whisper (`base`) → transcript + độ tin từng từ. Chuẩn hoá như F2.
- **Đạt** khi một từ trong transcript trùng từ mục tiêu, hoặc trùng cách đọc trong CMUdict (đồng âm, vd `sea` ↔ `see`).
- Điểm từ = đạt ? `round(độ tin của từ đó × 100)` : 0. Kết quả dạng `{ word, ok, note }` (note = "Máy nghe thành: <transcript>"), tính tại máy, không gọi Gemini (không có job AI).
- Sau mỗi từ: ✓/✗, điểm %, note; nút "Thử lại" · "Từ sau". Mỗi từ lấy lần tốt nhất trong phiên.
- Hết 10 từ → màn tổng: điểm phiên = trung bình 10 từ (từ bỏ qua = 0), danh sách từ sai + nút nghe mẫu, "Luyện lại" · "Âm khác". Phiên ≥ 1 từ được chấm → ghi `pron_attempts`.
- "Đã luyện" = số âm có ≥ 1 phiên. "Trung bình" = trung bình điểm phiên tốt nhất của các âm đã luyện.
- "Âm cần luyện": âm đã luyện có điểm tốt nhất thấp nhất và < 70; không có → âm chưa luyện có `order` nhỏ nhất (mặc định /p/); luyện đủ 42 âm và đều ≥ 70 → âm có điểm thấp nhất.
- Audio mẫu: `sound_words.audio_path` (Kokoro hoặc Wiktionary); không có → `speechSynthesis` en-US.

**Dữ liệu:** `sounds`, `sound_words`, `pron_attempts`. Seed S6: đủ 42 âm (IPA, nhóm, thứ tự, mẹo VI, 4 cặp tối thiểu, link video nếu có), mỗi âm 10 từ lọc từ CMUdict (từ phổ biến trong NGSL, chứa âm đó).

## F4 — Gia sư AI

**Lối vào:**

- Trang `/ielts/tutor` (mục "Gia sư AI" ở sidebar).
- Nút nổi góc phải dưới mọi trang `(app)` → panel trượt bên phải (rộng 420px): header "Gia sư AI", nút ⤢ (mở trang), ✕. Ẩn ở: trang luyện phát âm, màn làm bài Chế độ thi, màn làm đề đang tính giờ.
- Panel ngữ cảnh: nút "Cần trợ giúp?" ở màn Viết (S4) và "Hỏi gia sư" ở trang kết quả Đọc/Nghe (S2), Nói (S4). Ẩn trong Chế độ thi.

**Màn hình chat (trang và panel dùng chung component):**

- Header trang: "Gia sư AI", "● Mục tiêu band x.x". Góc khung chat: 🧹 xoá hội thoại (hỏi xác nhận), 🔊 bật/tắt tự đọc.
- Trống: "Chào <tên>! Mình là gia sư IELTS của bạn.", "Mục tiêu: band x.x · còn N ngày" (bỏ vế sau nếu chưa có ngày thi), 5 gợi ý: Cải thiện Writing Task 2 · Luyện Speaking Part 2 · Mẹo đọc nhanh hơn · Lập kế hoạch học · Ôn từ vựng IELTS. TOEIC có bộ gợi ý riêng (vd "Phần nào mình yếu nhất?").
- Bấm gợi ý → chỉ điền vào ô nhập, chưa gửi.
- Ô nhập "Hỏi gia sư về IELTS…" (tối đa 2.000 ký tự), nút 🎤 (nói → chữ qua whisper, điền vào ô), nút gửi. Enter gửi · Shift+Enter xuống dòng. Chân: "Gia sư là AI, có thể sai."
- Tin người dùng: bong bóng phải. Tin gia sư: bong bóng trái, render Markdown (đậm, danh sách, bảng).
- Đang trả lời: chữ chạy dần (stream), nút gửi thành ■ dừng. Dừng → giữ phần đã nhận, gắn "(đã dừng)".
- Dưới mỗi tin gia sư: 👍 · 👎 (bấm lại để bỏ) · 🔊 đọc (`speechSynthesis`, tự chọn giọng vi/en theo ngôn ngữ đoạn) · 🗑 xoá tin.
- Thẻ hành động (0–2 thẻ): icon + tên tính năng + 1 dòng mô tả + →, mở route trong app.
- "Gợi ý tiếp": 2 chip dưới tin cuối, bấm → điền vào ô nhập.
- Cuộn lên → nút nổi "↓ Tin mới nhất".

**Logic (`lib/tutor/`):**

- Mỗi người 1 hội thoại chính cho mỗi chương trình (`chat_threads.kind = 'tutor'`), trang và panel nổi dùng chung. Panel ngữ cảnh tạo hội thoại riêng (`kind = 'context'`, `context` jsonb), panel có nút lịch sử để mở lại.
- System prompt (dựng ở server, không lưu): vai gia sư IELTS/TOEIC; trả lời theo ngôn ngữ giao diện (mặc định VI, ví dụ EN); hồ sơ: tên, band mục tiêu từng kỹ năng, band dự đoán, ngày thi + số ngày còn lại, tầng học; 5 lỗi lặp nhiều nhất (`ws_mistakes` theo số lần) + 5 lỗi R/L gần nhất (`error_log`); không viết bài hộ, hướng dẫn cách làm.
- Gửi kèm tối đa 20 tin gần nhất. `AiProvider.chat` (model `light`), không cache, không qua hàng chờ.
- Mỗi tin người dùng gửi = 1 lượt AI (đếm `ai_usage` + hạn mức người dùng). Hết lượt → không gửi, tin người dùng vẫn lưu, hiện "Hết lượt AI hôm nay — gửi lại sau 0h" + nút "Gửi lại".
- Lỗi mạng / Gemini → tin lỗi "Chưa trả lời được. Thử lại" + nút thử lại (không trừ lượt nếu gọi thất bại).
- Thẻ hành động và gợi ý: model kết thúc câu trả lời bằng khối `<meta>{"actions":["grammar"],"suggest":["…","…"]}</meta>`; server tách khối, không hiện ra. `actions` chỉ nhận mã trong danh sách trắng → route (`mock-tests?skill=reading|listening|writing|speaking`, `grammar`, `vocab`, `shadowing`, `pronunciation`, `lessons`, `error-log`, `plan`, `tools`, `samples`). Khối hỏng → bỏ qua, vẫn hiện câu trả lời.
- **Tin mở đầu tự động của panel ngữ cảnh:**

| Mở từ | Ngữ cảnh gửi | Yêu cầu |
| --- | --- | --- |
| Màn Viết (S4) | task, dạng đề, đề bài, 3 lỗi chính của bài chấm gần nhất | Cách tiếp cận đề này theo band mục tiêu; không viết bài |
| Kết quả Đọc/Nghe (S2) | điểm, band, số câu sai theo từng dạng câu | Mỗi dạng sai: 2–3 dòng lý do, 3 bước kỹ thuật, 1 câu hỏi kiểm tra |
| Kết quả Nói (S4) | part, transcript rút gọn, band 4 tiêu chí | 3 việc cần sửa trước, 1 câu mẫu cho mỗi việc |

- Ghi `chat_messages`: `role`, `content`, `rating` (-1/0/1), `actions` jsonb, `suggestions` jsonb, `status` (`ok | stopped | error | pending_quota`).

## F5 — Bài học dạng chat

**Danh sách `/ielts/lessons[?tab=]`:**

- Tiêu đề "Bài học — mỗi bài là một cuộc trò chuyện, gia sư dạy bạn từng phần."
- Khối "Tiếp tục chỗ bạn dừng" (khi có bài dở): tên bài, "Phần n/N", nút "Học tiếp".
- Tab: Writing Task 2 · Academic Task 1 · General Task 1 · Speaking · Reading · Listening (kèm số bài).
- Thẻ bài: icon, tên, mô tả 1 dòng, nhãn cấp (Nền tảng / Chuyên sâu), nhãn loại (kỹ năng thi / dạng câu / ngôn ngữ / ý tưởng), thời lượng 15–20 phút, trạng thái (chưa học / "Phần n/N" / ✓ xong), nút "Bắt đầu học" / "Học tiếp" / "Học lại".
- Lọc theo tiêu chí: `?criterion=task|coherence|lexical|grammar` (link từ kết quả chấm S4 "Bài học cho tiêu chí yếu") → chỉ hiện bài có `criterion` đó, có dòng "Bài cho tiêu chí <tên>" + "Bỏ lọc".
- Cuối tab: "Học xong rồi — thử một đề <kỹ năng> →" (mở Đề thi thử đúng tab).
- Tab trống: "Chưa có bài học cho phần này."

**Màn bài học `/ielts/lessons/[code]`:**

- Header: ←, "Gia sư AI", tên bài, "Phần n · <tên phần>".
- Cột giữa (khung chat): thẻ mở đầu (tên, mô tả, "Học xong bạn sẽ: …", "N phút · M phần", danh sách phần) → tin dạy (VI + ví dụ EN) → bài tập → phản hồi → chip trả lời nhanh ("Mình sẵn sàng", "Giải thích thêm", "Cho ví dụ khác", "Sang phần tiếp").
- Cột phải "Dàn bài": mục tiêu, các phần đánh số (đang học tô màu, xong có ✓, phần chưa tới không bấm được), thẻ "Gia sư biết gì về bạn" (band mục tiêu, tầng, 2 tiêu chí yếu nhất nếu có). Màn < 1024px: Dàn bài thành nút mở sheet.
- Ô nhập "Hỏi thêm về bài này…", 👍/👎 và 🔊 dưới tin gia sư như F4.

**Logic (`lib/lessons/`, phần chấm thuần, có test):**

- Bài soạn sẵn (Claude viết vào seed, `lessons.content` jsonb): `goals[]`, `sections[] { title, steps[] }`; `step` là `{ type: 'teach', md }` hoặc bài tập.
- Tin dạy và đề bài tập lấy từ nội dung soạn sẵn, **không gọi AI**. Mỗi tin dạy hiện xong thì hiện chip "Tiếp" để sang bước sau.
- Dạng bài tập và cách chấm:

| `type` | Người học làm | Chấm |
| --- | --- | --- |
| `choice` | Bấm 1 trong 2–4 chip | Tại máy, so `answer` |
| `short` | Gõ câu trả lời ngắn | Tại máy: chuẩn hoá (chữ thường, bỏ dấu câu, gộp khoảng trắng) rồi so danh sách `accept[]` |
| `dictation` | Nghe câu (`speechSynthesis`/audio) rồi gõ lại | Tại máy, so từng từ như Chính tả S3; ≥ 90% = đúng |
| `open` | Viết 1–3 câu (vd paraphrase, mở bài) | Gemini (`generate_item` loại `lesson_check`, model `light`) → `{ ok, feedback_vi, better }`; 1 lượt AI |

- Sai lần 1 → gợi ý (`hint`). Sai lần 2 → hiện đáp án + giải thích, tính là xong bước.
- Xong mọi bài tập của phần → ✓ phần, tin "Xong phần n" + chip "Sang phần n+1". Học theo thứ tự, không nhảy phần.
- Xong phần cuối → thẻ tổng kết (số câu đúng lần đầu / tổng), `awardXp('lesson_done')` +30 XP (lần đầu xong bài), nút "Bài tiếp theo" · "Luyện đề".
- Câu hỏi tự do trong ô nhập → `AiProvider.chat` với system prompt của F4 + nội dung phần hiện tại; 1 lượt AI; câu trả lời không làm đổi tiến độ.
- Thoát giữa chừng → lưu `lesson_progress` (phần, bước, đáp án); mở lại tiếp đúng bước. "Học lại" → xoá tiến độ, giữ XP đã nhận.
- Không giới hạn số bài mỗi ngày.

**Seed S6:** 6 bài đầy đủ (1 bài/tab, mỗi bài 3–4 phần, ≥ 2 bài tập/phần, có ít nhất 1 bài tập `dictation` và 1 `open`). Danh mục đủ 119 bài (WT2 19 · Ac T1 12 · GT T1 20 · Speaking 38 · Reading 16 · Listening 14) nạp ở S8.

## F6 — Công cụ chấm / sinh mẫu

**Trang tổng `/ielts/tools`:** 3 nhóm thẻ (icon, tên, mô tả 1 dòng, "Mở công cụ →"):

- Máy tính band: 5 thẻ dẫn tới máy tính band của S2 (không làm lại ở S6).
- Công cụ Viết: Chấm Task 2 · Chấm Academic Task 1 · Chấm thư General Task 1 · Bài mẫu Task 2 · Bài mẫu Academic Task 1 · Thư mẫu General Task 1. Link "Lịch sử".
- Công cụ Nói: Chấm Part 1 · Part 2 · Part 3 · Bài mẫu Part 1 · Part 2 · Part 3. Link "Lịch sử".

**Chấm Viết (`/tools/writing-task-2-check`, `writing-task-1a-check`, `writing-task-1g-check`):**

- "Đề bài (không bắt buộc)" + ghi chú "Có đề thì chấm tiêu chí Task đúng hơn".
- Academic Task 1: "Ảnh biểu đồ (không bắt buộc)" PNG/JPG/WebP < 4 MB → Storage, gửi kèm cho Gemini (cần `generateJson` nhận ảnh).
- "Bài làm" + bộ đếm từ. Dưới 100 từ → bộ đếm màu cam "n từ · tối thiểu 100", nút "Chấm" mờ.
- Bấm "Chấm" → lưu `writing_submissions` (`origin = 'tool'`, `task`, đề, ảnh) → job `grade_writing` của S4 → màn kết quả **giống S4** (band 4 tiêu chí + overall, lỗi, bài viết lại, nâng cấp câu). Thư GT chấm thêm giọng văn và độ bao quát 3 gạch đầu dòng (thêm vào prompt, không đổi schema: ghi trong `issues`).
- Hết lượt AI → bài vẫn lưu, "Bài sẽ được chấm vào ngày mai" (theo [ai.md](../architecture/ai.md)).

**Chấm Nói (`/tools/speaking-part-1-check` … `part-3-check`):**

- "Câu hỏi / cue card (không bắt buộc)"; 2 tab "🎤 Ghi âm" | "⬆ Tải tệp".
- Ghi âm ≤ 120 s; tải tệp âm thanh ≤ 120 s, ≤ 4 MB. Quá giới hạn → báo lỗi, không tải.
- Lưu `speaking_submissions` (`origin = 'tool'`) → luồng chấm Nói S4 (im lặng / < 5 từ bị chặn) → kết quả giống S4.

**Sinh bài mẫu (`/tools/writing-task-2-sample`, `writing-task-1a-sample`, `writing-task-1g-sample`, `speaking-part-1/2/3-sample`):**

- "Nhắm tới": Band 9.0 · 8.0 · 7.0 (mặc định 7.0 cho Viết, 8.0 cho Nói); ghi chú "band để học, không phải điểm chính xác".
- "Đề bài / cue card" (bắt buộc, ≥ 10 ký tự); "Ý của bạn (không bắt buộc)" — bài mẫu triển khai theo ý này.
- Nút "Viết bài mẫu band x" → job `generate_item` loại `sample_writing` / `sample_speaking` (model `grade`), cache theo đề + band + ý.
- Kết quả: thẻ "Bài mẫu · nhắm tới band x" + bài (Viết: Task 2 ~260–300 từ, Task 1 ~170–200 từ; Nói: Part 1 3–4 câu/câu hỏi, Part 2 ~230 từ, Part 3 4–6 câu/câu hỏi); khối "Điều gì làm nên bài này" 4 mục: Cấu trúc · Từ vựng & collocation · Ngữ pháp · Liên kết (mỗi mục 2–4 ý `{ quote, why_vi }`); cảnh báo "Học cấu trúc và cách dùng từ — đừng học thuộc hay nộp bài này". Bài Nói có nút 🔊 đọc (`speechSynthesis`).
- Schema: `{ text, word_count, analysis: { structure[], vocab[], grammar[], cohesion[] } }`; `word_count` tính lại ở server.

**Lịch sử `/tools/history?tab=writing|speaking`:**

- Danh sách 50 lần gần nhất mỗi tab: icon, "Viết · Task 2", nhãn "Chấm" (kèm band) hoặc "Mẫu" (kèm "band x"), ngày. Bấm → mở lại kết quả đầy đủ (không gọi AI lại).
- Trống: "Chưa có lần chạy nào" + nút "Xem công cụ".
- Nguồn: lần chấm = `writing_submissions` / `speaking_submissions` có `origin = 'tool'`; lần sinh mẫu = `tool_runs`.

## F7 — Thư viện bài mẫu

**Danh sách `/ielts/samples`:**

- Tiêu đề "Bài mẫu band 9", mô tả 1 dòng.
- Công tắc "Viết (n)" | "Nói (n)". Chip lọc: Viết — Tất cả · Task 2 · Academic Task 1 · General Task 1; Nói — Tất cả · Part 1 · Part 2 · Part 3.
- Ô "Tìm chủ đề…" lọc tức thì theo tiêu đề + từ khoá. Không ra kết quả: "Không có bài mẫu khớp '<từ>'".
- Thẻ: nhãn loại, "Band 9", tiêu đề, dòng từ khoá, "Đọc bài →".
- Khối gọi hành động: Viết "Chấm bài của bạn" → công cụ chấm F6; Nói "Luyện đề Nói" → Đề thi thử tab Nói (S4).

**Trang bài mẫu `/ielts/samples/[slug]`:**

- Viết: đoạn giới thiệu (đề hỏi gì, độ dài) → **01 Đề bài** (Task 1 Academic có biểu đồ vẽ từ JSON như S4) → **02 Bài mẫu band 9** ("n từ · Band 9", đoạn có tiêu đề phụ) → **03 Vì sao band 9** (4 thẻ: Task Response/Achievement · Coherence & Cohesion · Lexical Resource · Grammatical Range & Accuracy; mỗi thẻ giải thích VI + trích dẫn) → **04 Cụm từ hữu ích** (6 cụm, nút "Hiện" → nghĩa VI + câu ví dụ, nút đổi thành "Ẩn"; nút "Lưu từ" → `user_words`) → **05 Câu hỏi thường gặp** (accordion, 3–4 câu) → "Chấm bài của bạn" + "Bài mẫu khác" (6 bài cùng loại).
- Nói: giới thiệu → **01 Câu hỏi & trả lời band 9** (Part 1: 5 câu; Part 2: cue card + bài ~230 từ; Part 3: 4–5 câu), mỗi câu trả lời có nhãn chiến thuật nhỏ (vd "trả lời rồi mở rộng bằng chi tiết") và nút 🔊 (audio Kokoro nếu có, không thì `speechSynthesis`) → **02 Vì sao band 9** (Fluency & Coherence · Lexical Resource · Grammatical Range & Accuracy · Pronunciation) → **03 Cụm từ hữu ích** (Hiện/Ẩn) → **04 FAQ** → "Luyện đề Nói" + "Bài mẫu khác".
- Nút "Shadowing bài này" (bài Nói có `media` loại `speaking_mock`) → trình phát F2.

**Seed S6:** 18 bài (3 mỗi loại × 6 loại), Claude viết, `source = 'original'`. Số lượng đủ nạp ở S8.

## Dữ liệu

Migration `web/supabase/migrations/<ts>_s6_practice_tutor.sql`. Mọi bảng có `id`, `created_at`; bảng người dùng có `user_id` + RLS `user_id = auth.uid()`; bảng nội dung chung chỉ select cho `authenticated`, ghi bằng service key.

| Bảng | Loại | Cột chính |
| --- | --- | --- |
| `media` | chung + người dùng | `user_id null` (null = thư viện chung; RLS: `user_id is null or user_id = auth.uid()`), `program`, `kind`, `part null`, `title`, `series`, `cefr`, `duration_s`, `audio_path`, `image_url null`, `source` (`voa \| original \| user`), `license`, `attribution` (ghi nguồn), `source_url`, `status` (`processing \| ready \| failed`), `published_at` |
| `media_sentences` | theo `media` | `media_id`, `idx`, `start_ms`, `end_ms`, `text`, `words` jsonb, `ipa`, `translation_vi null` |
| `media_saves` | người dùng | `media_id`; unique (`user_id`, `media_id`) |
| `shadow_attempts` | người dùng | `media_id`, `sentence_id`, `transcript`, `result` jsonb (`[{ w, status }]`), `score` int 0–100 |
| `sounds` | chung | `ipa`, `family` (`consonant \| vowel \| diphthong`), `order` 1–42, `video_url null`, `video_duration_s`, `tip_vi`, `minimal_pairs` jsonb (4 cặp `[a, b]`), `audio_path null` |
| `sound_words` | chung | `sound_id`, `word`, `ipa`, `audio_path null`, `order` 1–10 |
| `pron_attempts` | người dùng | `sound_id`, `results` jsonb (`[{ word, ok, score, note }]`), `score` int 0–100 |
| `lessons` | chung | `program`, `code` unique, `tab` (`wt2 \| wt1a \| wt1g \| speaking \| reading \| listening`), `title`, `description`, `level` (`foundation \| advanced`), `tag`, `criterion null`, `minutes`, `order`, `content` jsonb |
| `lesson_progress` | người dùng | `lesson_id`, `section_idx`, `step_idx`, `answers` jsonb, `first_try_correct`, `status` (`in_progress \| done`), `completed_at null`; unique (`user_id`, `lesson_id`) |
| `chat_threads` | người dùng | `program`, `kind` (`tutor \| context \| lesson`), `lesson_id null`, `context` jsonb, `title` |
| `chat_messages` | người dùng | `thread_id`, `role` (`user \| assistant`), `content`, `rating` (-1/0/1), `actions` jsonb, `suggestions` jsonb, `status` |
| `tool_runs` | người dùng | `tool` (vd `writing-task-2-sample`), `input` jsonb (đề, band, ý), `ai_job_id`, `result` jsonb |
| `samples` | chung | `program`, `kind` (`wt2 \| wt1a \| wt1g \| sp1 \| sp2 \| sp3`), `slug` unique, `title`, `keywords`, `prompt` jsonb, `answer` jsonb, `word_count`, `why` jsonb (4 tiêu chí), `phrases` jsonb (6 cụm), `faq` jsonb, `media_id null`, `source`, `license` |

Thêm cột vào bảng sprint trước: `writing_submissions.origin`, `speaking_submissions.origin` (`practice | exam | diagnostic | milestone | tool`, mặc định `practice`; S5 dùng `diagnostic`, `milestone`). Thêm loại XP: `lesson_done` = 30 (`shadow_sentence` = 10 đã có ở S1).

Loại `generate_item` mới: `lookup_word`, `translate_sentences`, `lesson_check`, `sample_writing`, `sample_speaking` — mỗi loại 1 schema zod trong `lib/ai/handlers/`.

## Không làm ở sprint này

- Nói chuyện giọng nói thời gian thực với gia sư (Talk/Voice, lịch sử phiên nói).
- Tìm hoặc dán link YouTube để thêm bài shadowing; nhúng YouTube trong trình phát shadowing (chỉ phát MP3 đã lưu). Video YouTube chỉ nhúng ở trang âm (F3).
- Chấm từng âm vị chi tiết (chỉ chấm cả từ đạt/không + độ tin).
- Máy tính band (thuộc S2; S6 chỉ dẫn link).
- Bài kiểm tra nhanh để xếp bài học theo band (thuộc kiểm tra đầu vào S5).
- Công cụ tạo đề cho người khác, chia sẻ, mời bạn, bảng xếp hạng, thanh toán.
- Nạp đủ nội dung (563 bài VOA, 119 bài học, 175 bài mẫu): S8. S6 chỉ seed mẫu.
- Dữ liệu TOEIC riêng (đoạn Part 3/4 cho shadowing, gợi ý gia sư TOEIC đầy đủ): S7; S6 chỉ bảo đảm route `/toeic/shadowing`, `/toeic/pronunciation`, `/toeic/tutor` chạy với cùng module.

## Bạn chuẩn bị

1. whisper.cpp chạy ở `WHISPER_URL` (model `base` + `small`) — cần cho chấm shadowing, phát âm, tải bài của bạn, căn thời gian khi nạp.
2. `GEMINI_API_KEY` (gia sư, bài học `open`, công cụ). Không có → các phần này báo "Chưa cấu hình AI", phần còn lại vẫn chạy.
3. Micro dùng được trên Chrome (cấp quyền cho `localhost`).
4. Chạy `content/scripts/fetch-voa` + `align-whisper` cho ~20 bài VOA mẫu (đủ 5 loại VOA, có A2–B2).

## Xong khi (DoD)

**Test logic (`npm test`):**

- [ ] `player`: lặp ×3 phát câu 3 lần rồi mới sang câu sau; "Chờ 5s" dừng 5 s; "Tay" không tự sang câu; câu cuối → trạng thái hết bài.
- [ ] `karaoke`: `t` nằm giữa `start_ms`/`end_ms` của từ thứ 3 → trả chỉ số 2; `t` trong khoảng lặng → giữ từ trước.
- [ ] `shadow score`: "The cat sat on the mat." vs "the cat sat on mat" → 5/6 đúng, `the` (thứ 5) = thiếu, 83%; vs "the dog sat on the mat" → `cat` = sai, 83%; transcript rỗng → 0%; `5` ↔ `five` khớp; dấu câu bỏ qua.
- [ ] Thời gian tự dừng: câu 4 s → 7 s; câu 25 s → 30 s.
- [ ] `pron score`: `sea` đạt với từ mục tiêu `see`; `ship` không đạt với `sheep`; độ tin 0.87 → 87; trung bình phiên tính từ bỏ qua = 0.
- [ ] "Âm cần luyện": chưa luyện gì → /p/; có âm 55% và âm 80% → âm 55%; mọi âm ≥ 70 và đủ 42 → âm thấp nhất.
- [ ] Tách khối `<meta>` của gia sư: khối đúng → 1 action + 2 gợi ý; mã action ngoài danh sách trắng bị bỏ; khối hỏng → câu trả lời giữ nguyên, không action.
- [ ] Chấm bài tập bài học: `short` "  Paraphrase!" khớp `accept: ['paraphrase']`; sai 2 lần → hiện đáp án, bước xong; `dictation` 90% → đúng.
- [ ] Hết lượt AI: gửi tin gia sư khi `canCall = false` → tin người dùng lưu `pending_quota`, không gọi provider.
- [ ] `schema.int.test` S6: RLS — user A không đọc `shadow_attempts`, `chat_messages`, `media` (`user`) của user B; ai cũng đọc `media` chung, `sounds`, `lessons`, `samples`; 2 `media_saves` trùng → lỗi.

**Bấm thử (Chrome):**

- [ ] Thư viện: lọc B1 → số tab đổi; bật ≤ 5 phút + loại không có bài → thông báo + "Bỏ lọc"; ♡ → có trong "Đã lưu"; quay lại từ trình phát giữ bộ lọc.
- [ ] Trình phát: ▶ tô từng từ đúng nhịp ở 0.75× và 1.25×; chạm câu → nhảy và phát; bật IPA và Bản dịch hiện dòng tương ứng; chạm từ → popup, "Lưu từ" → từ có ở Từ vựng › Từ của tôi.
- [ ] Ghi âm đọc đúng 1 câu → ≥ 80% "Tốt", +10 XP ở header; ghi lại câu đó cùng ngày không cộng XP lần 2; ghi im lặng → báo "Không nghe được giọng nói", không có dòng `shadow_attempts`.
- [ ] Tải 1 file MP3 3 phút → "Đang xử lý" → mở trình phát có câu và karaoke; tắt whisper rồi tải → thẻ "Chưa xử lý được" + "Thử lại".
- [ ] Phát âm: 42 thẻ đúng nhóm 24/11/7; luyện /iː/ đủ 10 từ → màn tổng, "Đã luyện 1/42", "Âm cần luyện" cập nhật.
- [ ] Gia sư: bấm gợi ý chỉ điền ô nhập; gửi → stream, ■ dừng được; có thẻ hành động mở đúng trang; 👍/👎 giữ sau tải lại; tin gửi từ panel nổi thấy trong trang `/ielts/tutor`; 🧹 xoá có hỏi xác nhận.
- [ ] Panel ngữ cảnh ở kết quả Nghe tự gửi tin mở đầu có số câu sai theo dạng; không thấy nút trong Chế độ thi.
- [ ] Bài học: bắt đầu bài Listening → học hết 3 phần theo thứ tự (không bấm nhảy phần được) → +30 XP; thoát giữa phần 2 → danh sách có "Tiếp tục chỗ bạn dừng · Phần 2/3", mở lại đúng bước.
- [ ] Công cụ: Task 2 dưới 100 từ → nút mờ; đủ từ → kết quả giống S4, có trong Lịch sử; sinh bài mẫu band 8 → bài + 4 mục phân tích, mở lại từ Lịch sử không tốn lượt AI.
- [ ] Bài mẫu: tìm "map" lọc đúng; "Hiện" cụm từ → nghĩa + ví dụ; bài Nói có 🔊 và nút "Shadowing bài này".
- [ ] `/toeic/shadowing`, `/toeic/pronunciation`, `/toeic/tutor` mở được, không lỗi.
- [ ] `npm run build` thành công.
