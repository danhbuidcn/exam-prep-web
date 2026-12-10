import type { WritingSampleBase } from "../../types";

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
