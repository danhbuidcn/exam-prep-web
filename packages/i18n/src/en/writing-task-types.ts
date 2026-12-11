import type { Messages } from "../messages";
import type { writingTaskTypesVi } from "../vi/writing-task-types";

export const writingTaskTypesEn = {
  writingTaskType: {
    opinion: "Opinion",
    discussion: "Discussion",
    two_part: "Two-part question",
    adv_disadv: "Advantages/disadvantages",
    problem_solution: "Problem–solution",
    line: "Line",
    bar: "Bar",
    pie: "Pie",
    table: "Table",
    process: "Process",
    map: "Map",
    mixed: "Mixed",
    formal: "Formal",
    semi_formal: "Semi-formal",
    informal: "Informal letter",
    person: "Person",
    place: "Place",
    object: "Object",
    event: "Event",
    activity: "Activity",
  },
} satisfies Messages<typeof writingTaskTypesVi>;
