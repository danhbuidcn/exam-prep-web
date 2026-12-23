# Rà việc đang làm / đang dở

## Input
Owner (2026-12-23): vừa clone lại repo vào `~/Documents/Projects/laboratory/exam-prep-web`. Cho worker tìm hiểu việc gì đang làm, việc gì đang dang dở.

## Context
- Chỉ đọc, không sửa code, không deploy, không push code.
- Nguồn: `wip/index.md` (bảng việc, nhiều dòng còn `🔄` / `⏳` từ 11–12/2026), các file `wip/*.md` có ô `- [x]`, `git log`, nhánh `origin/*`, PR mở trên GitHub (`gh pr list`), `docs/` (decision, release).
- Ví dụ dòng nghi cũ: `2026-11-29 queue.md 🔄 đang chạy`, `2026-12-03 sprint-learn-ahead.md 🔄`, `2026-12-07 roots-tutor.md ⏳`.
- Env (`apps/web/.env.local`) chưa có; owner sẽ lấy từ Google Drive sau. Không cần env cho việc này.
- Cỡ: S.

## Plan
- [x] Liệt kê mọi dòng `wip/index.md` chưa ✅ (🔄, ⏳, ⏸, "còn: …"); mở file wip tương ứng, đếm ô `- [x]` còn lại
- [x] Đối chiếu với `git log`, nhánh `origin/*`, `gh pr list --state open`: việc đã làm xong thật nhưng index chưa cập nhật, hay còn dở thật
- [ ] Phân 3 nhóm: Đang làm dở (có code/nhánh dở) · Chờ trong hàng đợi (chưa bắt đầu) · Index cũ (thực tế đã xong/bỏ)
- [ ] Ghi bảng kết quả vào `## Kết quả` (cột: việc, file, trạng thái thật, bằng chứng, việc còn lại, đề xuất bước tiếp)

## Kết quả

Rà lúc 2026-12-23. Chỉ đọc; không đổi code. Không có nhánh `origin/*` nào ngoài `main`; `gh pr list --state open` trống. Mọi việc nằm trên `main` (1190 commit, mới nhất 2026-12-22 = release v0.6.0).

**Kết luận:** chỉ **3 việc dở thật**. Phần lớn dòng `🔄`/`⏳` trong `wip/index.md` là index cũ: việc đã xong và deploy nhưng dòng chưa đổi.

### Nhóm 1 · Đang làm dở (có code dở / chờ owner)
| Việc | File | Trạng thái thật | Bằng chứng | Còn lại | Bước tiếp đề xuất |
| --- | --- | --- | --- | --- | --- |
| Tốc độ ≥ 8/10, vòng 2 | [speed-8](2026-12-03-speed-8.md) | Dở: 2/3 mục vòng 2 xong | Commit `perf(web): tutor side panel…` 2026-12-17; ô `- [ ] INP ≤ 150 ms; Từ vựng/Ngữ pháp/Cài đặt/Hướng dẫn` còn mở | Đo/giảm INP; 4 màn Lighthouse 84–88 | Đo lại trên PROD, sửa màn thấp nhất |
| Lỗi giao diện đăng nhập/đăng ký | [open-signup-google](2026-12-08-open-signup-google.md) | Chờ owner | Ô `Lỗi giao diện: chờ owner nói rõ màn/lỗi` | Owner chỉ rõ màn và lỗi | Owner gửi ảnh/mô tả |
| Sửa app theo lịch 6 tháng | [six-month-plan](2026-12-03-six-month-plan.md) | Chờ owner duyệt | Ô `(Chờ owner) Sửa app cho khớp lịch…` | Phút/ngày tăng dần, Pomodoro, thêm đề, tỉ lệ Nghe/Nói | Owner quyết có làm không |

### Nhóm 2 · Chờ trong hàng đợi (chưa bắt đầu / treo từ trước)
| Việc | File | Trạng thái thật | Bằng chứng | Việc còn lại / đề xuất |
| --- | --- | --- | --- | --- |
| Rà UI/UX Q36b | [ui-ux-pass](2026-12-07-ui-ux-pass.md) | 3 ô mở: rà 4 cỡ × sáng/tối, mockup+spec 4 màn, test cuối | 1 ô ✅, deploy PROD lần 1 đã có | Làm nốt hoặc đóng nếu owner thấy đủ |
| Cloudflare Workers (Q14) | [cloudflare-hosting](2026-11-28-cloudflare-hosting.md) | ⛔ chờ owner chọn | gzip 3137 KiB > 3072 KiB (`docs/decisions.md` 2026-11-28) | Owner chọn: giữ Vercel / cắt bundle / gói trả phí. Đề xuất: giữ Vercel, đóng việc |
| Mobile (Expo, APK) | [release-process](2026-11-06-release-process.md), [s1-part2](2026-11-06-s1-part2-web-mobile.md) | ⏸ tạm dừng, chủ ý | Ghi "tới sprint mobile" | Chưa đến lượt |
| Pronunciation/roadmap cũ `⏸` | [code-road-tiers](2026-11-20-code-road-tiers.md) | ⏸ còn 1 mục | Index dòng 2026-11-20 | Mở file xem mục còn lại |

### Nhóm 3 · Index cũ (thực tế đã xong, dòng chưa cập nhật)
| Dòng index | Bằng chứng (git log / file) | Đề xuất |
| --- | --- | --- |
| `queue` 🔄 (Q20b–Q34) | Q22b, Q26–Q29, Q30b, Q34 đều có commit "deployed to PROD"; Q36c/d/e, Q40, Q41a sau đó; ô còn mở duy nhất là Q33, bị thay bởi release v0.2.0–v0.6.0 | Đổi `✅ xong` |
| `sprint-learn-ahead` 🔄 (Q35–Q41) | Mọi file con ✅: learn-ahead, micro-lessons, more-tests, ai-speaking, ui-redesign, sprint-release (v0.3.0, 2026-12-08), simple-structure | Đổi `✅ xong`; chỉ còn speed-8 vòng 2 (ghi riêng) |
| `roots-tutor` (Q36e), `road-side-scroll` (Q36d), `lesson-screens` (Q36c) ⏳ | Mỗi file 100% ô `[x]`; commit `docs(wip): Q36c/Q36d … deployed to PROD` 2026-12-07; e2e roots-tutor 2026-12-08 | Đổi `✅ xong` |
| `user-guide-v2` (Q34), `step-back-navigation` (Q30b), `hide-unbuilt-programs` (Q30), `roots-content` (Q23), `vocab-p2-groups` (Q4b), `release-vocab-p2` (Q15), `lists-pagination` (Q22), `instant-feel` (Q22b), `error-log-ws` (Q26), `performance-sweep` (Q32) ⏳ | Mỗi file 100% `[x]` và có `## Kết quả`; commit result tương ứng | Đổi `✅ xong` |
| `final-sweep-release` (Q33) ⏳ | 3 ô mở nhưng lỗi chuyển trang PROD đã sửa (commit `Q41a result, list paging fix deployed` 2026-12-07); lists-e2e chạy lại 2026-12-11; release v0.2.0–v0.6.0 đã deploy | Đổi `✅ xong` (hoặc tick ô theo bằng chứng) |
| `refactor-principles` ✅ nhưng còn ô P4/P7 | Index ghi ✅ deploy PROD `63ff7f2d`; commit refactor core 2026-12-10/11 | Kiểm lại ô P4, P7 rồi tick |
| `ep-profile-for-coordinator`, `ep-queue-to-coord-run`, `pull-mockup-review`, `s5-docs-mockup`, `s3-followups-release`, `docker-dev`, `autonomous-research-build`, `two-projects-code`, … (tháng 10–11) | Dòng cũ 🔄/⏳; sản phẩm đã ở v0.6.0 trên PROD nên phần lớn vô hiệu | Owner duyệt đóng hàng loạt (ghi "đã bỏ"/✅) |

### Không tự làm (để owner/coordinator quyết)
- Không sửa `wip/index.md` (quy tắc của task); đề xuất trên là danh sách dòng cần đổi.
- Cần `apps/web/.env.local` để chạy lại test/đo tốc độ: chưa có (owner lấy từ Google Drive).

**Quyết định tự chọn:** coi "xong" khi file có đủ ô `[x]` + commit kết quả/deploy; coi "dở" khi còn ô mở có ghi chú đang làm hoặc chờ owner.
Kinh nghiệm: không có gì mới.
Đã dọn: không chạy tiến trình hay file tạm nào.

## MR
Title: docs(wip): status review of unfinished work after re-clone

Summary
- Adds the result of the status review to `wip/2026-12-23-status-review.md`: every unfinished row of `wip/index.md` checked against `git log`, remote branches and open PRs, split into 3 groups (in progress, queued, stale index).
- Finding: 3 items are really unfinished (speed-8 round 2, open-signup-google UI bug, six-month-plan app changes); most `🔄`/`⏳` rows are stale.

Impact
- Docs only (`wip/`). No code, config or deploy change.

Note
- Tested by reading: `git log`, `git branch -r`, `gh pr list --state open` (empty), checkbox counts in each `wip/*.md`.
- `wip/index.md` stale rows are not fixed here; the coordinator decides.
