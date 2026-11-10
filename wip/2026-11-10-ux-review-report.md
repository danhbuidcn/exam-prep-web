# Báo cáo UX: màn nào quá nhiều mục

Plan: [2026-11-10-ux-review-all-sprints.md](2026-11-10-ux-review-all-sprints.md). Chỉ đề xuất, chưa sửa gì.

## Investigation

### Finding

Đóng vai người học IELTS, 1,5–2 giờ/ngày, mở web mỗi sáng. Câu hỏi của họ: "Hôm nay làm gì? Bấm đâu?". Có 5 nhóm vấn đề:

| # | Vấn đề | Mức |
| --- | --- | --- |
| A | Menu 16 mục, nhiều mục cùng loại | Cao |
| B | Dashboard 11 khối (S5) và TOEIC 10 khối (S7): trả lời "hôm nay làm gì" bị chôn giữa khối khác | Cao |
| C | Trang Đề thi thử: 4–5 hàng điều khiển trước khi thấy 1 đề | Cao |
| D | Trang kết quả Viết/Nói/Đọc/Nghe: đổ hết thông tin trong 1 màn | Trung bình |
| E | Từ vựng 6 tab, Ngữ pháp 8 khối, Chính tả 14 mức tốc độ | Trung bình |
| F | Trùng lặp và mâu thuẫn giữa các sprint (xem dưới) | Cao (rẻ sửa, tránh làm sai code) |

### Evidence

**A. Menu** — [F1-app-shell.md](../docs/specs/sprint-1/F1-app-shell.md): IELTS 16 mục, TOEIC 14. Trên điện thoại chỉ 4 tab dưới; 12 mục còn lại nằm trong hộp "Thêm" (lưới 3 cột). Người học khó đoán "Nhận xét" khác "Nhật ký lỗi" thế nào, "Bài học" khác "Ngữ pháp", "Công cụ" khác "Bài mẫu". Gia sư AI vừa có mục menu vừa có nút nổi ([S6 index](../docs/specs/sprint-6/index.md)).

**B. Dashboard** — [F8-dashboard.md](../docs/specs/sprint-5/F8-dashboard.md): 11 khối. Khối "Kế hoạch hôm nay" là khối số 5, sau Chào, 4 ô số liệu, Gợi ý, Xây nền tảng.
- Khối 8, 9, 11 (tiến độ kỹ năng, mastery, bài thi gần đây) đã có ở Thống kê ([F10](../docs/specs/sprint-5/F10-stats.md)).
- Khối 10 "Ngữ pháp" chỉ là 1 link, trùng menu.
- Khối 2 (XP, Cấp, Chuỗi) trùng header, vốn đã hiện chuỗi, XP, cấp.
- Khối 6 "Tiếp tục đang dở" và 3/4 "Gợi ý" làm việc giống Kế hoạch hôm nay.
- Thẻ việc trong kế hoạch ([F5](../docs/specs/sprint-5/F5-today-plan.md)) có tới 8 phần tử: icon, tên, dạng đề, ≈Band, phút, mastery, chip cụm từ, "Tiếp theo".
- TOEIC [F2](../docs/specs/sprint-7/F2-dashboard.md): 10 khối, cùng lỗi.

**C. Đề thi thử** — code [mock-tests/page.tsx:39-100](../apps/web/src/app/(app)/ielts/mock-tests/page.tsx#L39-L100) và [screens S2 #1](../docs/specs/sprint-2/design/screens.md): trước khi thấy đề phải qua: 5 tab góc phải → tab kỹ năng → Academic/General → 2 thẻ (Đang làm dở, Đề ngẫu nhiên) → chip lọc nguồn. S4 thêm Writing + Speaking vào cùng hàng tab kỹ năng, mỗi tab lại có công tắc, thẻ ngẫu nhiên, 11–13 chủ đề/dạng ([S4 screens #1–#7](../docs/specs/sprint-4/design/screens.md)).
- Academic/General đã có trong hồ sơ (`profile.ielts_module`), vẫn bắt chọn lại mỗi lần.

**D. Kết quả**
- Viết ([F3](../docs/specs/sprint-4/F3-writing-result.md), màn 19–20): thẻ band + 4 ô + Mạnh nhất/Tập trung + 4 tiêu chí + "Hướng tới Band X", rồi 4 tab × 5 chế độ, chip bài ngữ pháp, cụm lặp.
- Nói (màn 38–42): thêm 4 tab, IPA, thanh tốc độ.
- Đọc/Nghe (màn 11): band, CEFR, XP, dạng yếu, xem lại, "Vì sao" đều hiện cùng lúc.
- Impromptu Part 1 (màn 55): khung ARE + 3 chip + ô ghi chú + "Xem hướng mở đầu" trên màn đang phải nói.

**E. Học**
- Từ vựng ([S3 màn 1](../docs/specs/sprint-3/design/screens.md)): khối Ôn tập (4 nút) + 6 tab + ô tìm + lọc cấp + lọc chủ đề + 2 nút Học/Ngẫu nhiên + 30 thẻ.
- Ngữ pháp (màn 21): tiến độ + 2 thẻ + lọc kỹ năng + 4 tầng + thẻ chủ đề + Luyện tổng hợp.
- Chính tả: tốc độ 14 mức 0.25–2× (màn 34b); trình phát S2 chỉ 3 mức 0.75/1/1.25 → không đồng nhất.

**F. Trùng và mâu thuẫn giữa sprint**
- Nhật ký lỗi: S2 làm `/ielts/error-log` (có tab "Viết & Nói" = "Sắp có"); S4 lại làm `/ielts/mistakes?tab=ws` cho cùng việc.
- `/ielts/tools`: không xung đột (đính chính 2026-11-10): S2 làm khối Máy tính band, S6 F6 thêm các khối còn lại trên cùng trang.
- Tham số trang đề: S2 dùng `?skill=`, S4 dùng `?tab=writing`.
- Kỹ năng "Thống kê" có ở menu và ở dashboard (khối 8).

Chưa có ảnh chụp màn chạy thật: app chưa chạy trong phiên này. Bằng chứng là docs + code; muốn thì chụp bổ sung khi bạn mở app.

### Conclusion

Gốc vấn đề: mỗi sprint thêm chức năng vào màn có sẵn, chưa ai bỏ bớt. Cách sửa chung: **mỗi màn có 1 việc chính; phần còn lại gấp lại hoặc dời sang màn khác**. Không thêm tính năng.

## Đề xuất (xếp theo tác động ÷ công sức)

| # | Đề xuất | Sprint | Công sức |
| --- | --- | --- | --- |
| 1 | **Chốt 3 xung đột ở nhóm F** (nơi duy nhất cho Nhật ký lỗi; route Công cụ; tham số kỹ năng). Làm trước khi code S4/S6 | S2, S4, S6 | Thấp (sửa docs) |
| 2 | **Menu IELTS 16 → 9**: Tổng quan (Thống kê thành tab trong đó) · Lộ trình · Từ vựng · Ngữ pháp (Bài học thành tab) · Đề thi thử (Impromptu thành nút trong đó) · Nghe-Nói (Chính tả, Shadowing, Phát âm) · Nhận xét & lỗi (Nhận xét + Nhật ký lỗi) · Thư viện (Bài mẫu, Công cụ). Gia sư AI chỉ còn nút nổi. Điện thoại: 4 tab + "Thêm" còn ≤ 5 mục. TOEIC làm tương tự | S1 (nav), S5–S7 | Trung bình, 1 file `lib/nav.ts` + docs |
| 3 | **Dashboard 11 → 4 khối**: Chào + 3 ô (Chuỗi · Band dự đoán→mục tiêu · Cấp/XP) · Kế hoạch hôm nay (gồm "Tiếp tục dở") · 1 thẻ gợi ý · "Xem thống kê →". Khối 7–11 chuyển sang Thống kê. Thẻ việc còn 4 phần tử: icon+tên, phút, ≈Band, nút. Cụm từ/mastery/"Tiếp theo" mở khi bấm | S5, S7 | Thấp (chưa code) |
| 4 | **Đề thi thử gọn**: 1 hàng điều khiển (Skill ‹Đọc·Nghe·Viết·Nói›) + nút "Xem theo ▾" (Tất cả · Chủ đề · Dạng · Lịch sử). Academic/General lấy từ hồ sơ, đổi bằng link nhỏ. "Đang làm dở" thành 1 dòng, chỉ hiện khi có. "Đề ngẫu nhiên" thành nút. "Chế độ thi" thành nút nổi bật, không còn là tab | S2, S4 | Trung bình (S2 đã code: sửa `page.tsx`, `ielts-tabs.tsx`) |
| 5 | **Kết quả: lớp 1 + lớp 2.** Lớp 1 (mặc định): band, 1 câu "việc nên làm tiếp", 3 lỗi quan trọng nhất. Lớp 2 (bấm "Xem chi tiết"): 4 tiêu chí, tab, bài mẫu. Áp dụng cho Viết, Nói, Đọc/Nghe | S2, S4 | Trung bình |
| 6 | **Từ vựng 6 tab → 3**: Thư viện · Của tôi · Cụm & ý tưởng (Collocations, Phrasal, Ý tưởng). Bộ lọc gấp sau nút "Lọc". Đầu trang chỉ 1 nút "Hôm nay: ôn N · học M mới" | S3 | Thấp (chưa code) |
| 7 | **Ngữ pháp**: 1 thẻ "Tiếp theo" (Tìm lỗ hổng nếu chưa làm, sau đó là bài kế). Chỉ mở tầng hiện tại, 3 tầng sau gấp lại | S3 | Thấp |
| 8 | **Chính tả**: tốc độ 14 mức → 5 mức (0.5 · 0.75 · 1 · 1.25 · 1.5), cùng bộ với trình phát S2. Cài đặt "Tự phát lại" giữ trong ⚙ | S3 | Thấp |
| 9 | **Impromptu / Nói**: gợi ý (khung ARE/PPF/PEEL, chip, hướng mở đầu) ẩn sau nút "Gợi ý"; mặc định chỉ có đề + đồng hồ + nút ghi | S4 | Thấp |
| 10 | **Header (máy tính) bỏ XP/Cấp/Chuỗi nếu Dashboard đã có**, hoặc ngược lại: giữ header, bỏ ô trong Dashboard. Chọn 1 chỗ | S1, S5 | Thấp |

## Cần bạn quyết

1. Làm đề xuất nào? Gợi ý đợt 1: **1, 2, 3, 6, 7, 8, 9** (đa số chỉ sửa docs/mockup, chưa đụng code). Đợt 2: **4, 5** (sửa code S2 đã có). **10** chọn giữ ở header hay dashboard.
2. Menu mới (đề xuất 2): đồng ý gộp như trên không, hay muốn giữ riêng mục nào (ví dụ Chính tả, Shadowing)?
3. Bỏ **Thống kê** khỏi menu (thành tab trong Tổng quan) được không?
