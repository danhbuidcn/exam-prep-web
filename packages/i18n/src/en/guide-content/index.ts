import type { GuideContent } from "../../guide-types";
import { guideFaqEn } from "./faq";
import { guideMoreSectionsEn } from "./more-sections";
import { guideSectionsEn } from "./sections";

export const guideContentEn: GuideContent = {
  sections: [...guideSectionsEn, ...guideMoreSectionsEn],
  faq: guideFaqEn,
  imageAlts: {
    today: "The Today screen with the tasks of the day",
    road: "The study road split into stages and steps",
    vocab: "The Vocabulary screen with word groups",
    grammar: "The Grammar screen with topics",
    dictation: "The Dictation screen with the list of passages",
    pron: "The Pronunciation screen with 8 stages",
    mock: "The Mock tests screen",
    tools: "The Tools screen with Writing, Speaking and the band calculator",
    errorlog: "The Error log with its three tabs",
    progress: "The Statistics screen with the colour grid",
    account: "The Settings screen, Learning tab",
  },
};
