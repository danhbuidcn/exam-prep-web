import type { TestBody, TestSection } from "@exam-prep/shared";

/** The text an evidence span points into: reading paragraphs or listening lines, joined by a blank line. */
export function sectionText(section: TestSection): string {
  const parts = section.paragraphs?.map((p) => p.text) ?? section.transcript?.map((t) => t.text) ?? [];
  return parts.join("\n\n");
}

/** Checks a mock test before it is loaded into the Content project. Returns problems; empty = OK. */
export function validateTestBody(body: TestBody, skill: "listening" | "reading"): string[] {
  const errors: string[] = [];
  const expectedSections = skill === "listening" ? 4 : 3;
  if (body.sections.length !== expectedSections) errors.push(`${skill} needs ${expectedSections} sections, found ${body.sections.length}`);

  const ids = new Set<string>();
  let nextNumber = 1;
  body.sections.forEach((section, index) => {
    if (skill === "listening" && !section.transcript?.length) errors.push(`section ${section.partNumber}: no transcript`);
    if (skill === "reading" && !section.paragraphs?.length) errors.push(`section ${section.partNumber}: no paragraphs`);
    if (section.questionFrom !== nextNumber) errors.push(`section ${section.partNumber}: question number should start at ${nextNumber}, starts at ${section.questionFrom}`);
    const text = sectionText(section);
    let sectionNext = section.questionFrom;
    for (const group of section.groups) {
      if (!ids.has(group.id)) ids.add(group.id);
      else errors.push(`duplicate id ${group.id}`);
      for (const q of group.questions) {
        if (ids.has(q.id)) errors.push(`duplicate id ${q.id}`);
        ids.add(q.id);
        const uses = q.selectCount ?? 1;
        if (q.number !== sectionNext) errors.push(`${q.id}: number ${q.number} should be ${sectionNext}`);
        sectionNext += uses;
        if (!q.answers.length) errors.push(`${q.id}: no answer`);
        else if (q.answers.length < uses) errors.push(`${q.id}: needs ${uses} answers`);
        if (!q.explanation) errors.push(`${q.id}: no explanation`);
        if (!q.evidenceSpan) errors.push(`${q.id}: no evidence`);
        else {
          const { sectionIndex, start, end, text: quote } = q.evidenceSpan;
          if (sectionIndex !== index || text.slice(start, end) !== quote || !quote) errors.push(`${q.id}: evidence text does not match section ${section.partNumber}`);
        }
        if (q.choices && !q.choices.length) errors.push(`${q.id}: empty choices`);
      }
    }
    if (sectionNext - 1 !== section.questionTo) errors.push(`section ${section.partNumber}: questions end at ${sectionNext - 1}, expected ${section.questionTo}`);
    nextNumber = section.questionTo + 1;
  });
  if (nextNumber - 1 !== 40) errors.push(`test has ${nextNumber - 1} questions, expected 40`);
  return errors;
}
