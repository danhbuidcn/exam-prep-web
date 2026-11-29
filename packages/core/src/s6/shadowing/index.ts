// S6 shadowing: public API of this feature (re-exported from the core index).
export { SHADOW_XP_MIN, autoStopSeconds, scoreShadow, shadowLabel } from "./score";
export type { ShadowLabel, ShadowMark, ShadowScore, ShadowWord } from "./score";
export { SHADOW_KINDS, getShadowing, listShadowing, scoreShadowSentence } from "./service";
export type { ShadowKind, ShadowLesson, ShadowLessonDetail, ShadowSentence } from "./service";
export { USER_AUDIO_MAX_BYTES, USER_AUDIO_MAX_LESSONS, USER_AUDIO_MAX_SECONDS, USER_AUDIO_MAX_SENTENCES, USER_AUDIO_TYPES, addUserAudio, deleteUserAudio, splitTranscript, startUserAudioUpload } from "./user-audio";
