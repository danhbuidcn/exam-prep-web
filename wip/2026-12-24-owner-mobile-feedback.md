# Góp ý owner trên giao diện điện thoại (4 ảnh) + thông báo đã đọc

Phụ thuộc: 2026-12-24-mobile-ui-fixes-2.md

## Input
Owner (2026-12-24), kèm 4 ảnh khổ điện thoại (`docs/reviews/2026-12-24-owner-mobile/1.png` … `4.png`, khung đỏ = chỗ cần sửa):
- "ảnh 1: pop up gia sư AI hiển thị full screen. xóa icon loa ở trên đầu vì có icon loa cho mỗi response ở dưới rồi. phần này dùng thư viện free lấy âm thanh hay key AI."
- "ảnh 2: xóa phần khoanh"
- "hằng ngày, thêm phân trang"
- "ảnh 3: lệch"
- "ảnh 4: xóa phần khoanh đỏ, hiển thị version ở phần đó"
- "click thông báo thì hiển thị đã đọc"
- Đội hỏi: bỏ thanh trên ở mọi màn hay chỉ Hôm nay? Owner: "1. xóa" (= bỏ mọi màn). "sửa lại phần hôm nay để hiển thị steak 🔥. thống kê phần thanh ngang sửa lại để dùng filter" (ảnh `5-stats.png`)

## Context
- Ảnh chụp từ mockup (người dùng mẫu "An"), nhưng owner muốn **app thật** đổi như vậy; mockup cập nhật theo sau ([mockup-mobile-sync](2026-12-24-mockup-mobile-sync.md) chạy sau việc này). Chỉ khổ điện thoại (< 768px); khổ máy tính giữ nguyên, không vỡ.
- Ảnh 1 — Gia sư AI: trên điện thoại mở **toàn màn hình** (ảnh đang là bảng nửa dưới, nhìn thấy màn sau lưng). Việc cũ [tutor-mobile-fullscreen](2026-12-23-tutor-mobile-fullscreen.md) / PR #18 có thể chưa vào `main` → kiểm `apps/web/src/features/tutor/ui/tutor-panel.tsx`. Bỏ nút loa ở thanh tiêu đề (`tutor-header.tsx`), giữ loa ở từng câu trả lời.
- Câu hỏi loa của owner: loa dùng giọng đọc có sẵn của trình duyệt/máy (`window.speechSynthesis`, `apps/web/src/features/tutor/model/speak-text.ts`) — miễn phí, không dùng key AI. Cần kiểm: trong WebView Android `speechSynthesis` thường **không chạy** → nếu loa câm trong APK, cho vỏ app đọc bằng `expo-speech` (giọng có sẵn của Android, miễn phí) qua cầu nối giống `speech-bridge` của shadowing (`docs/specs/shadowing-device-speech.md`). Đổi vỏ → cần APK mới.
- Ảnh 2 — Hôm nay: xoá (a) thanh trên cùng (🔥 chuỗi · "Tới band 7.0" · "Hôm nay 0/3 việc" · icon gia sư) — owner khoanh ở màn Hôm nay; owner chốt bỏ thanh này ở **mọi màn** trên điện thoại (màn Tôi đã bỏ, `apps/web/src/_app/shell/top-bar.tsx`); gia sư vẫn mở bằng nút tròn nổi góc phải; (b) đoạn chữ "Hiểu tiếng Anh có 26 chữ… / Chưa có khảo sát đầu vào…" (+ link "Làm khảo sát" đi kèm); (c) khối "Tuần này" với các chấm.
- Hôm nay: thanh trên bỏ → hiện chuỗi ngày 🔥 (số ngày liên tiếp) ngay trong màn Hôm nay, chỗ dễ thấy ở đầu màn.
- Thống kê (ảnh 5): hàng tab cuộn ngang "Tuần · Tháng · 3 tháng · 6 tháng · Tất cả" bị cắt + có thanh cuộn → đổi thành 1 bộ lọc (ô chọn thả xuống, vd. "Khoảng: Tuần ▾"), cùng các lựa chọn, không cuộn ngang.
- Hằng ngày (`/ielts/topics`, 54 chủ đề): thêm phân trang (đội chọn cỡ trang, vd. 10 chủ đề/trang, nút Trước/Sau + số trang, nhớ trang khi quay lại).
- Ảnh 3 — Lộ trình: nút bước hiện tại (ngôi sao) lệch khỏi vòng tiến độ xung quanh → căn giữa nút trong vòng.
- Ảnh 4 — Tôi: bỏ tiêu đề "Tôi"; đặt dòng phiên bản (`AppVersion`, `apps/web/src/_pages/account/settings/ui/app-version.tsx`) vào chỗ đó (đầu màn); bỏ dòng phiên bản ở cuối màn nếu đang có (chỉ 1 chỗ trên màn Tôi).
- Thông báo: bấm 1 thông báo → đánh dấu đã đọc (lưu DB, kiểu chữ đổi sang "đã đọc", số đỏ ở mục "Thông báo" màn Tôi giảm). Dữ liệu người dùng → có ô review tech-lead.
- Kiểm: dùng lại Supabase local + tài khoản thử của [mobile-ui-fixes-2](2026-12-24-mobile-ui-fixes-2.md) mục "Dựng môi trường thử". KHÔNG đụng dữ liệu PROD. Tắt docker khi xong.
- Không deploy (chờ owner duyệt). Cỡ: M.

Lịch: dev → tech-lead → qa

## Mục: Sửa
Vai: dev
- [ ] Gia sư AI: toàn màn hình trên điện thoại; bỏ loa thanh tiêu đề; kiểm loa từng câu trong WebView, câm → đọc qua `expo-speech` ở vỏ (ghi rõ có đổi vỏ không)
- [ ] Hôm nay: bỏ thanh trên (mọi màn điện thoại), đoạn chữ giới thiệu + khảo sát, khối "Tuần này"; Lộ trình: căn nút ngôi sao giữa vòng
- [ ] Hằng ngày: phân trang; Tôi: bỏ tiêu đề "Tôi", đặt phiên bản ở đó
- [ ] Hôm nay: hiện chuỗi 🔥; Thống kê: tab cuộn ngang → ô lọc thả xuống
- [ ] Thông báo: bấm → đã đọc (lưu DB) + số đỏ giảm; test
- [ ] tsc + lint + test xanh; chụp 390 trước/sau 6 chỗ trên vào `docs/reviews/2026-12-24-owner-mobile/after/`

### Kết quả

## Mục: Review
Vai: tech-lead
Phụ thuộc cứng: Sửa
- [ ] Review diff (nhất là đánh dấu đã đọc: đúng người, không lộ dữ liệu người khác; cầu nối `expo-speech` nếu có); ghi đạt/chưa đạt

### Kết quả

## Mục: Kiểm
Vai: qa
Phụ thuộc cứng: Review
- [ ] Đối chiếu 5 ảnh owner + phân trang + thông báo + chuỗi 🔥 ở Hôm nay + lọc Thống kê ở 390×844 trên local: từng ý đạt/chưa, kèm ảnh
- [ ] Khổ 1440 Hôm nay không vỡ; kết luận; ghi "cần APK mới" nếu vỏ đổi

### MR
