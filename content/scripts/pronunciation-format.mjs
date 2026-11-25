// F8 pronunciation path: rules of the unit files in content/pronunciation/units/unit-<n>.json.
// Used by check-pronunciation.mjs (CLI), seed-pronunciation.mjs and the core test (packages/core/src/pronunciation).
// The format is described in docs/specs/architecture/content.md#lộ-trình-phát-âm-f8.
import { createHash } from "node:crypto";

export const ITEM_TYPES = ["count", "group", "silent", "hear-ipa", "ipa-word", "word-ipa", "pair", "sort", "context", "spell", "stress", "weak", "say"];
export const STEP_KINDS = ["learn", "review", "check"];

/** British IPA (Cambridge, Oxford): 44 sounds plus weak i/u (happy, influence). Longest symbols first. */
const PHONEMES = [
  "tʃ", "dʒ", "iː", "ɑː", "ɔː", "uː", "ɜː", "eɪ", "aɪ", "ɔɪ", "əʊ", "aʊ", "ɪə", "eə", "ʊə",
  "p", "b", "t", "d", "k", "ɡ", "f", "v", "θ", "ð", "s", "z", "ʃ", "ʒ", "h", "m", "n", "ŋ", "l", "r", "w", "j",
  "ɪ", "e", "æ", "ʌ", "ɒ", "ʊ", "ə", "i", "u",
];
/** Marks that are not sounds: stress, syllable break, linking, optional sound, syllabic consonant, space. */
const MARKS = ["ˈ", "ˌ", ".", "‿", "(", ")", "̩", " "];

/**
 * Splits a transcription such as "/θruː/" into sounds. Returns null when it holds a symbol outside British IPA
 * (ASCII g instead of ɡ, an apostrophe for stress, US-only ɝ or oʊ...).
 */
export function ipaSounds(ipa) {
  if (typeof ipa !== "string" || !/^\/[^/]+\/$/.test(ipa)) return null;
  const body = ipa.slice(1, -1).normalize("NFC");
  const sounds = [];
  let i = 0;
  while (i < body.length) {
    const mark = MARKS.find((m) => body.startsWith(m, i));
    if (mark) {
      i += mark.length;
      continue;
    }
    const sound = PHONEMES.find((p) => body.startsWith(p, i));
    if (!sound) return null;
    sounds.push(sound);
    i += sound.length;
  }
  return sounds.length ? sounds : null;
}

export const isIpa = (value) => ipaSounds(value) !== null;

/** Every "/…/" part of a free text such as "city /ˈsɪti/". */
export const ipaParts = (text) => (typeof text === "string" ? (text.match(/\/[^/\s][^/]*\//g) ?? []) : []);

/** Text the audio is made from: the item's `say_ipa` (phonemes) or `say`, else the shown word. Null when the item has no audio. */
export function itemAudioSource(item) {
  if (item.say_ipa) return { ipa: item.say_ipa };
  if (item.say) return { text: item.say };
  const word = item.word ?? (item.type === "ipa-word" ? item.answer : null);
  if (!word) return null;
  return { text: String(word).replace(/\s*\(.*\)\s*$/, "") };
}

/** Audio of a rule card example: its `say_ipa` or `say`, else the word without the "(noun)" style label. */
export function exampleAudioSource(example) {
  if (example.say_ipa) return { ipa: example.say_ipa };
  return { text: example.say ?? example.word.replace(/\s*\(.*\)\s*$/, "") };
}

/** File name of an audio clip: a hash of what is spoken, never the text (a listing must not give answers away). Same rule as gen-pronunciation-audio.py. */
export function audioName(source) {
  const key = source.ipa ? `ipa:${source.ipa}` : `text:${source.text}`;
  return `${createHash("sha1").update(key, "utf8").digest("hex").slice(0, 12)}.mp3`;
}

/** Stable uuid from a name; same rule as `uid` in seed-s3.mjs (pron-unit:<n>, pron-step:s<n>-<no>, pron-item:s<n>-<no>:<position>). */
export function uid(name) {
  const h = createHash("sha1").update(`exam-prep:${name}`).digest("hex");
  const variant = ((parseInt(h[16], 16) & 0x3) | 0x8).toString(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** Exercise types of a list of items, in order of first use. */
export const itemTypes = (items) => [...new Set((items ?? []).map((it) => it.type))];

const isText = (v) => typeof v === "string" && v.trim().length > 0;

function checkOptions(errors, where, options, answer, { ipa = false } = {}) {
  if (!Array.isArray(options) || options.length < 2 || options.length > 4) return errors.push(`${where}: 2–4 options`);
  if (!options.every(isText)) return errors.push(`${where}: empty option`);
  if (new Set(options).size !== options.length) errors.push(`${where}: duplicate options`);
  if (!options.includes(answer)) errors.push(`${where}: answer "${answer}" is not one of the options`);
  if (ipa) for (const o of options) if (o.startsWith("/") && !isIpa(o)) errors.push(`${where}: bad IPA option ${o}`);
}

function checkIpa(errors, where, value) {
  if (!isIpa(value)) errors.push(`${where}: bad IPA ${JSON.stringify(value)}`);
}

/** Problems of one exercise item (empty list = fine). */
export function checkItem(item, where) {
  const errors = [];
  if (!ITEM_TYPES.includes(item.type)) return [`${where}: unknown type ${item.type}`];
  if (!isText(item.why)) errors.push(`${where}: missing why`);
  if (item.say_ipa !== undefined) checkIpa(errors, `${where}.say_ipa`, item.say_ipa);
  for (const part of ipaParts(item.reveal)) checkIpa(errors, `${where}.reveal`, part);
  const needsAudio = ["hear-ipa", "pair", "spell", "weak"].includes(item.type);
  if (needsAudio && !isText(item.say) && !item.say_ipa) errors.push(`${where}: needs say or say_ipa (audio)`);
  switch (item.type) {
    case "count": {
      if (!isText(item.word)) errors.push(`${where}: missing word`);
      checkIpa(errors, `${where}.ipa`, item.ipa);
      checkOptions(errors, where, item.options, item.answer);
      const sounds = ipaSounds(item.ipa);
      if (sounds && String(sounds.length) !== item.answer) errors.push(`${where}: ${item.ipa} has ${sounds.length} sounds, answer says ${item.answer}`);
      break;
    }
    case "group": {
      if (!Array.isArray(item.parts) || item.parts.length < 2) {
        errors.push(`${where}: 2+ parts`);
        break;
      }
      if (item.parts.map((p) => p[0]).join("") !== item.word) errors.push(`${where}: parts do not spell ${item.word}`);
      for (const p of item.parts) if (p[1] !== "-") checkIpa(errors, `${where}.parts`, p[1]);
      if (!Number.isInteger(item.target) || !item.parts[item.target]) errors.push(`${where}: bad target`);
      else if (item.parts[item.target][1] === "-") errors.push(`${where}: target part is silent`);
      break;
    }
    case "silent": {
      if (!isText(item.word)) errors.push(`${where}: missing word`);
      checkIpa(errors, `${where}.ipa`, item.ipa);
      if (!Array.isArray(item.silent) || !item.silent.length || !item.silent.every((i) => Number.isInteger(i) && /[a-z]/i.test(item.word?.[i] ?? ""))) errors.push(`${where}: silent must index letters of the word`);
      break;
    }
    case "hear-ipa":
      if (!isText(item.prompt)) errors.push(`${where}: missing prompt`);
      if (!isText(item.reveal)) errors.push(`${where}: missing reveal`);
      checkOptions(errors, where, item.options, item.answer, { ipa: true });
      break;
    case "ipa-word":
      checkIpa(errors, `${where}.ipa`, item.ipa);
      if (item.typed) {
        if (!isText(item.answer)) errors.push(`${where}: missing answer`);
        if (item.options) errors.push(`${where}: typed item has no options`);
      } else checkOptions(errors, where, item.options, item.answer);
      break;
    case "word-ipa":
      if (!isText(item.word)) errors.push(`${where}: missing word`);
      checkOptions(errors, where, item.options, item.answer, { ipa: true });
      for (const o of item.options ?? []) checkIpa(errors, `${where}.options`, o);
      break;
    case "pair": {
      if (!Array.isArray(item.options) || item.options.length < 2 || item.options.length > 4) {
        errors.push(`${where}: 2–4 options`);
        break;
      }
      for (const o of item.options) checkIpa(errors, `${where}.options`, o[1]);
      checkOptions(errors, where, item.options.map((o) => o[0]), item.answer);
      break;
    }
    case "sort": {
      if (!isText(item.prompt)) errors.push(`${where}: missing prompt`);
      if (!Array.isArray(item.bins) || item.bins.length < 2 || item.bins.length > 4) errors.push(`${where}: 2–4 bins`);
      else for (const b of item.bins) checkIpa(errors, `${where}.bins`, `/${b}/`);
      if (!Array.isArray(item.words) || item.words.length < 3 || item.words.length > 8) errors.push(`${where}: 3–8 words`);
      else for (const w of item.words) if (!item.bins?.includes(w[1])) errors.push(`${where}: ${w[0]} goes to unknown bin ${w[1]}`);
      break;
    }
    case "context":
      if (!Array.isArray(item.sentence) || item.sentence.length !== 3 || !isText(item.sentence[1])) errors.push(`${where}: sentence = [before, word, after]`);
      checkOptions(errors, where, item.options, item.answer, { ipa: true });
      break;
    case "spell":
      if (!Array.isArray(item.sentence) || item.sentence.length !== 3 || item.sentence[1] !== "___") errors.push(`${where}: sentence = [before, "___", after]`);
      checkOptions(errors, where, item.options, item.answer);
      break;
    case "stress": {
      if (!isText(item.word)) errors.push(`${where}: missing word`);
      checkIpa(errors, `${where}.ipa`, item.ipa);
      const plain = String(item.word ?? "").replace(/\s*\(.*\)\s*$/, "");
      if (!Array.isArray(item.syllables) || item.syllables.length < 2 || item.syllables.join("") !== plain) errors.push(`${where}: syllables do not spell ${plain}`);
      else if (!Number.isInteger(item.answer) || !item.syllables[item.answer]) errors.push(`${where}: bad answer index`);
      break;
    }
    case "weak":
      if (!item.count && (!Array.isArray(item.sentence) || item.sentence.length !== 3 || item.sentence[1] !== "___")) errors.push(`${where}: sentence = [before, "___", after] (or count: true)`);
      checkOptions(errors, where, item.options, item.answer);
      break;
    case "say":
      if (!isText(item.word)) errors.push(`${where}: missing word`);
      checkIpa(errors, `${where}.ipa`, item.ipa);
      if (item.accept !== undefined && (!Array.isArray(item.accept) || !item.accept.every(isText))) errors.push(`${where}: accept must be a list of words`);
      break;
  }
  return errors;
}

function checkCard(card, where) {
  const errors = [];
  if (!isText(card.heading)) errors.push(`${where}: missing heading`);
  if (card.body !== undefined && !isText(card.body)) errors.push(`${where}: empty body`);
  if (!Array.isArray(card.examples) || !card.examples.length) errors.push(`${where}: 1+ examples`);
  for (const [i, ex] of (card.examples ?? []).entries()) {
    if (!isText(ex.word)) errors.push(`${where}.examples[${i}]: missing word`);
    // The intonation card of unit 7 shows arrows instead of a transcription.
    if (!/^[↗↘]$/.test(ex.ipa ?? "")) checkIpa(errors, `${where}.examples[${i}].ipa`, ex.ipa);
    if (ex.say_ipa !== undefined) checkIpa(errors, `${where}.examples[${i}].say_ipa`, ex.say_ipa);
  }
  for (const p of card.split ?? []) if (p[1] !== "-") checkIpa(errors, `${where}.split`, p[1]);
  return errors;
}

/** Problems of one unit file (empty list = fine). `fileUnit` is the number in the file name. */
export function checkUnit(unit, fileUnit = unit?.unit) {
  const errors = [];
  if (!Number.isInteger(unit.unit) || unit.unit < 0 || unit.unit > 7) return ["unit must be 0–7"];
  if (unit.unit !== fileUnit) errors.push(`file is unit-${fileUnit} but says unit ${unit.unit}`);
  if (!isText(unit.name_vi) || !isText(unit.name_en)) errors.push("missing name_vi / name_en");
  const steps = unit.steps ?? [];
  if (steps.length < 6 || steps.length > 10) errors.push(`6–10 steps (has ${steps.length})`);
  steps.forEach((step, i) => {
    const where = `s${unit.unit}-${step.no}`;
    if (step.no !== i + 1) errors.push(`${where}: steps must be numbered 1, 2, 3…`);
    if (!STEP_KINDS.includes(step.kind)) errors.push(`${where}: kind must be learn, review or check`);
    const last = i === steps.length - 1;
    if (last !== (step.kind === "check")) errors.push(`${where}: only the last step is the unit check`);
    if ((unit.unit > 0 && i === 0) !== (step.kind === "review")) errors.push(`${where}: units 1–7 start with one review step, unit 0 has none`);
    if (!isText(step.title_vi) || !isText(step.title_en)) errors.push(`${where}: missing title_vi / title_en`);
    if (!Number.isInteger(step.minutes) || step.minutes < 5 || step.minutes > 20) errors.push(`${where}: minutes 5–20`);
    const cards = step.cards ?? [];
    if (step.kind === "learn" && (cards.length < 2 || cards.length > 4)) errors.push(`${where}: learn step has 2–4 rule cards`);
    if (step.kind !== "learn" && cards.length) errors.push(`${where}: only learn steps have rule cards (review shows the earlier unit's cards)`);
    cards.forEach((c, k) => errors.push(...checkCard(c, `${where}.cards[${k}]`)));
    const items = step.items ?? [];
    const okCount = items.length >= 8 && items.length <= 10;
    if (step.kind === "review" ? items.length && !okCount : !okCount) errors.push(`${where}: 8–10 items (has ${items.length})${step.kind === "review" ? "; review may have none" : ""}`);
    items.forEach((it, k) => errors.push(...checkItem(it, `${where}.items[${k}]`)));
  });
  return errors;
}
