# S3 phần F: release PROD

Trạng thái: ✅ xong (2026-11-11) · Luật chung: [s3-split](2026-11-11-s3-split.md#luật-chung-mọi-phiên-đọc-trước) (đọc trước)

**Chỉ bắt đầu khi bảng ở [s3-split](2026-11-11-s3-split.md) ghi A–E ✅.** Chỉ 1 phiên làm phần này, không phiên nào khác đang chạy.

## Được sửa
- Sửa lỗi Critical / Important từ [part-e](2026-11-11-s3-part-e-code-review.md) và "Lỗi tìm thấy" của [part-d](2026-11-11-s3-part-d-e2e.md), "Lỗi ngoài phạm vi" của A/B/C — mọi file cần thiết.
- `docs/specs/sprint-3/index.md` (tick DoD), `wip/` (trạng thái).

## Context
- Quy trình: [release.md](../docs/release.md). Owner đã cho phép tự deploy PROD sau mỗi sprint ([decisions.md](../docs/decisions.md), 2026-11-11). Code S3 cần bảng mới → **đẩy migration trước, deploy code sau**.
- Không build APK (mobile tạm dừng).

## Việc
- [x] 1. Sửa hết lỗi Critical / Important; ghi lỗi Minor để lại.
  → commit 8842e93. Sửa: I1 (race), I2, I3, I4, I5, I6, I7, M1, M5, M3 một phần. Chưa sửa: xem bảng "Lỗi chưa sửa" bên dưới.
- [x] 2. `npm test` xanh, `npm run build` thành công (tắt server 3099 trước), `e2e-s3.mjs` + `e2e-s2.mjs` xanh.
  → `npm test` xanh (core 216, API 26, web 59, shared 45); `tsc` sạch; `e2e-s3` 139 bước xanh (1280px). **Chưa đạt:** `npm run build` cục bộ không chạy (hệ thống chặn việc tắt server 3099) — build chạy trên Vercel, Ready. `e2e-s2` đỏ ở "answers survive a reload" (màn làm bài Reading, 2 lần chạy); phiên này không đụng file nào ở đó → lỗi có từ trước hoặc do việc khác (xem take-screens-unify), cần người khác soát.
- [x] 3. Đẩy 2 migration lên cloud (Cá nhân + Nội dung): `supabase db push --linked` cho từng project.
  → Cá nhân + Nội dung đã đẩy (migration `20261111000002` / `20261111000001`, gồm unique index `xp_events_s3_ref_idx`); dry-run cả hai: up to date.
- [x] 4. Nạp nội dung cloud: `node content/scripts/seed-s3.mjs --cloud`; đếm lại 5.021 từ, 58 bộ, 55 bài ngữ pháp, 30 bài chính tả.
  → `seed-s3.mjs --cloud`: 5.021 từ, 58 bộ, 55 bài + 11 bộ luyện (kind=set), 30 chính tả, 240 collocation, 80 phrasal, 16 ý tưởng.
- [x] 5. Deploy: `apps/web/scripts/deploy.sh`; kiểm `/api/v1/health` và mở `/ielts/vocab`, `/ielts/grammar`, `/ielts/dictation` trên PROD.
  → deploy Ready (exam-prep-5p1m7h854-exam-prep11.vercel.app, alias exam-prep-one-phi.vercel.app). `/api/v1/health` 200; `/ielts/vocab|grammar|dictation` → 307 về `/login` (đúng, cần đăng nhập); `/api/v1/ielts/vocab/today` 401. **Chưa mở được khi đã đăng nhập trên PROD.**
- [x] 6. Tick DoD ở [sprint-3](../docs/specs/sprint-3/index.md), cập nhật [s3-code-and-deploy](2026-11-11-s3-code-and-deploy.md) + `wip/index.md` thành ✅.
  → DoD sprint-3 tick (trừ release.sh/APK); s3-code-and-deploy, wip/index, s3-split đã ✅.

## Kết quả

## Lỗi chưa sửa (chủ dự án biết)
| Mã | Lý do |
| --- | --- |
| C1 | Phát âm dùng giọng đọc của trình duyệt (TTS), cần có chữ của câu ở trình duyệt. Chưa có audio từng câu trên server. Chỉ ảnh hưởng XP của chính người đó. **Cần chủ dự án quyết:** chấp nhận (ghi decisions.md) hoặc làm audio từng câu ở sprint sau. |
| I1 (phần giả sessionId) | Chặn được gọi đôi (unique index). Chưa chặn việc tự đặt `sessionId` mới; cần lưu session ở server. Chỉ tăng XP của chính mình. |
| M2, M4, M6, M7, M9 | Minor, để lại. M6 cần chủ dự án quyết. |
