# Nghiên cứu video reel dạy từ vựng → ý tưởng cho màn Từ vựng

Nhánh: mockup/full

## Input
Owner 2026-11-18: "màn từ vựng chưa được. tôi muốn bạn giải thích nghĩa của từ, học theo nhóm từ để dễ nhớ chứ không chỉ học 1 từ. có thể lấy ý tưởng từ các video https://www.facebook.com/reel/2266301703932449?locale=vi_VN. dùng công cụ dịch ngược video."

## Plan
- [x] Tải video: `yt-dlp` trong venv riêng (thư mục scratch ngoài repo); Facebook đòi đăng nhập → thử `--cookies-from-browser chrome`. Không đăng bài, không bấm gì trên tài khoản.
- [x] "Dịch ngược": tách audio (ffmpeg) → chép lời bằng whisper (faster-whisper, model small/medium, tiếng Việt + Anh); cắt khung hình mỗi 1–2 giây → đọc chữ trên hình (OCR hoặc xem ảnh)
- [x] Ghi lại: lời thoại có mốc giờ, chữ trên màn hình, cách trình bày (bố cục, màu, hiệu ứng), cách gom nhóm từ, cách giải thích nghĩa, mẹo nhớ
- [x] Rút thành ý tưởng áp dụng cho app (bảng: kỹ thuật trong video → màn/thành phần trong app → ví dụ với 1 nhóm từ IELTS)
- [x] Viết `docs/specs/sprint-3/research/vocab-reel.md` (ngắn, dữ kiện); lưu 6–10 khung hình tiêu biểu nhỏ (≤ 200 KB/ảnh) cạnh file. Không commit video/audio gốc.
- [x] Bổ sung [F9](../docs/specs/sprint-3/F9-word-groups.md): mục "Giải thích nghĩa" + các kiểu nhóm (chủ đề, họ từ, gốc/tiền tố, cụm collocation, đồng nghĩa có phân biệt) theo kết quả trên
- [x] Commit

## Kết quả

Đã xong tất cả bước (tick ở trên).

**Thay đổi**
- Mới: [docs/specs/sprint-3/research/vocab-reel.md](../docs/specs/sprint-3/research/vocab-reel.md) (lời thoại tóm tắt, cấu trúc video theo mốc giờ, cách trình bày, bảng ý tưởng → app) + 9 khung hình ≤ 100 KB trong `docs/specs/sprint-3/research/vocab-reel/`.
- Sửa: [F9](../docs/specs/sprint-3/F9-word-groups.md): thêm mục "Giải thích nghĩa" (`core_idea_vi`, `scene_vi`, `extends_from`, `vs[]`, `core`, `takeaway_vi`) và 5 kiểu nhóm `group_type` (topic, family, root, collocation, synonym) + `hook_vi`.

**Quyết định / phát hiện**
- Video thực ra dạy **ngữ pháp** (to do vs doing), không phải từ vựng; chỉ rút *kỹ thuật dạy* (ẩn dụ + hình ảnh, cặp tối thiểu, khuôn "không chỉ… mà còn…", câu chốt, giới hạn 5 mục quan trọng nhất, màu có nghĩa).
- Tải được không cần đăng nhập/cookie; không dùng tài khoản. Không có tesseract nên không OCR: đọc chữ trên hình bằng mắt qua contact sheet (1 khung/12 giây). Whisper `small` nghe sai vài từ tiếng Việt, đã đối chiếu với chữ trên hình.
- Công cụ (venv, video, audio, transcript) nằm trong scratchpad ngoài repo, không commit video/audio.

**Còn lại**
- Chưa sửa mockup màn Từ vựng và seed schema `words.entry`/`word_groups` (cần cập nhật theo F9 khi làm F9).
- Không có quy trình release trong plan này (nghiên cứu/docs); `wip/index.md` do coordinator cập nhật.
