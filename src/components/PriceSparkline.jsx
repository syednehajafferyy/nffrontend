import React from 'react';
import { TrendingDown, TrendingUp, Minus } from 'lucide-react';

export default function PriceSparkline({ history = [], currentPrice }) {
  if (!history || history.length === 0) return null;

  const points = history.map((h) => Number(h.new_price));
  if (points[points.length - 1] !== Number(currentPrice)) {
    points.push(Number(currentPrice));
  }

  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const width = 220;
  const height = 44;

  const coords = points.map((val, idx) => {
    const x = points.length === 1 ? width / 2 : (idx / (points.length - 1)) * (width - 8) + 4;
    const y = height - 6 - ((val - min) / range) * (height - 12);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const first = points[0];
  const last = points[points.length - 1];
  const diff = last - first;
  const pct = first > 0 ? ((diff / first) * 100).toFixed(1) : '0.0';

  return (
    <div className="rounded-2xl border border-hairline bg-alabaster p-5">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="font-mono text-xs uppercase tracking-wider text-slate">
          Price History
        </span>
        <span
          className={`inline-flex items-center gap-1 font-mono text-xs font-medium tabular-nums ${
            diff < 0 ? 'text-moss' : diff > 0 ? 'text-signal' : 'text-slate'
          }`}
        >
          {diff < 0 ? (
            <TrendingDown className="w-3.5 h-3.5" />
          ) : diff > 0 ? (
            <TrendingUp className="w-3.5 h-3.5" />
          ) : (
            <Minus className="w-3.5 h-3.5" />
          )}
          {diff > 0 ? '+' : ''}
          {pct}% ({history.length} updates)
        </span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-11 overflow-visible">
        <polyline fill="none" stroke="#141414" strokeWidth="1.75" points={coords.join(' ')} />
        {coords.map((pt, i) => {
          const [cx, cy] = pt.split(',');
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={i === coords.length - 1 ? 3 : 2}
              fill={i === coords.length - 1 ? '#E11D48' : '#141414'}
            />
          );
        })}
      </svg>

      <div className="flex justify-between mt-2 font-mono text-xs text-slate tabular-nums">
        <span>LOW: ${min.toFixed(2)}</span>
        <span>HIGH: ${max.toFixed(2)}</span>
      </div>
    </div>
  );
}
