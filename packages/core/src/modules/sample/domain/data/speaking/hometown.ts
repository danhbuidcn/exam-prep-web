import type { SpeakingSampleBase } from "../../types";

export const hometown: SpeakingSampleBase = {
  kind: "speaking",
  part: 1,
  slug: "part-1-your-hometown",
  title: "Part 1 · Your hometown",
  items: [
    {
      question: "Where is your hometown?",
      answer:
        "I come from Hue, a quiet city in central Vietnam that is best known for its old imperial citadel. It's about an hour's flight from Hanoi, so it's easy to reach.",
    },
    {
      question: "What do you like most about it?",
      answer:
        "What I like most is the relaxed pace of life. People rarely seem to rush, and in the evenings whole families sit by the river and chat, which makes the city feel very friendly.",
    },
    {
      question: "Has your hometown changed much since you were a child?",
      answer:
        "Quite a lot, actually. New cafés and wider roads have appeared over the past decade, although the old streets in the centre are still protected, so the city hasn't lost its character.",
    },
    {
      question: "Would you like to live there in the future?",
      answer:
        "Probably, yes. I'd like to raise a family there one day, as it feels safe and is close to nature. That said, I'd want to work in a bigger city for a few years first.",
    },
    {
      question: "Is it a good place for tourists?",
      answer:
        "Definitely. Visitors can explore the citadel, try local dishes such as bun bo Hue, and take a boat trip along the Perfume River, so there's plenty to do in two or three days.",
    },
  ],
  analysis: [
    {
      criterion: "fluency",
      quote: "Quite a lot, actually.",
    },
    {
      criterion: "lexical",
      quote: "What I like most is the relaxed pace of life.",
    },
    {
      criterion: "grammar",
      quote: "New cafés and wider roads have appeared over the past decade",
    },
    {
      criterion: "pronunciation",
      quote: "Definitely.",
    },
  ],
  phrases: [
    {
      en: "is best known for",
      example: "Hue is best known for its citadel.",
    },
    {
      en: "the pace of life",
      example: "I enjoy the slow pace of life here.",
    },
    {
      en: "Quite a lot, actually.",
      example: "— Has it changed? — Quite a lot, actually.",
    },
    {
      en: "That said,",
      example: "I love my city. That said, I want to see more of the world.",
    },
    {
      en: "there's plenty to do",
      example: "There's plenty to do for families.",
    },
    {
      en: "close to nature",
      example: "I want to live somewhere close to nature.",
    },
  ],
};
