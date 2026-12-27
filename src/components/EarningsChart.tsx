import React, { useState } from 'react';

const DATA_6M = [
  { label: 'Jul', sales: 3120, custom: 1850 },
  { label: 'Aug', sales: 4280, custom: 2400 },
  { label: 'Sep', sales: 3940, custom: 3100 },
  { label: 'Oct', sales: 5160, custom: 2800 },
  { label: 'Nov', sales: 6420, custom: 4200 },
  { label: 'Dec', sales: 7840, custom: 5150 },
];

const DATA_12M = [
  { label: 'Jan', sales: 1840, custom: 900 },
  { label: 'Feb', sales: 2150, custom: 1200 },
  { label: 'Mar', sales: 2680, custom: 1450 },
  { label: 'Apr', sales: 2410, custom: 1800 },
  { label: 'May', sales: 2990, custom: 1650 },
  { label: 'Jun', sales: 3420, custom: 2100 },
  ...DATA_6M,
];

export const EarningsChart: React.FC = () => {
  const [range, setRange] = useState<'6M' | '12M'>('6M');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const data = range === '6M' ? DATA_6M : DATA_12M;
  const maxVal = Math.max(...data.map((d) => d.sales + d.custom)) * 1.15;
  const active = hoveredIdx !== null ? data[hoveredIdx] : data[data.length - 1];

  return (
    <div className="surface-card rounded-xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-white">Earnings Overview</h3>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-400">
            <span className="font-mono text-lg font-semibold text-white tabular-nums">
              ${(active.sales + active.custom).toLocaleString()}
            </span>
            <span>in {active.label}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#9B87FF] tabular-nums">Licenses ${active.sales.toLocaleString()}</span>
            <span className="text-emerald-400 tabular-nums">Custom ${active.custom.toLocaleString()}</span>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0D1019] p-1">
          {(['6M', '12M'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRange(r);
                setHoveredIdx(null);
              }}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                range === r ? 'bg-[#795BFF] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Stacked Interactive Bar Chart */}
      <div className="mt-7 flex h-56 items-end gap-2 sm:gap-4">
        {data.map((d, idx) => {
          const totalPct = ((d.sales + d.custom) / maxVal) * 100;
          const salesPct = (d.sales / (d.sales + d.custom)) * 100;
          const customPct = 100 - salesPct;
          const isHovered = hoveredIdx === idx;
          return (
            <button
              key={d.label}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              className="group flex h-full flex-1 flex-col items-center justify-end gap-2 focus:outline-none cursor-pointer"
            >
              <div className="relative flex w-full max-w-[44px] flex-1 items-end">
                <div
                  className={`flex w-full flex-col justify-end overflow-hidden rounded-t-md transition-opacity duration-150 ${
                    hoveredIdx !== null && !isHovered ? 'opacity-45' : 'opacity-100'
                  }`}
                  style={{ height: `${totalPct}%` }}
                >
                  <div
                    className="w-full bg-emerald-400/80"
                    style={{ height: `${customPct}%` }}
                    title={`Custom: $${d.custom}`}
                  />
                  <div
                    className="w-full accent-gradient"
                    style={{ height: `${salesPct}%` }}
                    title={`Licenses: $${d.sales}`}
                  />
                </div>
              </div>
              <span className={`font-mono text-[11px] tabular-nums ${isHovered ? 'text-white' : 'text-slate-500'}`}>
                {d.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-5 border-t border-white/[0.06] pt-3 text-xs text-slate-400">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#795BFF]" />
          License sales
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400/80" />
          Custom proposals
        </span>
      </div>
    </div>
  );
};
