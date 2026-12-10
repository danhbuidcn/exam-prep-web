import type { Chart } from "@exam-prep/shared";

const COLORS = ["#0369A1", "#BE123C", "#B45309", "#15803D", "#7C3AED"];

function niceMax(values: number[]): number {
  const max = Math.max(1, ...values);
  const step = max > 50 ? 20 : max > 20 ? 10 : 5;
  return Math.ceil(max / step) * step;
}

function Legend({ names }: { names: string[] }) {
  return (
    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
      {names.map((n, i) => (
        <span key={n} className="inline-flex items-center gap-1.5">
          <i className="inline-block size-2.5 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} />
          {n}
        </span>
      ))}
    </div>
  );
}

function Axes({ max, W, L, R, y }: { max: number; W: number; L: number; R: number; y: (v: number) => number }) {
  return (
    <>
      {[0, 1, 2, 3, 4].map((k) => {
        const v = (max / 4) * k;
        return (
          <g key={k}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="stroke-border" strokeWidth={1} />
            <text x={L - 6} y={y(v) + 4} textAnchor="end" className="fill-muted-foreground text-[11px]">
              {Math.round(v)}
            </text>
          </g>
        );
      })}
    </>
  );
}

export function ChartView({ chart }: { chart: Chart }) {
  const c = chart;
  if (c.type === "table") {
    return (
      <figure className="my-4 overflow-x-auto rounded-2xl border bg-card p-3">
        <figcaption className="mb-2 text-sm font-semibold">{c.title}</figcaption>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="py-1.5 pr-3 font-medium" />
              {c.series.map((s) => (
                <th key={s.name} className="py-1.5 pr-3 text-right font-medium">
                  {s.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {c.categories.map((cat, i) => (
              <tr key={cat} className="border-b last:border-0">
                <td className="py-1.5 pr-3">{cat}</td>
                {c.series.map((s) => (
                  <td key={s.name} className="py-1.5 pr-3 text-right tabular-nums">
                    {s.values[i]}
                    {c.unit}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
    );
  }
  if (c.type === "pie") {
    return (
      <figure className="my-4 rounded-2xl border bg-card p-3">
        <figcaption className="mb-2 text-sm font-semibold">{c.title}</figcaption>
        <div className="grid gap-3 sm:grid-cols-2">
          {c.series.map((s) => {
            const total = s.values.reduce((a, b) => a + b, 0) || 1;
            let angle = -Math.PI / 2;
            return (
              <div key={s.name} className="text-center">
                <svg viewBox="0 0 200 200" className="mx-auto w-full max-w-[200px]" role="img" aria-label={`${c.title} ${s.name}`}>
                  {s.values.map((v, i) => {
                    const a0 = angle;
                    const a1 = angle + (v / total) * Math.PI * 2;
                    angle = a1;
                    const large = a1 - a0 > Math.PI ? 1 : 0;
                    const p = (a: number) => `${100 + 90 * Math.cos(a)} ${100 + 90 * Math.sin(a)}`;
                    const mid = (a0 + a1) / 2;
                    return (
                      <g key={i}>
                        <path
                          d={`M100 100 L${p(a0)} A90 90 0 ${large} 1 ${p(a1)} Z`}
                          fill={COLORS[i % COLORS.length]}
                          stroke="var(--card)"
                          strokeWidth={2}
                        />
                        {v / total > 0.06 && (
                          <text
                            x={100 + 58 * Math.cos(mid)}
                            y={104 + 58 * Math.sin(mid)}
                            textAnchor="middle"
                            className="fill-white text-[12px] font-semibold"
                          >
                            {v}
                            {c.unit}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
                <p className="text-sm font-medium">{s.name}</p>
              </div>
            );
          })}
        </div>
        <Legend names={c.categories} />
      </figure>
    );
  }

  const W = 460,
    H = 250,
    L = 40,
    R = 16,
    T = 14,
    B = 34;
  const pw = W - L - R,
    ph = H - T - B;
  const n = c.categories.length;
  const barSeries = c.series.filter((s) => (c.type === "bar" ? true : s.chart === "bar"));
  const lineSeries = c.series.filter((s) => (c.type === "line" ? true : c.type === "mixed" && s.chart !== "bar"));
  const max = niceMax(c.series.flatMap((s) => s.values));
  const y = (v: number) => T + ph - (ph * v) / max;
  const slot = pw / n;
  const xCenter = (i: number) => (c.type === "line" ? L + (n === 1 ? pw / 2 : (pw * i) / (n - 1)) : L + slot * (i + 0.5));
  const bw = Math.min(28, (slot * 0.7) / Math.max(1, barSeries.length));
  return (
    <figure className="my-4 rounded-2xl border bg-card p-3">
      <figcaption className="mb-1 text-sm font-semibold">{c.title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={c.title}>
        <Axes max={max} W={W} L={L} R={R} y={y} />
        {c.categories.map((cat, i) => (
          <text key={cat} x={xCenter(i)} y={H - B + 18} textAnchor="middle" className="fill-muted-foreground text-[11px]">
            {cat}
          </text>
        ))}
        {barSeries.map((s, si) => {
          const color = COLORS[c.series.indexOf(s) % COLORS.length];
          return s.values.map((v, i) => (
            <rect
              key={`${si}-${i}`}
              x={xCenter(i) - (bw * barSeries.length) / 2 + si * bw}
              y={y(v)}
              width={bw - 2}
              height={T + ph - y(v)}
              rx={2}
              fill={color}
            />
          ));
        })}
        {lineSeries.map((s) => {
          const color = COLORS[c.series.indexOf(s) % COLORS.length];
          return (
            <g key={s.name}>
              <polyline points={s.values.map((v, i) => `${xCenter(i)},${y(v)}`).join(" ")} fill="none" stroke={color} strokeWidth={2.5} />
              {s.values.map((v, i) => (
                <circle key={i} cx={xCenter(i)} cy={y(v)} r={3.5} fill={color} />
              ))}
            </g>
          );
        })}
      </svg>
      <Legend names={c.series.map((s) => s.name)} />
    </figure>
  );
}
