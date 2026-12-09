import "server-only";
import { NextResponse } from "next/server";
import { runPending } from "@exam-prep/core";
import { userDb } from "@/lib/db/session";

export const dynamic = "force-dynamic";

async function authorized(request: Request): Promise<boolean> {
  const expected = process.env.CRON_TOKEN;
  if (expected) return request.headers.get("x-cron-token") === expected;
  const { data } = await (await userDb()).auth.getUser();
  return !!data.user;
}

export async function GET(request: Request) {
  if (!(await authorized(request))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(await runPending({ max: 5 }));
}
