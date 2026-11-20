# F8 — Lộ trình phát âm (IPA → âm trong câu)

Thuộc: [Sprint 6](index.md). Route: `/ielts/pronunciation` (trang lộ trình), `/ielts/pronunciation/step/[id]` (bài), bảng âm `/ielts/pronunciation/sounds` (= [F3](F3-pronunciation.md)). Code: `lib/pronunciation/`. Owner 2026-11-20.

## Mục tiêu

- Đi từ "âm khác chữ" → đọc được IPA → phân biệt âm khó với người Việt → đuôi ngữ pháp → 1 chữ nhiều cách đọc → 1 cách đọc nhiều chữ → trọng âm → âm trong câu.
- Mỗi bài giải thích **vì sao** (luật), không chỉ đưa phiên âm.
- Chấm tại máy, không tốn lượt AI.

## Chặng

| # | Chặng | Học gì | Ví dụ |
| --- | --- | --- | --- |
| 0 | Âm ≠ chữ | 26 chữ cái, 44 âm; 1 chữ nhiều âm; 1 âm nhiều cách viết; chữ câm; đếm âm | `c`: cat /k/ · city /s/ · `ough`: though, through, tough, cough · /iː/: see, sea, me, key, piece · know, lamb, hour · through = 7 chữ, 3 âm /θruː/ |
| 1 | Đọc IPA | ký hiệu, dấu dài ː, trọng âm ˈ ˌ, schwa /ə/; 44 âm theo thứ tự dễ → khó với người Việt | /ʃiːp/ → sheep |
| 2 | Cặp âm dễ nhầm | /iː/–/ɪ/, /e/–/æ/, /θ/–/s/ /t/, /ð/–/d/ /z/, /ʃ/–/s/, /l/–/n/, /v/–/w/; âm cuối hay bị nuốt /t d k s z v/; cụm phụ âm | ship/sheep · bed/bad · think/sink · rice/rise · street, texts, months |
| 3 | Đuôi ngữ pháp | -s/-es: /s/ /z/ /ɪz/ theo **âm** cuối, không theo chữ; -ed: /t/ /d/ /ɪd/; 's sở hữu | cats /s/ · dogs /z/ · buses /ɪz/ · laughs /s/ (chữ h, âm /f/) · walked /t/ · played /d/ · wanted /ɪd/ |
| 4 | 1 chữ – nhiều cách đọc | theo thì; theo từ loại (đổi trọng âm hoặc đổi âm); theo nghĩa | read /riːd/ (hiện tại) – read /red/ (quá khứ) · record n /ˈrekɔːd/ – v /rɪˈkɔːd/ · use n /juːs/ – v /juːz/ · live v /lɪv/ – adj /laɪv/ · tear /teə/ xé – /tɪə/ nước mắt · wind /wɪnd/ – /waɪnd/ · minute /ˈmɪnɪt/ – /maɪˈnjuːt/ |
| 5 | 1 cách đọc – nhiều chữ | đồng âm khác chữ; phân biệt homophone · homograph (chặng 4) · homonym | see/sea · there/their/they're · to/too/two · write/right · hour/our · weather/whether · read (quá khứ)/red · led/lead (chì) |
| 6 | Trọng âm từ | 2 âm tiết: danh từ nhấn đầu, động từ nhấn sau; hậu tố kéo trọng âm (-tion, -ic, -ity); từ ghép | ˈPHOtograph → phoˈTOgraphy → photoˈGRAPHic · ˈpresent – preˈsent |
| 7 | Âm trong câu | dạng yếu + schwa; nối âm; nuốt âm; ngữ điệu câu hỏi | to /tə/ · can /kən/ · of /əv/ · an‿apple · nex(t) day |

- 44 âm theo IPA Anh (Cambridge, Oxford): 12 nguyên âm đơn · 8 nguyên âm đôi · 24 phụ âm. Âm Mỹ khác ghi chú cạnh (vd /ɒ/ → /ɑː/). F3 đổi 42 → 44.
- Mỗi chặng 6–10 bước; bước cuối chặng = Kiểm tra chặng (trộn mọi dạng bài).

## Bước

- 1 bước = 1 bài 10–15 phút: **Thẻ luật** (2–4 thẻ, mỗi ví dụ có nút nghe) → **Bài tập** 8–10 câu → **Kết quả**.
- Đạt bước: ≥ 80% đúng. Chưa đạt → "Làm lại", câu sai hiện lại cuối bài. Đạt → mở bước sau (như [F11](../sprint-5/F11-road.md): không sao, không phạt ngày nghỉ).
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

- **Lộ trình** (`/ielts/pronunciation`): dải chặng + nút bước giống F11 (màu riêng của Phát âm); thanh trên "Chặng c/8 · Bước x/y"; nút phụ "Bảng 44 âm".
- **Bài**: thẻ luật lướt ngang → bài tập từng câu (thanh tiến độ, ✓/✗ + giải thích 1 dòng vì sao) → kết quả (% đúng, câu sai + nghe lại, Làm lại / Bước sau).
- **Bảng 44 âm**: = F3, thêm cột "cách viết hay gặp" (vd /iː/: ee, ea, e, ie, ey).
- **Đường học F11**: khi tầng Tiền IELTS / Nền tảng, bước ngày có 1 mục "Phát âm: bước tiếp theo".

## Dữ liệu

- Bảng nội dung (project Nội dung): `pronunciation_units` (chặng), `pronunciation_steps` (bước: thẻ luật JSON), `pronunciation_items` (câu: dạng, đề, đáp án, giải thích, audio).
- Người dùng (project Cá nhân): `pronunciation_progress` (bước đã đạt, % tốt nhất), `pronunciation_mistakes`.
- Nội dung Claude viết; IPA đối chiếu từ điển mở (CMUdict cho Mỹ, Wiktionary cho Anh), không chép định nghĩa.
- Audio Kokoro sinh trước. Từ chặng 4 (read, record, tear…) sinh từ **phiên âm** chứ không từ chữ, vì TTS đọc chữ đứng một mình dễ sai. Không dùng giọng trình duyệt cho chặng 4.

## Không làm

- Chấm từng âm vị trong từ (chỉ chấm cả từ như F3).
- Video riêng cho từng bài.
