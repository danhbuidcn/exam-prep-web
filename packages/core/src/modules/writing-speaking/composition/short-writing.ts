import type { UserContext } from "../../../platform/user-context";
import * as shortWriting from "../application/short-writing";
import { supabaseGradingJobs } from "../infrastructure/supabase-grading-jobs";
import { supabaseShortWriting } from "../infrastructure/supabase-short-writing";

const shortWritingPortsOf = (ctx: UserContext): shortWriting.ShortWritingPorts => ({
  shortWriting: supabaseShortWriting(ctx.db),
  jobs: supabaseGradingJobs(ctx.db),
  userId: ctx.userId,
  now: () => new Date(),
});

export const openShortWriting = (ctx: UserContext, unit: number, options?: { fresh?: boolean }) =>
  shortWriting.openShortWriting(shortWritingPortsOf(ctx), unit, options);
export const saveShortWritingDraft = (ctx: UserContext, id: string, input: { text: string }) =>
  shortWriting.saveShortWritingDraft(shortWritingPortsOf(ctx), id, input);
export const submitShortWriting = (ctx: UserContext, id: string, input: { text: string }) =>
  shortWriting.submitShortWriting(shortWritingPortsOf(ctx), id, input);
export const shortWritingResult = (ctx: UserContext, id: string) => shortWriting.shortWritingResult(shortWritingPortsOf(ctx), id);
export const refreshShortWriting = (ctx: UserContext, id: string) => shortWriting.refreshShortWriting(shortWritingPortsOf(ctx), id);
export const regradeShortWriting = (ctx: UserContext, id: string) => shortWriting.regradeShortWriting(shortWritingPortsOf(ctx), id);
