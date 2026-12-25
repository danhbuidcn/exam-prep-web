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
- [ ] `git fetch` rồi merge `origin/wip/release-v1.0.0` vào nhánh này; giải 2 file như Context
- [ ] Không còn chỗ nào import `top-bar`; `npm run check` + tsc + test web xanh (`npm ci` trước nếu thiếu `node_modules`)
- [ ] Commit merge; kiểm `git merge-base --is-ancestor v1.0.0 HEAD` đúng; ghi kết quả

### Kết quả

### MR
