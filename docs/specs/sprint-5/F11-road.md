# F11 — Đường học (kiểu bản đồ màn chơi)

Thuộc: [Sprint 5](index.md). Route: `/ielts/plan` (thay nội dung cũ của F6). Owner 2026-11-15: chỉ quan tâm tab Lộ trình; bấm nút và đi theo đường. Mockup: [demo chung](../design/demo/index.html) · [mục lục màn](../design/screens.md).

## Mục tiêu

- Đường = chuỗi **Bước**, không gắn ngày. 1 Bước = nhiều mục (như bài trong 1 unit Duolingo). Owner 2026-11-18.
- Xong **mục bắt buộc** (mục đầu tiên) của Bước hiện tại là mở Bước sau; mục bổ sung làm lúc nào cũng được (2026-11-23, thay "xong hết mục").
- Mục tiêu ngày: xong **mục bắt buộc** = đạt hôm nay (chuỗi ngày +1). Không phạt ngày không học, không có "bỏ lỡ".
- Tiến độ theo số mục đã xong, không theo lịch.

## Vào app

- `/`, sau đăng nhập, sau F1 "Lộ trình đã sẵn sàng" → `/ielts/plan`.
- Menu: "Lộ trình" là mục đầu tiên; thanh tab dưới (< 1024): tab đầu tiên.
- Dạng danh sách ở `/ielts/plan/week`, link "Xem dạng danh sách" ở cuối đường; đầu trang: "‹ Lộ trình". Nội dung: việc tuần này chia theo ngày theo mẫu tuần [F6](F6-weekly-plan.md#mẫu-tuần-theo-tầng-phút-b--120-theo-thứ-tự-ưu-tiên) (7 ô T2–CN, ngày tới chỉ xem trước, ngày qua không ghi bỏ lỡ; CN tầng Nền tảng = Kiểm tra tuần nền tảng) + các bước của chặng hiện tại. Tiến độ vẫn tính theo Bước.

## Bố cục (từ trên xuống) — tham khảo Duolingo (xem trên tablet 2026-11-18)

1. **Thanh trên (dính):** band dự đoán → mục tiêu · Mốc m · Chặng c/tổng + thanh % · chuỗi ngày (lửa) · "Hôm nay: 1 mục là đạt" / "✓ Đạt hôm nay".
2. **Dải chặng (dính, màu theo tầng):** "CHẶNG N · TẦNG" · tên chủ đề · "x/10 bước" ▾ · nút ‹ › đổi chặng. Định dạng: dòng đầu "CHẶNG N · {dạng đề chính}" (vd "Chặng 14 · Đọc True/False/Not Given"), dòng cuối "Định dạng · x/10 bước". Bấm giữa dải → mở **danh sách chặng** ngay dưới dải (không nổi): nhóm theo Mốc, mỗi dòng "Chặng N · chủ đề" + "tầng · trọng tâm" (Nền tảng: ngữ pháp của chặng; Định dạng: dạng đề chính) · x/10; bấm để chọn.
3. **Chỉ hiện các bước của chặng đang chọn** (mặc định chặng hiện tại). Mỗi bước = việc của 1 ngày. 10 nút tròn 3D (76×68, bóng đáy 8px, màu tầng) xếp lượn ±44/72px quanh giữa; không có chữ dưới nút. Bước 9 "Ôn tập" (màu `amber`, icon lặp), bước 10 "Kiểm tra chặng" (cúp to).
4. **Bước hiện tại:** nút to hơn + vòng đoạn x/y mục quanh nút + bóng chữ nhún nhảy "TIẾP TỤC / BẮT ĐẦU · x/y mục".
5. **Cuối chặng:** vạch chia "Chặng N+1 · chủ đề" + nút "Xem chặng N+1" (tương lai: "Xem trước", khoá) + "Dạng danh sách". Chặng cuối mốc: trước vạch chia có vạch "Mốc m · Band x" + nút cúp **Kiểm tra mốc** (mục Kiểm tra mốc).

- Tầng → màu: Tiền IELTS `skill-l` · Nền tảng `primary` · Định dạng `skill-r` · Chính xác `exam` (không dùng đỏ `skill-s`: trông như lỗi). Chặng chưa mở: dải `muted`.
- Mở trang → tự cuộn tới Bước hiện tại. Chặng quá khứ: mọi bước ✓, bấm xem/làm lại. Chặng tương lai: mọi bước khoá (xem trước).
- Theo Duolingo: Mốc ≈ Section, Chặng ≈ Unit, Bước ≈ level, Mục ≈ lesson. 1 Chặng = 1 chủ đề = 10 Bước: 8 bước học + Ôn tập + Kiểm tra chặng. **36 chặng = 360 ngày + 4 ngày Kiểm tra mốc = 364 ngày** (2026-11-23, thay 46 chặng); Mốc 1–4 sau chặng 14, 26, 31, 36. Tầng: 1–4 Tiền IELTS · 5–14 Nền tảng · 15–26 Định dạng · 27–36 Chính xác. Nội dung từng ngày: [curriculum.json](../../../content/road/curriculum.json), bản đọc [road-7-0-by-day.md](road-7-0-by-day.md).
- Mỗi Bước (= 1 ngày) có **≤ 3 mục, tổng ~45 phút (40–50)**. Mục đầu tiên là **việc bắt buộc** của ngày (nhãn "Bắt buộc"); mục còn lại là bổ sung. Xong mục bắt buộc là đạt chuỗi ngày và mở Bước sau; mục bổ sung không khoá Bước sau (owner 2026-11-23: "mở app là biết hôm nay làm gì", thay luật "xong hết mục mới mở").
- Nội dung từng tầng: mục **Nội dung theo tầng** bên dưới (theo [nghiên cứu 0 → 7.0](research/ielts-0-to-7-roadmaps.md), owner 2026-11-20).
- Người mới chưa làm F2: Bước 1 có thêm mục "Kiểm tra đầu vào" (gợi ý đầu tiên) + nút "Bỏ qua kiểm tra đầu vào".
- Không dùng emoji: lửa, cúp là icon.

## Nội dung theo tầng

Bản 2026-11-23 (thay bảng 46 chặng). Mỗi ô "Bước học" = mẫu 1 ngày: **mục bắt buộc** · bổ sung · bổ sung (phút). Sinh bằng `node content/road/build.mjs`, kiểm bằng `node content/road/validate.mjs`.

| Tầng | Chặng · ngày | Bước học (8 ngày/chặng) | Ôn tập (bước 9) | Kiểm tra chặng (bước 10) | Không có |
| --- | --- | --- | --- | --- | --- |
| Tiền IELTS | 1–4 · ngày 1–40 | **Phát âm F8** chặng 0–3, mỗi ngày 1 bước (12) · ngữ pháp A1–A2, 1 bài (20) · 1 nhóm từ mới + ôn (12). Bước 8: nghe/đọc dễ thay ngữ pháp | **ôn từ cả chặng** · ôn ngữ pháp · chép chính tả A1 | **kiểm tra nền tảng** · Nói P1 ngắn | dạng đề IELTS, chấm band |
| Nền tảng | 5–14 · ngày 41–140 | 4 ngày **ngữ pháp** (20) + Phát âm F8 chặng 4–7 (12; hết F8 → Shadowing) · 2 ngày **Viết câu** (5–9) / **Viết đoạn** (10–14) + chép chính tả · 1 ngày **nghe theo cấp** + Nói P1 · 1 ngày **đọc theo cấp** + Nói P1; mọi ngày 2 nhóm từ mới + ôn (15) | **ôn ngữ pháp** · ôn từ cả chặng · Shadowing | **kiểm tra nền tảng** · ôn từ | Viết Task 1/2 đủ bài, passage/section dạng đề |
| Định dạng | 15–26 · ngày 141–260 | ngày 1 **bài học dạng đề chính** · 4 ngày **luyện dạng đó** · 1 ngày luyện kỹ năng kia · **Viết Task 1** · **Viết Task 2** (40) · Nói P1–3 3 lần · ngữ pháp 2 lần · chép chính tả/Shadowing; mọi ngày 2 nhóm từ (ngày Task 2: 1 nhóm) | **luyện trộn dạng đã học** · ôn từ · nhật ký lỗi | **kiểm tra chặng** trộn dạng đã học · ôn từ | đề tính giờ đủ 4 kỹ năng |
| Chính xác | 27–36 · ngày 261–360 | 2 ngày **Viết Task 2** (40) · 1 ngày **Viết Task 1** · 2 ngày **passage tính giờ** · 2 ngày **section tính giờ** · 1 ngày **Nói P2–3** + nâng cấp diễn đạt · nhật ký lỗi; mọi ngày 1–2 nhóm từ | **nhật ký lỗi** · ôn từ · viết lại bài cũ | **kiểm tra chặng** (chặng lẻ: 1 passage + 2 section; chặng chẵn: Viết Task 2) | |

- **Ngữ pháp Nền tảng** (chặng 5 → 14, mỗi chặng 4 bài): từ loại + vị trí · thì đơn · thì tiếp diễn · thì hoàn thành · so sánh + từ hạn định · liên từ + câu ghép · mệnh đề quan hệ + dạng động từ · bị động · câu điều kiện + động từ khuyết thiếu · câu phức. Tiền IELTS học hết 28 bài A1–A2 (to be → so sánh).
- **Dạng đề chính Định dạng** (chặng 15 → 26): Nghe điền ghi chú/phiếu · Đọc True/False/Not Given · Nghe chọn đáp án · Đọc chọn tiêu đề đoạn · Nghe bản đồ/sơ đồ · Đọc hoàn thành câu/tóm tắt · Nghe nối thông tin · Đọc chọn đáp án · Nghe hoàn thành câu/bảng · Đọc Yes/No/Not Given · Đọc tìm đoạn có thông tin · Đọc bảng/sơ đồ/trả lời ngắn. Bỏ 2 chặng trộn riêng: Ôn tập và Kiểm tra mỗi chặng đã trộn dạng đã học; gộp 4 dạng nhỏ thành 2 chặng.
- Viết Task 1/Task 2 ở Định dạng xoay vòng dạng biểu đồ và dạng bài luận theo Mastery ([F7](F7-mastery.md)).
- **Từ vựng**: ngày học có mục nhóm từ mới; trong mục có phần ôn nhóm đã học 1, 3, 7, 16 ngày trước (hộp Leitner). Nhóm chọn theo cấp (A2 → C1), ưu tiên chủ đề của chặng và từ có trong AWL/đề thật; từ gốc học trước từ phái sinh (vd. `able` trước `unable`).
- **Kiểm tra mốc** = nút cúp sau bước 10 của chặng 14, 26, 31, 36: 1 ngày thi thử đủ 4 kỹ năng (2 giờ 45, không theo luật 45 phút).

## Kiểm tra mốc (cúp sau chặng 14, 26, 31, 36)

- Đạt khi đủ cả 3: band tổng ≥ đích · mỗi kỹ năng ≥ đích − 0.5 · số từ đã thuộc (thẻ FSRS ở trạng thái Review) ≥ mức dưới.

| Mốc | Đích | Ngày | Từ đường học đã dạy | Từ đã thuộc (cần) |
| --- | --- | --- | --- | --- |
| 1 | 5.0 | 141 | 1.172 | 900 |
| 2 | 6.0 | 262 | 1.903 | 1.500 |
| 3 | 6.5 | 313 | 2.013 | 1.600 |
| 4 | 7.0 | 364 | 2.121 | 1.700 |

- Số từ (2026-11-23, thay 2.500/4.000/5.000/6.000): mức cần = 85% số từ đường học đã dạy tới 10 ngày trước mốc (từ học trong 10 ngày cuối chưa kịp sang trạng thái Review), làm tròn xuống trăm; `milestones` trong [curriculum.json](../../../content/road/curriculum.json) tự tính lại khi sinh lại đường. Nguồn nêu ~2.000 từ khi rời nền tảng và 5.000–6.000 cho 6.5 là **tính cả ~1.300 từ A1 cơ bản và từ chức năng** (be, do, giới từ…), loại không có nhóm/thẻ trong app: 1.480 + 1.300 ≈ 2.800 và 3.835 + 1.300 ≈ 5.100, khớp nguồn.
- 2026-12-06 (Q36): Nghe và Nói mỗi kỹ năng ≥ 25% tổng phút (trước đó ~13%) nên từ mới giảm từ ~3.800 xuống ~2.100 từ trên đường (số trong bảng trên đã tính lại). Từ còn lại học ở tab Từ vựng; muốn tăng từ mới thì tăng phút/ngày, đừng cắt Nghe/Nói (kiểm bằng `node content/road/validate.mjs`).
- 45 phút/ngày chỉ đủ 1–2 nhóm từ mới/ngày, nên (trước Q36) đường học dạy ~3.800 trong 7.559 từ có nhóm (ưu tiên nhóm lõi plan-v2, gốc từ, từ nối, cụm động từ, từ AWL/đề thật). Nhóm còn lại vẫn học được ở tab Từ vựng.
- Màn kết quả: từng điều kiện ✓/✗. Chưa đạt → chèn 1 **chặng Ôn luyện** (10 bước) dồn vào điều kiện thiếu (thiếu từ → thêm từ mới + ôn; kỹ năng thấp → việc của kỹ năng đó), rồi kiểm tra lại. Chưa đạt lần 2 → gợi ý "Tăng phút/ngày, hạ mục tiêu hoặc dời ngày thi".
- Trên đường: cúp = nút thứ 11 của chặng cuối mốc, màu `exam`, sáng khi xong 10 bước; thẻ cúp liệt kê 3 điều kiện + số từ đã thuộc hiện tại.
- Kết quả: `/ielts/plan/milestone/[m]` (trang thường). Đạt: cúp, band tổng/đích, 3 điều kiện ✓, thẻ "Đã mở Mốc m+1" + "Vào Chặng N"; về đường có thẻ "Đạt Mốc m" trên dải (đóng được) + toast. Chưa đạt: điều kiện thiếu ghi số còn thiếu (vd "Viết 4.0 · cần 4.5", "thiếu 80 từ"), thẻ "Đã chèn Chặng Ôn luyện" + việc dồn vào + "Bắt đầu Chặng Ôn luyện".
- **Chặng Ôn luyện** trên đường: chèn ngay sau chặng cuối mốc; dải màu `amber` sọc chéo "Chặng Ôn luyện · Mốc m", dòng cuối "Thiếu: {điều kiện} · x/10 bước"; bước "Ôn luyện · Bước N"; bước 10 "Kiểm tra lại mốc m". Thanh trên "Mốc m · Ôn luyện". Cúp mốc cũ: xám, viền cam đứt, chữ "Làm lại sau Ôn luyện", bấm → toast.

## Trạng thái nút Bước

| Trạng thái | Khi nào | Hiển thị | Bấm |
| --- | --- | --- | --- |
| Đã xong | xong hết mục | màu `primary`, ✓ | mở thẻ bước (làm lại được) |
| Hiện tại | bước đầu tiên chưa xong hết | to hơn, vòng nhấp nháy, nhãn "Bắt đầu" (đã làm ≥ 1 mục: "Tiếp tục"), vòng đoạn x/y | mở thẻ bước |
| Khoá | sau bước hiện tại | xám, ổ khoá | rung + toast "Xong Bước N để mở · còn k mục" |
| Cúp mốc | sau chặng cuối mốc | nút 52 | toast "Kiểm tra mốc m mở sau chặng N" |

## Chi tiết bước (bấm nút hoặc thẻ Bước)

- ≥ 1024: hiện ở **cột phải** (đầu cột, không pop-up); mặc định là Bước hiện tại; bước đang xem có viền `primary` trên đường; xem bước khác có nút "‹ Về Bước N".
- < 1024: ô chi tiết hiện **ngay dưới nút** (kiểu Duolingo): thẻ viền màu tầng, mũi nhọn chỉ lên nút, phủ lên các nút bên dưới. Đóng: ✕, bấm ra ngoài, Esc (focus về nút).
- Đầu: "Chặng c · tầng" · "Bước N" (hoặc "Kiểm tra chặng").
- Thanh đoạn x/y + "x/y mục · xong hết để mở Bước N+1" (đã xong: "✓ Đã xong y/y mục").
- Bước hiện tại thêm dòng mục tiêu ngày: "Xong 1 mục bất kỳ là đạt hôm nay" / "✓ Hôm nay đã đạt · n ngày liên tiếp".
- Danh sách mục: icon kỹ năng · tên · phút · dạng đề/chi tiết · nút. Mục chưa xong đầu tiên: nhãn "Gợi ý" + nút chính "Bắt đầu"; mục chưa xong khác: "Bắt đầu" viền; mục xong: ✓ + "Làm lại".
- "Bắt đầu" → link sâu (bảng dưới) kèm `?from=road`.

## Link sâu (`resolveRoadTarget`, ở core, chạy lúc trả `/road`)

| Việc | Đi tới |
| --- | --- |
| `vocab_new`, `collocation` | `/ielts/vocab/review?kind=new` |
| `vocab_review` | `/ielts/vocab/review?kind=review`; không có từ tới hạn → `?kind=new` |
| `grammar` | bài ngữ pháp đầu tiên chưa xong theo thứ tự cấp độ → `/ielts/grammar/[topic]/[lesson]/practice` |
| `grammar_check` | `/ielts/grammar/check/run` |
| `dictation` | bài chính tả đầu tiên chưa làm ở cấp độ người học → `/ielts/dictation/[id]` |
| `reading`, `listening`, `weekly_check` | bài đã chọn (`content_ref`, `content_parts`) như `taskHref` hiện tại |
| `milestone_check` | `/ielts/exam` (Chế độ thi) → kết quả `/ielts/plan/milestone/[m]` |
| Diagnostic | `/ielts/diagnostic` |
| `pronunciation` | bước F8 tiếp theo → `/ielts/pronunciation/step/[id]` |
| `writing_sentence`, `writing_paragraph` | `/ielts/writing/short?mode=sentence\|paragraph` ([S4 F9](../sprint-4/F9-short-writing.md)) |
| `listening_graded`, `reading_graded` (Nghe/Đọc theo cấp) | bài theo cấp chưa làm ở CEFR người học → `/ielts/graded/[listening\|reading]/[id]` (bài + câu hỏi hiểu ý, kết quả "Đúng x/5") |
| `question_type_lesson` (Định dạng bước 1) | bài học dạng đề chính của chặng (luật + mẹo + 5 câu thử) → `/ielts/lessons/[mã]` (S6 F5) |
| `foundation_check` (Kiểm tra chặng Tiền IELTS/Nền tảng, CN Kiểm tra tuần nền tảng) | `/ielts/plan/check` (4 phần: từ, ngữ pháp, chính tả, nghe/đọc theo cấp; kết quả % + điểm từng phần, từ sai vào Ôn từ ngày mai) |
| Việc chưa có màn (Viết, Nói, …) | đã được thay khi sinh tuần (F6); còn sót → như `vocab_new` |

- Hết bài phù hợp → link danh sách tương ứng (không để nút chết).

## Quay về đường

- Mọi màn làm bài nhận `from=road`: nút thoát thành "‹ Lộ trình" (hiện chữ cả trên điện thoại), nút cuối "Về Lộ trình", cùng trỏ `/ielts/plan`. Thoát giữa chừng: không tính xong.
- Màn kết quả thêm: "Bước N · x/y mục" (xong bước: cúp + "Xong Bước N · mở Bước N+1"); mục đầu tiên trong ngày: "Đạt mục tiêu hôm nay · n ngày liên tiếp".
- Về tới đường: vòng đoạn của bước nảy lên. Toast: xong bước → "Xong Bước N · Đã mở Bước N+1" (nút mới phóng ra sau 1,1 giây); mục đầu trong ngày → "Đạt mục tiêu hôm nay"; khác → "Xong: {mục} · Bước N · x/y mục". `prefers-reduced-motion` → không hiệu ứng, vẫn có toast.

## API

- `GET /api/v1/ielts/road` → `{ header{ band, target, milestone, unit, units, streak, todayDone }, units[{ index, tier, state, stepsDone }], current{ index, steps[{ no, check, state, items[{ id, kind, skill, title, minutes, questionType, done, href }] }] }, milestones[{ m, band, unit, current }] }`.
- `GET /api/v1/ielts/road/units/:index` → `steps[…]` như trên (lấy khi mở 1 chặng khác; chặng tương lai: mục theo mẫu, chưa có bài cụ thể).
- Bước hiện tại = bước đầu tiên chưa xong hết, tính từ `plan_items.status = done`; không dùng ngày. `todayDone` = số mục xong trong ngày (giờ VN) → chuỗi ngày.
- Bỏ cột `stars` và API skip (không cần nữa).

## Giao diện

- Máy tính ≥ 1024: cột phải 360 (dính, tự cuộn nếu dài), xếp theo thứ tự việc: (1) **Bước** đang xem: "Bước N", thanh x/y, mục tiêu ngày, mục mỗi dòng 1 hàng (gợi ý = nền + vạch trái); (2) **Hôm nay**: chuỗi ngày + 7 chấm 7 ngày gần nhất; (3) **Mục tiêu**: band dự đoán → 7.0, 4 kỹ năng 2×2, Mốc 1 (chặng c/tổng + thanh). Dải chặng rộng 90% cột giữa (< 768: 100%). < 1024 không có cột phải. 390/768/1440 × sáng/tối, không cuộn ngang.
- Nút ≥ 60px (bước hiện tại 76px), vùng bấm ≥ 44px. Màu theo token `skill-*`, `primary`, `muted` ([design-system](../design-system.md)).
- Mỗi nút có `aria-label` "Bước 24: 4 mục · bước hiện tại, 2/4 mục, bấm để chọn mục".
- Chữ ở `lib/i18n-s5/plan.ts` (VI + EN).

## Không làm

- Mở bước sau khi chưa xong bước hiện tại (vẫn học tự do được qua các tab khác), sao, nhân vật/hoạt hình phức tạp, âm thanh.

## Đã code (2026-11-19)

- Đường sinh bằng code từ mẫu (`packages/core/src/road/curriculum.ts`); DB chỉ lưu tiến độ: bảng `road_item_progress` + `ielts_profiles.road_start_unit`. Chặng bắt đầu theo tầng của band: Tiền IELTS 1 · Nền tảng 3 · Định dạng 13 · Chính xác 29; chặng trước đó coi là đã xong.
- Chuỗi ngày tính từ `done_at` của mục đã xong (giờ người học). Kiểm tra đầu vào (`diag`) không tính vào chuỗi ngày.
- API thêm `POST /ielts/road/items/:key/done` (màn kết quả gọi) và `POST /ielts/road/skip-diagnostic`; `GET /ielts/road` trả thêm `header.last7`, `header.weekday`, `header.bands`, `header.targets`, `diagnostic`.
- Ảnh chụp bản code: `docs/reviews/2026-11-19-road-f11/`; test trình duyệt: `tools/road-e2e.mjs`.

## Mockup Hôm nay + Lộ trình (2026-11-28, Q10)

`/road` thành màn **Hôm nay** (1 ngày, ≤ 3 mục, 1 nút lớn) và **Lộ trình** (52 tuần, bấm mở ngày, ngày sau khoá), thay bản đồ chặng; chi tiết và trạng thái: [road.md](../design/screens/road.md#hôm-nay--lộ-trình-070-q10-2026-11-28--thay-màn-bản-đồ-ở-ielts-plan).

## Cần sửa code (2026-11-23, theo lộ trình từng ngày)

- `curriculum.ts` đọc [curriculum.json](../../../content/road/curriculum.json) thay cho mẫu `PATTERNS`: 36 chặng (`UNITS`), `TIER_FIRST_UNIT` 1/5/15/27, `MILESTONE_UNITS` 14/26/31/36, `UNIT_TOPICS` theo `units[].topic`; khoá item vẫn `u{chặng}s{bước}i{mục}`.
- Mở Bước sau khi xong mục `required`; chuỗi ngày tính theo mục `required` (mục Mục tiêu).
- Việc mới cần màn/link sâu: `shadowing`, `speaking_p1`, `speaking`, `writing_task1`, `writing_task2`, `writing_rewrite`, `mistake_log`, `milestone_check` (bước 11). `vocab_new` mở phiên ôn `review` trước rồi học nhóm mới `ref`; `vocab_review` ôn đúng các nhóm trong `ref`.
- `ref` có namespace (bảng trong [sources.mjs](../../../content/road/sources.mjs) `checkRef`); `resolveRoadTarget` đổi ref → link: `grammar:` không có `#bài` = bài đầu tiên chưa xong của chủ điểm, `graded:`/`qtype:` = chọn bài chưa làm ở mức/dạng đó.

## Cần sửa code (2026-11-20, theo mục Nội dung theo tầng)

- `curriculum.ts`: bỏ Viết Task 2 và passage/section dạng đề ở chặng 1–12; thêm việc `pronunciation`, `writing_sentence`, `writing_paragraph`, `listening_graded`, `reading_graded`, `foundation_check`, `question_type_lesson`; ngữ pháp và dạng đề chính theo thứ tự trên. Mẫu bước theo mockup [road.js](../design/demo/js/screens/road.js) (`TPL`).
- Kiểm tra mốc: 3 điều kiện + chặng Ôn luyện + màn kết quả `/ielts/plan/milestone/[m]`.
- `/ielts/plan/week`: chia theo ngày theo mẫu tuần F6.
- Mockup: [s5-plan-stats.md · Đường học theo tầng](../design/screens/s5-plan-stats.md#đường-học-theo-tầng-s5-tiers-2026-11-20).
