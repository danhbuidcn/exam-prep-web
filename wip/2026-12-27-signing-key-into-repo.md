# Đưa khoá ký APK vào thư mục repo

Owner duyệt: 2026-12-27 18:54 "Khoá của app luyện thi ở ~/keys/exam-prep tôi giữ nguyên, vì không thuộc dự án này. => đưa vào folder của app."
Chạy: tại chỗ
Vai: devops

## Input

Owner (2026-12-27 18:54): khoá ở `~/keys/exam-prep` phải nằm trong thư mục của app.

## Context

- Chuyển `~/keys/exam-prep/debug.keystore` (2618 byte) vào `apps/mobile/keys/debug.keystore` của repo này. Cỡ việc: S.
- **Repo đang public** (`docs/decisions.md`, 2026-12-06). Khoá tuyệt đối không được commit, push, in ra log (cả chuỗi base64). Thêm luật bỏ qua của git **trước** khi chép file.
- SHA-1 đúng: `19:2E:7A:…:86:6F`. Kiểm bản mới xong mới xoá bản cũ.
- Không ghi đè, không xoá `~/.android/debug.keystore` (khoá khác của máy).
- `apps/web/scripts/deploy.sh:23-27` đóng gói cả thư mục repo rồi gửi lên Vercel. Chưa loại file khoá → phải thêm `--exclude`.
- `git clean -xdf` sẽ xoá file bị bỏ qua. Worktree mới cũng không có file này.
- Theo lệnh owner về Drive: file env và khoá để trên Drive cùng đường dẫn. Đọc `/home/thuongbv/Documents/AI_coordinator/projects/gtn-docs/drive-keys.md` (không chép link vào repo).
  - Drive hiện có `Exam Prep Web/debug.keystore`; file web nằm ở `Exam Prep Web/web/.env.local` (bỏ tiền tố `apps/`).
  - Giả định: đường dẫn tương ứng là `Exam Prep Web/mobile/keys/debug.keystore`. Giữ nguyên bản cũ trên Drive.
- Giả định: "folder của app" = `apps/mobile/` (phần app Android của repo).
- Không đổi giao diện, không deploy, không release.

## Plan

- [ ] Chặn trước: thêm `*.keystore` và `*.jks` vào `.gitignore` gốc; thêm `--exclude='*.keystore' --exclude='*.jks'` vào lệnh `tar` trong `apps/web/scripts/deploy.sh`. Kiểm: `git check-ignore -v apps/mobile/keys/debug.keystore` ra đúng luật; chạy riêng lệnh `tar` sang thư mục tạm, không thấy file khoá (không chạy deploy thật).
- [ ] Chép (`cp -p`) khoá vào `apps/mobile/keys/`, `chmod 600`. Kiểm: `sha256sum` hai bản trùng nhau; `keytool -list -v -keystore apps/mobile/keys/debug.keystore -storepass android | grep SHA1` ra `19:2E:7A:…:86:6F` (keytool: `~/.local/opt/jdk-21.0.11+10/bin/`); `git status` không hiện file khoá.
- [ ] Sửa `docs/release.md` mục "Kiểm khoá ký TRƯỚC khi chạy `release.sh`": lệnh kiểm và lệnh build trỏ `apps/mobile/keys/debug.keystore`; ghi đường dẫn Drive và nhắc `git clean -x` xoá mất file. Đường dẫn trong lệnh là tính từ gốc repo.
- [ ] Đặt bản sao trên Drive theo đường dẫn ở Context (`rclone copyto`, không xoá gì trên Drive). Kiểm: `rclone check` hoặc so md5 với bản trong repo.
- [ ] Chỉ khi 2 bước kiểm SHA-256 và SHA-1 đạt: xoá `~/keys/exam-prep/debug.keystore` và thư mục `~/keys/exam-prep` nếu rỗng. Commit riêng file đã sửa, `git show --stat HEAD` không có file khoá, rồi push.

## Kết quả
