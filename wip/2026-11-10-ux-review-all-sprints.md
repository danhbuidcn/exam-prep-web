# Review UX mọi sprint (đóng vai người học)

Trạng thái: ✅ xong bước 1–6 (bước 4 bỏ); chờ owner chọn đề xuất. Báo cáo: [2026-11-10-ux-review-report.md](2026-11-10-ux-review-report.md)

## Plan

### Input
- Owner: "một số màn hình quá nhiều mục. Đóng vai người dùng, cải thiện UX cho các sprint."
- Mức C đã chọn: đọc docs + mockup/demo + code web đang chạy.

### Output
- 1 báo cáo: `wip/2026-11-10-ux-review-report.md` (Finding / Evidence / Conclusion), có bảng chấm từng màn: số mục, việc chính, đề xuất gọn.
- Đề xuất sửa cho từng sprint (chỉ đề xuất, chưa sửa docs/mockup/code).
- Không đổi `CLAUDE.md`, không đổi requirement.

### Context
- Người dùng: 1 người học IELTS 7.0 trong 15 tháng, 1,5–2 giờ/ngày, dùng điện thoại + máy tính.
- Luật có sẵn: "Mở web là biết hôm nay học gì" ([specs/index.md](../docs/specs/index.md)).
- S1–S4: có docs + demo. S5–S7: chỉ docs. Code web có cho S1–S2 (`apps/web/src/app/(app)`).
- Đơn giản trước: gộp, ẩn, đưa xuống "xem thêm" — không thêm tính năng.

### Plan
- [x] 1. Đọc `screens.md` + `design-system.md` + `common-rules.md`; đếm mục (menu, nút, thẻ, tab) mỗi màn.
- [x] 2. Đóng vai 3 tình huống: (a) mở web lần đầu, (b) học hằng ngày 90–120 phút, (c) làm đề thi thử. Đi qua màn S1–S4 (demo + code S1–S2) và ghi chỗ bị rối.
- [x] 3. Đọc docs S5–S7 (dashboard, kế hoạch, TOEIC, tutor, công cụ) và đoán chỗ sẽ quá tải.
- [~] 4. Chụp ảnh màn đang chạy: bỏ, app chưa chạy trong phiên này. Bằng chứng là docs + code có số dòng.
- [x] 5. Viết báo cáo: top màn quá tải, nguyên nhân, đề xuất (xếp theo tác động / công sức).
- [x] 6. Cập nhật `wip/index.md`, báo owner. DỪNG, chờ owner chọn đề xuất nào làm.

## Đợt 1: sửa docs + mockup (owner chọn "theo đề xuất" 2026-11-10)

Quyết định: làm đề xuất 1, 2, 3, 6, 7, 8, 9, 10 trong [báo cáo](2026-11-10-ux-review-report.md). Menu gộp 16 → 9; Thống kê thành tab trong Tổng quan; XP/Cấp ở header, Dashboard chỉ giữ Band dự đoán→mục tiêu + Chuỗi. Chưa đụng code `apps/`; đề xuất 4, 5 (sửa code S2) để đợt 2.

- [x] 1. (xong; `/ielts/tools` không phải xung đột vì S6 F6 đã gồm Máy tính band; `?tab=<kỹ năng>` giữ nguyên trong docs+demo, code S2 đang dùng `?skill=` → sửa ở đợt 2; Nhật ký lỗi → `/ielts/error-log` đã sửa S4 screens + s4data.js) Chốt xung đột (đề xuất 1): 1 nơi cho Nhật ký lỗi (`/ielts/error-log`, S4 F8 trỏ về đó, bỏ `/ielts/mistakes`); `/ielts/tools` = Công cụ S6, Máy tính band S2 đổi route `/ielts/tools/band`; tham số kỹ năng thống nhất `?skill=` (S4 screens + F1). Sửa: S2 F7/F8/screens, S4 F1/F8/screens, S6 F6.
- [x] 2. (xong: IELTS 8 mục, TOEIC 7 mục, dải tab nhóm mới trong design-system; Gia sư AI chỉ nút nổi) Menu 16 → 9 (đề xuất 2): sửa [F1-app-shell.md](../docs/specs/sprint-1/F1-app-shell.md), `design-system.md` (thanh tab điện thoại), TOEIC tương tự; ghi rõ mục nào là tab/nút trong trang nào.
- [x] 3. (xong: S5 F8/F5/F7/F10/index, S7 F2) Dashboard 11 → 4 khối (đề xuất 3 + 10): sửa S5 F8, F5, F10 (nhận khối 7–11 + tab Thống kê), S7 F2; header giữ XP/Cấp/Chuỗi.
- [x] 4. (xong: S3 F1 + screens + index) Từ vựng 6 tab → 3 (đề xuất 6): sửa S3 F1 + screens.
- [x] 5. (xong: S3 F4 + screens) Ngữ pháp: 1 thẻ "Tiếp theo", chỉ mở tầng hiện tại (đề xuất 7): S3 F4 + screens.
- [x] 6. (xong: S3 F7 + screens, 5 mức 0.5–1.5×) Chính tả: tốc độ 5 mức (đề xuất 8): S3 F7 + screens.
- [x] 7. (xong: S4 F7 + screens; F4 giữ nguyên vì chỉ có 1 dòng gợi ý độ dài) Impromptu/Nói: gợi ý ẩn sau nút "Gợi ý" (đề xuất 9): S4 F7, F4 + screens.
- [x] 8. (xong: nav 8/7 mục + dải tab nhóm + tab dưới trong demo S1–S4; S3 Từ vựng 3 tab + Lọc + menu ⋯, Ngữ pháp Tiếp theo + gấp tầng, Chính tả 5 mức; S4 Impromptu đã có sẵn nút Gợi ý; kiểm bằng Chrome headless: không lỗi JS, `check-tokens.sh` OK) Mockup demo: cập nhật S1 (menu), S3 (từ vựng, ngữ pháp, chính tả), S4 (Impromptu); chạy `tools/check-tokens.sh`. S5–S7 chưa có mockup nên bỏ qua.
- [x] 9. (xong; `docs/specs/index.md` không nhắc số mục menu nên giữ nguyên) Đồng bộ `docs/specs/index.md` + `wip/index.md`, báo kết quả.
- [~] 10. (bỏ) Cuối sprint = release: không áp dụng (chỉ sửa docs/mockup, không phải sprint code).

### Kết quả đợt 1 (2026-11-10)
- Docs sửa: S1 F1/screens/index, design-system, S2→không đổi, S3 F1/F4/F7/index/screens, S4 F7/screens, S5 F5/F7/F8/F10/index, S7 F2.
- Mockup sửa: `sprint-{1,2,3,4}/design/demo` (data.js, app.js, app.css), S3 `s3.js`, `s3.css`, `icons.js`, S4 `s4data.js`.
- Chưa làm (đợt 2): đề xuất 4, 5 (sửa code S2), và `lib/nav.ts` thật. S2 hub (tab Chế độ thi/Impromptu thành nút) chưa sửa trong mockup.
- Đính chính báo cáo: `/ielts/tools` không xung đột (S6 F6 đã gồm Máy tính band); mockup chưa có nút nổi Gia sư AI.

## Đợt 2: sửa code S1–S2 (đã duyệt, xong 2026-11-10)

Đã đọc code: [nav.ts](../packages/shared/src/nav.ts), [lib/nav.ts](../apps/web/src/lib/nav.ts), [sidebar.tsx](../apps/web/src/components/shell/sidebar.tsx), [layout](../apps/web/src/app/(app)/layout.tsx), [ielts-tabs.tsx](../apps/web/src/components/ielts-tabs.tsx), [mock-tests/page.tsx](../apps/web/src/app/(app)/ielts/mock-tests/page.tsx), [result/page.tsx](../apps/web/src/app/(app)/ielts/[skill]/[id]/result/page.tsx).

Phạm vi (đơn giản nhất, không đổi route):
- **Menu thật 16 → 8 (IELTS), 14 → 7 (TOEIC)**: 1 dải tab nhóm dùng chung, đặt ở layout (client, đọc `usePathname`) nên không phải sửa từng trang. Trang "Sắp có" cũng có dải tab.
- **Đề thi thử gọn** (đề xuất 4): 5 tab → 1 hàng: Reading · Listening (Writing, Speaking mờ) + "Xem theo" (Tất cả · Chủ đề · Dạng · Lịch sử); nút "Chế độ thi" ở dòng tiêu đề; "Đề ngẫu nhiên" thành nút; "Đang làm dở" chỉ hiện khi có; Academic/General lấy từ hồ sơ, đổi bằng link nhỏ.
- **Kết quả Đọc/Nghe** (đề xuất 5): code hiện đã 2 lớp (thẻ band, rồi danh sách có lọc) và chưa có khối "dạng yếu / việc nên làm" → **không sửa code**; lớp 1/lớp 2 chỉ áp cho Viết/Nói khi code S4 (đã ghi trong docs).
- Không làm: nút nổi Gia sư AI (S6), thanh tab dưới điện thoại, deploy. Gia sư AI tạm không có mục menu (trang vẫn là "Sắp có").

- [x] 1. (đổi hướng: KHÔNG sửa `packages/shared` (app mobile + trang "Sắp có" còn dùng 16/14 mục); menu 8/7 nằm ở `apps/web/src/lib/nav.ts` (`menuFor`)) `packages/shared/src/nav.ts`: đổi `NAV_DEFS` sang 8 / 7 mục; mỗi mục có danh sách tab (key, route cũ). Giữ `/ielts/<key>` cho mọi route.
- [x] 2. (xong: thêm 4 key `menu.*` + `ieltsTabAll`, `ieltsViewBy`, `ieltsSwitchTo` (VI+EN)) `lib/i18n.ts`: thêm key `nav.*` mới (Nghe & Nói, Nhận xét & lỗi, Thư viện, Viết & Nói) + `tab.*` (nhãn tab) cho VI + EN; thêm key cho nút "Chế độ thi", "Đề ngẫu nhiên", "Xem theo".
- [x] 3. (xong: `components/shell/group-tabs.tsx`, gắn ở `(app)/layout.tsx`; sidebar dùng `menuFor`) `components/shell/group-tabs.tsx` (mới) + gắn vào `(app)/layout.tsx`; Sidebar tô mục đang chọn theo cả các tab con.
- [x] 4. (xong: `nav.test.ts` (+7 test), `group-tabs.test.tsx` (2 test)) Test: sửa `lib/nav.test.ts` (8 / 7 mục, tab trỏ đúng route), thêm test `group-tabs`, chạy lại `sidebar.test.tsx`.
- [x] 5. (xong: `ielts-tabs.tsx` (ViewTabs), `mock-tests/page.tsx`, `exam/page.tsx`) Đề thi thử: sửa `ielts-tabs.tsx`, `mock-tests/page.tsx`, `exam/page.tsx` (và exam-select nếu cần) theo phạm vi trên; sửa test nếu có.
- [x] 6. (xong: S1 index, S2 F1 + screens + `s2.js`/`s2.css`) Docs: S1 `index.md` DoD (8 / 7), S2 F1 + screens + `demo/js/s2.js` (hub 1 hàng) cho khớp code.
- [x] 7. (xong: `npm test` 122 + 45 pass, `tsc` sạch, `npm run build` OK, `check-tokens` OK, demo S2 mở bằng Chrome headless không lỗi) Kiểm: `npm test`, `npm run build`, `tools/check-tokens.sh`; mở demo S2 bằng Chrome headless.
- [x] 8. (xong) Cập nhật wip (tick + kết quả), báo owner. Không deploy; nếu muốn lên PROD thì xin `ok` riêng.

### Kết quả đợt 2 (2026-11-10)
- Chưa chạy thử app thật trong trình duyệt (cần đăng nhập + DB); đã kiểm bằng test, typecheck, build. Không deploy.
- Gia sư AI tạm không có mục menu (trang `/ielts/tutor` vẫn còn, `nav.test` ghi nhận là trang duy nhất không có trong menu).
- 2026-11-10 · Deploy PROD (`apps/web/scripts/deploy.sh`, owner duyệt): xong, https://exam-prep-one-phi.vercel.app. Không có migration mới; `supabase db push --dry-run` lỗi 403 (token không đủ quyền) nên không kiểm lại được, nhưng đợt này không đổi DB. Kiểm: `/login` 200, `/api/v1/app-version` 200, trang sau đăng nhập chuyển về `/login` (đúng). Chưa mở trang sau đăng nhập (cần đăng nhập).
