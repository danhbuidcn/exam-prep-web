# Màn hình — S3 · Từ vựng (nhóm từ + giải thích nghĩa)

Thuộc: [README mockup chung](../README.md). Code: [s3-vocab.js](../demo/js/screens/s3-vocab.js) · [s3-vocab.css](../demo/css/s3-vocab.css). Spec: [F9](../../sprint-3/F9-word-groups.md), [F1](../../sprint-3/F1-vocab-page.md), [F2](../../sprint-3/F2-my-words.md), [F3](../../sprint-3/F3-srs-session.md). Nghiên cứu: [vocab-reel](../../sprint-3/research/vocab-reel.md), [ảnh gốc -pend-](../../sprint-3/research/root-pend-example.png).

Yêu cầu của owner (2026-11-18): giải thích **vì sao** từ có nghĩa đó (không chỉ "từ : nghĩa") và học theo **nhóm** để dễ nhớ. Nhóm theo gốc từ là kiểu chính; mẫu đầu tiên là -pend-/-pens-.

Mở demo: `docs/specs/design/demo/index.html#/ielts/vocab`. Thêm `?d=mobile|tablet|desktop&t=light|dark`. Ảnh chụp: [screenshots](../screenshots/), tên `s3-vocab-<số>-<tên>-<máy>-<màu>.png` (3 máy × sáng/tối, số trong bảng dưới).

## Quy ước màu của mục từ

| Màu | Nghĩa | Token |
| --- | --- | --- |
| Cam đậm | **Gốc** của từ (pend, pens) | `warning` |
| Xanh dương | Tiền tố, hậu tố (sus-, ex-, -ion, -ive) | `skill-l` |
| Đỏ đậm | Từ khoá trong câu ví dụ | `destructive` |
| Viền xanh lá | Ví dụ đúng, đáp án đúng | `success` |
| Nền vàng | "Ghi nhớ" cuối thẻ | `hl-yellow` |
| ✗ đỏ gạch ngang / ✓ xanh | Lỗi hay gặp: sai / đúng | `destructive` / `success` |

## Route

| Route | Màn |
| --- | --- |
| `/ielts/vocab?tab=groups\|roots\|review\|mine\|lib` | Trang Từ vựng, 5 tab (mặc định Nhóm từ; **Gốc từ** là tab riêng, 2026-12-07). `?type=topic\|family\|collocation\|synonym`, `?lv=A2\|B1\|B2` lọc nhóm |
| `/ielts/vocab/root/pend` | Tổng quan gốc -pend-/-pens- |
| `/ielts/vocab/group/<id>?step=…` | Phiên học nhóm (màn làm bài). `step` = hook · passage · card (+`i`) · contrast · match · fill · coll · form · listen · recall · write · done |
| `/ielts/vocab/word/<từ>` | Mục từ đầy đủ (từ Thư viện hoặc bảng gốc) |
| `/ielts/vocab/review?kind=review` | Ôn bằng câu ngữ cảnh. `kind=new` = vào phiên học nhóm tiếp theo |

Từ Đường học: `…/review?kind=new|review&from=road&node=…` → phiên của màn này; nút "Về Lộ trình" / "‹ Lộ trình" dùng `data-act="r:finish"` / `r:exit` của Đường học, nên xong quay về đường và giữ kịch bản (`s`, `rm`).

## Màn

| # | Màn | Link | Có gì |
| --- | --- | --- | --- |
| 1 | Nhóm từ | `#/ielts/vocab` | Bố cục 2 cột như Lộ trình (máy tính ≥ 1024: cột phải 300px; hẹp hơn: ẩn cột phải). Khối **Hôm nay** (đầu xanh, 0/2 việc): 1. Ôn 12 từ (nút chính) → 2. Học nhóm mới; ôn xong thì nút chính chuyển sang việc 2. 4 tab, lọc loại nhóm (viên nhẹ; bỏ lọc cấp vì đã chia theo cấp). Thẻ gốc ngang **-pend-** (tiến độ, Xem gốc). Chỉ nhóm có nội dung, chia theo cấp; nhóm kế tiếp viền xanh + "Tiếp theo". Nhóm chưa có nội dung + gốc -dict- gom vào **Sắp có · N nhóm** (thu gọn, `?soon=1` mở sẵn). Cột phải: Lịch ôn · Tiến độ · Từ của tôi |
| 2 | Tab Gốc từ | `#/ielts/vocab?tab=roots` | Chỉ thẻ gốc + nhóm kiểu gốc; gốc Sắp có trong mục thu gọn |
| 3 | Tổng quan gốc | `#/ielts/vocab/root/pend` | **-pend-** to ở giữa (-pens- nhỏ, nghĩa "treo · cân · trả"), chú giải màu, bảng 14 từ 2 cột như ảnh mẫu (bấm từ → mục từ), 2 nhóm học, bảng tiền tố/hậu tố, ghi chú nguồn nghĩa gốc |
| 4 | Mở đầu nhóm | `#/ielts/vocab/group/pend-hang?step=hook` | Loại · cấp · số từ, tên nhóm, **câu hỏi mở đầu**, **sơ đồ nhóm** (mỗi kiểu một cách vẽ, xem dưới), 1 câu lý do gom, "+N từ, ~N phút" |
| 5 | Đọc đoạn văn | `…?step=passage` | Đoạn văn có từ nhóm tô đậm; bấm từ → mục từ thu gọn trong hộp thoại; Nghe cả đoạn; Xem bản dịch |
| 6 | Thẻ từ | `#/ielts/vocab/group/pend-hang?step=card&i=3` | Từ tô màu gốc/tiền tố, loại từ, CEFR, ★ Cốt lõi (hoặc "Nhận ra khi đọc"), nghe UK/US + IPA; **Cấu tạo và vì sao ra nghĩa này** (các mảnh ghép + câu giải thích); Nghĩa EN + VI + mẫu câu; Nhớ nhanh + Cảnh; Ví dụ có dịch (từ khoá đỏ); Không chỉ … mà còn …; Họ từ (chuỗi, bấm được); Collocation; So sánh; Lỗi hay gặp; Mẹo IELTS; **Ghi nhớ** nền vàng. Từ có phần chỉ là mẹo nhớ ghi rõ "Mẹo nhớ: … không chắc là từ nguyên" |
| 7 | Thẻ từ (mẹo nhớ) | `#/ielts/vocab/group/pend-weigh?step=card&i=2` | Ví dụ expenditure: có dòng "Mẹo nhớ" |
| 8 | Phân biệt | `…/pend-weigh?step=contrast` | Bảng ngắn: từ · khi nào dùng · ví dụ (nhóm gốc, chủ đề, họ từ, collocation, đồng nghĩa đều có) |
| 9–11 | Luyện nối · điền · nghe | `…?step=match` · `fill` · `listen` | **Nối** từ ↔ nghĩa EN (bấm từ rồi bấm nghĩa); **Điền** từ vào câu; **Chọn câu đúng** (collocation); **Đổi dạng / đoán nghĩa từ cấu tạo**; **Nghe → gõ**. Sai: đỏ + giải thích + mục từ thu gọn; "Tiếp" khoá đến khi trả lời |
| – | Câu hỏi đầu | `…?step=recall` | Quay lại câu hỏi mở đầu thành 1 câu trắc nghiệm |
| 12 | Dùng từ | `#/ielts/vocab/group/topic-waste?step=write&r=ok` | Viết 1 câu có ≥ 2 từ của nhóm, AI chấm (mô phỏng: đếm từ dùng đúng); "Bỏ qua" khi không có AI |
| 13 | Xong nhóm | `…?step=done` | +25 XP, từ mới · chính xác lần đầu · thẻ vào ôn tập (2 thẻ/từ), danh sách từ, Về Từ vựng · Học nhóm tiếp theo (từ Đường học: Về Lộ trình) |
| 14–17 | Sơ đồ nhóm theo kiểu | `…/topic-waste` · `family-pollute` · `coll-make-take-pay` · `syn-increase` `?step=hook` | **Gốc**: gốc to + lưới từ tô màu. **Chủ đề**: tên chủ đề ở giữa + 3 cụm (cái bị bỏ đi · việc làm · hậu quả). **Họ từ**: từ gốc + 4 nhánh có đuôi (-ion, -ed, -ant, -er) và nghĩa đuôi. **Collocation**: 3 cột make / take / pay. **Đồng nghĩa**: thang mức độ grow → increase / rise → soar → surge |
| 18 | Ôn tập | `#/ielts/vocab?tab=review` | 12 từ đến hạn (7 Nhận diện · 5 Vận dụng), lịch đến hạn, minh hoạ cách ôn mới |
| 19–20 | Ôn bằng câu ngữ cảnh | `#/ielts/vocab/review?kind=review&i=0&r=bad` · `i=1` | **Nhận diện**: câu có từ in đậm → chọn nghĩa. **Vận dụng**: câu khuyết từ + gợi ý nghĩa EN. Sau mỗi câu: kết quả + "Lần ôn tới" + mục từ thu gọn. 6 thẻ → màn kết quả |
| 21 | Từ của tôi | `#/ielts/vocab?tab=mine` | Đếm, lọc nguồn, dòng từ (nghĩa / "Thiếu nghĩa", nguồn, lần ôn, Sửa, Xoá); Thêm từ (hộp thoại); Xoá hỏi lại báo mất tiến độ |
| 22 | Thư viện | `#/ielts/vocab?tab=lib` | Ô tìm (gõ lọc ngay), lọc cấp, danh sách mục từ (gốc tô màu), "Xem thêm" |
| 23 | Mục từ đầy đủ | `#/ielts/vocab/word/suspend` | Thẻ từ đầy đủ + "Thuộc nhóm … · Học nhóm" |
| 24–26 | Đang tải · Lỗi tải · Từ của tôi rỗng | `?state=loading` · `?state=error` · `?tab=mine&state=empty` | Đủ 3 trạng thái dùng chung |

## Dữ liệu mẫu

- 38 mục từ do Claude tự viết (học liệu theo văn phong learner's dictionary, không chép Oxford/Cambridge); một phần lấy từ lô thử 10 nhóm (waste, rubbish, dump, recycling, pollutant, atmosphere, pollute).
- 6 nhóm chơi được: gốc -pend- (2 nhóm, 14 từ), chủ đề, họ từ, collocation, đồng nghĩa. 8 nhóm khác chỉ hiện trên bản đồ.
- Nghĩa gốc -pend-/-pens-: Latin *pendere* (treo, cân), *pensare* (cân nhắc). Mỗi từ tách thành mảnh gốc / tiền tố / hậu tố kèm nghĩa từng mảnh; riêng `pendulum` (-ulum) và `expenditure` (-iture) ghi rõ chỉ là mẹo nhớ.

## Còn lại (chưa làm trong màn này)

- Tab Bộ từ, Collocations, Phrasal verbs, Ý tưởng của [F1](../../sprint-3/F1-vocab-page.md) và Thêm từ nhiều tab (danh sách, tải file) của [F2](../../sprint-3/F2-my-words.md): chưa có trong demo chung (demo cũ xem lịch sử git).
- Phiên ôn mới chỉ có Nhận diện + Vận dụng bằng trắc nghiệm; Thẻ lật, Gõ từ, Đặt câu của [F3](../../sprint-3/F3-srs-session.md) chưa vẽ lại.
- Bản EN của chữ trên màn: chưa thêm vào `DATA.EN`.
- Nhãn nút trên Đường học vẫn là "Học 10 từ mới" (nằm trong `road.js`): đổi thành "Học nhóm từ" khi nối thật.

## Bản chạy thật (đợt mockup-real, 2026-11-23)

Trang chính, học nhóm, ôn và thư viện chạy trên dữ liệu thật `demo/data/vocab.js` (165 nhóm: A2 55 · B1 106 · B2 4; 1277 mục từ) và bộ máy `A.engine` (tiến độ, XP, ôn lặp lại). Nhóm mẫu cũ (`/group/pend-hang`, `/root/pend`, tab "Từ của tôi") vẫn còn để xem.

| Route | Việc |
| --- | --- |
| `#/ielts/vocab` | Hôm nay (ôn + nhóm kế tiếp) · tab Nhóm từ (lọc cấp, loại) · Ôn tập (5 hộp) · Thư viện (tìm toàn bộ mục từ) |
| `#/ielts/vocab/g/<slug>?step=…` | Học 1 nhóm: mở đầu → đoạn văn → thẻ từ → phân biệt → điền / chọn câu / dạng từ / nhớ lại / nghe gõ → xong |
| `#/ielts/vocab/review?kind=review` | Ôn bằng câu ngữ cảnh theo `srs.due` (tối đa 12 thẻ), đúng → hộp cao hơn, sai → hộp 1 |
| `#/ielts/vocab/review?kind=new` | Chuyển tới nhóm chưa học đầu tiên (Đường học dùng) |
| `#/ielts/vocab/w/<lemma:pos>` | Mục từ đầy đủ + hộp ôn hiện tại |

- Xong nhóm: +25 XP một lần (`progress.done('vocab_group')`); từ đúng vào hộp 2 (ôn sau 1 ngày), từ sai ở hộp 1 (ôn ngay). Học lại không cộng XP lần 2.
- Ôn xong: `progress.done('vocab_review')`, XP = 5 + 2 × số thẻ (tối đa 25). Không có từ tới hạn → màn rỗng + nút về Lộ trình (mục vẫn tính xong).
- Từ Đường học (`?from=road&node=`): nút cuối là `r:finish`.
- Luồng kiểm bằng trình duyệt: [demo-flow-vocab.mjs](../../../../tools/demo-flow-vocab.mjs); ảnh `screenshots/flow-vocab-*`.

<!-- screens:begin (generated by tools/mockup-screens-doc.mjs) -->

## Danh sách route (khớp `EP.screens`)

| Route | Mô tả | Module |
| --- | --- | --- |
| `#/ielts/vocab` | 1 · Nhóm từ (165 nhóm thật) | s3-vocab |
| `#/ielts/vocab?tab=roots` | 2 · Tab Gốc từ | s3-vocab |
| `#/ielts/vocab/g/a2-family-wedding-and-marriage?step=hook` | 3 · Mở đầu nhóm | s3-vocab |
| `#/ielts/vocab/g/a2-family-wedding-and-marriage?step=passage` | 4 · Đọc đoạn văn | s3-vocab |
| `#/ielts/vocab/g/a2-family-wedding-and-marriage?step=card&i=0` | 5 · Thẻ từ đầu tiên | s3-vocab |
| `#/ielts/vocab/g/a2-family-wedding-and-marriage?step=contrast` | 6 · Phân biệt | s3-vocab |
| `#/ielts/vocab/g/a2-family-wedding-and-marriage?step=fill` | 7 · Luyện: điền từ | s3-vocab |
| `#/ielts/vocab/g/a2-family-wedding-and-marriage?step=listen` | 8 · Luyện: nghe và gõ | s3-vocab |
| `#/ielts/vocab/g/a2-family-wedding-and-marriage?step=done` | 9 · Xong nhóm | s3-vocab |
| `#/ielts/vocab?tab=review` | 10 · Ôn tập (lịch hộp) | s3-vocab |
| `#/ielts/vocab/review?kind=review` | 11 · Ôn từ (phiên) | s3-vocab |
| `#/ielts/vocab?tab=mine` | 12 · Từ của tôi | s3-vocab |
| `#/ielts/vocab?tab=lib` | 13 · Thư viện (1277 mục từ) | s3-vocab |
| `#/ielts/vocab/w/wedding%3Anoun` | 14 · Mục từ đầy đủ | s3-vocab |
| `#/ielts/vocab?state=loading` | 15 · Đang tải | s3-vocab |
| `#/ielts/vocab?state=error` | 16 · Lỗi tải | s3-vocab |
| `#/ielts/vocab?tab=mine&state=empty` | 17 · Từ của tôi rỗng | s3-vocab |
| `#/ielts/vocab/group/pend-hang?step=hook` | 18 · Nhóm gốc -pend- (mẫu cũ) | s3-vocab |
| `#/ielts/vocab/root/pend` | 19 · Tổng quan gốc -pend- | s3-vocab |

<!-- screens:end -->

## Quay lại trong phiên học (Q30b)

Mockup đã có nút **Quay lại** ở chân mỗi bước (`foot`/`rFoot`). Bản code (`GroupSession`) khớp và thêm: nút ← ở thanh trên (Alt+←), thanh tiến độ chia đoạn bấm được tới bước đã qua, thông báo "Đã sang bước N · Quay lại" 5 giây sau khi bấm Tiếp. Bước đã làm giữ nguyên đáp án và hiện ở chế độ xem (không trả lời lại; bước nối từ vẫn hiện đã nối xong); XP chỉ tính một lần. Enter chỉ sang bước kế khi đang ở bước mới nhất. Cùng cơ chế dùng cho Ngữ pháp luyện tập và Chính tả (xem `useStepNav`).
