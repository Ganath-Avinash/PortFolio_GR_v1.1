"use client";

import { useId } from "react";

// LeetCode contest rating after each rated contest: [time in seconds, rating].
export const RATING_HISTORY: [number, number][] = [
  [1782613800, 1433], [1783175400, 1393], [1783823400, 1417], [1784385000, 1414], [1784428200, 1381],
  [1789871400, 1362], [1790433000, 1367], [1790476200, 1336], [1791685800, 1348], [1796481000, 1430],
  [1796524200, 1454], [1797129000, 1494], [1797690600, 1473], [1797733800, 1509],
];

const W = 520;
const H = 190;
const BOX = { left: 44, right: 506, top: 26, bottom: 156 };
const month = (seconds: number) => new Date(seconds * 1000).toLocaleDateString("en", { month: "short" });

export default function RatingChart({ history = RATING_HISTORY }: { history?: [number, number][] }) {
  const gradient = useId();
  const values = history.map(([, r]) => r);
  const rating = values[values.length - 1];
  const low = Math.floor(Math.min(...values) / 100) * 100;
  const high = Math.ceil(Math.max(...values) / 100) * 100;
  const first = history[0][0];
  const last = history[history.length - 1][0];
  const x = (t: number) => BOX.left + ((t - first) / (last - first)) * (BOX.right - BOX.left);
  const y = (r: number) => BOX.bottom - ((r - low) / (high - low)) * (BOX.bottom - BOX.top);
  const points = history.map(([t, r]) => [x(t), y(r)] as const);
  const line = points.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L");
  const steps = Array.from({ length: (high - low) / 100 + 1 }, (_, i) => low + i * 100);
  const [endX, endY] = points[points.length - 1];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`LeetCode contest rating over ${history.length} contests, from ${values[0]} to ${rating}`}
      className="w-full h-auto text-violet-600 dark:text-violet-300"
    >
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      {steps.map((s) => (
        <g key={s}>
          <path d={`M${BOX.left} ${y(s)}H${BOX.right}`} className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth="1" />
          <text x={BOX.left - 8} y={y(s) + 4} textAnchor="end" className="fill-zinc-500 dark:fill-zinc-400" fontSize="11">{s}</text>
        </g>
      ))}
      <path d={`M${BOX.left} ${BOX.bottom}L${line}L${BOX.right} ${BOX.bottom}Z`} fill={`url(#${gradient})`} />
      <path d={`M${line}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {points.map(([px, py], i) => (
        <g key={history[i][0]}>
          <circle cx={px} cy={py} r="10" fill="transparent" />
          <circle cx={px} cy={py} r="3" fill="currentColor" />
          <title>{`${new Date(history[i][0] * 1000).toLocaleDateString("en", { day: "numeric", month: "long" })}: ${history[i][1]}`}</title>
        </g>
      ))}
      <circle cx={endX} cy={endY} r="6" fill="none" stroke="currentColor" strokeWidth="2" />
      <text x={endX - 2} y={endY - 14} textAnchor="end" fontSize="14" fontWeight="700" className="fill-zinc-900 dark:fill-zinc-100">{rating}</text>
      <text x={BOX.left} y={H - 10} fontSize="11" className="fill-zinc-500 dark:fill-zinc-400">{month(first)}</text>
      <text x={(BOX.left + BOX.right) / 2} y={H - 10} textAnchor="middle" fontSize="11" className="fill-zinc-500 dark:fill-zinc-400">{history.length} contests</text>
      <text x={BOX.right} y={H - 10} textAnchor="end" fontSize="11" className="fill-zinc-500 dark:fill-zinc-400">{month(last)}</text>
    </svg>
  );
}
