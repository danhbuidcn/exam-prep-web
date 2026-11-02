// @vitest-environment node
import { describe, it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, existsSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const scripts = path.resolve(__dirname, "../../scripts");
const run = (script: string, args: string[], env: Record<string, string>, input?: string) =>
  spawnSync("bash", [path.join(scripts, script), ...args], {
    env: { ...process.env, ...env },
    input,
    encoding: "utf8",
  });

describe("backup.sh", () => {
  it("writes an archive containing db.sql, latest.txt, and prunes to 14", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "bk-"));
    const res = run("backup.sh", [], { BACKUP_DIR: dir });
    expect(res.status, res.stderr).toBe(0);
    const archives = readdirSync(dir).filter((f) => /^backup-\d{8}-\d{4}\.tar\.gz$/.test(f));
    expect(archives).toHaveLength(1);
    expect(existsSync(path.join(dir, "latest.txt"))).toBe(true);
    expect(readFileSync(path.join(dir, "latest.txt"), "utf8").trim()).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    const list = spawnSync("tar", ["tzf", path.join(dir, archives[0])], { encoding: "utf8" });
    expect(list.stdout).toContain("db.sql");
    expect(list.stdout).toContain("auth.sql");
    const db = spawnSync("tar", ["xzOf", path.join(dir, archives[0]), "db.sql"], { encoding: "utf8", maxBuffer: 1 << 28 });
    expect(db.stdout).not.toMatch(/CREATE SCHEMA (auth|storage)\b/);

    for (let i = 1; i <= 15; i++) {
      writeFileSync(path.join(dir, `backup-20200101-00${String(i).padStart(2, "0")}.tar.gz`), "x");
    }
    expect(run("backup.sh", [], { BACKUP_DIR: dir }).status).toBe(0);
    expect(readdirSync(dir).filter((f) => f.startsWith("backup-"))).toHaveLength(14);
    rmSync(dir, { recursive: true, force: true });
  });

  it("expands a leading ~ in BACKUP_DIR", () => {
    const home = mkdtempSync(path.join(tmpdir(), "home-"));
    mkdirSync(home, { recursive: true });
    const res = run("backup.sh", [], { BACKUP_DIR: "~/bk", HOME: home });
    expect(res.status, res.stderr).toBe(0);
    expect(existsSync(path.join(home, "bk", "latest.txt"))).toBe(true);
    rmSync(home, { recursive: true, force: true });
  });
});

describe("restore.sh", () => {
  it("refuses to run without a file argument", () => {
    const res = run("restore.sh", [], {});
    expect(res.status).not.toBe(0);
    expect(res.stderr).toMatch(/usage/i);
  });

  it("aborts unless 'yes' is typed", () => {
    const res = run("restore.sh", [path.join(scripts, "backup.sh")], {}, "no\n");
    expect(res.status).not.toBe(0);
    expect(res.stdout + res.stderr).toMatch(/abort/i);
  });
});

describe("restore.sh safety", () => {
  const fakeDocker = () => {
    const bin = mkdtempSync(path.join(tmpdir(), "fake-bin-"));
    const log = path.join(bin, "calls.log");
    writeFileSync(path.join(bin, "docker"), `#!/usr/bin/env bash\necho "$@" >> "${log}"\ncat >> "${log}.in"\n`, { mode: 0o755 });
    return { bin, log };
  };
  const archive = (files: Record<string, string>) => {
    const dir = mkdtempSync(path.join(tmpdir(), "ar-"));
    for (const [n, c] of Object.entries(files)) writeFileSync(path.join(dir, n), c);
    const out = path.join(dir, "x.tar.gz");
    spawnSync("tar", ["czf", out, "-C", dir, ...Object.keys(files)]);
    return out;
  };

  it("fails before touching the DB when db.sql is missing", () => {
    const { bin, log } = fakeDocker();
    const res = run("restore.sh", [archive({ "other.txt": "x" })], { PATH: `${bin}:${process.env.PATH}` }, "yes\n");
    expect(res.status).not.toBe(0);
    expect(res.stderr).toMatch(/db\.sql/);
    expect(existsSync(log)).toBe(false);
  });

  it("runs in a single transaction with ON_ERROR_STOP against RESTORE_DB_NAME", () => {
    const { bin, log } = fakeDocker();
    const res = run(
      "restore.sh",
      [archive({ "db.sql": "CREATE SCHEMA public;\nselect 1;\n" })],
      { PATH: `${bin}:${process.env.PATH}`, RESTORE_DB_NAME: "scratch_restore" },
      "yes\n",
    );
    expect(res.status, res.stderr).toBe(0);
    const calls = readFileSync(log, "utf8");
    expect(calls).toContain("--single-transaction");
    expect(calls).toContain("ON_ERROR_STOP=1");
    expect(calls).toContain("scratch_restore");
    // The dump's own CREATE SCHEMA would clash with the one restore.sh creates.
    const sent = readFileSync(`${log}.in`, "utf8");
    expect(sent.match(/^CREATE SCHEMA public;$/gm)).toHaveLength(1);
    expect(sent).toContain("select 1;");
  });
});
