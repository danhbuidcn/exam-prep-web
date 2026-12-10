import { AppError } from "@exam-prep/shared";
import { USER_PREFIX } from "../domain/shadow-lesson";
import { USER_AUDIO_MAX_LESSONS, USER_AUDIO_MAX_SENTENCES, USER_AUDIO_TYPES, splitTranscript, timeSentences } from "../domain/user-audio";
import type { ShadowingPorts } from "./practice-shadowing";

export type UserAudioPorts = Pick<ShadowingPorts, "userAudio" | "files" | "userId"> & { newId: () => string };
export type NewUserAudio = { title: string; path: string; durationSeconds: number; transcript: string };

async function ensureRoomForAnother(ports: UserAudioPorts) {
  if ((await ports.userAudio.count(ports.userId)) >= USER_AUDIO_MAX_LESSONS) {
    throw new AppError("own_lessons_limit", { max: USER_AUDIO_MAX_LESSONS });
  }
}

export async function startUserAudioUpload(ports: UserAudioPorts, mimeType: string): Promise<{ path: string; token: string }> {
  const extension = USER_AUDIO_TYPES[mimeType];
  if (!extension) throw new AppError("audio_type_not_allowed");
  await ensureRoomForAnother(ports);
  const path = `${ports.userId}/${ports.newId()}.${extension}`;
  const { token } = await ports.files.createUploadUrl(path);
  return { path, token };
}

export async function addUserAudio(ports: UserAudioPorts, input: NewUserAudio): Promise<{ id: string }> {
  const [folder, name] = input.path.split("/");
  if (folder !== ports.userId || !name || name.includes("..")) throw new AppError("audio_file_not_found");
  try {
    const sentences = splitTranscript(input.transcript);
    if (!sentences.length) throw new AppError("transcript_empty");
    if (sentences.length > USER_AUDIO_MAX_SENTENCES) throw new AppError("too_many_sentences", { max: USER_AUDIO_MAX_SENTENCES });
    if (!(await ports.files.exists(ports.userId, name))) throw new AppError("audio_file_not_found");
    await ensureRoomForAnother(ports);
    const id = name.replace(/\.[^.]+$/, "");
    const durationSeconds = Math.round(input.durationSeconds);
    await ports.userAudio.insert(ports.userId, {
      id,
      title: input.title,
      audioPath: input.path,
      durationSeconds,
      sentences: timeSentences(sentences, durationSeconds),
    });
    return { id: `${USER_PREFIX}${id}` };
  } catch (error) {
    await ports.files.remove(input.path);
    throw error;
  }
}

export async function deleteUserAudio(ports: UserAudioPorts, lessonId: string): Promise<void> {
  const found = await ports.userAudio.find(ports.userId, lessonId.slice(USER_PREFIX.length));
  if (!found) throw new AppError("shadowing_lesson_not_found");
  await ports.userAudio.remove(found.id);
  await ports.files.remove(found.audioPath);
}
