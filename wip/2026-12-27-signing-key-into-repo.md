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

- [x] Chặn trước: thêm `*.keystore` và `*.jks` vào `.gitignore` gốc; thêm `--exclude='*.keystore' --exclude='*.jks'` vào lệnh `tar` trong `apps/web/scripts/deploy.sh`. Kiểm: `git check-ignore -v apps/mobile/keys/debug.keystore` ra đúng luật; chạy riêng lệnh `tar` sang thư mục tạm, không thấy file khoá (không chạy deploy thật).
  - Kết quả: `git check-ignore` ra `.gitignore:40:*.keystore`; chạy riêng lệnh `tar`: 0 file khoá trong gói.
- [x] Chép (`cp -p`) khoá vào `apps/mobile/keys/`, `chmod 600`. Kiểm: `sha256sum` hai bản trùng nhau; `keytool -list -v -keystore apps/mobile/keys/debug.keystore -storepass android | grep SHA1` ra `19:2E:7A:…:86:6F` (keytool: `~/.local/opt/jdk-21.0.11+10/bin/`); `git status` không hiện file khoá.
  - Kết quả: SHA-256 hai bản trùng (`541877a1…`), SHA-1 `19:2E:7A:…:86:6F`, quyền 600, `git status` không hiện khoá.
- [x] Sửa `docs/release.md` mục "Kiểm khoá ký TRƯỚC khi chạy `release.sh`": lệnh kiểm và lệnh build trỏ `apps/mobile/keys/debug.keystore`; ghi đường dẫn Drive và nhắc `git clean -x` xoá mất file. Đường dẫn trong lệnh là tính từ gốc repo.
  - Kết quả: đã sửa lệnh kiểm và lệnh build, ghi đường dẫn Drive và nhắc `git clean -x`.
- [x] Đặt bản sao trên Drive theo đường dẫn ở Context (`rclone copyto`, không xoá gì trên Drive). Kiểm: `rclone check` hoặc so md5 với bản trong repo.
  - Kết quả: md5 bản Drive mới, bản Drive cũ và bản trong repo trùng nhau; bản cũ giữ nguyên.
- [x] Chỉ khi 2 bước kiểm SHA-256 và SHA-1 đạt: xoá `~/keys/exam-prep/debug.keystore` và thư mục `~/keys/exam-prep` nếu rỗng. Commit riêng file đã sửa, `git show --stat HEAD` không có file khoá, rồi push.
  - Kết quả: đã xoá bản cũ và thư mục `~/keys/exam-prep`.

## Kết quả

- Đã đổi: `.gitignore`, `apps/web/scripts/deploy.sh`, `docs/release.md`. Khoá chuyển vào `apps/mobile/keys/debug.keystore` (không commit).
- Không chạy deploy, release hay build APK: chưa kiểm build thật bằng đường dẫn mới.
- Lời khách: không có dòng nào riêng cho việc này.
- Quyết định tự chọn: đường dẫn Drive theo giả định ở Context.
- `rclone` báo mã client dùng chung sắp bị Google ngừng trong 2026: cần tạo client riêng, nếu không lệnh Drive sẽ hỏng.
- Đã dọn: thư mục tạm của bước thử `tar`.
- Kinh nghiệm: không có gì mới.
