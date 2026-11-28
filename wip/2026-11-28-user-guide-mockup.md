# Trang Hướng dẫn sử dụng: nội dung + mockup

Nhánh: main.
Phụ thuộc: 2026-11-28-vocab-p2-groups.md, 2026-11-28-release-vocab-p2.md, 2026-11-28-release-verify.md

### Input
Owner (2026-11-28): "khi làm xong tất cả thì tạo 1 trang hướng dẫn sử dụng, vào ở phần Account".

### Output
- `docs/specs/design/screens/user-guide.md` (spec màn) + mockup bấm được trong demo chung `docs/specs/design/`: mục "Hướng dẫn sử dụng" trong Tài khoản → trang hướng dẫn; ảnh 390/1440 sáng/tối.
- Nội dung tiếng Việt đơn giản, theo đúng những gì đã release: bắt đầu (khảo sát, band mục tiêu, phút/ngày), "Hôm nay" và Lộ trình 0→7.0, Đường học theo tầng, Từ vựng theo nhóm + gốc từ, Phát âm (IPA, 8 chặng), Đọc/Nghe/Viết/Nói + chấm AI, đề thi thử, Cài đặt/Tài khoản, mẹo học.

### Context
- Quy trình: plan → mockup → code; không code UI trước mockup. Màn Tài khoản: `apps/web/src/app/(app)/account/page.tsx`, spec `screens/s1-account.md`.
- Nội dung phải khớp bản đã release: đọc lại `wip/index.md`, `docs/specs/sprint-*`, màn thật trong demo; không hứa tính năng chưa có. Không chữ kỹ thuật.

### Plan
- [ ] Viết nội dung hướng dẫn (theo mục ở Output), kèm ảnh chụp màn thật nếu cần
- [ ] Spec `user-guide.md`; mockup mục vào từ Tài khoản + trang hướng dẫn (mục lục, tìm nhanh, trạng thái điện thoại)
- [ ] `mockup-shots`, `check-shell.mjs`, `check-tokens.sh`, `check-docs-links` xanh; ảnh vào `screenshots/`
- [ ] Commit nhỏ, push
## Kết quả
