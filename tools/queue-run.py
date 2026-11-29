#!/usr/bin/env python3
"""Run docs/queue.md tasks one worker at a time: pick first runnable `todo`, spawn a worker, wait, repeat.
Usage: tools/queue-run.py [account] [model] [effort]. Stops when nothing is runnable or a task did not reach `done`."""
import os, re, subprocess, sys, pathlib, time
only = [x for x in os.environ.get('QUEUE_ONLY', '').split(',') if x]
skip = [x for x in os.environ.get('QUEUE_SKIP', '').split(',') if x]

root = pathlib.Path(__file__).resolve().parent.parent
q = root / "docs/queue.md"
acc, model, effort = (sys.argv[1:] + ["personal", "sonnet", "medium"][len(sys.argv) - 1:])[:3]


def load():
    rows = []
    for l in q.read_text().splitlines():
        c = [x.strip() for x in l.strip().strip("|").split("|")]
        if len(c) == 6 and re.fullmatch(r"Q\d+[a-z]?", c[0]):
            wip = re.search(r"\(\.\./(wip/[^)]+)\)", c[5])
            rows.append(dict(id=c[0], title=c[1], need=c[3], status=c[4], wip=wip.group(1) if wip else ""))
    return rows


def deps(need):
    ids = []
    for a, b in re.findall(r"Q(\d+[a-z]?)(?:–Q(\d+))?", need):
        if b:
            ids += [f"Q{i}" for i in range(int(a), int(b) + 1)]
        else:
            ids.append(f"Q{a}")
    return ids


while True:
    subprocess.run(["git", "pull", "-q", "--rebase", "--autostash"], cwd=root)
    rows = load()
    st = {r["id"]: r["status"] for r in rows}
    nxt = next((r for r in rows if r["status"] == "todo" and (not only or r["id"] in only) and r["id"] not in skip and all(st.get(d, "").split(":")[0].strip() in ("done", "skipped", "blocked") for d in deps(r["need"]))), None)
    if not nxt:
        waiting = [i for i in skip if st.get(i, "done") != "done"]
        if waiting and any(r["status"] == "todo" for r in rows):
            print("waiting for other lane:", waiting, flush=True)
            time.sleep(300)
            continue
        print("nothing runnable")
        break
    brief = root / f".superpowers/sdd/queue-{nxt['id']}.md"
    release = ("ĐƯỢC deploy và `db push` PROD: owner đã cho phép rõ ràng (2026-11-23 và 2026-11-28: \"commit, push, deploy để user dùng được sản phẩm thật\"; xem docs/decisions.md). Làm theo docs/release.md: sao lưu DB PROD ra ngoài repo trước, `db push --dry-run` xanh, deploy bằng apps/web/scripts/deploy.sh, kiểm PROD, lỗi thì rollback Vercel. Không mua, không xoá project."
               " Nếu Supabase local tắt: tự bật (`docker compose up -d` hoặc `npm run db:start`) rồi chạy e2e/chụp ảnh."
               if nxt["id"] in ("Q12", "Q15", "Q18", "Q19", "Q20") or "🚀" in nxt["title"] else "Không deploy, không `db push` PROD.")
    brief.write_text(f"""Bạn là worker của exam-prep-web, làm đúng 1 việc: {nxt['id']} — {nxt['title']}.
Đọc `docs/queue.md` (quy tắc), file wip `{nxt['wip']}` (Handoff + checklist; không làm lại bước đã tick) và `docs/decisions.md`.
Owner cho tự động hoàn toàn: KHÔNG chờ `ok`, không hỏi lại (bỏ qua "Confirm before acting" trong CLAUDE.md). Làm thẳng trên `main`.
Mỗi bước xong: tick trong file wip, commit nhỏ chỉ tiêu đề (`git add` đường dẫn cụ thể), `git pull --rebase && git push`. {release}
Xong hết: đổi trạng thái dòng {nxt['id']} trong docs/queue.md thành `done`, commit, push. Kẹt thật (thiếu quyết định owner): ghi Handoff vào file wip, đổi thành `blocked` kèm lý do. Hết token: dừng, giữ nguyên trạng thái `todo`.
Cuối: báo cáo ngắn tiếng Việt.
""")
    print("run", nxt["id"], flush=True)
    subprocess.run(["tools/claude-worker.sh", acc, f"ep-{nxt['id'].lower()}", str(brief), str(root), model, effort, nxt["wip"]], cwd=root)
    subprocess.run(["git", "pull", "-q", "--rebase", "--autostash"], cwd=root)
    if {r["id"]: r["status"] for r in load()}[nxt["id"]] != "done":
        print(nxt["id"], "not done; stop (token limit or blocked)")
        break
