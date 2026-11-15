#!/usr/bin/env python3
"""Agent status board for headless workers started by tools/claude-worker.sh.

Usage: python3 tools/agent-board.py [port]   (default 4400) -> http://localhost:4400
Reads .superpowers/workers/registry.tsv and <name>.json; auto-refreshes every 10 s.
"""
import html
import json
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORKERS = ROOT / ".superpowers" / "workers"
ACCOUNTS = [("acc1", "~/.claude"), ("acc2", "~/.claude-acc2"), ("acc3", "~/.claude-acc3")]
USAGE_URL = "https://api.anthropic.com/api/oauth/usage"
USAGE_CACHE = ROOT / ".superpowers" / "usage-cache.json"
USAGE_TTL = 300  # the usage endpoint rate-limits (429) when polled often
USAGE_UA = "claude-code/2.1.314"  # the endpoint answers 429 to unknown agents such as Python-urllib


def error_text(e, acc):
    code = getattr(e, "code", None)
    if code == 429:
        return "server tạm chặn"
    if code in (401, 403):
        return f"token hết hạn: mở Claude ở {acc}"
    if isinstance(e, urllib.error.URLError):
        return "offline"
    return type(e).__name__


def _load_cache():
    try:
        return json.loads(USAGE_CACHE.read_text())
    except (OSError, ValueError):
        return {}


def fetch_usage():
    """Subscription usage per account (same source as /usage).

    Cached on disk for 5 min per account so restarts don't refetch; on error the last good
    value is kept and marked stale.
    """
    cache = _load_cache()
    data = []
    for acc, cfg in ACCOUNTS:
        entry = cache.get(acc, {})
        if time.time() - entry.get("at", 0) >= USAGE_TTL:
            try:
                cred = json.loads((Path(cfg).expanduser() / ".credentials.json").read_text())
                req = urllib.request.Request(USAGE_URL, headers={
                    "Authorization": "Bearer " + cred["claudeAiOauth"]["accessToken"],
                    "anthropic-beta": "oauth-2025-04-20", "User-Agent": USAGE_UA})
                entry = {"at": time.time(), "ok_at": time.time(), "err": "",
                         "body": json.loads(urllib.request.urlopen(req, timeout=10).read())}
            except Exception as e:  # 429, expired token, offline
                entry = {**entry, "at": time.time(), "err": error_text(e, acc)}
            cache[acc] = entry
        row = {"acc": acc, "five": None, "five_reset": None, "week": None, "week_reset": None,
               "err": entry.get("err", ""), "stale": False}
        d = entry.get("body") or {}
        for key, name in (("five_hour", "five"), ("seven_day", "week")):
            if d.get(key):
                row[name] = d[key]["utilization"]
                reset = d[key].get("resets_at")  # null right after a reset, until the next use
                row[name + "_reset"] = datetime.fromisoformat(reset).astimezone() if reset else None
        if row["err"] and entry.get("ok_at"):
            row["stale"] = True
            row["err"] = f"cũ · {datetime.fromtimestamp(entry['ok_at']):%H:%M} · {row['err']}"
        elif row["err"]:
            row["err"] = f"chưa lấy được · thử lại {datetime.fromtimestamp(entry['at'] + USAGE_TTL):%H:%M} · {row['err']}"
        data.append(row)
    try:
        USAGE_CACHE.write_text(json.dumps(cache))
    except OSError:
        pass
    return data


def reset_text(t, with_day=False):
    if t is None:
        return ""
    return t.strftime("%d/%m %H:%M") if with_day else t.strftime("%H:%M")


def bar(pct):
    if pct is None:
        return "—"
    tone = "err" if pct >= 90 else "warn" if pct >= 70 else "ok"
    return f"<div class='bar'><i class='{tone}' style='width:{min(pct, 100):.0f}%'></i></div><b>{pct:.0f}%</b>"


def usage_table():
    rows = "".join(
        f"<tr class='{'stale' if u['stale'] else ''}'><td>{u['acc']}</td><td>{bar(u['five'])}</td><td>{reset_text(u['five_reset'])}</td>"
        f"<td>{bar(u['week'])}</td><td>{reset_text(u['week_reset'], True)}</td><td><small>{html.escape(u['err'])}</small></td></tr>"
        for u in fetch_usage())
    return ("<h2>Hạn mức account</h2><div class='wrap'><table><tr><th>Account</th><th>5 giờ</th>"
            "<th>Reset lúc</th><th>7 ngày</th><th>Reset lúc</th><th></th></tr>" + rows + "</table></div><h2>Việc</h2>")


def load_rows():
    rows = {}
    reg = WORKERS / "registry.tsv"
    if not reg.exists():
        return []
    for line in reg.read_text().splitlines():
        parts = line.split("\t")
        if len(parts) < 4:
            continue
        ts, kind, acc, name = parts[:4]
        if kind == "start":
            rows[name] = {"name": name, "acc": acc, "start": ts, "end": None,
                          "workdir": parts[4] if len(parts) > 4 else "",
                          "model": parts[5] if len(parts) > 5 else "",
                          "effort": parts[6] if len(parts) > 6 else "mặc định"}
        elif kind == "end" and name in rows:
            rows[name]["end"] = ts
    for r in rows.values():
        r["status"], r["result"] = "running", ""
        out = WORKERS / f"{r['name']}.json"
        if not r["end"] and out.exists():
            try:
                if "waiting" in json.loads(out.read_text()):
                    r["status"] = "gate"
            except (OSError, ValueError):
                pass
        if r["end"]:
            r["status"] = "error"
            try:
                d = json.loads(out.read_text())
                r["status"] = "error" if d.get("is_error") else "done"
                r["result"] = d.get("result", "")
                used = [m for m in d.get("modelUsage", {}) if "haiku" not in m]
                if used:
                    r["model"] = used[0]
            except (OSError, ValueError):
                r["result"] = (WORKERS / f"{r['name']}.log").read_text()[-2000:] if (WORKERS / f"{r['name']}.log").exists() else ""
    for r in rows.values():
        if r["status"] == "error":
            if "limit" in r["result"]:
                r["status"] = "limit"
            retry = [o["name"] for o in rows.values() if o["name"].startswith(r["name"] + "-")]
            if retry:
                r["status"] = "retried"
                r["result"] = f"Đã chạy lại: {', '.join(retry)}. " + r["result"]
    plan = load_plan()
    for r in rows.values():
        base = next((n for n in plan if r["name"] == n or r["name"].startswith(n + "-")), None)
        r["est"], r["desc"] = (plan[base]["est"], plan[base]["desc"]) if base else (None, "")
    started = {n for n in plan for r in rows.values() if r["name"] == n or r["name"].startswith(n + "-")}
    waiting = [{"name": n, "acc": v["acc"], "start": "", "end": None, "status": "waiting", "result": "",
                "est": v["est"], "desc": v["desc"], "model": "claude-sonnet-5-5", "effort": "medium"} for n, v in plan.items() if n not in started]
    return waiting + sorted(rows.values(), key=lambda r: r["start"], reverse=True)


def load_plan():
    """plan.tsv: name, account, estimated minutes, description — in planned order."""
    plan = {}
    f = WORKERS / "plan.tsv"
    if f.exists():
        for line in f.read_text().splitlines():
            parts = line.split("\t")
            if len(parts) >= 4 and not line.startswith("#"):
                plan[parts[0]] = {"acc": parts[1], "est": int(parts[2]) if parts[2].isdigit() else None, "desc": parts[3]}
    return plan


def model_label(r):
    """'claude-sonnet-5-5' or alias 'sonnet' -> 'Sonnet 5.5 · medium'."""
    m = r.get("model", "")
    m = {"sonnet": "claude-sonnet-5-5", "opus": "claude-opus-5-5", "haiku": "claude-haiku-5-5"}.get(m, m)
    parts = m.removeprefix("claude-").split("-")
    name = parts[0].capitalize() + (" " + ".".join(parts[1:]) if len(parts) > 1 else "")
    return html.escape(f"{name} · {r.get('effort', 'mặc định')}") if m else ""


def eta(r):
    if r["est"] is None:
        return ""
    if r["status"] == "waiting":
        return f"~{r['est']} phút"
    if r["end"]:
        return f"~{r['est']} phút"
    done_at = datetime.fromisoformat(r["start"]) + timedelta(minutes=r["est"])
    late = " (trễ)" if datetime.now(done_at.tzinfo) > done_at else ""
    return f"~{r['est']} phút · xong ~{done_at:%H:%M}{late}"


def minutes(r):
    if not r["start"]:
        return ""
    a = datetime.fromisoformat(r["start"])
    b = datetime.fromisoformat(r["end"]) if r["end"] else datetime.now(a.tzinfo)
    return f"{(b - a).total_seconds() / 60:.0f} phút"


LABEL = {"running": "🔄 đang chạy", "done": "✅ xong", "error": "❌ lỗi", "limit": "⛔ hết hạn mức", "retried": "↪ đã chạy lại", "waiting": "⏳ chờ", "gate": "⏳ chờ máy"}


def page():
    rows = load_rows()
    body = "".join(
        f"<tr class='{r['status']}'><td>{html.escape(r['name'])}<br><small>{html.escape(r['desc'])}</small></td><td>{r['acc']}</td><td>{model_label(r)}</td>"
        f"<td>{LABEL[r['status']]}</td><td>{r['start'][11:16]}</td><td>{minutes(r)}</td><td>{eta(r)}</td>"
        f"<td><details><summary>{html.escape(r['result'][:90])}</summary><pre>{html.escape(r['result'])}</pre></details></td></tr>"
        for r in rows)
    running = sum(r["status"] == "running" for r in rows)
    return f"""<!doctype html><html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="10">
<title>Agent board</title><style>
:root{{--bg:#f7f7f5;--fg:#1d1d1b;--mut:#6b6b66;--line:#e2e2dc;--run:#2563eb;--ok:#15803d;--err:#b91c1c}}
@media (prefers-color-scheme:dark){{:root{{--bg:#151514;--fg:#ececea;--mut:#9a9a94;--line:#2c2c29}}}}
body{{margin:0;padding:16px;background:var(--bg);color:var(--fg);font:14px/1.5 system-ui,sans-serif}}
h1{{font-size:18px;margin:0 0 4px}} p{{color:var(--mut);margin:0 0 16px}}
h2{{font-size:15px;margin:20px 0 8px}} .bar{{display:inline-block;width:120px;height:8px;background:var(--line);border-radius:4px;margin-right:8px;vertical-align:middle;overflow:hidden}} .bar i{{display:block;height:100%}} .ok{{background:var(--ok)}} .warn{{background:#d97706}} .err{{background:var(--err)}}
.wrap{{overflow-x:auto}} table{{border-collapse:collapse;width:100%;min-width:640px}}
th,td{{text-align:left;padding:8px;border-bottom:1px solid var(--line);vertical-align:top}}
th{{color:var(--mut);font-weight:500}} tr.running td:nth-child(3){{color:var(--run)}}
tr.done td:nth-child(3){{color:var(--ok)}} tr.error td:nth-child(3){{color:var(--err)}}
pre{{white-space:pre-wrap;max-width:70ch;font-size:12px}} summary{{cursor:pointer}} small{{color:var(--mut)}} tr.waiting td,tr.gate td{{color:var(--mut)}} tr.stale td:not(:last-child){{opacity:.45}}
</style></head><body><h1>Agent board · exam-prep-web</h1>
<p>Leader: acc2 · Opus 5.5 (khung chat) · Worker: Sonnet 5.5 · medium<br>{running} đang chạy · {len(rows)} việc · tự làm mới mỗi 10 giây · {datetime.now():%H:%M:%S}</p>
{usage_table()}<div class="wrap"><table><tr><th>Việc</th><th>Account</th><th>Model</th><th>Trạng thái</th><th>Bắt đầu</th><th>Thời gian</th><th>Dự kiến</th><th>Kết quả</th></tr>{body}</table></div></body></html>"""


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        data = page().encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4400
    print(f"http://localhost:{port}")
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
