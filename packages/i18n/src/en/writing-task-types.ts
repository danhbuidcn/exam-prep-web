import type { Messages } from "../messages";
import type { writingTaskTypesVi } from "../vi/writing-task-types";

export const writingTaskTypesEn = {
  "mt.opinion": "Opinion",
  "mt.discussion": "Discussion",
  "mt.two_part": "Two-part question",
  "mt.adv_disadv": "Advantages/disadvantages",
  "mt.problem_solution": "Problem–solution",
  "mt.line": "Line",
  "mt.bar": "Bar",
  "mt.pie": "Pie",
  "mt.table": "Table",
  "mt.process": "Process",
  "mt.map": "Map",
  "mt.mixed": "Mixed",
  "mt.formal": "Formal",
  "mt.semi_formal": "Semi-formal",
  "mt.informal": "Informal letter",
  "mt.person": "Person",
  "mt.place": "Place",
  "mt.object": "Object",
  "mt.event": "Event",
  "mt.activity": "Activity",
} satisfies Messages<typeof writingTaskTypesVi>;
