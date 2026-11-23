// S6 shadowing: public API of this feature (re-exported from the core index).
export { SHADOW_XP_MIN, autoStopSeconds, scoreShadow, shadowLabel } from "./score";
export type { ShadowLabel, ShadowMark, ShadowScore, ShadowWord } from "./score";
export { SHADOW_KINDS, getShadowing, listShadowing, scoreShadowSentence } from "./service";
export type { ShadowKind, ShadowLesson, ShadowLessonDetail, ShadowSentence } from "./service";
