import React, { useMemo, useState } from 'react';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowUpDown, TrendingUp } from 'lucide-react';
import { CoffeeProductThumb } from '../components/ProductCard';
import type { BranchData, ProductPerformanceItem } from '../types';

interface ProductsPageProps {
  branch: BranchData;
  products: ProductPerformanceItem[];
  searchQuery: string;
}

const CATEGORIES = ['All', 'Milk Craft', 'Espresso', 'Cold Brew'] as const;

export const ProductsPage: React.FC<ProductsPageProps> = ({ branch, products, searchQuery }) => {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [sortBy, setSortBy] = useState<'revenue' | 'unitsSold' | 'trendPct'>('revenue');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((p) => (category === 'All' ? true : p.category === category))
      .filter((p) =>
        q
          ? p.name.toLowerCase().includes(q) ||
            p.roastProfile.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q)
          : true,
      )
      .sort((a, b) => b[sortBy] - a[sortBy]);
  }, [products, category, sortBy, searchQuery]);

  const barColors = ['#C6A46A', '#E2D4BE', '#A97951', '#78846F', '#8C6A47', '#6E3A26', '#B9AA96'];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A46A]">{branch.name}</p>
          <h1 className="font-display text-3xl font-medium text-[#F0E6D5]">Product Performance</h1>
          <p className="mt-1 text-xs text-[#B9AA96]">
            Menu velocity, unit economics, and roast-profile contribution across top café drinks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                category === cat
                  ? 'border-[#C6A46A]/50 bg-[#393027] text-[#F0E6D5]'
                  : 'border-[#D2B991]/18 bg-[#26221E] text-[#B9AA96] hover:text-[#F0E6D5]'
              }`}
            >
              {cat}
            </button>
          ))}

          <button
            type="button"
            onClick={() =>
              setSortBy((s) => (s === 'revenue' ? 'unitsSold' : s === 'unitsSold' ? 'trendPct' : 'revenue'))
            }
            className="flex items-center gap-1.5 rounded-full border border-[#D2B991]/20 bg-[#26221E] px-3.5 py-1.5 text-xs font-medium text-[#C6A46A] transition hover:bg-[#332C26]"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            Sort: {sortBy === 'revenue' ? 'Revenue' : sortBy === 'unitsSold' ? 'Units' : 'Growth'}
          </button>
        </div>
      </div>

      {/* Revenue Distribution Chart */}
      <section className="card-luxury overflow-hidden rounded-[22px]">
        <div className="wood-header flex items-center justify-between px-5 py-3.5">
          <h2 className="font-display text-lg font-medium text-[#F0E6D5]">Revenue by Beverage</h2>
          <span className="rounded-full border border-[#D2B991]/20 bg-[#1D1916]/80 px-3 py-0.5 text-[11px] text-[#B9AA96]">
            {filtered.length} SKUs shown
          </span>
        </div>
        <div className="h-[220px] p-5">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={filtered} margin={{ top: 10, right: 16, left: -12, bottom: 4 }}>
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#B9AA96', fontSize: 11 }}
                tickFormatter={(v: string) => v.split(' ').slice(-1)[0]}
              />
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
                  color: '#F0E6D5',
                }}
              />
              <Bar dataKey="revenue" radius={[7, 7, 0, 0]} maxBarSize={68}>
                {filtered.map((p, idx) => (
                  <Cell key={p.id} fill={barColors[idx % barColors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Product Table */}
      <section className="card-luxury overflow-hidden rounded-[22px]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#D2B991]/15 bg-[#241F1B] text-[10px] uppercase tracking-wider text-[#B9AA96]">
              <tr>
                <th className="px-5 py-3.5">Beverage</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Roast Profile</th>
                <th className="px-4 py-3.5 text-right">Units Sold</th>
                <th className="px-4 py-3.5 text-right">Avg Price</th>
                <th className="px-4 py-3.5 text-right">Revenue</th>
                <th className="px-5 py-3.5 text-right">Trend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D2B991]/10">
              {filtered.map((item) => (
                <tr key={item.id} className="transition hover:bg-[#322B25]/50">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <CoffeeProductThumb variant={item.thumbnailVariant} />
                      <span className="font-medium text-[#F0E6D5]">{item.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-[#B9AA96]">{item.category}</td>
                  <td className="px-4 py-3.5 text-[#B9AA96]">{item.roastProfile}</td>
                  <td className="px-4 py-3.5 text-right font-medium text-[#F0E6D5]">
                    {item.unitsSold.toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5 text-right text-[#B9AA96]">${item.avgPrice.toFixed(2)}</td>
                  <td className="px-4 py-3.5 text-right font-semibold text-[#C6A46A]">
                    ${item.revenue.toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#393027] px-2.5 py-1 text-[11px] font-medium text-[#E5D5B8]">
                      <TrendingUp className="h-3 w-3 text-[#78846F]" />+{item.trendPct}%
                    </span>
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
