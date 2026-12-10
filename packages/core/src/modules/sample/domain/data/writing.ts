import type { WritingSampleBase } from "../types";

export const remoteWork: WritingSampleBase = {
  kind: "writing",
  type: "t2",
  slug: "remote-work-employees-employers",
  title: "Remote work: employees and employers",
  prompt: "Some people think that remote work is better for both employees and employers. To what extent do you agree or disagree?",
  paragraphs: [
    "Remote working has moved from a pandemic stopgap to a permanent feature of modern employment, and I largely agree that it benefits both workers and their employers, although the arrangement is not without drawbacks.",
    "For employees, the most obvious gain is time. Eliminating a daily commute can free up several hours each week, which many people reinvest in exercise, family or further study. This, in turn, tends to improve wellbeing and reduce burnout. Moreover, working from home allows people to live outside expensive city centres, so their salaries stretch considerably further.",
    "Employers benefit in less visible but equally important ways. Without the need to house every worker in one building, companies can cut spending on office space, and they can recruit from a much wider talent pool rather than being limited to those who live nearby. Several large firms have also reported that staff who control their own schedules are more productive, as they face fewer interruptions during focused tasks.",
    "Nevertheless, remote work has limits. Newer employees may struggle to learn informally from colleagues, and teams can lose the spontaneous exchange of ideas that happens in a shared office. Yet these problems can be mitigated through regular video meetings and occasional in-person days, provided that managers plan them deliberately rather than leaving collaboration to chance.",
    "In conclusion, the advantages of working remotely, namely saved time, lower costs and better access to talent, outweigh its weaknesses, so long as organisations support communication. I therefore agree with the statement to a large extent.",
  ],
  analysis: [
    {
      criterion: "task",
      quote: "I largely agree that it benefits both workers and their employers, although the arrangement is not without drawbacks.",
    },
    {
      criterion: "coherence",
      quote: "Employers benefit in less visible but equally important ways.",
    },
    {
      criterion: "lexical",
      quote: "their salaries stretch considerably further",
    },
    {
      criterion: "grammar",
      quote: "Without the need to house every worker in one building, companies can cut spending on office space",
    },
  ],
  phrases: [
    {
      en: "a permanent feature of",
      example: "Remote work is now a permanent feature of many industries.",
    },
    {
      en: "reinvest … in",
      example: "She reinvests the saved hours in her studies.",
    },
    {
      en: "a wider talent pool",
      example: "Firms can reach a much wider talent pool online.",
    },
    {
      en: "outweigh",
      example: "For most people, the benefits outweigh the costs.",
    },
    {
      en: "mitigate",
      example: "Regular meetings can mitigate this problem.",
    },
    {
      en: "provided that",
      example: "It works well, provided that staff stay in touch.",
    },
  ],
};

export const exerciseByAge: WritingSampleBase = {
  kind: "writing",
  type: "a1",
  slug: "bar-chart-exercise-by-age",
  title: "Bar chart: regular exercise by age group",
  prompt:
    "The bar chart below shows the percentage of adults in one country who exercised at least three times a week in 2010 and 2020, by age group. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
  chart: {
    type: "bar",
    title: "Adults who exercised at least three times a week, by age group",
    unit: "%",
    x_label: "Age group",
    y_label: "Share of adults",
    categories: ["18–29", "30–44", "45–59", "60+"],
    series: [
      {
        name: "2010",
        values: [38, 31, 24, 17],
      },
      {
        name: "2020",
        values: [52, 44, 33, 29],
      },
    ],
  },
  paragraphs: [
    "The bar chart compares the percentage of adults who exercised at least three times a week in four age groups in 2010 and 2020.",
    "Overall, regular exercise became more common in every age group over the decade. Younger adults were consistently the most active, while those aged 60 and over remained the least active.",
    "In 2010, 38% of 18-to-29-year-olds exercised regularly, compared with 31% of people aged 30 to 44 and 24% of those aged 45 to 59. Only 17% of the oldest group did so. By 2020, the youngest group had risen by 14 percentage points to 52%, making it the only group in which a majority exercised regularly.",
    "The 30-to-44 and 45-to-59 groups also grew, reaching 44% and 33% respectively, which represents increases of 13 and 9 points. Although the 60-plus group started from the lowest base, it showed the sharpest relative growth, climbing from 17% to 29%. As a result, the gap between this group and the 45-to-59 group narrowed to just four points.",
  ],
  analysis: [
    {
      criterion: "task",
      quote: "Overall, regular exercise became more common in every age group over the decade.",
    },
    {
      criterion: "coherence",
      quote: "The 30-to-44 and 45-to-59 groups also grew, reaching 44% and 33% respectively",
    },
    {
      criterion: "lexical",
      quote: "the youngest group had risen by 14 percentage points to 52%",
    },
    {
      criterion: "grammar",
      quote: "making it the only group in which a majority exercised regularly",
    },
  ],
  phrases: [
    {
      en: "compared with",
      example: "Sales rose to 40%, compared with 25% in 2010.",
    },
    {
      en: "respectively",
      example: "Rates reached 44% and 33% respectively.",
    },
    {
      en: "a rise of … percentage points",
      example: "There was a rise of 14 percentage points.",
    },
    {
      en: "consistently the most …",
      example: "Young adults were consistently the most active.",
    },
    {
      en: "narrow the gap with",
      example: "The older group narrowed the gap with the middle group.",
    },
    {
      en: "from the lowest base",
      example: "It grew fastest, though from the lowest base.",
    },
  ],
};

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

export const WRITING_SAMPLES: WritingSampleBase[] = [remoteWork, exerciseByAge, lateOrderLetter];
