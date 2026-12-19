import React from 'react';
import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight } from 'lucide-react';
import type { DateRangeKey, RevenueBarPoint } from '../types';

interface RevenueCardProps {
  totalRevenue: number;
  avgDailyRevenue: number;
  totalTransactions: number;
  unitsSold: number;
  series: RevenueBarPoint[];
  dateRange: DateRangeKey;
  onDateRangeChange: (range: DateRangeKey) => void;
  onOpenAnalytics: () => void;
}

const GRADIENT_IDS: Record<RevenueBarPoint['barVariant'], string> = {
  sage: 'url(#barSageGrad)',
  cream: 'url(#barCreamGrad)',
  mahogany: 'url(#barMahoganyGrad)',
  gold: 'url(#barGoldGrad)',
  bronze: 'url(#barBronzeGrad)',
};

const RANGE_OPTIONS: Array<{ id: DateRangeKey; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: '7D' },
  { id: '30d', label: '30D' },
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: RevenueBarPoint }>;
}

const RevenueTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#C6A46A]/35 bg-[#1D1A17]/95 px-3.5 py-2.5 text-xs shadow-2xl backdrop-blur-md">
      <p className="font-display text-sm font-semibold text-[#F0E6D5]">{item.slot}</p>
      <div className="mt-1.5 space-y-1 text-[11px]">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#B9AA96]">Revenue</span>
          <span className="font-semibold text-[#C6A46A]">${item.revenue.toLocaleString()}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#B9AA96]">Transactions</span>
          <span className="font-medium text-[#F0E6D5]">{item.transactions.toLocaleString()}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#B9AA96]">Units Sold</span>
          <span className="font-medium text-[#F0E6D5]">{item.units.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};

export const RevenueCard: React.FC<RevenueCardProps> = ({
  totalRevenue,
  avgDailyRevenue,
  totalTransactions,
  unitsSold,
  series,
  dateRange,
  onDateRangeChange,
  onOpenAnalytics,
}) => {
  const formatCompact = (val: number) => {
    if (val >= 10000) return `$${(val / 1000).toFixed(1)}k`;
    return `$${val.toLocaleString()}`;
  };

  return (
    <section className="card-luxury overflow-hidden rounded-[22px] p-5 sm:p-6">
      {/* Header Row matching 'Roast optimization rate' + '■ Roast perfect' */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-[26px] font-medium leading-tight tracking-tight text-[#F0E6D5] sm:text-[30px]">
            Revenue Performance
          </h1>
          <p className="mt-1 text-xs text-[#B9AA96]">
            Understand your café&apos;s daily sales performance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Date-Range Selector */}
          <div className="flex items-center rounded-lg border border-[#D2B991]/18 bg-[#221E1B] p-0.5">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onDateRangeChange(opt.id)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                  dateRange === opt.id
                    ? 'bg-[#393027] text-[#F0E6D5] shadow-sm'
                    : 'text-[#B9AA96] hover:text-[#F0E6D5]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Status Indicator Badge ('Sales Overview' styled like 'Roast perfect') */}
          <div className="status-pill-overview flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-[#1F1A15]">
            <span className="h-2 w-2 rounded-[2px] bg-[#EFE6D5]/90" />
            <span className="font-semibold tracking-tight text-[#F8F1E5]">Sales Overview</span>
          </div>
        </div>
      </div>

      {/* Main Content Split: Left KPI Summary + Right Signature Wide Bar Chart */}
      <div className="mt-5 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
        {/* Left KPI Block */}
        <div className="flex flex-col justify-between lg:col-span-4">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[36px] font-semibold leading-none tracking-tight text-[#F0E6D5] sm:text-[40px]">
                {formatCompact(totalRevenue)}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[#B9AA96]">Total Revenue</p>

            {/* Compact 3-Metric Breakdown */}
            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#D2B991]/14 pt-3.5">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#8C7E6C]">Avg Daily</p>
                <p className="mt-0.5 text-xs font-semibold text-[#F0E6D5]">
                  ${avgDailyRevenue.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#8C7E6C]">Orders</p>
                <p className="mt-0.5 text-xs font-semibold text-[#F0E6D5]">
                  {totalTransactions.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#8C7E6C]">Units</p>
                <p className="mt-0.5 text-xs font-semibold text-[#C6A46A]">
                  {unitsSold.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Caramel CTA Pill Button ('Analytics ↗') */}
          <div className="mt-5">
            <button
              type="button"
              onClick={onOpenAnalytics}
              className="caramel-pill-btn inline-flex items-center gap-2 rounded-lg px-4 py-1.5 text-xs font-medium text-[#F5ECDE] transition active:scale-[0.98]"
            >
              <span>Analytics</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Right Editorial Bar Chart matching the exact 5 metallic/espresso tones */}
        <div className="h-[220px] w-full lg:col-span-8">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={series}
              barCategoryGap="2%"
              margin={{ top: 26, right: 6, left: 6, bottom: 2 }}
            >
              <defs>
                {/* Muted Sage */}
                <linearGradient id="barSageGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#7C8A72" />
                  <stop offset="55%" stopColor="#596652" />
                  <stop offset="100%" stopColor="#3B4536" />
                </linearGradient>
                {/* Warm Cream / Brushed Pearl */}
                <linearGradient id="barCreamGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#F2E9DB" />
                  <stop offset="60%" stopColor="#D7CBB8" />
                  <stop offset="100%" stopColor="#9C907F" />
                </linearGradient>
                {/* Deep Mahogany Espresso */}
                <linearGradient id="barMahoganyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#71321E" />
                  <stop offset="60%" stopColor="#522114" />
                  <stop offset="100%" stopColor="#34150D" />
                </linearGradient>
                {/* Brushed Gold */}
                <linearGradient id="barGoldGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#E1C283" />
                  <stop offset="55%" stopColor="#C6A46A" />
                  <stop offset="100%" stopColor="#866838" />
                </linearGradient>
                {/* Warm Walnut Bronze */}
                <linearGradient id="barBronzeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8F734D" />
                  <stop offset="55%" stopColor="#6D5538" />
                  <stop offset="100%" stopColor="#463623" />
                </linearGradient>
              </defs>

              <XAxis
                dataKey="slot"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#B9AA96', fontSize: 11 }}
                dy={6}
              />
              <YAxis hide domain={[0, 'dataMax + 150']} />
              <Tooltip
                cursor={{ fill: 'rgba(210, 185, 145, 0.05)', radius: 8 }}
                content={<RevenueTooltip />}
              />
              <Bar dataKey="revenue" radius={[7, 7, 0, 0]} maxBarSize={96}>
                {series.map((entry) => (
                  <Cell key={entry.slot} fill={GRADIENT_IDS[entry.barVariant]} />
                ))}
                <LabelList
                  dataKey="revenue"
                  position="top"
                  offset={8}
                  formatter={(v: number) =>
                    v >= 10000 ? `$${(v / 1000).toFixed(1)}k` : `$${v.toLocaleString()}`
                  }
                  style={{ fill: '#E8DCC8', fontSize: 11, fontWeight: 500 }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
};
