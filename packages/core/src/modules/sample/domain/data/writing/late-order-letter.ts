import type { WritingSampleBase } from "../../types";

export const lateOrderLetter: WritingSampleBase = {
  kind: "writing",
  type: "g1",
  slug: "letter-late-delivery-complaint",
  title: "Letter: complaint about a late order",
  prompt:
    "You recently ordered a laptop online, but it arrived two weeks late. Write a letter to the company. In your letter, explain what happened, say how this affected you, and say what you want the company to do.",
  paragraphs: [
    "Dear Sir or Madam,",
    "I am writing to complain about the late delivery of a laptop that I ordered from your website on 3 March (order number 48215).",
    'The website promised delivery by 10 March, and I paid an extra fee for express shipping. In fact, the laptop only arrived on 24 March, two weeks after the promised date. I contacted your customer service team twice, but on both occasions I was told that the parcel was "on its way", without any explanation for the delay.',
    "This has caused me considerable inconvenience. I bought the laptop for a university project that was due on 12 March, so I had to borrow a friend's computer and work late into the night to meet the deadline. I was also unable to attend a study group because I did not have a device of my own.",
    "I would therefore be grateful if you could refund the express shipping fee of £15 and explain why the order was delayed. In addition, I would appreciate a small discount on my next purchase as a gesture of goodwill. I look forward to hearing from you within seven days.",
    "Yours faithfully,",
    "Mai Tran",
  ],
  analysis: [
    {
      criterion: "task",
      quote: "I am writing to complain about the late delivery of a laptop that I ordered from your website on 3 March",
    },
    {
      criterion: "coherence",
      quote: "I would therefore be grateful if you could refund the express shipping fee",
    },
    {
      criterion: "lexical",
      quote: "This has caused me considerable inconvenience.",
    },
    {
      criterion: "grammar",
      quote: "I would therefore be grateful if you could refund the express shipping fee of £15",
    },
  ],
  phrases: [
    {
      en: "I am writing to complain about",
      example: "I am writing to complain about the quality of my meal.",
    },
    {
      en: "I would be grateful if you could",
      example: "I would be grateful if you could reply soon.",
    },
    {
      en: "considerable inconvenience",
      example: "The delay caused considerable inconvenience.",
    },
    {
      en: "on both occasions",
      example: "On both occasions I received no explanation.",
    },
    {
      en: "as a gesture of goodwill",
      example: "Please offer a discount as a gesture of goodwill.",
    },
    {
      en: "I look forward to hearing from you",
      example: "I look forward to hearing from you within a week.",
    },
  ],
};
