#!/usr/bin/env python3
"""Convert the remaining rows of docs/queue.md (old runner table) into one coord-run plan.

Usage: tools/queue-to-plan.py [docs/queue.md] [out-plan.md]   (out omitted: print to stdout)
Only `todo` rows become `## Mục: Q<id>` (table order kept = run order). `done` / `skipped*` / `blocked*` rows are
dropped and so are dependencies on them (the old runner treated them as satisfied). `hold` or an unknown status
is an error: nothing is silently lost.
"""
import re
import sys

DEPLOY_IDS = ("Q12", "Q15", "Q18", "Q19", "Q20")
RELEASE = ("Làm đúng quy trình `docs/release.md`: sao lưu DB PROD ra ngoài repo trước (`pg_dump`), `db push --dry-run` xanh, "
           "deploy bằng `apps/web/scripts/deploy.sh`, kiểm PROD, lỗi thì Instant Rollback trên Vercel. "
           "Không mua, không xoá project. Supabase local tắt: tự bật (`docker compose up -d` hoặc `npm run db:start`) rồi chạy e2e.")
DROP = ("done", "skipped", "blocked")


def rows(text):
    out = []
    for line in text.splitlines():
        c = [x.strip() for x in line.strip().strip("|").split("|")]
        if len(c) == 6 and re.fullmatch(r"Q\d+[a-z]?", c[0]):
            wip = re.search(r"\(\.\./(wip/[^)]+)\)", c[5])
            out.append(dict(id=c[0], title=c[1], need=c[3], status=c[4], wip=wip.group(1) if wip else ""))
    return out


def deps(need):
    ids = []
    for a, b in re.findall(r"Q(\d+[a-z]?)(?:–Q(\d+))?", need):
        ids += [f"Q{i}" for i in range(int(a), int(b) + 1)] if b else [f"Q{a}"]
    return ids


def convert(text):
    todo = []
    for r in rows(text):
        s = r["status"].split(":")[0].strip()
        if s == "todo":
            if not r["wip"]:
                raise SystemExit(f"{r['id']}: no wip link")
            todo.append(r)
        elif s not in DROP:
            raise SystemExit(f"{r['id']}: status '{r['status']}' is not todo/done/skipped/blocked; fix the table first")
    ids = {r["id"] for r in todo}
    parts = ["# Hàng đợi exam-prep-web (coord-run)", "Nhánh: main", "",
             "Sinh từ `docs/queue.md` bằng `tools/queue-to-plan.py`. Mỗi mục = một việc; chi tiết nằm ở file wip được trỏ tới. "
             "`Phụ thuộc:` mềm giữ đúng thứ tự cũ.", ""]
    for r in todo:
        d = [x for x in deps(r["need"]) if x in ids]
        parts += [f"## Mục: {r['id']}"]
        if d:
            parts.append("Phụ thuộc: " + ", ".join(d))
        deploy = r["id"] in DEPLOY_IDS or "🚀" in r["title"]
        if deploy:
            parts.append("Deploy: có")
        parts += ["", f"{r['title']} — chi tiết ở `{r['wip']}` (đọc Handoff + checklist; không làm lại bước đã tick). "
                  "Làm thẳng trên `main`, commit nhỏ, push sau mỗi lô.",
                  *([RELEASE] if deploy else ["Không deploy, không `db push` PROD."]), "",
                  f"- [ ] {r['id']}: mọi bước trong `{r['wip']}` đã tick và kết quả đã ghi (tick ô này CUỐI CÙNG). "
                  "Kẹt thật vì thiếu quyết định owner: ghi `### Handoff` trong mục này rồi dừng.", ""]
    return "\n".join(parts)


if __name__ == "__main__":
    src = sys.argv[1] if len(sys.argv) > 1 else "docs/queue.md"
    res = convert(open(src, encoding="utf-8").read())
    if len(sys.argv) > 2:
        open(sys.argv[2], "w", encoding="utf-8").write(res)
    else:
        print(res)
