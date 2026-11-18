# Nghiên cứu video reel dạy từ vựng → ý tưởng cho màn Từ vựng

Nhánh: mockup/full

## Input
Owner 2026-11-18: "màn từ vựng chưa được. tôi muốn bạn giải thích nghĩa của từ, học theo nhóm từ để dễ nhớ chứ không chỉ học 1 từ. có thể lấy ý tưởng từ các video https://www.facebook.com/reel/2266301703932449?locale=vi_VN. dùng công cụ dịch ngược video."

## Plan
- [ ] Tải video: `yt-dlp` trong venv riêng (thư mục scratch ngoài repo); Facebook đòi đăng nhập → thử `--cookies-from-browser chrome`. Không đăng bài, không bấm gì trên tài khoản.
- [ ] "Dịch ngược": tách audio (ffmpeg) → chép lời bằng whisper (faster-whisper, model small/medium, tiếng Việt + Anh); cắt khung hình mỗi 1–2 giây → đọc chữ trên hình (OCR hoặc xem ảnh)
- [ ] Ghi lại: lời thoại có mốc giờ, chữ trên màn hình, cách trình bày (bố cục, màu, hiệu ứng), cách gom nhóm từ, cách giải thích nghĩa, mẹo nhớ
- [ ] Rút thành ý tưởng áp dụng cho app (bảng: kỹ thuật trong video → màn/thành phần trong app → ví dụ với 1 nhóm từ IELTS)
- [ ] Viết `docs/specs/sprint-3/research/vocab-reel.md` (ngắn, dữ kiện); lưu 6–10 khung hình tiêu biểu nhỏ (≤ 200 KB/ảnh) cạnh file. Không commit video/audio gốc.
- [ ] Bổ sung [F9](../docs/specs/sprint-3/F9-word-groups.md): mục "Giải thích nghĩa" + các kiểu nhóm (chủ đề, họ từ, gốc/tiền tố, cụm collocation, đồng nghĩa có phân biệt) theo kết quả trên
- [ ] Commit

## Kết quả
