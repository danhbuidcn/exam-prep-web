# Hàng đợi worker

Một worker chạy tại một thời điểm, commit thẳng lên `main`. Việc lấy từ `wip/`; chi tiết từng việc nằm ở file wip.

## Quy tắc
- Lấy việc: dòng `todo` đầu tiên có mọi `Cần` đã `done`.
- Khoá: `.superpowers/queue.lock` (gitignored). Lấy khoá bằng `set -o noclobber; echo "<id> <worker> $(date -Is)" > .superpowers/queue.lock`; lỗi = đang có worker khác chạy, dừng. Xoá khoá khi xong hoặc khi bị chặn.
- Vòng làm: `git pull --rebase` → làm 1 việc → build/test xanh → commit nhỏ, `git add <đường dẫn cụ thể>` → `git push` → đổi trạng thái dòng này thành `done` (commit + push) → xoá khoá → lấy việc kế.
- Hết token: để nguyên khoá, `spawn --resume` sau reset (tài khoản `personal`).
- Không deploy, không `db push` PROD trừ Q11 và khi owner đã `ok`.

## Việc

| ID | Việc | Phạm vi | Cần | Trạng thái | File wip |
| --- | --- | --- | --- | --- | --- |
| Q1 | Từ vựng cov-2: lô 04–14, 16; đọc lại 10%; validate | content/vocab | — | todo | [cov-2](../wip/2026-11-23-vocab-full-cov-2.md) |
| Q2 | Từ vựng cov-4: viết lô, đọc lại 10%; validate | content/vocab | — | todo | [cov-4](../wip/2026-11-23-vocab-full-cov-4.md) |
| Q3 | Từ vựng cov-5: lô 08 trở đi, đọc lại 10%; validate | content/vocab | — | todo | [cov-5](../wip/2026-11-23-vocab-full-cov-5.md) |
| Q4 | Kiểm tra từ vựng đầy đủ: độ phủ, seed local, demo data, review | content/vocab, tools | Q1 Q2 Q3 | todo | [verify](../wip/2026-11-23-vocab-full-verify.md) |
| Q5 | Đồng bộ khảo sát + Cài đặt: `startUnitFromSurvey`, phút/ngày | packages/core, apps/web | — | todo | [code-sync-account](../wip/2026-11-23-code-sync-account.md) |
| Q6 | Đường học theo tầng: mục cuối (web = mockup, e2e, review) | apps/web, tools | — | todo | [code-road-tiers](../wip/2026-11-20-code-road-tiers.md) |
| Q7 | Phát âm F8: audio chặng 0, nội dung chặng 1–3 | content/pronunciation, scripts | — | todo | [code-pronunciation-f8](../wip/2026-11-20-code-pronunciation-f8.md) |
| Q8 | Phát âm F8: nội dung chặng 4–7 + nghe kiểm | content/pronunciation, scripts | Q7 | todo | [code-pronunciation-f8](../wip/2026-11-20-code-pronunciation-f8.md) |
| Q9 | Lộ trình 0→7.0: curriculum.json, validate, bảng theo ngày | content/road, docs | Q4 Q8 | todo | [road-7-curriculum](../wip/2026-11-23-road-7-curriculum.md) |
| Q10 | Lộ trình 0→7.0: mockup Hôm nay + Lộ trình | docs/specs/design, tools | Q9 | todo | [road-7-mockup](../wip/2026-11-23-road-7-mockup.md) |
| Q11 | Lộ trình 0→7.0: code core + API + web + e2e | packages/core, apps/web | Q5 Q6 Q10 | todo | [road-7-code](../wip/2026-11-23-road-7-code.md) |
| Q12 | Release tổng lên PROD | toàn repo | Q1–Q11 + owner `ok` | blocked | [release-all](../wip/2026-11-23-release-all.md) · [single-db-cloud](../wip/2026-11-23-single-db-cloud.md) |

## Chưa xếp hàng
- `2026-11-18-road-daily-step`: chờ owner chốt mockup v4.
- `2026-11-19-integrate-release`: thay bằng Q12.
- `2026-11-06-release-process` (app Expo), `s1-part2` mobile: sau khi xong web.

## Song song sau này
Nhóm nội dung (Q1–Q4, Q7–Q9) và nhóm code (Q5, Q6, Q11) chạm thư mục khác nhau. Nếu cần nhanh hơn: mỗi worker một worktree, nhánh ngắn, rebase + merge fast-forward vào `main`.
