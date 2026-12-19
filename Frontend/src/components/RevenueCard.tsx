import React from 'react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight } from 'lucide-react';
import { formatPkrAxis, formatPkrCompact, formatPkrExact } from '../utils/formatters';
import { EmptyDataState } from './StateFeedback';
import type { DashboardResponse, MonthlySaleItem } from '../types';

interface RevenueCardProps {
  dashboard: DashboardResponse;
  year: number;
  monthlySales: MonthlySaleItem[];
  onOpenAnalytics: () => void;
}

const GRADIENT_CYCLE = [
  'url(#barSageGrad)',
  'url(#barCreamGrad)',
  'url(#barMahoganyGrad)',
  'url(#barGoldGrad)',
  'url(#barBronzeGrad)',
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: MonthlySaleItem }>;
  currency: string;
  year: number;
}

const MonthlyRevenueTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  currency,
  year,
}) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#C6A46A]/35 bg-[#1D1A17]/95 px-3.5 py-2.5 text-xs shadow-2xl backdrop-blur-md">
      <p className="font-display text-sm font-semibold text-[#F0E6D5]">
        {item.month} {year}
      </p>
      <div className="mt-1.5 space-y-1 text-[11px]">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#B9AA96]">Revenue</span>
          <span className="font-semibold text-[#C6A46A]">
            {formatPkrExact(item.revenue, currency)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#B9AA96]">Transactions</span>
          <span className="font-medium text-[#F0E6D5]">
            {item.transactions.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
};

export const RevenueCard: React.FC<RevenueCardProps> = ({
  dashboard,
  year,
  monthlySales,
  onOpenAnalytics,
}) => {
  const currency = dashboard.currency || 'PKR';

  return (
    <section className="card-luxury overflow-hidden rounded-[22px] p-5 sm:p-6">
      {/* Header Row matching 'Roast optimization rate' + '■ Roast perfect' */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-[26px] font-medium leading-tight tracking-tight text-[#F0E6D5] sm:text-[30px]">
            Revenue Performance
          </h1>
          <p className="mt-1 text-xs text-[#B9AA96]">
            Monthly sales trajectory across {dashboard.total_locations} Pakistani cities ({year}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg border border-[#D2B991]/18 bg-[#221E1B] px-2.5 py-1 text-[11px] font-medium text-[#B9AA96]">
            Jan – Dec {year}
          </span>
          <div className="status-pill-overview flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-[#1F1A15]">
            <span className="h-2 w-2 rounded-[2px] bg-[#EFE6D5]/90" />
            <span className="font-semibold tracking-tight text-[#F8F1E5]">Sales Overview</span>
          </div>
        </div>
      </div>

      {/* Main Content Split: Left Real Dashboard KPIs + Right Monthly Bar Chart */}
      <div className="mt-5 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
        {/* Left KPI Block powered by /api/dashboard */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[32px] font-semibold leading-none tracking-tight text-[#F0E6D5] sm:text-[36px]">
                {formatPkrCompact(dashboard.total_revenue, currency)}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[#B9AA96]">
              Total Revenue · Avg Order{' '}
              <span className="font-medium text-[#E5D8C3]">
                {formatPkrExact(dashboard.average_transaction_value, currency, 2)}
              </span>
            </p>

            {/* Primary KPI Grid from /api/dashboard */}
            <div className="mt-4 grid grid-cols-3 gap-x-2 gap-y-3 border-t border-[#D2B991]/14 pt-3.5">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#8C7E6C]">Orders</p>
                <p className="mt-0.5 text-xs font-semibold text-[#F0E6D5]">
                  {dashboard.total_transactions.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#8C7E6C]">Units Sold</p>
                <p className="mt-0.5 text-xs font-semibold text-[#C6A46A]">
                  {dashboard.total_units_sold.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#8C7E6C]">Locations</p>
                <p className="mt-0.5 text-xs font-semibold text-[#F0E6D5]">
                  {dashboard.total_locations} Cities
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#8C7E6C]">Top Product</p>
                <p className="mt-0.5 truncate text-xs font-semibold text-[#F0E6D5]">
                  {dashboard.top_product}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-[10px] uppercase tracking-wider text-[#8C7E6C]">Top City</p>
                <p className="mt-0.5 text-xs font-semibold text-[#C6A46A]">
                  {dashboard.top_city}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4">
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

        {/* Right Editorial Monthly Bar Chart (Jan–Dec 2025) */}
        <div className="h-[225px] w-full lg:col-span-7">
          {monthlySales.length === 0 ? (
            <EmptyDataState title="No monthly sales data" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlySales}
                barCategoryGap="10%"
                margin={{ top: 14, right: 6, left: -16, bottom: 2 }}
              >
                <defs>
                  <linearGradient id="barSageGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#7C8A72" />
                    <stop offset="55%" stopColor="#596652" />
                    <stop offset="100%" stopColor="#3B4536" />
                  </linearGradient>
                  <linearGradient id="barCreamGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#F2E9DB" />
                    <stop offset="60%" stopColor="#D7CBB8" />
                    <stop offset="100%" stopColor="#9C907F" />
                  </linearGradient>
                  <linearGradient id="barMahoganyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#71321E" />
                    <stop offset="60%" stopColor="#522114" />
                    <stop offset="100%" stopColor="#34150D" />
                  </linearGradient>
                  <linearGradient id="barGoldGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#E1C283" />
                    <stop offset="55%" stopColor="#C6A46A" />
                    <stop offset="100%" stopColor="#866838" />
                  </linearGradient>
                  <linearGradient id="barBronzeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8F734D" />
                    <stop offset="55%" stopColor="#6D5538" />
                    <stop offset="100%" stopColor="#463623" />
                  </linearGradient>
                </defs>

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#B9AA96', fontSize: 10 }}
                  dy={6}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8C7E6C', fontSize: 9 }}
                  domain={[4600000, 'dataMax + 250000']}
                  tickFormatter={formatPkrAxis}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(210, 185, 145, 0.06)', radius: 6 }}
                  content={<MonthlyRevenueTooltip currency={currency} year={year} />}
                />
                <Bar dataKey="revenue" radius={[5, 5, 0, 0]} maxBarSize={36}>
                  {monthlySales.map((entry, idx) => (
                    <Cell
                      key={entry.month_number}
                      fill={GRADIENT_CYCLE[idx % GRADIENT_CYCLE.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </section>
  );
};
