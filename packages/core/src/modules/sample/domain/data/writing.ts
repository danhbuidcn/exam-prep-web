import type { WritingSampleBase } from "../types";
import { remoteWork } from "./writing/remote-work";
import { exerciseByAge } from "./writing/exercise-by-age";
import { lateOrderLetter } from "./writing/late-order-letter";

export const WRITING_SAMPLES: WritingSampleBase[] = [remoteWork, exerciseByAge, lateOrderLetter];
