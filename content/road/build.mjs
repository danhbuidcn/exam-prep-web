// Builds content/road/curriculum.json: the 0 → 7.0 learning road, one entry per day (F11, wip/2026-11-23-road-7-curriculum.md).
// Rerun after the content changes (e.g. a cov-N part is regrouped):  node content/road/build.mjs
// Each day: ≤ 3 items, ~45 minutes; item 1 is the day's required task, the others are extras.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { QUESTION_TYPES, basesOf, loadSources } from "./sources.mjs";

export const MINUTES_PER_DAY = 45;
export const STEPS_PER_UNIT = 10;
export const TIERS = [
  { code: "pre", name_vi: "Tiền IELTS", units: [1, 4] },
  { code: "foundation", name_vi: "Nền tảng", units: [5, 14] },
  { code: "format", name_vi: "Định dạng", units: [15, 26] },
  { code: "precision", name_vi: "Chính xác", units: [27, 36] },
];
export const UNITS = TIERS.at(-1).units[1];
const MILESTONES = [{ m: 1, band: 5.0, unit: 14 }, { m: 2, band: 6.0, unit: 26 }, { m: 3, band: 6.5, unit: 31 }, { m: 4, band: 7.0, unit: 36 }];
/** Words still being learned when the milestone test runs (taught in its last 10 days) and a 15% margin are not required. */
const WORDS_MARGIN = 0.85;

export const tierOf = (unit) => TIERS.find((t) => unit >= t.units[0] && unit <= t.units[1]).code;

/** Theme of each unit: Vietnamese name + the word-group topic preferred for its new words. */
const UNIT_TOPICS = [
  ["family", "Gia đình", "family"], ["home", "Nhà cửa", "home"], ["food", "Ăn uống", "food"], ["shopping", "Mua sắm", "shopping"],
  ["daily-life", "Cuộc sống hằng ngày", "home"], ["education", "Học tập", "education"], ["work", "Công việc", "work"], ["health", "Sức khoẻ", "health"],
  ["travel", "Du lịch", "travel"], ["sports", "Thể thao", "sports"], ["weather", "Thời tiết", "environment"], ["technology", "Công nghệ", "technology"],
  ["city", "Thành phố", "society"], ["hobbies", "Sở thích", "sports"], ["environment", "Môi trường", "environment"], ["media", "Truyền thông", "technology"],
  ["culture", "Văn hoá", "society"], ["science", "Khoa học", "education"], ["business", "Kinh doanh", "work"], ["transport", "Giao thông", "travel"],
  ["history", "Lịch sử", "society"], ["nature", "Thiên nhiên", "environment"], ["medicine", "Y học", "health"], ["money", "Tiền bạc", "work"],
  ["law", "Pháp luật", "society"], ["arts", "Nghệ thuật", "society"], ["government", "Chính quyền", "society"], ["globalisation", "Toàn cầu hoá", "society"],
  ["energy", "Năng lượng", "environment"], ["psychology", "Tâm lý", "health"], ["architecture", "Kiến trúc", "home"], ["language", "Ngôn ngữ", "education"],
  ["population", "Dân số", "society"], ["innovation", "Đổi mới", "technology"], ["ethics", "Đạo đức", "society"], ["future", "Tương lai", "general"],
].map(([slug, name_vi, group]) => ({ slug, name_vi, group }));

/** Pre-IELTS: all 28 A1–A2 lessons, in teaching order (7 per unit). */
const PRE_GRAMMAR = [
  ["to-be", 3], ["pronouns", 2], ["nouns", 2], ["articles-basic", 2], ["present-simple", 3], ["questions", 2], ["prep-time-place", 2],
  ["can", 2], ["present-continuous", 3], ["past-simple", 3], ["going-to-will", 2], ["comparatives", 2],
].flatMap(([topic, n]) => Array.from({ length: n }, (_, i) => `a1a2/${topic}#${i + 1}`));

/** Foundation: one grammar theme per unit (F11 order), 4 lessons each. A ref without `#n` = the topic's next lesson. */
const FOUNDATION_GRAMMAR = [
  ["Từ loại và vị trí trong câu", "foundation/adj-adv#1", "foundation/adj-adv#2", "foundation/countable#1", "foundation/countable#2"],
  ["Thì đơn: hiện tại, quá khứ, tương lai", "foundation/present-tenses#1", "foundation/past-tenses#1", "developing/future", "foundation/sva#1"],
  ["Thì tiếp diễn", "foundation/present-tenses#2", "foundation/present-tenses#3", "foundation/past-tenses#2", "foundation/past-tenses#3"],
  ["Thì hoàn thành", "foundation/present-perfect#1", "foundation/present-perfect#2", "foundation/present-perfect#3", "developing/past-perfect"],
  ["So sánh và từ chỉ số lượng", "developing/comparing", "foundation/articles#1", "foundation/articles#2", "foundation/articles#3"],
  ["Liên từ và câu ghép", "foundation/sentence-types#1", "foundation/sentence-types#2", "developing/cohesion", "foundation/sva#2"],
  ["Mệnh đề quan hệ và dạng động từ", "developing/relative", "foundation/verb-forms#1", "foundation/verb-forms#2", "developing/verb-patterns"],
  ["Câu bị động", "foundation/passive#1", "foundation/passive#2", "foundation/passive#3", "developing/academic-passive"],
  ["Câu điều kiện và động từ khuyết thiếu", "developing/conditionals#1", "developing/modal-ability", "developing/modal-obligation", "developing/prepositions"],
  ["Câu phức", "developing/complex", "advanced/nominalization#1", "developing/cohesion", "developing/complex"],
].map(([focus_vi, ...refs]) => ({ focus_vi, refs }));

/** Format: grammar that serves Task 1/Task 2 (2 per unit, cycled). */
const FORMAT_GRAMMAR = [
  "foundation/present-tenses#3", "developing/comparing", "foundation/passive#3", "developing/cohesion", "developing/complex", "developing/conditionals#1",
  "developing/relative", "developing/modal-obligation", "foundation/articles#3", "developing/verb-patterns", "advanced/nominalization#1", "developing/academic-passive",
];
/** Precision: "upgrade your phrasing" lessons (advanced grammar), cycled. */
const PRECISION_GRAMMAR = ["advanced/nominalization#1", "advanced/hedging", "advanced/cleft", "advanced/inversion", "advanced/reported", "advanced/cond-adv"];

/** Format tier: the main question type of each unit (F11 order; 4 small types merged into 2 units). */
const FORMAT_UNITS = [
  ["listening", "note_completion", "summary_completion"],
  ["reading", "true_false_not_given"],
  ["listening", "multiple_choice"],
  ["reading", "matching_headings"],
  ["listening", "map_labelling"],
  ["reading", "sentence_completion", "summary_completion", "note_completion"],
  ["listening", "matching"],
  ["reading", "multiple_choice"],
  ["listening", "sentence_completion", "table_completion", "flow_chart_completion"],
  ["reading", "yes_no_not_given"],
  ["reading", "matching_information"],
  ["reading", "table_completion", "flow_chart_completion", "diagram_labelling", "short_answer"],
].map(([skill, ...types]) => ({ skill, types }));

const SKILL_VI = { listening: "Nghe", reading: "Đọc" };
const TASK1_VI = { line: "biểu đồ đường", bar: "biểu đồ cột", pie: "biểu đồ tròn", table: "bảng số liệu", map: "bản đồ", process: "quy trình", mixed: "biểu đồ kết hợp", letter: "viết thư" };
const TASK2_VI = { opinion: "nêu ý kiến", discussion: "bàn hai quan điểm", problem_solution: "vấn đề và giải pháp", advantages_disadvantages: "lợi và hại", two_part: "trả lời hai câu hỏi" };
const TOPIC_VI = { education: "học tập", city: "thành phố", work: "công việc", technology: "công nghệ", environment: "môi trường", daily_life: "cuộc sống hằng ngày", health: "sức khoẻ" };

/** Picks the least-used candidate (ties: list order), so repeats spread evenly when content runs short. */
function makePicker() {
  const used = new Map();
  return {
    pick(candidates) {
      let best = candidates[0];
      for (const c of candidates) if ((used.get(c) ?? 0) < (used.get(best) ?? 0)) best = c;
      used.set(best, (used.get(best) ?? 0) + 1);
      return best;
    },
    used,
  };
}

/** One-line goal from a lesson focus: first sentence, bracketed example lists dropped. */
const firstSentence = (s) => {
  const t = s.split(/(?<=[.;:])\s/)[0].replace(/\s*\([^)]*\)/g, "").replace(/[;:]$/, ".").trim();
  return t.endsWith(".") ? t : `${t}.`;
};

export function buildCurriculum(src = loadSources()) {
  const picker = makePicker();
  const pick = (list) => picker.pick(list);
  const dictations = [...src.dictation.keys()];
  const speakingP1 = [...src.speaking.entries()].filter(([, s]) => s.part === 1).map(([k]) => k);
  const speakingP2 = [...src.speaking.entries()].filter(([, s]) => s.part === 2).map(([k]) => k);
  const speakingP3 = [...src.speaking.entries()].filter(([, s]) => s.part === 3).map(([k]) => k);
  const task1 = [...src.writing.entries()].filter(([, w]) => w.variant === "academic").map(([k]) => `writing:${k}#task1`);
  const task2 = [...src.writing.keys()].map((k) => `writing:${k}#task2`);
  const pron = [...src.pronunciation.keys()];
  const pronIn = (stages) => pron.filter((id) => stages.includes(src.pronunciation.get(id).stage));
  const testGroups = (skill, types) =>
    [...src.tests.entries()].filter(([, t]) => t.skill === skill).flatMap(([file, t]) => t.sections.flatMap((s) => s.groups.filter((g) => types.includes(g.type)).map((g) => ({ ref: `test:${file}#${g.id}`, g, s }))));
  /** Section refs, part 1 of every test first, then part 2, …: when sections run short, every test still gets used. */
  const sections = (skill) =>
    [...src.tests.entries()].filter(([, t]) => t.skill === skill).flatMap(([file, t]) => t.sections.map((s) => ({ ref: `test:${file}#s${s.no}`, no: s.no })))
      .sort((a, b) => a.no - b.no).map((s) => s.ref);
  const sectionOf = (ref) => { const [file, part] = ref.slice(5).split("#"); return src.tests.get(file).sections.find((s) => `s${s.no}` === part); };

  // ---- Item builders: { kind, ref, minutes, title_vi, goal_vi } ----
  const grammarItem = (ref, minutes) => {
    const [topicKey, n] = ref.split("#");
    const t = src.grammar.get(topicKey);
    const lesson = n ? t.lessons[Number(n) - 1] : null;
    return lesson
      ? { kind: "grammar", ref: `grammar:${ref}`, minutes, title_vi: `Ngữ pháp: ${lesson.name_vi}`, goal_vi: firstSentence(lesson.focus) }
      : { kind: "grammar", ref: `grammar:${ref}`, minutes, title_vi: `Ngữ pháp: ${t.name_vi}`, goal_vi: `Dùng đúng ${t.name_vi.toLowerCase()} trong câu của mình.` };
  };
  const pronItem = (id) => {
    const s = src.pronunciation.get(id);
    const title = s.kind === "check" ? `kiểm tra chặng "${s.stageName}"` : s.kind === "review" ? `ôn tập trước chặng "${s.stageName}"` : s.title_vi;
    return { kind: "pronunciation", ref: `pron:${id}`, minutes: 12, title_vi: `Phát âm: ${title}`, goal_vi: s.goal_vi };
  };
  const dictationItem = (minutes) => {
    const id = pick(dictations);
    const d = src.dictation.get(id);
    return { kind: "dictation", ref: `dictation:${id}`, minutes, title_vi: `Chép chính tả: ${d.title_vi ?? d.title}`, goal_vi: "Nghe từng câu rồi chép lại, đúng từ 90% số từ." };
  };
  const shadowingItem = (minutes, ref = `dictation:${pick(dictations)}`) => {
    const title = ref.startsWith("test:") ? sectionOf(ref).title : src.dictation.get(ref.slice(10)).title_vi;
    return { kind: "shadowing", ref, minutes, title_vi: `Shadowing (nói đuổi theo băng): ${title}`, goal_vi: "Nghe từng câu rồi nói lại ngay theo giọng mẫu." };
  };
  const gradedItem = (skill, level) => ({
    kind: `${skill}_graded`, ref: `graded:${skill}/${level}`, minutes: 20,
    title_vi: `${SKILL_VI[skill]} một bài ngắn (mức ${level})`,
    goal_vi: `${skill === "listening" ? "Nghe" : "Đọc"} 1 bài ngắn mức ${level} và trả lời 5 câu hiểu ý.`,
  });
  const speakingItem = (part, minutes) => {
    const key = pick(part === 1 ? speakingP1 : part === 2 ? speakingP2 : speakingP3);
    const s = src.speaking.get(key);
    const goal = { 1: "Trả lời câu hỏi ngắn về bản thân bằng câu đủ ý, AI nhận xét.", 2: "Nói 2 phút theo thẻ đề sau 1 phút chuẩn bị.", 3: "Trả lời câu hỏi bàn luận, có lý do và ví dụ." }[part];
    return { kind: part === 1 ? "speaking_p1" : "speaking", ref: `speaking:${key}`, minutes, title_vi: `Nói Part ${part}: ${s.title}`, goal_vi: goal };
  };
  const writingShort = (unit, grammarRef, topic) => {
    const t = src.grammar.get(grammarRef.split("#")[0]);
    return unit <= 9
      ? { kind: "writing_sentence", ref: `grammar:${grammarRef}`, minutes: 20, title_vi: `Viết 3 câu: ${t.name_vi.toLowerCase()}`, goal_vi: `Viết 3 câu về ${topic.toLowerCase()} dùng ${t.name_vi.toLowerCase()}, AI sửa từng câu.` }
      : { kind: "writing_paragraph", ref: `grammar:${grammarRef}`, minutes: 20, title_vi: `Viết 1 đoạn: ${topic.toLowerCase()}`, goal_vi: `Viết 1 đoạn 80–120 từ có câu chủ đề, 2–3 ý và câu kết, dùng ${t.name_vi.toLowerCase()}.` };
  };
  const task1Item = () => {
    const ref = pick(task1);
    const w = src.writing.get(ref.slice(8, -6));
    return { kind: "writing_task1", ref, minutes: 20, title_vi: `Viết Task 1: ${TASK1_VI[w.task1] ?? w.task1}`, goal_vi: "Viết 150 từ trong 20 phút, AI chấm band." };
  };
  const task2Item = () => {
    const ref = pick(task2);
    const w = src.writing.get(ref.slice(8, -6));
    return { kind: "writing_task2", ref, minutes: 40, title_vi: `Viết Task 2: bài ${TASK2_VI[w.task2] ?? w.task2}, chủ đề ${TOPIC_VI[w.topic] ?? w.topic}`, goal_vi: "Viết 250 từ trong 40 phút, AI chấm band theo 4 tiêu chí." };
  };
  const qtypeLesson = (skill, type) => ({
    kind: "question_type_lesson", ref: `qtype:${skill}/${type}`, minutes: 12,
    title_vi: `Học dạng bài: ${SKILL_VI[skill]} · ${QUESTION_TYPES[type].name_vi}`,
    goal_vi: `Biết luật, mẹo và làm thử 5 câu dạng ${QUESTION_TYPES[type].name_vi.toLowerCase()}.`,
  });
  /** Practice of `types` in `skill`: a real question group not used yet, else a set from the question bank. */
  const practiceItem = (skill, types, minutes = 20) => {
    const fresh = testGroups(skill, types).filter((c) => !picker.used.has(c.ref));
    if (fresh.length) {
      const c = fresh[0];
      picker.used.set(c.ref, 1);
      const name = QUESTION_TYPES[c.g.type].name_vi;
      return { kind: skill, ref: c.ref, minutes, title_vi: `Luyện ${SKILL_VI[skill]} · ${name}: ${c.s.title}`, goal_vi: `Làm ${c.g.count} câu dạng ${name.toLowerCase()}, xem lại vì sao sai.` };
    }
    const type = types[(picker.used.get(`bank:${skill}/${types}`) ?? 0) % types.length];
    picker.used.set(`bank:${skill}/${types}`, (picker.used.get(`bank:${skill}/${types}`) ?? 0) + 1);
    const name = QUESTION_TYPES[type].name_vi;
    return { kind: skill, ref: `qtype:${skill}/${type}`, minutes, title_vi: `Luyện ${SKILL_VI[skill]} · ${name}`, goal_vi: `Làm 1 bộ câu dạng ${name.toLowerCase()} từ ngân hàng câu, xem lại vì sao sai.` };
  };
  const sectionItem = (skill, timed, minutes = 20) => {
    const ref = pick(sections(skill));
    const s = sectionOf(ref);
    const what = skill === "reading" ? "1 bài đọc" : "1 phần nghe";
    return { kind: skill, ref, minutes, title_vi: `${SKILL_VI[skill]}${timed ? " tính giờ" : ""}: ${s.title}`, goal_vi: timed ? `Làm ${what} trong ${minutes} phút như thi thật, rồi xem lại câu sai.` : `Làm ${what} có nhiều dạng câu đã học.` };
  };
  const mistakeItem = (minutes, area = "all") => ({ kind: "mistake_log", ref: `mistakes:${area}`, minutes, title_vi: "Xem lại lỗi hay mắc", goal_vi: "Làm lại câu sai và sửa lỗi lặp lại gần đây." });
  const rewriteItem = () => {
    const ref = pick(task2);
    return { kind: "writing_rewrite", ref, minutes: 15, title_vi: "Viết lại bài Task 2 đã viết", goal_vi: "Sửa bài cũ theo nhận xét, viết lại các câu yếu nhất." };
  };
  /** New word groups (filled by assignVocab); 1 group = 12 minutes with its review, 10 on a Task 2 day; 2 groups = 16. */
  const vocab = (count, minutes = count === 1 ? 12 : 16) => ({ kind: "vocab_new", ref: [], count, minutes });

  // ---- Days ----
  const units = [];
  const days = [];
  let pronQueue = [];
  for (let unit = 1; unit <= UNITS; unit++) {
    const tier = tierOf(unit);
    const topic = UNIT_TOPICS[unit - 1];
    const steps = [];
    let focus_vi;
    let grammarRefs = [];
    if (tier === "pre") {
      if (unit === 1) pronQueue = pronIn([0, 1, 2, 3]);
      focus_vi = "Phát âm, ngữ pháp A1–A2, từ cơ bản";
      grammarRefs = PRE_GRAMMAR.slice((unit - 1) * 7, unit * 7);
      steps.push(
        [pronItem(pronQueue.shift()), grammarItem(grammarRefs[0], 12), dictationItem(16)],
        [pronItem(pronQueue.shift()), grammarItem(grammarRefs[1], 12), vocab(2)],
        [pronItem(pronQueue.shift()), grammarItem(grammarRefs[2], 12), shadowingItem(16)],
        [pronItem(pronQueue.shift()), grammarItem(grammarRefs[3], 12), vocab(2)],
        [pronItem(pronQueue.shift()), grammarItem(grammarRefs[4], 12), vocab(2)],
        [pronItem(pronQueue.shift()), grammarItem(grammarRefs[5], 12), dictationItem(16)],
        [pronItem(pronQueue.shift()), grammarItem(grammarRefs[6], 12), shadowingItem(16)],
        [pronItem(pronQueue.shift()), gradedItem("listening", unit <= 2 ? "A1" : "A2"), speakingItem(1, 12)],
        [vocab(2), { kind: "grammar_check", ref: grammarRefs, minutes: 15 }, dictationItem(15)],
        [{ kind: "foundation_check", minutes: 35 }, speakingItem(1, 10)],
      );
    } else if (tier === "foundation") {
      if (unit === 5) pronQueue = pronIn([4, 5, 6, 7]);
      const g = FOUNDATION_GRAMMAR[unit - 5];
      focus_vi = `Ngữ pháp: ${g.focus_vi.toLowerCase()}`;
      grammarRefs = g.refs;
      const level = unit <= 9 ? "A2" : "B1";
      const pronOrShadow = () => (pronQueue.length ? pronItem(pronQueue.shift()) : shadowingItem(12));
      steps.push(
        [grammarItem(g.refs[0], 12), vocab(2), pronOrShadow()],
        [gradedItem("listening", level), speakingItem(1, 12), vocab(1)],
        [grammarItem(g.refs[1], 12), dictationItem(16), pronOrShadow()],
        [writingShort(unit, g.refs[0], topic.name_vi), vocab(2), shadowingItem(12)],
        [grammarItem(g.refs[2], 12), vocab(2), shadowingItem(12)],
        [gradedItem("reading", level), dictationItem(16), shadowingItem(12)],
        [grammarItem(g.refs[3], 12), shadowingItem(16), pronOrShadow()],
        [writingShort(unit, g.refs[2], topic.name_vi), vocab(2), dictationItem(12)],
        [{ kind: "grammar_check", ref: g.refs, minutes: 15 }, vocab(2), shadowingItem(15)],
        [{ kind: "foundation_check", minutes: 35 }, vocab(1, 10)],
      );
    } else if (tier === "format") {
      const f = FORMAT_UNITS[unit - 15];
      const other = f.skill === "listening" ? "reading" : "listening";
      const learnedOther = FORMAT_UNITS.slice(0, unit - 15).filter((x) => x.skill === other).flatMap((x) => x.types);
      const gi = (unit - 15) * 2;
      focus_vi = `${SKILL_VI[f.skill]} · ${QUESTION_TYPES[f.types[0]].name_vi}`;
      grammarRefs = [FORMAT_GRAMMAR[gi % FORMAT_GRAMMAR.length], FORMAT_GRAMMAR[(gi + 1) % FORMAT_GRAMMAR.length]];
      const otherPractice = learnedOther.length ? practiceItem(other, learnedOther) : sectionItem(other, false);
      const listenExtra = () => (unit <= 20 ? dictationItem(12) : shadowingItem(12, pick(sections("listening"))));
      steps.push(
        [qtypeLesson(f.skill, f.types[0]), speakingItem(1, 12), shadowingItem(16)],
        [practiceItem(f.skill, f.types), vocab(2), grammarItem(grammarRefs[0], 12)],
        [task1Item(), speakingItem(2, 12), listenExtra()],
        [practiceItem(f.skill, f.types), speakingItem(1, 12), listenExtra()],
        [task2Item(), vocab(1, 10)],
        [otherPractice, vocab(2), speakingItem(3, 12)],
        [practiceItem(f.skill, f.types), shadowingItem(12, pick(sections("listening"))), grammarItem(grammarRefs[1], 12)],
        [speakingItem(2, 15), practiceItem(f.skill, f.types), shadowingItem(12)],
        [sectionItem(other, false), vocab(2), mistakeItem(10)],
        [{ kind: "weekly_check", minutes: 40 }, vocab(1, 10)],
      );
    } else {
      focus_vi = "Đề tính giờ, dồn Viết và Nói, nhật ký lỗi";
      grammarRefs = [PRECISION_GRAMMAR[(unit - 27) % PRECISION_GRAMMAR.length]];
      steps.push(
        [task2Item(), speakingItem(1, 10)],
        [sectionItem("reading", true), shadowingItem(12, pick(sections("listening"))), speakingItem(1, 12)],
        [sectionItem("listening", true), speakingItem(2, 12), shadowingItem(12)],
        [speakingItem(2, 15), grammarItem(grammarRefs[0], 12), dictationItem(16)],
        [task2Item(), vocab(1, 10)],
        [sectionItem("reading", true), mistakeItem(10, "reading"), speakingItem(3, 12)],
        [task1Item(), speakingItem(3, 12), shadowingItem(12, pick(sections("listening")))],
        [sectionItem("listening", true), mistakeItem(10, "listening"), shadowingItem(12)],
        [mistakeItem(15), vocab(2), rewriteItem()],
        [{ kind: "weekly_check", minutes: 45 }],
      );
    }
    units.push({ unit, tier, topic: topic.slug, topic_vi: topic.name_vi, group_topic: topic.group, focus_vi, grammar: grammarRefs.map((r) => `grammar:${r}`) });
    steps.forEach((items, i) => days.push({ unit, tier, step: i + 1, items }));
    const ms = MILESTONES.find((x) => x.unit === unit);
    if (ms) days.push({ unit, tier, step: 11, items: [{ kind: "milestone_check", ref: `milestone:${ms.m}`, minutes: 165 }] });
  }
  days.forEach((d, i) => (d.day = i + 1));

  assignVocab(days, units, src);
  finishItems(days, src);
  const milestones = MILESTONES.map((ms) => {
    const day = days.find((d) => d.unit === ms.unit && d.step === 11).day;
    const taught = wordsTaughtBy(days, src, day - 10);
    return { m: ms.m, band: ms.band, unit: ms.unit, day, words_taught: wordsTaughtBy(days, src, day), words_required: Math.floor((taught * WORDS_MARGIN) / 100) * 100 };
  });
  for (const u of units) {
    const ud = days.filter((d) => d.unit === u.unit);
    u.first_day = ud[0].day;
    u.last_day = ud.at(-1).day;
  }
  return {
    version: 1,
    generated_by: "node content/road/build.mjs",
    minutes_per_day: MINUTES_PER_DAY,
    days_total: days.length,
    tiers: TIERS,
    milestones,
    units,
    days: days.map(({ day, tier, unit, step, title_vi, goal_vi, items }) => ({ day, tier, unit, step, title_vi, goal_vi, items })),
  };
}

const wordsTaughtBy = (days, src, lastDay) =>
  days.filter((d) => d.day <= lastDay).flatMap((d) => d.items.filter((i) => i.kind === "vocab_new").flatMap((i) => i.ref)).reduce((n, ref) => n + src.groups.get(ref.slice(6)).words.length, 0);

/** Groups the road teaches, chosen by value then ordered by level so bases come before derived words. */
function chooseGroups(src, slots) {
  const value = (g) =>
    (g.origin === "plan-v2" || g.origin === "pilot" ? 3 : 0) + (g.origin === "roots" ? 2 : 0) + (/-(linking|phrasal)-/.test(g.slug) ? 3 : 0) + g.score / g.words.length;
  const all = [...src.groups.values()];
  const a2 = all.filter((g) => g.cefr === "A2").sort((x, y) => value(y) - value(x));
  const rest = all.filter((g) => g.cefr !== "A2").sort((x, y) => value(y) - value(x));
  // At least enough A2 groups for the pre-IELTS tier; the rest by value.
  const chosen = [...a2.slice(0, 40), ...[...a2.slice(40), ...rest].sort((x, y) => value(y) - value(x))].slice(0, slots);
  const coreFirst = (g) => (g.origin === "plan-v2" || g.origin === "pilot" ? 0 : g.origin === "cov" ? 1 : 2);
  chosen.sort((x, y) => x.cefrRank - y.cefrRank || coreFirst(x) - coreFirst(y) || value(y) - value(x));
  return orderBasesFirst(chosen);
}

const lemmasOf = (g) => g.words.map((w) => w.split(":")[0]);

/**
 * Orders groups so a derived word never comes before its base (able → unable) while keeping the level order, and the derived
 * word waits for its base so beginners keep their level. A base counts as taught once any group holding it is placed.
 * Groups that need each other (crime has "illegal" → legal terms has "legal"; legal terms has "lawful" → crime has "law")
 * form a bundle that must be taught on the same day. Returns bundles (arrays of groups) in teaching order.
 */
function orderBasesFirst(list) {
  const groupsOf = new Map();
  list.forEach((g, i) => lemmasOf(g).forEach((l) => groupsOf.set(l, [...(groupsOf.get(l) ?? []), i])));
  const known = new Set(groupsOf.keys());
  // needs[i] = one entry per base of a word of group i: the groups holding that base (any one is enough).
  const needs = list.map((g, i) => lemmasOf(g).flatMap((l) => basesOf(l, known).map((b) => groupsOf.get(b))).filter((owners) => !owners.includes(i)));
  // Bundles = strongly connected components of "i needs the earliest holder of each base" (Tarjan).
  const edges = needs.map((n) => n.map((owners) => Math.min(...owners)));
  const bundleOf = new Array(list.length);
  const index = new Array(list.length);
  const low = new Array(list.length);
  const stack = [];
  let counter = 0;
  let bundles = 0;
  const visit = (v) => {
    index[v] = low[v] = counter++;
    stack.push(v);
    for (const w of edges[v]) {
      if (index[w] === undefined) { visit(w); low[v] = Math.min(low[v], low[w]); }
      else if (bundleOf[w] === undefined) low[v] = Math.min(low[v], index[w]);
    }
    if (low[v] === index[v]) {
      let w;
      do { w = stack.pop(); bundleOf[w] = bundles; } while (w !== v);
      bundles++;
    }
  };
  list.forEach((_, i) => index[i] === undefined && visit(i));
  const members = Array.from({ length: bundles }, () => []);
  list.forEach((_, i) => members[bundleOf[i]].push(i));
  members.sort((a, b) => a[0] - b[0]);
  // Stable topological sort of bundles: the earliest bundle whose every base is already placed goes next.
  const placed = new Set();
  const ready = (m) => m.every((i) => needs[i].every((owners) => owners.some((j) => placed.has(j) || m.includes(j))));
  const out = [];
  while (out.length < members.length) {
    const m = members.find((x) => !placed.has(x[0]) && ready(x)) ?? members.find((x) => !placed.has(x[0]));
    m.forEach((i) => placed.add(i));
    out.push(m.map((i) => list[i]));
  }
  return out;
}

/** Fills vocab_new refs (topic-matched within a short look-ahead), Leitner reviews (1/3/7/16 days before) and unit reviews. */
function assignVocab(days, units, src) {
  const slots = days.flatMap((d) => d.items.filter((i) => i.kind === "vocab_new").map((i) => i.count)).reduce((a, b) => a + b, 0);
  const queue = chooseGroups(src, slots);
  const lemmas = (bundle) => bundle.flatMap(lemmasOf);
  const pending = new Set(lemmas(queue.flat()));
  const known = new Set(pending);
  const blocked = (b) => lemmas(b).some((l) => basesOf(l, known).some((base) => pending.has(base) && !lemmas(b).includes(base)));
  const newByDay = new Map();
  for (const d of days) {
    const topic = units[d.unit - 1].group_topic;
    for (const item of d.items.filter((i) => i.kind === "vocab_new")) {
      while (item.ref.length < item.count && queue.length) {
        const fits = (b) => b.length <= item.count - item.ref.length && !blocked(b);
        const bundle = queue.slice(0, 24).find((b) => fits(b) && b.some((g) => g.topic === topic)) ?? queue.find(fits) ?? queue[0];
        queue.splice(queue.indexOf(bundle), 1);
        lemmas(bundle).forEach((l) => pending.delete(l));
        item.ref.push(...bundle.map((g) => `group:${g.slug}`));
      }
      newByDay.set(d.day, [...(newByDay.get(d.day) ?? []), ...item.ref]);
    }
  }
  for (const d of days) {
    for (const item of d.items) {
      if (item.kind === "vocab_new") item.review = [1, 3, 7, 16].flatMap((k) => newByDay.get(d.day - k) ?? []);
      if (item.kind === "vocab_review") {
        const unit = item.ref === "previous" && d.unit > 1 ? d.unit - 1 : d.unit;
        item.ref = days.filter((x) => x.unit === unit && x.day < d.day).flatMap((x) => newByDay.get(x.day) ?? []);
      }
    }
  }
}

/** Written groups have a Vietnamese title; a planned root group shows its root; other planned groups show their first words. */
const groupTitle = (g) =>
  g.title_vi ?? (g.root ? `gốc ${g.root.form} (${g.root.meaning_vi})` : `${g.words.slice(0, 3).map((w) => w.split(":")[0]).join(", ")}…`);

/** Titles for vocab and check items, `required` flags, the day title and goal (from the required item). */
function finishItems(days, src) {
  for (const d of days) {
    for (const item of d.items) {
      if (item.kind === "vocab_new") {
        const titles = item.ref.map((r) => groupTitle(src.groups.get(r.slice(6))));
        const words = item.ref.reduce((n, r) => n + src.groups.get(r.slice(6)).words.length, 0);
        item.title_vi = `Từ mới: ${titles.join(" · ")}`;
        item.goal_vi = `Học ${words} từ mới${item.review.length ? ` và ôn ${item.review.length} nhóm đã học` : ""}.`;
        delete item.count;
      } else if (item.kind === "vocab_review") {
        item.title_vi = `Ôn từ: ${item.ref.length} nhóm đã học`;
        item.goal_vi = "Nhớ lại nghĩa và cách dùng các từ đã học trong chặng.";
      } else if (item.kind === "grammar_check") {
        item.ref = item.ref.map((r) => `grammar:${r}`);
        item.title_vi = "Ôn ngữ pháp của chặng";
        item.goal_vi = "Làm bài trộn các điểm ngữ pháp đã học trong chặng.";
      } else if (item.kind === "foundation_check") {
        item.ref = `check:unit-${d.unit}`;
        item.title_vi = `Kiểm tra chặng ${d.unit}`;
        item.goal_vi = "Kiểm tra từ, ngữ pháp, chép chính tả và nghe/đọc của chặng; xem điểm từng phần.";
      } else if (item.kind === "weekly_check") {
        item.ref = `check:unit-${d.unit}`;
        item.title_vi = `Kiểm tra chặng ${d.unit}`;
        item.goal_vi = d.tier === "format" ? "Làm bài trộn các dạng đề đã học, tính giờ." : d.unit % 2 ? "1 bài đọc và 2 phần nghe, tính giờ như thi thật." : "Viết Task 2 trong 40 phút, AI chấm band.";
      } else if (item.kind === "milestone_check") {
        const ms = MILESTONES.find((x) => `milestone:${x.m}` === item.ref);
        item.title_vi = `Kiểm tra mốc ${ms.m}: thi thử đủ 4 kỹ năng`;
        item.goal_vi = `Đạt band ${ms.band.toFixed(1)}, mỗi kỹ năng từ ${(ms.band - 0.5).toFixed(1)} và đủ số từ đã thuộc.`;
      }
    }
    d.items = d.items.map(({ goal_vi, ...item }, i) => ({ ...item, required: i === 0, _goal: goal_vi }));
    d.title_vi = `Ngày ${d.day} · ${d.items[0].title_vi}`;
    d.goal_vi = d.items[0]._goal;
    d.items = d.items.map(({ _goal, kind, ref, minutes, required, title_vi, review }) => ({ kind, ref, minutes, required, title_vi, ...(review ? { review } : {}) }));
  }
}

/** One day per line so diffs stay readable. */
export function serialize(c) {
  const { days, ...head } = c;
  const top = JSON.stringify(head, null, 1).slice(0, -2);
  return `${top},\n "days": [\n${days.map((d) => `  ${JSON.stringify(d)}`).join(",\n")}\n ]\n}\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const c = buildCurriculum();
  const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "curriculum.json");
  writeFileSync(out, serialize(c));
  const words = c.milestones.at(-1).words_taught;
  console.log(`${c.days_total} days, ${c.units.length} units, ${words} words → ${path.relative(process.cwd(), out)}`);
}
