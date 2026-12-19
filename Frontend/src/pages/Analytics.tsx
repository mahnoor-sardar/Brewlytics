import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Flame } from 'lucide-react';
import { RevenueCard } from '../components/RevenueCard';
import { EmptyDataState } from '../components/StateFeedback';
import {
  formatHour,
  formatPkrAxis,
  formatPkrCompact,
  formatPkrExact,
  formatShortHour,
} from '../utils/formatters';
import type {
  CategoriesResponse,
  DashboardResponse,
  HourlySaleItem,
  MonthlySalesResponse,
} from '../types';

interface AnalyticsPageProps {
  dashboard: DashboardResponse;
  monthlySales: MonthlySalesResponse;
  hourlySales: HourlySaleItem[];
  peakHourItem: HourlySaleItem | null;
  categories: CategoriesResponse;
}

interface HourlyBarTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: HourlySaleItem }>;
  currency: string;
}

const HourlyBarTooltip: React.FC<HourlyBarTooltipProps> = ({ active, payload, currency }) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#C6A46A]/35 bg-[#1D1A17]/95 px-3.5 py-2.5 text-xs shadow-2xl">
      <p className="font-display text-sm font-semibold text-[#F0E6D5]">{formatHour(item.hour)}</p>
      <div className="mt-1 space-y-0.5 text-[11px]">
        <div className="flex justify-between gap-4">
          <span className="text-[#B9AA96]">Revenue</span>
          <span className="font-semibold text-[#C6A46A]">
            {formatPkrExact(item.revenue, currency)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#B9AA96]">Transactions</span>
          <span className="font-medium text-[#F0E6D5]">{item.transactions.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({
  dashboard,
  monthlySales,
  hourlySales,
  peakHourItem,
  categories,
}) => {
  const currency = dashboard.currency || 'PKR';

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A46A]">
          {monthlySales.year} Performance · {currency}
        </p>
        <h1 className="font-display text-3xl font-medium text-[#F0E6D5]">
          Sales &amp; Hourly Analytics
        </h1>
        <p className="mt-1 text-xs text-[#B9AA96]">
          Monthly revenue cadence (Jan–Dec {monthlySales.year}), operating-hour rush curves, and category shares.
        </p>
      </div>

      {/* Main Dashboard KPI Ribbon */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: 'Total Revenue',
            value: formatPkrCompact(dashboard.total_revenue, currency),
            accent: true,
          },
          {
            label: 'Total Transactions',
            value: dashboard.total_transactions.toLocaleString(),
            accent: false,
          },
          {
            label: 'Total Units Sold',
            value: dashboard.total_units_sold.toLocaleString(),
            accent: false,
          },
          {
            label: 'Avg Transaction Value',
            value: formatPkrExact(dashboard.average_transaction_value, currency, 2),
            accent: true,
          },
        ].map((kpi) => (
          <div key={kpi.label} className="card-luxury rounded-2xl p-4">
            <p className="text-[11px] uppercase tracking-wider text-[#B9AA96]">{kpi.label}</p>
            <p
              className={`mt-1.5 font-display text-2xl font-semibold ${
                kpi.accent ? 'text-[#C6A46A]' : 'text-[#F0E6D5]'
              }`}
            >
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Full Monthly Revenue Card (Jan–Dec 2025) */}
      <RevenueCard
        dashboard={dashboard}
        year={monthlySales.year}
        monthlySales={monthlySales.monthly_sales}
        onOpenAnalytics={() => undefined}
      />

      {/* Hourly Sales Chart with Peak Hour Highlighted (/api/hourly-sales) */}
      <section className="card-luxury overflow-hidden rounded-[22px]">
        <div className="wood-header flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
          <div>
            <h2 className="font-display text-lg font-medium text-[#F0E6D5]">
              Hourly Sales Performance (7:00 AM – 10:00 PM)
            </h2>
          </div>
          {peakHourItem && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C6A46A]/45 bg-[#1D1916]/90 px-3 py-1 text-[11px] font-semibold text-[#C6A46A]">
              <Flame className="h-3.5 w-3.5" />
              Peak Hour: {formatHour(peakHourItem.hour)} ·{' '}
              {formatPkrCompact(peakHourItem.revenue, currency)} (
              {peakHourItem.transactions.toLocaleString()} orders)
            </span>
          )}
        </div>

        <div className="h-[290px] p-5">
          {hourlySales.length === 0 ? (
            <EmptyDataState title="No hourly sales data" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlySales} margin={{ top: 12, right: 16, left: -12, bottom: 2 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(210,185,145,0.08)"
                  vertical={false}
                />
                <XAxis
                  dataKey="hour"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#B9AA96', fontSize: 11 }}
                  tickFormatter={(h: number) => formatShortHour(h)}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8C7E6C', fontSize: 10 }}
                  tickFormatter={formatPkrAxis}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(210,185,145,0.06)' }}
                  content={<HourlyBarTooltip currency={currency} />}
                />
                <Bar dataKey="revenue" radius={[6, 6, 0, 0]} maxBarSize={38}>
                  {hourlySales.map((entry) => {
                    const isPeak = peakHourItem && entry.hour === peakHourItem.hour;
                    return (
                      <Cell
                        key={entry.hour}
                        fill={isPeak ? '#DEC082' : '#7C6245'}
                        stroke={isPeak ? '#F0E6D5' : 'none'}
                        strokeWidth={isPeak ? 1.5 : 0}
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* Category Revenue Table */}
      <section className="card-luxury overflow-hidden rounded-[22px]">
        <div className="wood-header flex items-center justify-between px-5 py-3.5">
          <h2 className="font-display text-lg font-medium text-[#F0E6D5]">
            Category Contribution Breakdown
          </h2>
          <span className="rounded-full border border-[#D2B991]/20 bg-[#1D1916]/80 px-3 py-0.5 text-[11px] text-[#B9AA96]">
            {categories.categories.length} Categories
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#D2B991]/15 bg-[#241F1B] text-[10px] uppercase tracking-wider text-[#B9AA96]">
              <tr>
                <th className="px-5 py-3">Category</th>
                <th className="px-4 py-3 text-right">Revenue</th>
                <th className="px-4 py-3 text-right">Share</th>
                <th className="px-4 py-3 text-right">Quantity Sold</th>
                <th className="px-4 py-3 text-right">Transactions</th>
                <th className="px-5 py-3 text-right">Avg / Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D2B991]/10">
              {categories.categories.map((cat) => (
                <tr key={cat.category} className="transition hover:bg-[#322B25]/50">
                  <td className="px-5 py-3 font-medium text-[#F0E6D5]">{cat.category}</td>
                  <td className="px-4 py-3 text-right font-semibold text-[#C6A46A]">
                    {formatPkrExact(cat.revenue, currency)}
                  </td>
                  <td className="px-4 py-3 text-right text-[#F0E6D5]">
                    {cat.revenue_percentage.toFixed(2)}%
                  </td>
                  <td className="px-4 py-3 text-right text-[#B9AA96]">
                    {cat.quantity_sold.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right text-[#B9AA96]">
                    {cat.transactions.toLocaleString()}
                  </td>
                  <td className="px-5 py-3 text-right text-[#E5D8C3]">
                    {formatPkrExact(cat.average_revenue_per_transaction, currency, 2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
