import React from 'react';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CheckCircle2, Clock, Coffee, MapPin } from 'lucide-react';
import { BRANCH_LIST } from '../data/mockData';
import type { BranchId } from '../types';

interface BranchesPageProps {
  selectedBranchId: BranchId;
  onSelectBranch: (id: BranchId) => void;
}

export const BranchesPage: React.FC<BranchesPageProps> = ({
  selectedBranchId,
  onSelectBranch,
}) => {
  const comparisonData = BRANCH_LIST.map((b) => ({
    name: b.shortName,
    dailySales: b.dailySales,
    predicted: b.forecast.predictedNextDay,
    id: b.id,
  }));

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A46A]">Multi-Café Network</p>
        <h1 className="font-display text-3xl font-medium text-[#F0E6D5]">Branch Performance</h1>
        <p className="mt-1 text-xs text-[#B9AA96]">
          Compare daily throughput, espresso bar telemetry, and select the active branch for the dashboard.
        </p>
      </div>

      {/* Branch Selection Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {BRANCH_LIST.map((b) => {
          const active = b.id === selectedBranchId;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => onSelectBranch(b.id)}
              className={`card-luxury flex flex-col overflow-hidden rounded-[22px] text-left transition ${
                active
                  ? 'ring-1 ring-[#C6A46A]/65'
                  : 'opacity-85 hover:opacity-100'
              }`}
            >
              <div className="wood-header flex items-center justify-between px-5 py-3.5">
                <span className="font-display text-lg font-medium text-[#F0E6D5]">{b.name}</span>
                {active && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#1D1916]/85 px-2.5 py-0.5 text-[10px] font-medium text-[#C6A46A]">
                    <CheckCircle2 className="h-3 w-3" /> Active
                  </span>
                )}
              </div>

              <div className="space-y-3 p-5 text-xs">
                <p className="flex items-center gap-1.5 text-[#B9AA96]">
                  <MapPin className="h-3.5 w-3.5 text-[#A97951]" />
                  {b.neighborhood}
                </p>

                <div className="grid grid-cols-2 gap-3 border-y border-[#D2B991]/12 py-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#8C7E6C]">Daily Sales</p>
                    <p className="mt-0.5 text-lg font-semibold text-[#F0E6D5]">
                      ${b.dailySales.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#8C7E6C]">Next-Day Pred</p>
                    <p className="mt-0.5 text-lg font-semibold text-[#C6A46A]">
                      ${b.forecast.predictedNextDay.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#B9AA96]">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#C6A46A]" />
                    Peak {b.peakHour}
                  </span>
                  <span className="flex items-center gap-1">
                    <Coffee className="h-3.5 w-3.5 text-[#A97951]" />
                    {b.espressoShotsToday} shots
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Comparative Revenue Chart */}
      <section className="card-luxury overflow-hidden rounded-[22px]">
        <div className="wood-header flex items-center justify-between px-5 py-3.5">
          <h2 className="font-display text-lg font-medium text-[#F0E6D5]">
            Branch Daily Revenue Comparison
          </h2>
          <span className="rounded-full border border-[#D2B991]/20 bg-[#1D1916]/80 px-3 py-0.5 text-[11px] text-[#B9AA96]">
            3 Active Locations
          </span>
        </div>
        <div className="h-[240px] p-5">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparisonData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#B9AA96', fontSize: 12 }} />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#8C7E6C', fontSize: 10 }}
                tickFormatter={(v: number) => `$${v}`}
              />
              <Tooltip
                cursor={{ fill: 'rgba(210,185,145,0.06)' }}
                contentStyle={{
                  backgroundColor: '#1D1A17',
                  borderColor: 'rgba(198,164,106,0.35)',
                  borderRadius: 12,
                  fontSize: 12,
                }}
              />
              <Bar dataKey="dailySales" name="Daily Sales ($)" radius={[8, 8, 0, 0]} maxBarSize={84}>
                {comparisonData.map((entry) => (
                  <Cell
                    key={entry.id}
                    fill={entry.id === selectedBranchId ? '#C6A46A' : '#6A5641'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};
