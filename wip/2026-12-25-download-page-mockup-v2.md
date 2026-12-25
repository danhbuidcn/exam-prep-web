# Bản mẫu trang tải app, lượt 2

Nhánh: wip/download-page-mockup-v2

## Input
Owner (2026-12-25, khoanh đỏ trên ảnh mẫu lượt 1): "xóa phần khoanh đỏ. sửa text để text dạng cập nhật app". Phần khoanh đỏ = câu "Bản web đã tạm dừng phát triển. Hãy dùng app Android." và cả khung "Cài đặt trong 3 bước".

## Context
- Sửa `docs/reviews/2026-12-25-download-page/index.html` (lượt 1: [plan](2026-12-25-download-page-mockup.md)). `git merge origin/main` trước.
- Còn lại đúng: logo, `Exam Prep`, 1 nút chữ `Cập nhật app`, dòng `Phiên bản mới nhất: <tag>` (đang có, giữ cách ẩn khi lỗi). Tiêu đề tab: `Exam Prep – Cập nhật app`. Không thêm chữ nào khác. Xoá CSS thừa.
- Link nút giữ nguyên (`releases/latest/download/exam-prep.apk`). Màu, cỡ, chế độ tối giữ như lượt 1; cân lại khoảng cách cho gọn.
- Chụp lại 3 ảnh cùng tên; ảnh phải thấy dòng phiên bản: kho chưa có thì giả câu trả lời API lúc chụp, không sửa file.
- Chỉ là mẫu: không đăng, không bật Pages, không sửa code app. Không mở máy ảo. Cỡ: S.

Lịch: designer

## Mục: Mẫu lượt 2
Vai: designer
- [x] Sửa trang, chụp lại 3 ảnh, xem ảnh; ghi nguyên văn chữ còn lại trong Kết quả

### Kết quả
- Sửa `docs/reviews/2026-12-25-download-page/index.html`: xoá câu "Bản web đã tạm dừng…" và khung "Cài đặt trong 3 bước"; nút đổi thành `Cập nhật app`; tab `Exam Prep – Cập nhật app`. Xoá CSS `.note`, `.steps`, `--card`, `--border`; `h1` cách nút 24px (gọn lại).
- Chữ còn lại, nguyên văn: `Exam Prep` · `Cập nhật app` · `Phiên bản mới nhất: <tag>` (ẩn khi API lỗi) · tab `Exam Prep – Cập nhật app` · alt logo `Logo Exam Prep`.
- Chụp lại `desktop-light.png` (1280x800), `phone-light.png`, `phone-dark.png` (390x800) bằng Chrome headless; giả API trả `v1.2.0` trên bản copy tạm, file trang không bị sửa. Đã xem ảnh: có dòng phiên bản.
- Quyết định tự chọn: chế độ tối chụp bằng cách ép media query trên bản copy tạm. Link nút, màu, cỡ giữ nguyên.
- Kinh nghiệm: không có gì mới. Đã dọn: thư mục tạm đã xoá, không còn tiến trình của mình.
- Không push (theo luật nhánh: runner làm).

### MR
Title: docs(review): simplify download page mockup to a single update button

#### Summary
- Remove the "web paused" sentence and the "3 steps" box from the mockup `docs/reviews/2026-12-25-download-page/index.html`, as marked by the owner.
- Button text is now `Cập nhật app`; tab title `Exam Prep – Cập nhật app`. Unused CSS removed.
- Retake `desktop-light.png`, `phone-light.png`, `phone-dark.png`; the version line shows `Phiên bản mới nhất: v1.2.0` (API mocked while shooting).

#### Impact
Review page only. No app code, no publish, no Pages.

#### Note
Checked by viewing the 3 screenshots. Link of the button is unchanged (`releases/latest/download/exam-prep.apk`).
