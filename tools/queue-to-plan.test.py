"""python3 tools/queue-to-plan.test.py : converter keeps count, order and dependencies of the old table."""
import importlib.util, os, pathlib, sys, unittest

here = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("q2p", here / "queue-to-plan.py")
q2p = importlib.util.module_from_spec(spec); spec.loader.exec_module(q2p)
TABLE = (here.parent / "docs/queue.md").read_text() if "| Q22b |" in (here.parent / "docs/queue.md").read_text() else None
FIX = """| Q1 | a | x | — | done | [w](../wip/a.md) |
| Q2 | b | x | Q1 | todo | [w](../wip/b.md) |
| Q3 | c 🚀 | x | Q1–Q2 | todo | [w](../wip/c.md) |
| Q3b | d | x | Q3 Q9 | todo | [w](../wip/d.md) |
| Q4 | e | x | Q3b | blocked: x | [w](../wip/e.md) |
| Q5 | f | x | Q4 Q3 | todo | [w](../wip/f.md) |
"""


class T(unittest.TestCase):
    def test_fixture(self):
        out = q2p.convert(FIX)
        names = [l[8:] for l in out.splitlines() if l.startswith("## Mục: ")]
        self.assertEqual(names, ["Q2", "Q3", "Q3b", "Q5"])
        self.assertIn("## Mục: Q3\nPhụ thuộc: Q2\nDeploy: có", out)
        self.assertIn("## Mục: Q3b\nPhụ thuộc: Q3\n", out)  # Q9 unknown -> dropped; done/blocked deps dropped
        self.assertIn("## Mục: Q5\nPhụ thuộc: Q3\n", out)
        self.assertNotIn("## Mục: Q2\nPhụ thuộc", out)
        self.assertEqual(out.count("- [ ] "), 4)

    def test_bad_status(self):
        with self.assertRaises(SystemExit):
            q2p.convert("| Q1 | a | x | — | hold | [w](../wip/a.md) |")

    def test_real_table_and_coord_parser(self):
        if TABLE is None:
            self.skipTest("docs/queue.md already converted")
        old = q2p.rows(TABLE)
        todo = [r["id"] for r in old if r["status"] == "todo"]
        out = q2p.convert(TABLE)
        names = [l[8:] for l in out.splitlines() if l.startswith("## Mục: ")]
        self.assertEqual(names, todo)  # same count, same order
        for r in old:
            if r["id"] in todo:
                want = [d for d in q2p.deps(r["need"]) if d in todo]
                body = out.split(f"## Mục: {r['id']}\n")[1].split("\n## ")[0]
                got = [l[11:].split(", ") for l in body.splitlines() if l.startswith("Phụ thuộc: ")]
                self.assertEqual(got[0] if got else [], want, r["id"])
        coord = pathlib.Path(os.environ.get("COORD_ROOT", pathlib.Path.home() / "Documents/projects/AI_coordinator"))
        if (coord / "coord/wip.py").is_file():
            sys.path.insert(0, str(coord))
            from coord import wip
            secs = wip.sections(out)
            self.assertEqual([n for n, _ in secs], todo)
            for n, b in secs:
                self.assertTrue(wip.checklist(b), n)
                self.assertEqual(wip.section_deploy(b), n in q2p.DEPLOY_IDS or "🚀" in next(r["title"] for r in old if r["id"] == n))
            self.assertEqual(wip.branch(out), "main")


unittest.main()
