import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RevenueCard } from '../components/RevenueCard';
import type { BranchData, DateRangeKey } from '../types';

interface AnalyticsPageProps {
  branch: BranchData;
  dateRange: DateRangeKey;
  onDateRangeChange: (range: DateRangeKey) => void;
}

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({
  branch,
  dateRange,
  onDateRangeChange,
}) => {
  const snapshot = branch.revenueByRange[dateRange];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A46A]">{branch.name}</p>
          <h1 className="font-display text-3xl font-medium text-[#F0E6D5]">Sales Analytics</h1>
          <p className="mt-1 text-xs text-[#B9AA96]">
            Granular revenue cadence, basket size, and hourly espresso vs milk-craft demand.
          </p>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Total Revenue', value: `$${snapshot.totalRevenue.toLocaleString()}`, accent: true },
          { label: 'Avg Daily Revenue', value: `$${snapshot.avgDailyRevenue.toLocaleString()}`, accent: false },
          { label: 'Total Transactions', value: snapshot.totalTransactions.toLocaleString(), accent: false },
          { label: 'Average Ticket', value: `$${branch.avgTicket.toFixed(2)}`, accent: true },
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

      {/* Main Revenue Performance Card */}
      <RevenueCard
        totalRevenue={snapshot.totalRevenue}
        avgDailyRevenue={snapshot.avgDailyRevenue}
        totalTransactions={snapshot.totalTransactions}
        unitsSold={snapshot.unitsSold}
        series={snapshot.series}
        dateRange={dateRange}
        onDateRangeChange={onDateRangeChange}
        onOpenAnalytics={() => undefined}
      />

      {/* Hourly Velocity Comparison */}
      <section className="card-luxury overflow-hidden rounded-[22px]">
        <div className="wood-header flex items-center justify-between px-5 py-3.5">
          <h2 className="font-display text-lg font-medium text-[#F0E6D5]">
            Hourly Espresso vs. Milk Craft Velocity
          </h2>
          <span className="rounded-full border border-[#D2B991]/20 bg-[#1D1916]/80 px-3 py-0.5 text-[11px] text-[#C6A46A]">
            Peak {branch.peakHour}
          </span>
        </div>
        <div className="h-[250px] p-5">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={branch.velocityMatrix} margin={{ top: 10, right: 16, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="espressoVelocity" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#C6A46A" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#C6A46A" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="milkVelocity" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#78846F" stopOpacity={0.32} />
                  <stop offset="100%" stopColor="#78846F" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(210,185,145,0.08)" vertical={false} />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#B9AA96', fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8C7E6C', fontSize: 10 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1D1A17',
                  borderColor: 'rgba(198,164,106,0.35)',
                  borderRadius: 12,
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="espressoIndex"
                name="Espresso Index"
                stroke="#C6A46A"
                strokeWidth={2}
                fill="url(#espressoVelocity)"
              />
              <Area
                type="monotone"
                dataKey="milkIndex"
                name="Milk Craft Index"
                stroke="#78846F"
                strokeWidth={2}
                fill="url(#milkVelocity)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};
