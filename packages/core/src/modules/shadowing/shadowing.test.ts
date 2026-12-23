import { describe, expect, it } from "vitest";
import { addUserAudio, deleteUserAudio, startUserAudioUpload } from "./application/manage-user-audio";
import { getShadowing, listShadowing, scoreShadowSentence, type ShadowingPorts } from "./application/practice-shadowing";
import type { UserAudio } from "./domain/user-audio";

function memoryPorts() {
  const own: UserAudio[] = [];
  const files = new Set<string>(["u1/clip.mp3"]);
  const seen: string[] = [];
  const awarded = new Set<string>();
  const ports: ShadowingPorts & { newId: () => string } = {
    userId: "u1",
    newId: () => "clip",
    library: {
      stories: async () => [
        {
          id: "s1",
          title: "Morning",
          titleVi: null,
          cefr: null,
          topic: null,
          sentences: [{ text: "I wake up early", vi: "", audioUrl: null }],
        },
        { id: "s2", title: "Night", titleVi: null, cefr: "B1", topic: null, sentences: [{ text: "I sleep late", vi: "", audioUrl: null }] },
      ],
      topics: async () => [
        ...Array.from({ length: 14 }, (_, i) => ({
          id: `t${i + 1}`,
          title: `Topic ${i + 1}`,
          titleVi: null,
          cefr: i < 10 ? "A1" : "A2",
          topic: "daily-life",
          sentences: [{ text: "I like tea", vi: "", audioUrl: null }],
        })),
        {
          id: "t15",
          title: "Topic 15",
          titleVi: null,
          cefr: "A2",
          topic: "greetings",
          sentences: [
            { text: "Hello", vi: "", audioUrl: null, lesson: 0 },
            { text: "How are you?", vi: "", audioUrl: null, lesson: 1 },
          ],
        },
      ],
      speakingPrompts: async () => [
        {
          id: "t1",
          name: "Test 1",
          parts: [
            [1, ["Do you work?"]],
            [2, []],
            [3, ["Why?"]],
          ],
        },
      ],
    },
    userAudio: {
      count: async () => own.length,
      listNewestFirst: async () => [...own].reverse(),
      find: async (_, id) => own.find((audio) => audio.id === id) ?? null,
      insert: async (_, audio) => void own.push(audio),
      remove: async (id) =>
        void own.splice(
          own.findIndex((audio) => audio.id === id),
          1,
        ),
    },
    files: {
      createUploadUrl: async () => ({ token: "t" }),
      exists: async (folder, name) => files.has(`${folder}/${name}`),
      remove: async (path) => void files.delete(path),
      signedUrls: async (paths) => paths.map((path) => `signed:${path}`),
    },
    seen: { markSeenToday: async (_, ref, count) => void seen.push(`${ref}x${count}`) },
    xp: { awardSentenceOnce: async (ref) => (awarded.has(ref) ? 0 : (awarded.add(ref), 5)) },
  };
  return { ports, own, files, seen };
}

describe("shadowing", () => {
  it("lists stories, non-empty speaking parts and own audio", async () => {
    const { ports } = memoryPorts();
    await addUserAudio(ports, { title: "Mine", path: "u1/clip.mp3", durationSeconds: 9.6, transcript: "One two. Three four five six." });
    const ids = (await listShadowing(ports)).map((lesson) => lesson.id);
    expect(ids).toEqual(["dc-s1", "dc-s2", "sp-t1-1", "sp-t1-3", "us-clip"]);
  });

  it("keeps daily topics out of the shadowing list and story neighbours, and opens one lesson of a topic", async () => {
    const { ports, seen } = memoryPorts();
    expect((await listShadowing(ports)).some((lesson) => lesson.id.startsWith("dt-"))).toBe(false);
    const topic = await getShadowing(ports, "dt-t1");
    expect([topic.prev, topic.next]).toEqual([null, "dt-t2"]);
    expect(seen).toEqual([]);
    expect((await scoreShadowSentence(ports, "dt-t1", 0, "I like tea")).xp).toBe(5);
    const part = await getShadowing(ports, "dt-t15-1");
    expect(part.lines.map((line) => line.text)).toEqual(["How are you?"]);
  });

  it("opens a story with neighbours of the same kind and marks its sentences seen", async () => {
    const { ports, seen } = memoryPorts();
    const lesson = await getShadowing(ports, "dc-s1");
    expect([lesson.prev, lesson.next]).toEqual([null, "dc-s2"]);
    expect(seen).toEqual(["s1x1"]);
    await expect(getShadowing(ports, "dc-missing")).rejects.toMatchObject({ code: "shadowing_lesson_not_found" });
  });

  it("awards XP once per sentence per day when the score is high enough", async () => {
    const { ports } = memoryPorts();
    expect((await scoreShadowSentence(ports, "dc-s1", 0, "I wake up early")).xp).toBe(5);
    expect((await scoreShadowSentence(ports, "dc-s1", 0, "I wake up early")).xp).toBe(0);
    expect((await scoreShadowSentence(ports, "dc-s2", 0, "nothing")).xp).toBe(0);
  });

  it("rejects foreign paths, removes the file when the transcript is empty, and deletes own audio", async () => {
    const { ports, own, files } = memoryPorts();
    expect(await startUserAudioUpload(ports, "audio/mpeg")).toEqual({ path: "u1/clip.mp3", token: "t" });
    await expect(addUserAudio(ports, { title: "x", path: "u2/clip.mp3", durationSeconds: 5, transcript: "Hi." })).rejects.toMatchObject({
      code: "audio_file_not_found",
    });
    await expect(addUserAudio(ports, { title: "x", path: "u1/clip.mp3", durationSeconds: 5, transcript: " " })).rejects.toMatchObject({
      code: "transcript_empty",
    });
    expect(files.size).toBe(0);
    files.add("u1/clip.mp3");
    await addUserAudio(ports, { title: "x", path: "u1/clip.mp3", durationSeconds: 5, transcript: "Hi." });
    await deleteUserAudio(ports, "us-clip");
    expect(own).toEqual([]);
    expect(files.size).toBe(0);
  });
});
