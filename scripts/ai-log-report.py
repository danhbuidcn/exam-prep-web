#!/usr/bin/env python3
"""Read ai_logs/raw/<account>/*.jsonl -> write ai_logs/README.md and ai_logs/sessions/<account>/*.md.

Run: python3 scripts/ai-log-report.py (the Stop hook runs it after every reply).
Purpose: let the next account see what earlier sessions did. Adapted from ai_exam_project/scripts/ai-log-report.py.
"""
import json
import re
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LOGS = ROOT / "ai_logs"
RAW = LOGS / "raw"
SESSIONS = LOGS / "sessions"
TZ = timezone(timedelta(hours=7))
TEXT_MAX = 3000

# Blocks Claude Code injects into prompts; not typed by the user
NOISE = re.compile(r"<(system-reminder|ide_opened_file|ide_selection|local-command-stdout)>.*?</\1>", re.S)


def local(ts):
    return datetime.fromisoformat(ts.replace("Z", "+00:00")).astimezone(TZ)


def cut(text, n=TEXT_MAX):
    text = text.strip()
    return text if len(text) <= n else text[:n] + f"\n… (rút gọn, còn {len(text) - n} ký tự)"


def one_line(text, n=140):
    text = " ".join(text.split()).replace("|", "/")
    return text if len(text) <= n else text[:n] + "…"


def prompt_text(content):
    if isinstance(content, str):
        parts = [content]
    else:
        parts = [b.get("text", "") for b in content if b.get("type") == "text"]
    text = NOISE.sub("", "\n".join(parts))
    text = re.sub(r"</?pasted_content[^>]*>", "", text)
    return text.strip()


def tool_summary(block):
    inp = block.get("input") or {}
    for key in ("file_path", "command", "skill", "pattern", "description", "prompt", "url", "query"):
        if inp.get(key):
            return f"`{block['name']}` {key}: {cut(str(inp[key]).replace(chr(10), ' '), 200)}"
    return f"`{block['name']}`"


def parse(account, path):
    s = {
        "account": account, "session": path.stem, "file": path, "start": None, "end": None,
        "prompts": 0, "replies": 0, "tools": 0, "in": 0, "out": 0, "cache_write": 0, "cache_read": 0,
        "title": "", "last_prompt": "", "events": [],
    }
    seen = set()
    for line in path.read_text(encoding="utf-8").splitlines():
        try:
            e = json.loads(line)
        except ValueError:
            continue
        t = e.get("type")
        ts = e.get("timestamp")
        if ts and t in ("user", "assistant"):
            s["start"] = min(s["start"] or ts, ts)
            s["end"] = max(s["end"] or ts, ts)
        if t == "ai-title":
            s["title"] = e.get("aiTitle", "")
        elif t == "user" and not e.get("isMeta") and not e.get("isSidechain"):
            text = prompt_text(e["message"]["content"])
            if text:
                s["prompts"] += 1
                s["last_prompt"] = text
                s["events"].append(("user", ts, text))
        elif t == "assistant":
            msg = e["message"]
            if msg.get("model") == "<synthetic>":
                continue
            mid = msg.get("id")
            if mid not in seen:
                seen.add(mid)
                u = msg.get("usage") or {}
                s["replies"] += 1
                s["in"] += u.get("input_tokens", 0)
                s["out"] += u.get("output_tokens", 0)
                s["cache_write"] += u.get("cache_creation_input_tokens", 0)
                s["cache_read"] += u.get("cache_read_input_tokens", 0)
            if e.get("isSidechain"):
                continue
            for b in msg.get("content") or []:
                if b.get("type") == "text" and b["text"].strip():
                    s["events"].append(("claude", ts, b["text"]))
                elif b.get("type") == "tool_use":
                    s["tools"] += 1
                    s["events"].append(("tool", ts, tool_summary(b)))
    return s if s["start"] else None


def md_path(s):
    return SESSIONS / s["account"] / f"{local(s['start']):%Y-%m-%d_%H%M}_{s['session'][:8]}.md"


def write_session(s):
    out = [f"# {s['title'] or s['session']}", "",
           f"- Tài khoản: {s['account']} · Phiên: `{s['session']}`",
           f"- Thời gian: {local(s['start']):%Y-%m-%d %H:%M} → {local(s['end']):%Y-%m-%d %H:%M}",
           f"- Prompt: {s['prompts']} · Lượt Claude trả lời: {s['replies']} · Lệnh tool: {s['tools']}",
           f"- Token: vào {s['in']:,} · ra {s['out']:,} · ghi cache {s['cache_write']:,} · đọc cache {s['cache_read']:,}",
           f"- Log gốc: [{s['file'].name}](../../raw/{s['account']}/{s['file'].name})", ""]
    for kind, ts, text in s["events"]:
        hhmm = f"{local(ts):%H:%M}" if ts else ""
        if kind == "user":
            out += [f"## 👤 {hhmm}", "", cut(text), ""]
        elif kind == "claude":
            out += [f"**🤖 Claude** {hhmm}", "", cut(text), ""]
        else:
            out += [f"- 🔧 {text}", ""]
    p = md_path(s)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text("\n".join(out), encoding="utf-8")


def main():
    sessions = [s for path in sorted(RAW.glob("*/*.jsonl")) if (s := parse(path.parent.name, path))]
    sessions.sort(key=lambda s: s["end"], reverse=True)

    for s in sessions:
        write_session(s)

    now = datetime.now(TZ)
    out = ["# Log Claude", "",
           f"Cập nhật: {now:%Y-%m-%d %H:%M} · Sinh tự động bởi `scripts/ai-log-report.py` sau mỗi lượt Claude trả lời. Không sửa tay.", "",
           "Bàn giao: đọc `wip/index.md` và mục Handoff của việc đang làm trước; chưa rõ thì mở phiên mới nhất dưới đây.", "",
           "| Kết thúc | Bắt đầu | Tài khoản | Nội dung | Prompt cuối | Chi tiết |",
           "|---|---|---|---|---|---|"]
    for s in sessions:
        rel = md_path(s).relative_to(LOGS)
        out.append(f"| {local(s['end']):%Y-%m-%d %H:%M} | {local(s['start']):%Y-%m-%d %H:%M} | {s['account']} | "
                   f"{one_line(s['title'] or '', 60)} | {one_line(s['last_prompt'])} | [xem]({rel}) |")
    out += ["", "Log gốc `.jsonl` ở `raw/<tài khoản>/` (secret đã che bằng `***`).", ""]
    (LOGS / "README.md").write_text("\n".join(out), encoding="utf-8")
    print(f"{len(sessions)} phiên → {LOGS / 'README.md'}")


if __name__ == "__main__":
    main()
