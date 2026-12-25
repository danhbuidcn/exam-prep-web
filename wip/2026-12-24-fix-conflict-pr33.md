# Gỡ xung đột PR 33 (nhánh release v1.0.0)

## Input
Owner (2026-12-24): "cho 2 worker chạy tiếp", "chạy done thì release luôn".

## Context
- PR https://github.com/danhbuidcn/exam-prep-web/pull/33 kẹt vì xung đột với `main`. v1.0.0 đã phát hành và kiểm PROD đạt; tag `v1.0.0` → `07306eeb` chỉ nằm trên nhánh này, nên phải gộp để tag vào lịch sử `main`.
- 2 file xung đột:
  - `apps/web/src/_app/shell/top-bar.tsx`: `main` đã xoá (commit `5b249a2e`, theo mockup owner duyệt); nhánh chỉ bỏ 1 comment → giữ bản XOÁ.
  - `wip/index.md`: giữ mọi dòng của `main`; dòng release v1.0.0 → `✅ xong`; dòng mobile-code-final → `✅ xong` (review + kiểm cuối đã xong, PR 32 đã gộp).
- Làm trên nhánh mới của plan này (tạo từ `main`): merge `origin/wip/release-v1.0.0` VÀO nhánh này. PR mới gộp xong thì PR 33 tự thành merged. Không đụng worktree `release-v1.0.0`.
- Gộp bằng merge commit, không rebase, không force push (giữ commit có tag).
- Không deploy, không sửa code khác. Cỡ: S.

Lịch: tech-lead

## Mục: Gỡ xung đột
Vai: tech-lead
- [x] `git fetch` rồi merge `origin/wip/release-v1.0.0` vào nhánh này; giải 2 file như Context
- [x] Không còn chỗ nào import `top-bar`; `npm run check` + tsc + test web xanh (`npm ci` trước nếu thiếu `node_modules`)
- [x] Commit merge; kiểm `git merge-base --is-ancestor v1.0.0 HEAD` đúng; ghi kết quả

### Kết quả
- Merge `origin/wip/release-v1.0.0` vào nhánh này bằng merge commit. `top-bar.tsx` giữ bản xoá (như `main`). `wip/index.md`: giữ mọi dòng `main`; release v1.0.0 và mobile-code-final → `✅ xong`; dòng plan này → `✅ xong`.
- Không file nào import `top-bar` (`map-top-bar` là file khác). tsc sạch; test web 233/233 xanh; prettier, eslint web, steiger xanh.
- `npm run check` đỏ ở bước `code-checks comments`: `stats-range-select.tsx` có 1 comment thừa. File này giống hệt `origin/main` → lỗi có sẵn trên `main`, không do merge; không sửa (ngoài phạm vi).
- `git merge-base --is-ancestor v1.0.0 HEAD`: đúng (tag nằm trong lịch sử nhánh).
- Không push, không deploy.
- Đã dọn: không có tiến trình/thư mục tạm (chỉ `node_modules` trong worktree).
- Kinh nghiệm: không có gì mới

### MR
Title: Merge release v1.0.0 branch into main (resolve PR 33 conflicts)

#### Summary
- Merge `wip/release-v1.0.0` (tag `v1.0.0`) into `main` so the tag joins main's history.
- `apps/web/src/_app/shell/top-bar.tsx`: keep it deleted, as on `main`.
- `wip/index.md`: keep all `main` rows; release v1.0.0 and mobile-code-final set to done.

#### Impact
- No code change besides the file `main` already removed. No deploy.

#### Note
- Tested: tsc, `vitest` (233 passed), prettier, eslint, steiger pass; no import of `top-bar` left.
- `npm run check` fails at `code-checks comments` for `stats-range-select.tsx`; the file is identical on `main`, so it is not from this merge.
