export type ChartSeries = { name: string; values: number[]; chart?: "line" | "bar" | "pie" };
export type Chart = {
  type: "line" | "bar" | "pie" | "table" | "mixed";
  title: string;
  unit?: string;
  x_label?: string;
  y_label?: string;
  categories: string[];
  series: ChartSeries[];
};
