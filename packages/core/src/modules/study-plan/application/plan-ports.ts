import type { HistoryItem } from "../../mock-test";
import type { PlanStore } from "../domain/plan-repository";

export type PlanPorts = { store: PlanStore; recentTests: (limit: number) => Promise<HistoryItem[]>; userId: string; now: () => Date };
