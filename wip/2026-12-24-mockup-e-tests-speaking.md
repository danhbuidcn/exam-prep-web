# Mockup điện thoại — Nhóm E — Đề thi, Thi thử, Bài học dạng đề, Viết/Nói

## Input
Owner (2026-12-24): "cập nhật mock up moble như code thật" · "sửa mock up cho giống UI mobile 100%" · "mock up phải thao tác như giao diện mobile được" · góp ý 5 ảnh · "đọc và kiểm tra. cải thiện UI/ UX" · "chạy song song nhiều worker cho nhanh. chỉ sửa mock up. tôi ok mock up mới sửa giao diện mobile. tắt web, không hỗ trợ web nữa. chỉ tập trung vào mobile"

## Context
- Owner (2026-12-24) đổi cách làm: **chỉ sửa mockup**; owner duyệt mockup xong mới sửa code app. Không đụng `apps/`, `packages/`, `supabase/`. Chỉ tập trung điện thoại (APK) 390×844; khổ 768/1440 trong mockup để nguyên, không cần cập nhật.
- Mockup: `docs/specs/design/demo/` (mở `demo/index.html#/<route>?d=mobile`, `file://`), mô tả `docs/specs/design/screens/*.md`, chụp `tools/mockup-shots.mjs`. Quy định mockup: `docs/decisions.md` dòng 86–87.
- 3 lớp việc cho phần màn của mình, theo thứ tự:
  1. **Giống app hiện tại**: ảnh app thật 390 chụp 2026-12-24 ở `docs/reviews/2026-12-24-mobile/*.png` (22 màn) + danh sách 6 lỗi ở `wip/2026-12-24-mobile-ui-fixes-2.md` mục "Rà lỗi". Màn chưa có ảnh → đọc code `apps/web/src/_pages/...` (chỉ đọc). Không cần chạy web/docker.
  2. **Góp ý owner** (ảnh `docs/reviews/2026-12-24-owner-mobile/1–4.png`, `5-stats.png`; chi tiết `wip/2026-12-24-owner-mobile-feedback.md` mục Context) — làm phần thuộc màn của mình.
  3. **Cải thiện UI/UX** (owner: "đọc và kiểm tra. cải thiện UI/ UX"; tiêu chí ở `wip/2026-12-24-mobile-ux-pass.md` mục Context): sửa luôn trong mockup những chỗ rõ ràng tốt hơn (bớt chữ/khối thừa, nút ≥ 44px, không cuộn ngang, nút nổi không che nút bấm…). Mỗi thay đổi so với app ghi 1 dòng vào bảng của mình để owner duyệt.
- **Thao tác được như app** (owner): mọi nút trong phần màn của mình bấm được, đi đúng màn/kết quả như app; không còn nút chết.
- Chạy song song 5 worker theo nhóm màn. **Chỉ sửa file của nhóm mình** (liệt kê dưới). File chung (`demo/css/base.css`, `demo/js/app.js`, `ui.js`, `icons.js`, `engine.js`, `data.js`, `registry.js`, `index.html`) chỉ nhóm A được sửa; nhóm khác cần đổi chung → ghi `Cần nhóm A:` trong `### MR`, không tự sửa.
- Bảng của nhóm: `docs/reviews/2026-12-24-mockup-mobile/<nhóm>.md` — màn · đổi gì so với app · lý do (giống app / góp ý owner / UX) · ảnh mockup sau sửa (`docs/reviews/2026-12-24-mockup-mobile/<nhóm>/`).
- Không deploy. Cỡ: M.

- File của nhóm: `demo/js/screens/{s2-tests,s4-write-speak,s4-short-writing,speaking-exam}.js` + css cùng tên, `screens/{s2-tests,s4-write-speak,speaking-exam}.md`

Lịch: designer

## Mục: Sửa mockup
Vai: designer

- [x] Đề thi, Thi thử: giống `exam.png`, `mock.png` (Bài học: không thuộc file nhóm E, xem MR)
- [x] Viết/Nói: luồng làm bài → nộp → kết quả chạy hết ở 390, không nút chết
- [x] Bảng [e-tests-speaking.md](../docs/reviews/2026-12-24-mockup-mobile/e-tests-speaking.md) + ảnh

### Kết quả
- Đề thi, Thi thử sửa như app (commit `2e7acdc1`); Viết/Nói đã chạy thử hết luồng, không cần sửa.
- Quyết định tự chọn: giữ chip lọc bộ ở Thi thử; không sửa Viết/Nói vì không có lỗi.
- Còn lại: màn "Bài học" (`#/ielts/lessons`).
- Kinh nghiệm: không có gì mới.
- Đã dọn: không có tiến trình nền; `/tmp/e-shots`, `/tmp/e-flow.mjs`, `/tmp/e-shot.mjs` xoá.

### MR`, không tự sửa.
- Bảng của nhóm: `docs/reviews/2026-12-24-mockup-mobile/<nhóm>.md` — màn · đổi gì so với app · lý do (giống app / góp ý owner / UX) · ảnh mockup sau sửa (`docs/reviews/2026-12-24-mockup-mobile/<nhóm>/`).
- Không deploy. Cỡ: M.

- File của nhóm: `demo/js/screens/{s2-tests,s4-write-speak,s4-short-writing,speaking-exam}.js` + css cùng tên, `screens/{s2-tests,s4-write-speak,speaking-exam}.md`

Lịch: designer

## Mục: Sửa mockup
Vai: designer

### Handoff
- 2026-12-24: hết ngân sách phiên. Đã làm: Đề thi (thẻ Bộ mẫu A/B, mỗi thẻ có nút "Bắt đầu thi"), Đề thi thử (nút "Chế độ thi" full-width, ô tìm kiếm chạy được, "N kết quả") — commit `2e7acdc1`, file `s2-tests.js/.css`. Đã thử luồng Viết (gõ → Nộp bài → Đang chấm → kết quả band) và Nói (Bắt đầu ghi → đang ghi → Dừng) ở 390: chạy, không lỗi.
- Bước tiếp: (1) bấm tiếp Nói: Dừng → kết quả một câu → Hoàn thành → kết quả Nói; nếu có nút chết thì sửa `s4-write-speak.js`. (2) "Bài học" (`#/ielts/lessons`) nằm trong `s6-practice.js` (không phải file nhóm E) → ghi `Cần nhóm khác:` trong `### MR`. (3) chụp ảnh vào `docs/reviews/2026-12-24-mockup-mobile/e-tests-speaking/` (script mẫu: `/tmp/e-shot.mjs`, cần `PW_CORE`), viết bảng `docs/reviews/2026-12-24-mockup-mobile/e-tests-speaking.md`, sửa `docs/specs/design/screens/s2-tests.md` nếu cần. (4) `### MR`, đặt hàng index = `✅ xong`.
- Đổi so với app (cho bảng): Đề thi: bỏ chọn bộ bằng radio + khối tóm tắt, dùng 2 thẻ như app (UX/giống app). Đề thi thử: thêm ô tìm kiếm + nút Chế độ thi full-width (giống app); giữ chip lọc bộ.
- [~] Đề thi, Thi thử, Bài học: giống `exam.png`, `mock.png`, `lessons.png`
- [ ] Viết/Nói: luồng làm bài → nộp → kết quả chấm giả lập; Nói có ghi âm giả lập
- [ ] Cải thiện UX nhóm này; ghi bảng `e-tests-speaking.md` + ảnh

### MR
Title: feat(mockup): group E — tests, mock tests, writing/speaking on mobile

## Summary
- Exam page: 2 sample-set cards with a "Bắt đầu thi" button each (was radio + summary).
- Mock tests: working search box, result count, full-width "Chế độ thi" button.
- Writing and Speaking flows tested end to end at 390px: no dead buttons, no errors.
- Added table and screenshots in `docs/reviews/2026-12-24-mockup-mobile/e-tests-speaking*`.

## Impact
Mockup only (`docs/specs/design/demo/js/screens/s2-tests.*`). No change in `apps/`, `packages/`, `supabase/`.

## Note
Tested with headless Chrome at 390×844: no horizontal scroll, Speaking flow reaches the result page.
Cần nhóm khác: "Bài học" (`#/ielts/lessons`) lives in `s6-practice.js`; make it exam-style like `lessons.png`.
