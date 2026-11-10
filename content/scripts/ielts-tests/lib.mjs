// Authoring helpers for sample IELTS tests. Numbers, ids and evidence offsets are computed here,
// so a test file only holds text. Output: content/seed/ielts-tests/<slug>.json (checked by `npm test`).

/** A question. `ev` = exact quote from the section text that holds the answer. */
export const Q = (prompt, answers, opts = {}) => ({ prompt, answers: [].concat(answers), ...opts });

/** Choose-N question: `answers` = the N correct letters. */
export const Q2 = (prompt, answers, opts = {}) => ({ prompt, answers, selectCount: answers.length, ...opts });

export const group = (type, instructions, questions, opts = {}) => ({ type, instructions, questions, ...opts });

export const TFNG = [{ key: "T", text: "True" }, { key: "F", text: "False" }, { key: "NG", text: "Not Given" }];
export const YNNG = [{ key: "Y", text: "Yes" }, { key: "N", text: "No" }, { key: "NG", text: "Not Given" }];
export const letters = (...texts) => texts.map((text, i) => ({ key: String.fromCharCode(65 + i), text }));
export const romans = (...texts) => texts.map((text, i) => ({ key: ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"][i], text }));
export const choices = (...texts) => letters(...texts);

const DEFAULT_OPTIONS = { true_false_not_given: TFNG, yes_no_not_given: YNNG };

const sectionText = (s) => (s.paragraphs ?? s.transcript).map((p) => p.text).join("\n\n");

/** Builds one test. `sections[i].groups[j].questions[k]` are plain Q()/Q2() objects. */
export function buildTest({ id, slug, skill, module = null, series, testNo, title, topics, sections }) {
  let number = 1;
  let groupNo = 0;
  const built = sections.map((section, sectionIndex) => {
    const text = sectionText(section);
    const from = number;
    const groups = section.groups.map((g) => {
      groupNo += 1;
      return {
        id: `${slug}-g${groupNo}`,
        sortOrder: groupNo,
        type: g.type,
        instructions: g.instructions,
        ...(g.wordLimit ? { wordLimit: g.wordLimit } : {}),
        ...((g.options ?? DEFAULT_OPTIONS[g.type]) ? { options: g.options ?? DEFAULT_OPTIONS[g.type] } : {}),
        ...(g.layout ? { layout: g.layout } : {}),
        questions: g.questions.map((q) => {
          const { ev, why, kw, pp, ...rest } = q;
          const start = ev ? text.indexOf(ev) : -1;
          if (ev && start < 0) throw new Error(`${slug} q${number}: evidence not found in section ${section.partNumber}: "${ev}"`);
          const out = {
            id: `${slug}-q${number}`,
            number,
            ...rest,
            ...(why ? { explanation: why } : {}),
            ...(ev ? { evidenceSpan: { sectionIndex, start, end: start + ev.length, text: ev } } : {}),
            ...(kw ? { keywords: kw } : {}),
            ...(pp ? { paraphrasePairs: pp.map(([question, passage]) => ({ question, passage })) } : {}),
          };
          number += q.selectCount ?? 1;
          return out;
        }),
      };
    });
    const { groups: _drop, ...meta } = section;
    return { ...meta, questionFrom: from, questionTo: number - 1, groups };
  });
  return {
    id,
    version: 1,
    program: "ielts",
    skill,
    module,
    series,
    test_no: testNo,
    title,
    kind: "full",
    topics,
    question_count: number - 1,
    asset_paths: [],
    source: "original",
    license: "Written for this project (own work)",
    body: { sections: built },
  };
}
