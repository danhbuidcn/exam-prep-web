#!/usr/bin/env node
// Checks docs/specs/design/demo/data/*.js: loads each in a bare VM (like a <script> tag),
// size <= 3 MB, required fields non-empty, audio files exist.
// Usage: node tools/demo-data-check.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const DEMO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../docs/specs/design/demo');
const DATA = path.join(DEMO, 'data');
const MAX = 3 * 1024 * 1024;
const errors = [];
const err = (m) => errors.push(m);
const warn = (m) => console.warn('warn: ' + m);
const empty = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);
const need = (where, obj, keys) => keys.forEach((k) => { if (empty(obj[k])) err(`${where}: empty ${k}`); });

const REAL = {};
const files = fs.readdirSync(DATA).filter((f) => f.endsWith('.js')).sort();
for (const f of files) {
  const p = path.join(DATA, f);
  const size = fs.statSync(p).size;
  if (size > MAX) err(`${f}: ${(size / 1048576).toFixed(1)} MB > 3 MB`);
  const win = { REAL };
  try { vm.runInNewContext(fs.readFileSync(p, 'utf8'), { window: win }, { filename: f }); } catch (e) { err(`${f}: load error ${e.message}`); }
  console.log(`${f.padEnd(16)} ${(size / 1024).toFixed(0).padStart(6)} KB`);
}

const R = REAL;
if (R.tests) {
  R.tests.forEach((t) => {
    need(`tests ${t.title}`, t, ['id', 'kind', 'title', 'sections']);
    let n = 0;
    t.sections.forEach((s) => {
      if (t.kind === 'reading') need(`tests ${t.title} part ${s.part}`, s, ['passage']);
      if (t.kind === 'listening') need(`tests ${t.title} part ${s.part}`, s, ['transcript']);
      s.groups.forEach((g) => g.questions.forEach((q) => {
        n++;
        need(`tests ${q.id}`, q, ['prompt', 'answer', 'explainVi']);
        if (q.type === 'multiple_choice') need(`tests ${q.id}`, q, ['options']);
      }));
    });
    if (n !== t.questionCount) warn(`tests ${t.title}: seed has ${n} questions, question_count says ${t.questionCount}`);
  });
}
if (R.dictation) {
  if (R.dictation.length !== 30) err(`dictation: ${R.dictation.length} lessons, expected 30`);
  R.dictation.forEach((l) => {
    need(`dictation ${l.id}`, l, ['title', 'titleVi', 'cefr', 'sentences']);
    if (!(l.seconds > 0)) err(`dictation ${l.id}: no duration`);
    l.sentences.forEach((s, i) => {
      need(`dictation ${l.id}#${i}`, s, ['text', 'blanks', 'vi', 'audio']);
      if (s.audio && !fs.existsSync(path.join(DEMO, s.audio))) err(`dictation ${l.id}#${i}: missing ${s.audio}`);
    });
  });
}
if (R.writing) {
  need('writing', R.writing, ['tests', 'criteria']);
  R.writing.tests.forEach((t) => { need(`writing ${t.id} task1`, t.task1, ['prompt']); need(`writing ${t.id} task2`, t.task2, ['prompt']); });
}
if (R.speaking) {
  need('speaking', R.speaking, ['tests', 'criteria', 'impromptu']);
  R.speaking.tests.forEach((t) => {
    need(`speaking ${t.id}`, t, ['part1']);
    need(`speaking ${t.id} part2`, t.part2, ['title', 'bullets']);
    need(`speaking ${t.id} part3`, t.part3, ['questions']);
  });
  R.speaking.impromptu.topics.forEach((t) => {
    if (t.part === 2) need(`impromptu ${t.id}`, t, ['title', 'bullets', 'phrases', 'linkers']);
    else need(`impromptu ${t.id}`, t, ['topic', 'questions', 'try']);
    if (t.part === 1) need(`impromptu ${t.id}`, t, ['openers']);
  });
}
if (R.grammar) {
  R.grammar.forEach((tier) => tier.topics.forEach((tp) => {
    const w = `grammar ${tier.code}/${tp.slug}`;
    if (tp.planned > 0 && tp.lessons.length !== tp.planned) err(`${w}: ${tp.lessons.length} lessons, expected ${tp.planned}`);
    tp.lessons.forEach((l) => {
      need(`${w}#${l.slug}`, l, ['nameVi', 'contentVi', 'exercises', 'check']);
      l.exercises.forEach((e, i) => {
        need(`${w}#${l.slug} ex${i}`, e, ['prompt', 'answers', 'explainVi']);
        if (e.type === 'recognition') need(`${w}#${l.slug} ex${i}`, e, ['options']);
      });
    });
  }));
}

if (errors.length) {
  console.error(`\n${errors.length} problem(s):`);
  errors.slice(0, 40).forEach((e) => console.error(' - ' + e));
  process.exit(1);
}
console.log('\nOK: all data files load, sizes <= 3 MB, no empty required fields.');
