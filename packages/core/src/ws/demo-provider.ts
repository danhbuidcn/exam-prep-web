import type { z } from "zod";
import type { AiProvider } from "../platform/ai/ai-provider";

type Rule = { re: RegExp; fix: (m: string) => string; type: string; criterion: string; why: string };

const RULES: Rule[] = [
  {
    re: /\b(it|he|she|education|government) (also |still )?(have)\b/i,
    fix: (m) => m.replace(/have$/i, "has"),
    type: "Subject–verb agreement",
    criterion: "grammar",
    why: "Chủ ngữ số ít → động từ thêm -s.",
  },
  {
    re: /\b(education|it|he|she) (help|make|go|want|like)\b/i,
    fix: (m) => `${m}s`,
    type: "Subject–verb agreement",
    criterion: "grammar",
    why: "Chủ ngữ số ít → động từ thêm -s.",
  },
  {
    re: /\b(is|have|get) (good|big|great) (idea|job|chance|place)\b/i,
    fix: (m) => m.replace(/^(\w+) /, "$1 a "),
    type: "Article",
    criterion: "grammar",
    why: "Danh từ đếm được số ít cần mạo từ a/an.",
  },
  { re: /\bhave chance\b/i, fix: () => "have a chance", type: "Article", criterion: "grammar", why: '"chance" đếm được, cần mạo từ a.' },
  { re: /\bcan not\b/i, fix: () => "cannot", type: "Spelling / Form", criterion: "grammar", why: 'Viết liền: "cannot".' },
  {
    re: /\bI go there last year\b/i,
    fix: () => "I went there last year",
    type: "Past tense",
    criterion: "grammar",
    why: '"last year" → quá khứ đơn.',
  },
  {
    re: /\ba lot of\b/i,
    fix: () => "a significant number of",
    type: "Word choice",
    criterion: "lexical",
    why: '"a lot of" quá thân mật cho bài học thuật.',
  },
  {
    re: /\bvery good\b/i,
    fix: () => "excellent",
    type: "Word choice",
    criterion: "lexical",
    why: 'Dùng một tính từ mạnh thay cho "very good".',
  },
  {
    re: /\bspend [\w ]{0,20}money for\b/i,
    fix: (m) => m.replace(/for$/i, "on"),
    type: "Collocation",
    criterion: "lexical",
    why: 'Collocation đúng: "spend money on".',
  },
];

function findIssues(texts: string[], speaking: boolean) {
  const out: { criterion: string; type: string; index: number; quote: string; fix: string; why: string }[] = [];
  texts.forEach((s, index) => {
    for (const r of RULES) {
      const m = s.match(r.re);
      if (m) out.push({ criterion: r.criterion, type: r.type, index, quote: m[0], fix: r.fix(m[0]), why: r.why });
    }
  });
  if (!out.length && texts.length) {
    const first = texts.find((s) => s.split(/\s+/).length >= 3) ?? texts[0];
    const quote = first.split(/\s+/).slice(0, 3).join(" ");
    out.push({
      criterion: speaking ? "fluency" : "coherence",
      type: "Linking",
      index: texts.indexOf(first),
      quote,
      fix: `Moreover, ${quote.charAt(0).toLowerCase()}${quote.slice(1)}`,
      why: "Thêm từ nối để ý liền mạch hơn.",
    });
  }
  return out;
}

const fixAll = (s: string) => RULES.reduce((acc, r) => acc.replace(new RegExp(r.re.source, "gi"), (m) => r.fix(m)), s);

function gradeWriting(input: { task: number; word_count: number; minimum_words: number; numbered_sentences: string[] }) {
  const sentences = input.numbered_sentences.map((s) => s.replace(/^\d+:\s*/, ""));
  const short = input.word_count < input.minimum_words;
  const found = findIssues(sentences, false);
  const base = short ? 5.5 : 6.5;
  const grammar = Math.max(4, base - 0.5 * Math.min(2, found.filter((i) => i.criterion === "grammar").length));
  const issues = found.map((i, k) => ({
    id: `i${k + 1}`,
    criterion: i.criterion,
    type: i.type,
    sentence_index: i.index,
    quote: i.quote,
    fix: i.fix,
    why: i.why,
  }));
  issues.push({
    id: `i${issues.length + 1}`,
    criterion: "task",
    type: "Development",
    sentence_index: Math.min(1, sentences.length - 1),
    quote: sentences[Math.min(1, sentences.length - 1)].split(/\s+/).slice(0, 4).join(" "),
    fix: "Thêm một ví dụ cụ thể sau ý này.",
    why: "Ý chính chưa có ví dụ minh hoạ.",
  });
  const weak = [...new Set(found.map((i) => i.index))].slice(0, 5);
  return {
    word_count: input.word_count,
    bands: { task: base, coherence: base, lexical: base - 0.5, grammar, overall: 9 },
    cefr: "B2",
    sub_scores: {
      task: { addressing: 7, development: 6, position: 7, format: 6 },
      coherence: { organisation: 7, paragraphing: 6, linking: 6 },
      lexical: { range: 6, accuracy: 6, collocation: 5 },
      grammar: { range: 6, accuracy: 5, punctuation: 7 },
    },
    criteria_comments: {
      task:
        input.task === 1
          ? "Bạn mô tả được các đặc điểm chính nhưng phần tổng quan chưa rõ."
          : "Bạn trả lời đúng đề và nêu rõ quan điểm. Ý chính hợp lý, nhưng chưa có ví dụ cụ thể.",
      coherence: "Bài có bố cục rõ; từ nối còn đơn giản và chưa chia đoạn hợp lý.",
      lexical: "Từ vựng đủ dùng nhưng lặp một số cụm phổ biến.",
      grammar: "Câu đơn và câu ghép tương đối đều. Lỗi chính: mạo từ và chia động từ.",
    },
    strengths: ["Nêu ý chính rõ ràng", "Có kết bài tóm lại ý"],
    focus_next: { criterion: "grammar", comment: "Chia động từ theo chủ ngữ và thêm mạo từ a/an." },
    improvement: [
      { title: "Sửa lỗi mạo từ và chia động từ", detail: "Đọc lại từng câu, kiểm tra chủ ngữ số ít/số nhiều.", priority: true },
      { title: "Thêm một ví dụ cụ thể", detail: "Ở thân bài 1, thêm một ví dụ thật.", priority: false },
      { title: "Thay cụm lặp", detail: 'Dùng "a significant number of", "beneficial".', priority: false },
    ],
    issues,
    sentence_upgrades: (weak.length ? weak : [0]).map((i) => ({
      sentence_index: i,
      original: sentences[i],
      upgraded: fixAll(sentences[i]),
      keep_phrases: [{ phrase: "a significant number of", meaning_vi: "một số lượng đáng kể" }],
    })),
    vocab_distribution: { A1: 20, A2: 30, B1: 30, B2: 15, C1: 5, C2: 0 },
    rephrase: [{ phrase: "a lot of", count: 2, alternatives: ["a significant number of", "plenty of"] }],
    outline: [
      { idea: "Mở bài: nêu quan điểm", upgraded: "While this idea has clear benefits, it should not be applied without limits." },
      { idea: "Thân bài: lý do chính", upgraded: "The main reason is that high costs prevent many people from taking part." },
    ],
    improved_version: fixAll(sentences.join(" ")),
  };
}

function gradeSpeaking(input: {
  parts: number[];
  answers: { index: number; part: number; transcript: string; metrics: { wpm: number } }[];
}) {
  const texts = input.answers.map((a) => a.transcript);
  const found = findIssues(texts, true);
  const first = input.answers[0];
  const firstWord = first?.transcript.split(/\s+/).find((w) => w.length > 6) ?? first?.transcript.split(/\s+/)[0] ?? "the";
  const issues: Record<string, unknown>[] = found.map((i, k) => ({
    id: `s${k + 1}`,
    criterion: i.criterion,
    type: i.type,
    answer_index: input.answers[i.index].index,
    quote: i.quote,
    fix: i.fix,
    why: i.why,
  }));
  if (first)
    issues.push({
      id: `s${issues.length + 1}`,
      criterion: "pronunciation",
      type: "Word stress",
      answer_index: first.index,
      quote: firstWord.replace(/[^\w'-]/g, ""),
      fix: "Nhấn đúng âm tiết chính",
      why: "Trọng âm đặt sai làm từ khó nghe.",
      ipa: "",
    });
  return {
    bands: { fluency: 6.5, lexical: 6, grammar: 6, pronunciation: 6, overall: 9 },
    pronunciation_basis: "transcript",
    cefr: "B2",
    sub_scores: {
      fluency: { fluency: 7, cohesion: 6, development: 6 },
      lexical: { range: 6, accuracy: 6, collocation: 6 },
      grammar: { range: 6, accuracy: 6 },
      pronunciation: { sounds: 6, stress_rhythm: 6, intonation: 6 },
    },
    criteria_comments: {
      fluency: "Bạn nói khá đều, ít ngắt quãng dài, còn vài từ đệm.",
      lexical: "Từ vựng đủ cho chủ đề quen thuộc; lặp một số cụm.",
      grammar: "Câu đơn rõ ràng; câu phức còn ít.",
      pronunciation: "Ước lượng từ transcript (chưa gửi audio).",
    },
    strengths: ["Trả lời đúng ý câu hỏi", "Tốc độ nói ổn định"],
    focus_next: { criterion: "grammar", comment: "Dùng thì quá khứ đơn khi kể chuyện đã qua." },
    improvement: [
      { title: "Chia thì đúng khi kể", points: [`Câu ${(first?.index ?? 0) + 1}: kiểm tra thì của động từ.`], priority: true },
      { title: "Giảm từ đệm", points: ['Thay "uh" bằng một khoảng lặng ngắn.'], priority: false },
      { title: "Mở rộng ý", points: ["Thêm 1 ví dụ sau lý do."], priority: false },
    ],
    issues,
    better_answers: input.answers.map((a) => ({
      answer_index: a.index,
      text: `${fixAll(a.transcript)} For example, this really matters to me.`,
    })),
    sentence_upgrades: input.answers.slice(0, 3).map((a) => {
      const sentence = a.transcript.split(/(?<=[.!?])\s+/)[0];
      return {
        answer_index: a.index,
        original: sentence,
        upgraded: fixAll(sentence),
        structure: "Answer → reason → example",
        keep_phrases: [{ phrase: "broaden their horizons", meaning_vi: "mở mang tầm mắt" }],
      };
    }),
    vocab_distribution: { A1: 25, A2: 35, B1: 25, B2: 12, C1: 3, C2: 0 },
    rephrase: [{ phrase: "very good", count: 2, alternatives: ["excellent", "outstanding"] }],
    parts_graded: input.parts,
  };
}

function rewriteCheck(input: { issues: { id: string; quote: string }[]; rewrite: string }) {
  const esc = (q: string) => q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const remaining = input.issues.filter((i) => new RegExp(`\\b${esc(i.quote)}\\b`, "i").test(input.rewrite)).map((i) => i.id);
  return {
    fixed: remaining.length === 0,
    remaining_issues: remaining,
    feedback: remaining.length ? "Còn lỗi chưa sửa, xem lại phần gạch đỏ." : "Bạn đã sửa hết lỗi trong câu này.",
  };
}

function gradeShortWriting(input: { numbered_sentences: string[]; word_count: number }) {
  const sentences = input.numbered_sentences.map((s) => s.replace(/^\d+:\s*/, ""));
  const rows = sentences.map((text) => {
    const fixes = RULES.flatMap((r) => {
      const m = text.match(r.re);
      return m ? [{ from: m[0], to: r.fix(m[0]) }] : [];
    });
    return { text, fixes, better: fixes.length ? fixAll(text) : null, why: fixes.length ? "Sửa lỗi ngữ pháp trong câu." : "Câu đúng." };
  });
  const errors = rows.reduce((n, r) => n + r.fixes.length, 0);
  return {
    score: Math.max(4, 9 - errors),
    summary: errors ? "Đúng chủ đề; sửa các lỗi ngữ pháp được đánh dấu." : "Đúng chủ đề, không có lỗi ngữ pháp.",
    structure:
      input.word_count >= 60
        ? [
            { part: "topic", ok: true, note: "Câu 1" },
            { part: "support", ok: sentences.length >= 3, note: `Câu 2–${Math.max(2, sentences.length - 1)}` },
            { part: "conclusion", ok: sentences.length >= 4, note: `Câu ${sentences.length}` },
            { part: "grammar", ok: true, note: "" },
          ]
        : undefined,
    sentences: rows,
  };
}

const S3: Record<string, (input: Record<string, unknown>) => unknown> = {
  examiner_answer: (i) => {
    const t = String(i.transcript ?? "");
    const fixed = fixAll(t);
    const word = t.split(/\s+/).find((w) => w.replace(/\W/g, "").length >= 8);
    return {
      bands: { fluency: 6, lexical: 6, grammar: fixed === t ? 6.5 : 5.5, pronunciation: 6 },
      comment: fixed === t ? "Trả lời rõ ràng; thêm một ví dụ cụ thể để dài hơn." : "Chú ý chia động từ đúng thì.",
      better_answer: fixed === t ? `${t} For example, I do this almost every week.` : fixed,
      mispronounced: word ? [{ word: word.replace(/\W/g, ""), ipa: "/demo/", tip: "Nhấn âm tiết đầu." }] : [],
    };
  },
  vocab_lookup: () => ({ meaningVi: "(nghĩa thử)", pos: "noun", definitionEn: "a test meaning", example: "This is an example." }),
  grammar_check: () => ({ correct: false, noteVi: "Câu trả lời chưa khớp đáp án." }),
  vocab_sentence: (i) => ({
    usesWord: String(i.sentence ?? "")
      .toLowerCase()
      .includes(String(i.word ?? "").toLowerCase()),
    grammarOk: true,
    noteVi: "Câu ổn.",
  }),
  grammar_sentence: () => ({ ok: true, issues: [] }),
  sample_writing: () => ({
    text: "Some people think that remote work helps everyone, and I agree to a large extent.\n\nFirst, workers save commuting time, which they can spend on rest or study.\n\nIn conclusion, remote work is useful when companies support their staff.",
    analysis: {
      structure: [{ quote: "I agree to a large extent", note: "Clear position in the first paragraph." }],
      vocab: [],
      grammar: [],
      cohesion: [{ quote: "In conclusion", note: "Signals the closing paragraph." }],
    },
  }),
};

export class DemoProvider implements AiProvider {
  name = "demo";
  async generateJson<T>(req: { prompt: string; schema: z.ZodType<T>; kind?: string }): Promise<T> {
    const input = JSON.parse(req.prompt);
    const out =
      req.kind === "grade_writing"
        ? gradeWriting(input)
        : req.kind === "grade_speaking"
          ? gradeSpeaking(input)
          : req.kind === "rewrite_check"
            ? rewriteCheck(input)
            : req.kind === "grade_short_writing"
              ? gradeShortWriting(input)
              : (S3[req.kind ?? ""] ?? (() => ({})))(input);
    return req.schema.parse(out);
  }
  async *chat(): AsyncIterable<string> {
    yield "demo";
  }
}
