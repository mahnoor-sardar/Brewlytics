import React from 'react';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CheckCircle2, MapPin, Receipt } from 'lucide-react';
import { EmptyDataState } from '../components/StateFeedback';
import { formatPkrAxis, formatPkrCompact, formatPkrExact } from '../utils/formatters';
import type { LocationItem } from '../types';

interface BranchesPageProps {
  locations: LocationItem[];
  selectedCity: string;
  onSelectCity: (city: string) => void;
  currency: string;
}

export const BranchesPage: React.FC<BranchesPageProps> = ({
  locations,
  selectedCity,
  onSelectCity,
  currency,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A46A]">
          Pakistan Café Network
        </p>
        <h1 className="font-display text-3xl font-medium text-[#F0E6D5]">Location Performance</h1>
        <p className="mt-1 text-xs text-[#B9AA96]">
          Revenue, transaction throughput, and network contribution across all {locations.length}{' '}
          cities. Click a city to highlight it on the Overview 3D showcase.
        </p>
      </div>

      {locations.length === 0 ? (
        <EmptyDataState title="No city locations available" />
      ) : (
        <>
          {/* 5 Pakistani City Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {locations.map((loc, idx) => {
              const active = loc.city === selectedCity;
              return (
                <button
                  key={loc.city}
                  type="button"
                  onClick={() => onSelectCity(loc.city)}
                  className={`card-luxury flex flex-col overflow-hidden rounded-[22px] text-left transition ${
                    active ? 'ring-1 ring-[#C6A46A]/65' : 'opacity-90 hover:opacity-100'
                  }`}
                >
                  <div className="wood-header flex items-center justify-between px-5 py-3.5">
                    <span className="font-display text-lg font-medium text-[#F0E6D5]">
                      {loc.city}
                    </span>
                    {active ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#1D1916]/85 px-2.5 py-0.5 text-[10px] font-medium text-[#C6A46A]">
                        <CheckCircle2 className="h-3 w-3" /> Selected
                      </span>
                    ) : (
                      <span className="rounded-full bg-[#1D1916]/80 px-2.5 py-0.5 text-[10px] text-[#B9AA96]">
                        Rank #{idx + 1}
                      </span>
                    )}
                  </div>

                  <div className="space-y-3 p-5 text-xs">
                    <div className="grid grid-cols-2 gap-3 border-b border-[#D2B991]/12 pb-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[#8C7E6C]">
                          Total Revenue
                        </p>
                        <p className="mt-0.5 text-lg font-semibold text-[#C6A46A]">
                          {formatPkrCompact(loc.revenue, currency)}
                        </p>
                        <p className="text-[10px] text-[#8C7E6C]">
                          {formatPkrExact(loc.revenue, currency)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[#8C7E6C]">
                          Contribution
                        </p>
                        <p className="mt-0.5 text-lg font-semibold text-[#F0E6D5]">
                          {loc.revenue_percentage.toFixed(2)}%
                        </p>
                        <p className="text-[10px] text-[#8C7E6C]">of national sales</p>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#191614]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#A97951] to-[#C6A46A]"
                          style={{ width: `${Math.min(100, loc.revenue_percentage * 3.5)}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between pt-1 text-[11px] text-[#B9AA96]">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#A97951]" />
                          Pakistan
                        </span>
                        <span className="flex items-center gap-1">
                          <Receipt className="h-3.5 w-3.5 text-[#C6A46A]" />
                          {loc.transactions.toLocaleString()} orders
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* City Revenue Comparison Chart */}
          <section className="card-luxury overflow-hidden rounded-[22px]">
            <div className="wood-header flex items-center justify-between px-5 py-3.5">
              <h2 className="font-display text-lg font-medium text-[#F0E6D5]">
                City Revenue Comparison ({currency})
              </h2>
              <span className="rounded-full border border-[#D2B991]/20 bg-[#1D1916]/80 px-3 py-0.5 text-[11px] text-[#B9AA96]">
                {locations.length} Active Cities
              </span>
            </div>
            <div className="h-[260px] p-5">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={locations} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                  <XAxis
                    dataKey="city"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#B9AA96', fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#8C7E6C', fontSize: 10 }}
                    tickFormatter={formatPkrAxis}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(210,185,145,0.06)' }}
                    formatter={(value: number) => [formatPkrExact(value, currency), 'Revenue']}
                    contentStyle={{
                      backgroundColor: '#1D1A17',
                      borderColor: 'rgba(198,164,106,0.35)',
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="revenue" radius={[8, 8, 0, 0]} maxBarSize={78}>
                    {locations.map((entry) => (
                      <Cell
                        key={entry.city}
                        fill={entry.city === selectedCity ? '#C6A46A' : '#6A5641'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
