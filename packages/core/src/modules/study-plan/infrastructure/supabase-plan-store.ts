import type { DbClient } from "../../../platform/user-context";
import type { PlanStore } from "../domain/plan-repository";
import { supabaseLearnerHistory } from "./supabase-learner-history";
import { supabasePlanRows } from "./supabase-plan-rows";

export const supabasePlanStore = (client: DbClient): PlanStore => ({ ...supabaseLearnerHistory(client), ...supabasePlanRows(client) });
