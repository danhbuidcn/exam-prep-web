import "server-only";
import { db } from "@/lib/db/server";
import type { Json } from "@exam-prep/shared";

export type JobRow = {
  id: string;
  user_id: string;
  kind: string;
  input: NonNullable<Json>;
  input_hash: string;
  status: "pending" | "running" | "done" | "failed";
  attempts: number;
  next_run_at: string;
  last_error: string | null;
  result: Json | null;
  started_at: string | null;
};

/** A 'running' job older than this is assumed orphaned (process died) and is reclaimed. */
export const STALE_RUNNING_MS = 5 * 60_000;

export type NewJob = Pick<JobRow, "user_id" | "kind" | "input" | "input_hash"> &
  Partial<Pick<JobRow, "status" | "result">>;

export interface JobStore {
  insertJob(job: NewJob): Promise<JobRow>;
  updateJob(id: string, patch: Partial<Omit<JobRow, "id">>): Promise<void>;
  /** Marks due pending jobs (and 'running' ones claimed over 5 minutes ago) as running and returns them. */
  claimPending(now: Date, max: number): Promise<JobRow[]>;
  getCache(hash: string): Promise<Json | null>;
  putCache(hash: string, kind: string, result: NonNullable<Json>): Promise<void>;
  getUsage(day: string): Promise<number>;
  /** Jobs a user has finished on `day` (local day) and their daily AI limit. */
  getUserQuota(userId: string, day: string): Promise<{ used: number; limit: number }>;
  addUsage(day: string, model: string): Promise<void>;
}

export type MemoryStore = JobStore & {
  jobs: Map<string, JobRow>;
  cache: Map<string, Json>;
  usage: Map<string, number>;
  /** Per-user daily limits; users not listed get DEFAULT_USER_AI_LIMIT. */
  limits: Map<string, number>;
};

export const DEFAULT_USER_AI_LIMIT = 8;

export function memoryStore(): MemoryStore {
  const jobs = new Map<string, JobRow>();
  const cache = new Map<string, Json>();
  const usage = new Map<string, number>();
  const limits = new Map<string, number>();
  let seq = 0;
  return {
    jobs,
    cache,
    usage,
    limits,
    async insertJob(job) {
      const row: JobRow = {
        id: `job-${++seq}`,
        status: "pending",
        attempts: 0,
        next_run_at: new Date(0).toISOString(),
        last_error: null,
        result: null,
        started_at: null,
        ...job,
      };
      jobs.set(row.id, row);
      return { ...row };
    },
    async updateJob(id, patch) {
      const row = jobs.get(id);
      if (row) Object.assign(row, patch);
    },
    async claimPending(now, max) {
      const staleBefore = new Date(now.getTime() - STALE_RUNNING_MS).toISOString();
      const due = [...jobs.values()]
        .filter(
          (j) =>
            (j.status === "pending" && j.next_run_at <= now.toISOString()) ||
            (j.status === "running" && j.started_at !== null && j.started_at < staleBefore),
        )
        .slice(0, max);
      for (const j of due) {
        j.status = "running";
        j.started_at = now.toISOString();
      }
      return due.map((j) => ({ ...j }));
    },
    async getCache(hash) {
      return cache.get(hash) ?? null;
    },
    async putCache(hash, _kind, result) {
      cache.set(hash, result);
    },
    async getUsage(day) {
      return [...usage].filter(([k]) => k.startsWith(`${day}|`)).reduce((a, [, n]) => a + n, 0);
    },
    async addUsage(day, model) {
      const k = `${day}|${model}`;
      usage.set(k, (usage.get(k) ?? 0) + 1);
    },
    async getUserQuota(userId) {
      // The in-memory store only ever holds one day of jobs.
      const used = [...jobs.values()].filter((j) => j.user_id === userId && j.status === "done").length;
      return { used, limit: limits.get(userId) ?? DEFAULT_USER_AI_LIMIT };
    },
  };
}

export const supabaseStore: JobStore = {
  async insertJob(job) {
    const { data, error } = await db()
      .from("ai_jobs")
      .insert({ ...job, finished_at: job.status === "done" ? new Date().toISOString() : null })
      .select("*")
      .single();
    if (error) throw error;
    return data as JobRow;
  },
  async updateJob(id, patch) {
    const finished = patch.status === "done" || patch.status === "failed";
    const { error } = await db()
      .from("ai_jobs")
      .update({ ...patch, ...(finished ? { finished_at: new Date().toISOString() } : {}) })
      .eq("id", id);
    if (error) throw error;
  },
  async claimPending(now, max) {
    const iso = now.toISOString();
    const staleBefore = new Date(now.getTime() - STALE_RUNNING_MS).toISOString();
    const { data, error } = await db()
      .from("ai_jobs")
      .select("*")
      .or(`and(status.eq.pending,next_run_at.lte.${iso}),and(status.eq.running,started_at.lt.${staleBefore})`)
      .order("next_run_at")
      .limit(max);
    if (error) throw error;
    const claimed: JobRow[] = [];
    for (const row of data) {
      // Guarded update: only one runner wins each job (status and started_at must be unchanged).
      let guard = db().from("ai_jobs").update({ status: "running", started_at: iso }).eq("id", row.id).eq("status", row.status);
      guard = row.started_at === null ? guard.is("started_at", null) : guard.eq("started_at", row.started_at);
      const { data: won, error: e } = await guard.select("id");
      if (e) throw e;
      if (won.length) claimed.push(row as JobRow);
    }
    return claimed;
  },
  async getCache(hash) {
    const { data, error } = await db().from("ai_cache").select("result").eq("input_hash", hash).maybeSingle();
    if (error) throw error;
    return data?.result ?? null;
  },
  async putCache(hash, kind, result) {
    const { error } = await db().from("ai_cache").upsert({ input_hash: hash, kind, result });
    if (error) throw error;
  },
  async getUsage(day) {
    const { data, error } = await db().from("ai_usage").select("calls").eq("day", day);
    if (error) throw error;
    return data.reduce((a, r) => a + r.calls, 0);
  },
  async getUserQuota(userId, day) {
    // Vietnam has no DST, so a fixed +07:00 offset bounds the local day.
    const start = new Date(`${day}T00:00:00+07:00`).toISOString();
    const [jobs, profile] = await Promise.all([
      db().from("ai_jobs").select("id", { count: "exact", head: true })
        .eq("user_id", userId).eq("status", "done").gte("finished_at", start),
      db().from("profiles").select("ai_daily_limit").eq("user_id", userId).maybeSingle(),
    ]);
    if (jobs.error) throw jobs.error;
    if (profile.error) throw profile.error;
    return { used: jobs.count ?? 0, limit: profile.data?.ai_daily_limit ?? DEFAULT_USER_AI_LIMIT };
  },
  async addUsage(day, model) {
    const { data, error } = await db().from("ai_usage").select("calls").eq("day", day).eq("model", model).maybeSingle();
    if (error) throw error;
    const { error: e } = await db()
      .from("ai_usage")
      .upsert({ day, model, calls: (data?.calls ?? 0) + 1 });
    if (e) throw e;
  },
};

let current: JobStore = supabaseStore;
export function setStore(s: JobStore): void {
  current = s;
}
export function getStore(): JobStore {
  return current;
}
