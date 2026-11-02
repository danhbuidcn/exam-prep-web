# F1 — Khung app + điều hướng

Thuộc: [Sprint 1](index.md).

## Mục tiêu

- Dựng khung dùng cho mọi sprint: sidebar, header, chuyển IELTS/TOEIC, sáng/tối, VI/EN, trang "Sắp có".

## Logic

- Next.js 15 App Router, TypeScript, Tailwind 4, shadcn/ui, lucide; thư mục `web/`.
- `lib/nav.ts`: `navFor(program)` trả danh sách mục, mỗi mục `{ key, label{vi,en}, href, icon, group }`, `group` ∈ `learn | practice | tools`.
  - IELTS 16 mục: Tổng quan, Gia sư AI, Lộ trình, Đề thi thử, Nhận xét, Nhật ký lỗi, Thống kê, Bài học, Ngữ pháp, Từ vựng, Chính tả, Impromptu, Shadowing, Phát âm, Công cụ, Bài mẫu.
  - TOEIC 14 mục: Tổng quan, Lộ trình, Đề thi thử, Luyện Part, Viết, Nói, Khoá học, Ngữ pháp, Từ vựng, Chính tả, Shadowing, Phát âm, Gia sư AI, Thống kê.
- Route `(app)/[program]/[[...slug]]` → `<ComingSoon>` cho mọi trang chưa làm; sprint sau thêm route cụ thể (ưu tiên hơn).
- `/` → `/{profiles.program}/dashboard`.
- Công tắc chương trình ghi `profiles.program` rồi chuyển `/{p}/dashboard`.
- Giao diện: `system | light | dark`; class `dark` trên `<html>`, script chặn nháy trắng đọc `localStorage.theme`; lưu `profiles.theme`.
- Ngôn ngữ: `t(locale, key)` trong `lib/i18n.ts`; mặc định `vi`; lưu `profiles.locale`.
- Header nhận `{ streak, xp, level }` từ `getProgressSummary()` ([F3](F3-progress-xp-streak.md)).

## Luồng

```text
Vào /  → /ielts/dashboard ("Sắp có")
Bấm TOEIC → ghi profile → /toeic/dashboard
Bấm ☀/🌙 → đổi class dark + lưu
Dưới 1024px → ☰ mở sheet menu, bấm mục thì đóng
```

## Mô tả

- Sidebar 256px (≥ 1024px), 3 nhóm Học tập · Luyện tập · Tiện ích, mục đang chọn `aria-current="page"`.
- Header 56px: công tắc IELTS/TOEIC · chuỗi · XP · chip cấp · VI/EN · sáng/tối/hệ thống · ⚙.
- Màn hình: [design/screens.md](design/screens.md) · token: [design-system.md](../design-system.md).
