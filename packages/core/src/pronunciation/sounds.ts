// The 44 sounds of British English (Cambridge, Oxford): 12 single vowels, 8 diphthongs, 24 consonants.
// Static table for the "Bảng 44 âm" page (F3 moved under F8). Lesson numbers keep the old F3 order:
// consonants 1–24, single vowels 25–36, diphthongs 37–44.

export type SoundFamily = "vowel" | "diph" | "cons";
export type Sound = {
  no: number;
  ipa: string;
  family: SoundFamily;
  example: string;
  /** Common spellings with examples: "ee, ea, e, ie, ey (sea, me, piece, key)". */
  spellings: string;
  /** American sound when it differs, e.g. "/ɑː/" for /ɒ/. */
  us?: string;
};

type Row = [ipa: string, example: string, spellings: string, us?: string];

const CONSONANTS: Row[] = [
  ["p", "pen", "p, pp (happy)"], ["b", "bag", "b, bb (rabbit)"], ["t", "tea", "t, tt, -ed (little, walked)"], ["d", "dog", "d, dd, -ed (ladder, played)"],
  ["k", "cat", "c, k, ck, ch (key, back, school)"], ["ɡ", "go", "g, gg, gu (egg, guest)"], ["f", "fish", "f, ff, ph, gh (off, phone, laugh)"], ["v", "very", "v, f (of)"],
  ["θ", "think", "th (three, bath)"], ["ð", "this", "th (they, mother)"], ["s", "sun", "s, ss, c, sc (miss, city, science)"], ["z", "zoo", "z, s, zz (is, buzz)"],
  ["ʃ", "she", "sh, ti, ci, ch (station, special, machine)"], ["ʒ", "vision", "s, si, ge (usually, garage)"], ["h", "hat", "h, wh (who)"], ["tʃ", "chair", "ch, tch, t (watch, future)"],
  ["dʒ", "job", "j, g, dge (age, bridge)"], ["m", "man", "m, mm, mb (summer, lamb)"], ["n", "no", "n, nn, kn (dinner, know)"], ["ŋ", "sing", "ng, n (think)"],
  ["l", "look", "l, ll (ball)"], ["r", "red", "r, rr, wr (sorry, write)"], ["w", "we", "w, wh, u (what, quick)"], ["j", "yes", "y, u, ew (use, new)"],
];
const VOWELS: Row[] = [
  ["iː", "see", "ee, ea, e, ie, ey (sea, me, piece, key)"], ["ɪ", "sit", "i, y, e (gym, pretty)"], ["e", "bed", "e, ea (head)"], ["æ", "cat", "a (bad)"],
  ["ʌ", "cup", "u, o, ou (love, young)"], ["ɑː", "car", "ar, a, al (father, half)", "/ɑːr/"], ["ɒ", "hot", "o, a (what)", "/ɑː/"], ["ɔː", "door", "or, aw, al, oor (short, saw, talk)"],
  ["ʊ", "book", "oo, u (put)"], ["uː", "blue", "oo, ue, ew, o (food, new, do)"], ["ɜː", "bird", "ir, er, ur, or (her, turn, work)", "/ɝː/"], ["ə", "about", "a, er, o, u (teacher, today, support)"],
];
const DIPHTHONGS: Row[] = [
  ["eɪ", "day", "a_e, ai, ay (make, rain)"], ["aɪ", "my", "i_e, y, igh (time, night)"], ["ɔɪ", "boy", "oi, oy (coin)"], ["əʊ", "go", "o_e, oa, ow, o (home, boat, know)", "/oʊ/"],
  ["aʊ", "now", "ou, ow (out)"], ["ɪə", "ear", "ear, eer, ere (near, deer, here)", "/ɪr/"], ["eə", "air", "air, are, ere, ear (care, where, bear)", "/er/"], ["ʊə", "tour", "ure, our (pure)", "/ʊr/"],
];

const build = (rows: Row[], family: SoundFamily, start: number): Sound[] =>
  rows.map(([ipa, example, spellings, us], i) => ({ no: start + i, ipa, family, example, spellings, ...(us ? { us } : {}) }));

export const SOUNDS: Sound[] = [...build(CONSONANTS, "cons", 1), ...build(VOWELS, "vowel", 25), ...build(DIPHTHONGS, "diph", 37)];

/** Display order of the families on the page. */
export const SOUND_FAMILIES: SoundFamily[] = ["vowel", "diph", "cons"];
