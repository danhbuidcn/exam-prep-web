# F8 — Lộ trình phát âm (IPA → âm trong câu)

Thuộc: [Sprint 6](index.md). Route: `/ielts/pronunciation` (trang lộ trình), `/ielts/pronunciation/step/[id]` (bài), bảng âm `/ielts/pronunciation/sounds` (= [F3](F3-pronunciation.md)). Code: `lib/pronunciation/`. Owner 2026-11-20. Mockup: [demo `s6-pron`](../design/demo/index.html#/ielts/pronunciation?s=new) · [màn + ảnh](../design/screens/s6-practice.md#f8-lộ-trình-phát-âm-s6-pron).

## Mục tiêu

- Đi từ "âm khác chữ" → đọc được IPA → phân biệt âm khó với người Việt → đuôi ngữ pháp → 1 chữ nhiều cách đọc → 1 cách đọc nhiều chữ → trọng âm → âm trong câu.
- Mỗi bài giải thích **vì sao** (luật), không chỉ đưa phiên âm.
- Chấm tại máy, không tốn lượt AI.

## Chặng

| # | Chặng | Học gì | Ví dụ |
| --- | --- | --- | --- |
| 0 | Âm ≠ chữ (giao diện: "Âm khác chữ") | 26 chữ cái, 44 âm; 1 chữ nhiều âm; 1 âm nhiều cách viết; chữ câm; đếm âm | `c`: cat /k/ · city /s/ · `ough`: though, through, tough, cough · /iː/: see, sea, me, key, piece · know, lamb, hour · through = 7 chữ, 3 âm /θruː/ |
| 1 | Đọc IPA | ký hiệu, dấu dài ː, trọng âm ˈ ˌ, schwa /ə/; 44 âm theo thứ tự dễ → khó với người Việt | /ʃiːp/ → sheep |
| 2 | Cặp âm dễ nhầm | /iː/–/ɪ/, /e/–/æ/, /θ/–/s/ /t/, /ð/–/d/ /z/, /ʃ/–/s/, /l/–/n/, /v/–/w/; âm cuối hay bị nuốt /t d k s z v/; cụm phụ âm | ship/sheep · bed/bad · think/sink · rice/rise · street, texts, months |
| 3 | Đuôi ngữ pháp | -s/-es: /s/ /z/ /ɪz/ theo **âm** cuối, không theo chữ; -ed: /t/ /d/ /ɪd/; 's sở hữu | cats /s/ · dogs /z/ · buses /ɪz/ · laughs /s/ (chữ h, âm /f/) · walked /t/ · played /d/ · wanted /ɪd/ |
| 4 | 1 chữ – nhiều cách đọc | theo thì; theo từ loại (đổi trọng âm hoặc đổi âm); theo nghĩa | read /riːd/ (hiện tại) – read /red/ (quá khứ) · record n /ˈrekɔːd/ – v /rɪˈkɔːd/ · use n /juːs/ – v /juːz/ · live v /lɪv/ – adj /laɪv/ · tear /teə/ xé – /tɪə/ nước mắt · wind /wɪnd/ – /waɪnd/ · minute /ˈmɪnɪt/ – /maɪˈnjuːt/ |
| 5 | 1 cách đọc – nhiều chữ | đồng âm khác chữ; phân biệt homophone · homograph (chặng 4) · homonym | see/sea · there/their/they're · to/too/two · write/right · hour/our · weather/whether · read (quá khứ)/red · led/lead (chì) |
| 6 | Trọng âm từ | 2 âm tiết: danh từ nhấn đầu, động từ nhấn sau; hậu tố kéo trọng âm (-tion, -ic, -ity); từ ghép | ˈPHOtograph → phoˈTOgraphy → photoˈGRAPHic · ˈpresent – preˈsent |
| 7 | Âm trong câu | dạng yếu + schwa; nối âm; nuốt âm; ngữ điệu câu hỏi | to /tə/ · can /kən/ · of /əv/ · an‿apple · nex(t) day |

- 44 âm theo IPA Anh (Cambridge, Oxford): 12 nguyên âm đơn · 8 nguyên âm đôi · 24 phụ âm. Âm Mỹ khác ghi chú cạnh (vd /ɒ/ → /ɑː/). F3 đổi 42 → 44.
- Mỗi chặng 6–10 bước; bước cuối chặng = Kiểm tra chặng (trộn mọi dạng bài, không có thẻ luật). Chặng 1–7: bước 1 = Ôn tập (câu từ sổ lỗi chặng trước + nhắc lại 2 thẻ luật).
- Số bước (mockup): 7 · 9 · 10 · 6 · 7 · 7 · 7 · 7 = 60. Id bước `s<chặng>-<số>`.

## Bước

- 1 bước = 1 bài 10–15 phút: **Thẻ luật** (2–4 thẻ, mỗi ví dụ có nút nghe) → **Bài tập** 8–10 câu → **Kết quả**.
- Điểm = lần trả lời đầu của mỗi câu. Câu sai hiện lại 1 lần cuối bài ("Làm lại câu sai", không tính lại điểm). Đọc to: "Bỏ qua câu này" = sai.
- Đạt bước: ≥ 80% đúng (8 câu → ≥ 7). Chưa đạt → "Làm lại" (từ bài tập) / "Xem lại thẻ luật"; nút trên lộ trình thành "Làm lại · Lần trước x%". Đạt → mở bước sau (như [F11](../sprint-5/F11-road.md): không sao, không phạt ngày nghỉ).
- Câu sai ghi vào sổ lỗi phát âm; Ôn tập đầu chặng sau lấy từ đó.

## Dạng bài (đều chấm tại máy)

| Mã | Dạng | Dùng ở chặng |
| --- | --- | --- |
| count | Đếm âm: từ hiện chữ → chọn số âm | 0 |
| group | Gom chữ thành âm: chạm các chữ thuộc cùng 1 âm (th·r·ough) | 0 |
| silent | Chạm chữ câm | 0 |
| hear-ipa | Nghe → chọn ký hiệu IPA | 1, 2 |
| ipa-word | Đọc phiên âm → chọn / gõ từ | 1 |
| word-ipa | Từ → chọn phiên âm đúng (4 lựa chọn) | 1, 4 |
| pair | Nghe 1 từ trong cặp → chọn từ nghe được | 2 |
| sort | Xếp từ vào rổ âm (/s/ /z/ /ɪz/) | 3 |
| context | Nghe / đọc câu → chọn cách đọc của từ in đậm | 4 |
| spell | Nghe câu → chọn chữ đúng (their/there) | 5 |
| stress | Chạm âm tiết nhấn | 6 |
| weak | Nghe câu → đếm từ / điền từ bị đọc yếu | 7 |
| say | Đọc to, chấm như F3 (whisper tại máy) | 2–7 |

## Màn

- **Lộ trình** (`/ielts/pronunciation`): dải chặng + danh sách chặng + nút bước + ô chi tiết bước (< 1024 dưới nút, ≥ 1024 cột phải) giống F11; màu Phát âm = token `pron` (ghép `skill-l` + `success`). Thanh trên "Chặng c · Bước x/y" + "n/8 chặng · m/60 bước" + nút phụ "Bảng 44 âm". Cột phải thêm thẻ Bảng 44 âm và Sổ lỗi phát âm.
- Ô chi tiết bước: số thẻ luật, số câu, phút, dạng bài, "Đạt từ 80% để mở Bước N+1" / "Đã đạt · tốt nhất x%"; nút Bắt đầu / Làm lại.
- Xong bước: về lộ trình, nút ✓ nảy, bước sau sáng, toast "Xong Bước N · Đã mở Bước N+1". Xong Kiểm tra chặng: thẻ "Xong Chặng k · trung bình x%" + "Sang Chặng k+1".
- **Bài** (`/ielts/pronunciation/step/<id>`): thẻ luật lướt ngang (1 thẻ/lần, ‹ ›, chấm) → bài tập từng câu (thanh tiến độ "Câu x/y"; thanh đáy "Kiểm tra" → ✓/✗ + đáp án + "Vì sao" 1 dòng + "Tiếp tục") → kết quả (% đúng, câu sai + nghe lại + vì sao, Tiếp tục / Làm lại).
- **Bảng 44 âm**: = F3, thêm cột "cách viết hay gặp" (vd /iː/: ee, ea, e, ie, ey).
- **Đường học F11**: khi tầng Tiền IELTS / Nền tảng (chặng 1–12), mỗi bước học (trừ Ôn tập, Kiểm tra chặng) có 1 mục "Phát âm: bước tiếp theo" (12 phút, chi tiết "Chặng c · Bước x · tên"). Link `/ielts/pronunciation/step/next?from=road` = bước hiện tại; đạt → "Về Lộ trình", mục ✓. Chưa đạt không tính xong mục.

## Dữ liệu

- Bảng nội dung (project Nội dung): `pronunciation_units` (chặng), `pronunciation_steps` (bước: thẻ luật JSON), `pronunciation_items` (câu: dạng, đề, đáp án, giải thích, audio).
- Người dùng (project Cá nhân): `pronunciation_progress` (bước đã đạt, % tốt nhất), `pronunciation_mistakes`.
- Nội dung Claude viết; IPA đối chiếu từ điển mở (CMUdict cho Mỹ, Wiktionary cho Anh), không chép định nghĩa.
- Audio Kokoro sinh trước. Từ chặng 4 (read, record, tear…) sinh từ **phiên âm** chứ không từ chữ, vì TTS đọc chữ đứng một mình dễ sai. Không dùng giọng trình duyệt cho chặng 4.

## Không làm

- Chấm từng âm vị trong từ (chỉ chấm cả từ như F3).
- Video riêng cho từng bài.
