# Hàng đợi worker

Một worker chạy tại một thời điểm, commit thẳng lên `main`. Việc lấy từ `wip/`; chi tiết từng việc nằm ở file wip.

## Quy tắc
- Chạy: `tools/queue-run.py` (nền, `nohup setsid`). Lấy dòng `todo` đầu tiên có mọi `Cần` đã `done`, mở 1 worker cho việc đó, chờ xong rồi mở worker việc kế. Mỗi việc một worker, hiện riêng trên panel.
- Worker làm 1 việc: commit nhỏ, `git add <đường dẫn cụ thể>`, push, rồi đổi dòng thành `done`.
- Việc không thành `done` (hết token hoặc `blocked`) → script dừng. Hết token: chạy lại `tools/queue-run.py` sau reset; worker đọc Handoff trong file wip và làm tiếp.
- Không deploy, không `db push` PROD trừ Q12. Owner đã cho phép deploy (2026-11-23 và 2026-11-28: "commit, push, deploy để user dùng được sản phẩm thật"), nên Q12 tự chạy khi Q1–Q11 và Q13 xong (Q4b làm sau, phát hành ở Q15).
- Q12 trước `db push`: sao lưu DB PROD (`pg_dump` ra thư mục ngoài repo); dry-run xanh; sau deploy kiểm PROD, lỗi thì Instant Rollback trên Vercel.
- Giám sát: `tools/queue-supervisor.sh` chạy lại `queue-run` sau khi hết token và đánh `blocked` việc fail 3 lần liên tiếp.

## Việc

| ID | Việc | Phạm vi | Cần | Trạng thái | File wip |
| --- | --- | --- | --- | --- | --- |
| Q1 | Từ vựng cov-2: lô 04–14, 16; đọc lại 10%; validate | content/vocab | — | done | [cov-2](../wip/2026-11-23-vocab-full-cov-2.md) |
| Q2 | Từ vựng cov-4: viết lô, đọc lại 10%; validate | content/vocab | — | done | [cov-4](../wip/2026-11-23-vocab-full-cov-4.md) |
| Q3 | Từ vựng cov-5: lô 08 trở đi, đọc lại 10%; validate | content/vocab | — | done | [cov-5](../wip/2026-11-23-vocab-full-cov-5.md) |
| Q4 | Kiểm tra từ vựng đầy đủ: độ phủ, seed local, demo data, review | content/vocab, tools | Q1 Q2 Q3 | done | [verify](../wip/2026-11-23-vocab-full-verify.md) |
| Q13 | Docker một lệnh: Supabase local + web + công cụ chạy trong container | docker-compose, README | — | done | [docker-one-command](../wip/2026-11-28-docker-one-command.md) |
| Q5 | Đồng bộ khảo sát + Cài đặt: `startUnitFromSurvey`, phút/ngày | packages/core, apps/web | — | done | [code-sync-account](../wip/2026-11-23-code-sync-account.md) |
| Q6 | Đường học theo tầng: mục cuối (web = mockup, e2e, review) | apps/web, tools | — | done | [code-road-tiers](../wip/2026-11-20-code-road-tiers.md) |
| Q7 | Phát âm F8: audio chặng 0, nội dung chặng 1–3 | content/pronunciation, scripts | — | done | [code-pronunciation-f8](../wip/2026-11-20-code-pronunciation-f8.md) |
| Q8 | Phát âm F8: nội dung chặng 4–7 + nghe kiểm | content/pronunciation, scripts | Q7 | done | [code-pronunciation-f8](../wip/2026-11-20-code-pronunciation-f8.md) |
| Q9 | Lộ trình 0→7.0: curriculum.json, validate, bảng theo ngày | content/road, docs | Q4b Q8 | done | [road-7-curriculum](../wip/2026-11-23-road-7-curriculum.md) |
| Q10 | Lộ trình 0→7.0: mockup Hôm nay + Lộ trình | docs/specs/design, tools | Q9 | done | [road-7-mockup](../wip/2026-11-23-road-7-mockup.md) |
| Q11 | Lộ trình 0→7.0: code core + API + web + e2e | packages/core, apps/web | Q5 Q6 Q10 | done | [road-7-code](../wip/2026-11-23-road-7-code.md) |
| Q14 | Web lên Cloudflare Workers (bản preview, không cắt PROD) | apps/web, scripts, docs | Q13 | skipped: bundle gzip 3137 KiB vượt trần free 3 MiB; PROD giữ Vercel, làm lại khi cắt được bundle | [cloudflare-hosting](../wip/2026-11-28-cloudflare-hosting.md) |
| Q12 | Release tổng lên PROD | toàn repo | Q1–Q11, Q13 | done | [release-all](../wip/2026-11-23-release-all.md) · [single-db-cloud](../wip/2026-11-23-single-db-cloud.md) |
| Q16 | Kiểm bản đã release: e2e local (luồng người mới, Hôm nay, Lộ trình, từ vựng), chụp ảnh vào `docs/reviews/2026-11-23-release/`, smoke PROD không đăng nhập; sửa lỗi Critical/Major rồi ghi bản vá | tools, docs/reviews | Q12 | done | [release-verify](../wip/2026-11-28-release-verify.md) |
| Q4b | Từ vựng: viết 157 nhóm Đợt 2 plan-v2 (p2-a2/b1/b2) + `skilful`, chạy lại độ phủ + seed + demo data | content/vocab, tools | Q4 | done | [p2-groups](../wip/2026-11-28-vocab-p2-groups.md) |
| Q15 | Release nội dung Đợt 2: nạp từ vựng mới lên DB PROD (`seed.mjs`), deploy, kiểm PROD | content/vocab, deploy | Q4b Q12 | done | [release-vocab-p2](../wip/2026-11-28-release-vocab-p2.md) |
| Q17 | Trang Hướng dẫn sử dụng (trong Tài khoản): nội dung + mockup | docs/specs/design, content | Q4b Q15 Q16 | done | [user-guide-mockup](../wip/2026-11-28-user-guide-mockup.md) |
| Q18 | Trang Hướng dẫn sử dụng: code + deploy PROD | apps/web, docs | Q17 | done | [user-guide-code](../wip/2026-11-28-user-guide-code.md) |
| Q19 | Sidebar chậm ~1s trên PROD: đo, tối ưu truy vấn/cache/staleTimes, deploy | apps/web, packages/core | Q18 | done | [nav-latency](../wip/2026-11-28-nav-latency.md) |
| Q20 | Sửa UI: ô nhập chat có scroll, chat lệch mockup, Hôm nay trống ở desktop (mockup trước, rồi code + deploy) | apps/web, docs/specs/design | Q19 | done | [ui-fixes-chat-today](../wip/2026-11-28-ui-fixes-chat-today.md) |
| Q20b | Khôi phục bản đồ "Đường học" F11 (nút 3D lượn theo bước, chặng) làm màn Lộ trình trên chương trình 0→7.0; Hôm nay là lối tắt (mockup → code) | apps/web, docs/specs/design | Q20 | todo | [road-map-view](../wip/2026-11-29-road-map-view.md) |
| Q21 | Kiểm kê toàn bộ chỗ chưa hoàn thiện + chuẩn danh sách/phân trang (spec + mockup) | docs/specs, docs/specs/design | Q20 | done | [completeness-audit](../wip/2026-11-28-completeness-audit.md) |
| Q22 | Phân trang/tìm/lọc cho mọi danh sách dài (mockup → code) 🚀 | apps/web, packages/core, apps/api | Q21 | todo | [lists-pagination](../wip/2026-11-28-lists-pagination.md) |
| Q22b | UI mượt như mockup: bấm nav/lọc/trang kế phản hồi <100 ms, optimistic khi ghi, prefetch + cache client có vô hiệu hoá 🚀 | apps/web, packages/core | Q22 | todo | [instant-feel](../wip/2026-11-29-instant-feel.md) |
| Q23 | Viết nốt 214 gốc từ còn lại (bỏ khối "Sắp có · N gốc") | content/vocab, content/scripts | Q22b | todo | [roots-content](../wip/2026-11-28-roots-content.md) |
| Q24 | Viết nội dung các chặng phát âm còn "Sắp có · N bước" | content/pronunciation, scripts | Q23 | todo | [pronunciation-units](../wip/2026-11-28-pronunciation-units.md) |
| Q25 | Từ vựng cấp còn "Sắp có", Ngữ pháp chủ đề "Sắp có" + nạp nội dung Q23–Q25 lên PROD 🚀 | content, apps/web, scripts | Q24 | todo | [vocab-grammar-levels](../wip/2026-11-28-vocab-grammar-levels.md) |
| Q26 | Nhật ký lỗi Viết/Nói (thay "Sắp có — lỗi lặp trong bài Viết/Nói") | apps/web, packages/core, apps/api, docs/specs/design | Q25 | todo | [error-log-ws](../wip/2026-11-28-error-log-ws.md) |
| Q27 | Công cụ: dán bài để chấm + sinh bài mẫu (thay "Sắp có" ở Công cụ) | apps/web, packages/core, apps/api, docs/specs/design | Q26 | todo | [tools-grade-sample](../wip/2026-11-28-tools-grade-sample.md) |
| Q28 | Shadowing: tự thêm audio riêng (thay "Adding your own audio is coming soon") | apps/web, apps/api, supabase, docs/specs/design | Q27 | todo | [shadowing-upload](../wip/2026-11-28-shadowing-upload.md) |
| Q29 | Các mục "Sắp có" còn lại của Đề thi thử/S4/tab IELTS + deploy cả cụm Q26–Q29 🚀 | apps/web, supabase, scripts | Q28 | todo | [exam-tabs-s4soon](../wip/2026-11-28-exam-tabs-s4soon.md) |
| Q30 | Ẩn chương trình/mục chưa làm, bỏ trang ComingSoon | apps/web, packages/shared | Q29 | todo | [hide-unbuilt-programs](../wip/2026-11-28-hide-unbuilt-programs.md) |
| Q30b | Điều hướng 2 chiều trong bài làm: quay lại bước trước, giữ đáp án, chống Enter nhầm (mockup → code) | apps/web, docs/specs/design | Q30 | todo | [step-back-navigation](../wip/2026-11-28-step-back-navigation.md) |
| Q31 | Rà UX toàn bộ màn (mockup → code): khoảng trống, độ rộng, trạng thái, điện thoại | apps/web, docs/specs/design | Q30b | todo | [ux-polish-sweep](../wip/2026-11-28-ux-polish-sweep.md) |
| Q32 | Tối ưu hiệu năng toàn app: ngân sách, cache nội dung, bundle, ảnh/audio | apps/web, packages/core | Q31 | todo | [performance-sweep](../wip/2026-11-28-performance-sweep.md) |
| Q33 | Kiểm cuối: không còn chữ "Sắp có", e2e toàn bộ, deploy bản hoàn thiện 🚀 | tools, apps/web, docs | Q32 | todo | [final-sweep-release](../wip/2026-11-28-final-sweep-release.md) |
| Q34 | Hướng dẫn sử dụng v2: mục đầu menu người dùng, trang riêng /guide, nội dung đầy đủ + ảnh + FAQ (mockup → code) 🚀 | apps/web, docs/specs/design, tools | Q33 | todo | [user-guide-v2](../wip/2026-11-28-user-guide-v2.md) |

## Chưa xếp hàng
- `2026-11-18-road-daily-step`: chờ owner chốt mockup v4.
- `2026-11-19-integrate-release`: thay bằng Q12.
- `2026-11-06-release-process` (app Expo), `s1-part2` mobile: sau khi xong web.

## Làn chạy (2026-11-29, owner cho 2 worker cùng lúc)
Làn A (main): `QUEUE_SKIP=Q21,Q22 tools/queue-run.py` — Q20b rồi Q23+. Làn B (`.worktrees/lane-b`, nhánh theo dõi origin/main): `QUEUE_ONLY=Q21,Q22` — Q21 độc lập Q20b (chỉ docs/specs + mockup danh sách).

## Song song sau này
Nhóm nội dung (Q1–Q4, Q7–Q9) và nhóm code (Q5, Q6, Q11) chạm thư mục khác nhau. Nếu cần nhanh hơn: mỗi worker một worktree, nhánh ngắn, rebase + merge fast-forward vào `main`.
