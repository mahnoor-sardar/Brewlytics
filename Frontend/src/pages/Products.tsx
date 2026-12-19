import React, { useMemo } from 'react';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CoffeeProductThumb } from '../components/ProductCard';
import { EmptyDataState } from '../components/StateFeedback';
import { formatPkrAxis, formatPkrCompact, formatPkrExact } from '../utils/formatters';
import type { CategoriesResponse, ProductsResponse } from '../types';

interface ProductsPageProps {
  products: ProductsResponse;
  categories: CategoriesResponse;
  searchQuery: string;
}

export const ProductsPage: React.FC<ProductsPageProps> = ({
  products,
  categories,
  searchQuery,
}) => {
  const currency = products.currency || 'PKR';
  const q = searchQuery.trim().toLowerCase();

  const byRevenue = useMemo(
    () =>
      q
        ? products.top_products_by_revenue.filter((p) => p.product.toLowerCase().includes(q))
        : products.top_products_by_revenue,
    [products.top_products_by_revenue, q],
  );

  const byQuantity = useMemo(
    () =>
      q
        ? products.top_products_by_quantity.filter((p) => p.product.toLowerCase().includes(q))
        : products.top_products_by_quantity,
    [products.top_products_by_quantity, q],
  );

  const barColors = [
    '#C6A46A',
    '#E5D8C3',
    '#A97951',
    '#78846F',
    '#8E6E49',
    '#6B3424',
    '#B9AA96',
    '#9A7C54',
    '#65725D',
    '#7E5438',
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A46A]">
          Menu Intelligence · Live API
        </p>
        <h1 className="font-display text-3xl font-medium text-[#F0E6D5]">
          Product &amp; Category Performance
        </h1>
        <p className="mt-1 text-xs text-[#B9AA96]">
          Top 10 products ranked by revenue and quantity sold, plus category-level economics.
        </p>
      </div>

      {/* Category KPI Cards (/api/categories) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.categories.map((cat) => (
          <div key={cat.category} className="card-luxury rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-[#B9AA96]">
                {cat.category}
              </p>
              <span className="rounded-full bg-[#393027] px-2.5 py-0.5 text-[10px] font-semibold text-[#C6A46A]">
                {cat.revenue_percentage.toFixed(2)}%
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-semibold text-[#F0E6D5]">
              {formatPkrCompact(cat.revenue, currency)}
            </p>
            <div className="mt-2 flex items-center justify-between border-t border-[#D2B991]/12 pt-2 text-[11px] text-[#B9AA96]">
              <span>{cat.quantity_sold.toLocaleString()} units</span>
              <span>Avg {formatPkrExact(cat.average_revenue_per_transaction, currency, 0)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Side-by-Side Top 10 by Revenue & Top 10 by Quantity Charts */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Top 10 by Revenue */}
        <section className="card-luxury overflow-hidden rounded-[22px]">
          <div className="wood-header flex items-center justify-between px-5 py-3.5">
            <h2 className="font-display text-lg font-medium text-[#F0E6D5]">
              Top 10 Products by Revenue
            </h2>
            <span className="rounded-full border border-[#D2B991]/20 bg-[#1D1916]/80 px-3 py-0.5 text-[11px] text-[#C6A46A]">
              {currency}
            </span>
          </div>
          <div className="p-5">
            {byRevenue.length === 0 ? (
              <EmptyDataState title="No matching revenue items" />
            ) : (
              <>
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={byRevenue}
                      layout="vertical"
                      margin={{ top: 4, right: 16, left: 16, bottom: 4 }}
                    >
                      <XAxis
                        type="number"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#8C7E6C', fontSize: 10 }}
                        tickFormatter={formatPkrAxis}
                      />
                      <YAxis
                        type="category"
                        dataKey="product"
                        width={118}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#E5D8C3', fontSize: 11 }}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(210,185,145,0.06)' }}
                        formatter={(val: number) => [formatPkrExact(val, currency), 'Revenue']}
                        contentStyle={{
                          backgroundColor: '#1D1A17',
                          borderColor: 'rgba(198,164,106,0.35)',
                          borderRadius: 12,
                          fontSize: 12,
                          color: '#F0E6D5',
                        }}
                      />
                      <Bar dataKey="revenue" radius={[0, 6, 6, 0]} maxBarSize={18}>
                        {byRevenue.map((entry, idx) => (
                          <Cell key={entry.product} fill={barColors[idx % barColors.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-4 divide-y divide-[#D2B991]/10 border-t border-[#D2B991]/12 pt-2">
                  {byRevenue.map((item, idx) => (
                    <div
                      key={item.product}
                      className="flex items-center justify-between py-2 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-5 text-[11px] text-[#8C7E6C]">#{idx + 1}</span>
                        <CoffeeProductThumb productName={item.product} />
                        <span className="font-medium text-[#F0E6D5]">{item.product}</span>
                      </div>
                      <span className="font-semibold text-[#C6A46A]">
                        {formatPkrExact(item.revenue, currency)}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        {/* Top 10 by Quantity Sold */}
        <section className="card-luxury overflow-hidden rounded-[22px]">
          <div className="wood-header flex items-center justify-between px-5 py-3.5">
            <h2 className="font-display text-lg font-medium text-[#F0E6D5]">
              Top 10 Products by Quantity Sold
            </h2>
            <span className="rounded-full border border-[#D2B991]/20 bg-[#1D1916]/80 px-3 py-0.5 text-[11px] text-[#E5D8C3]">
              Units
            </span>
          </div>
          <div className="p-5">
            {byQuantity.length === 0 ? (
              <EmptyDataState title="No matching quantity items" />
            ) : (
              <>
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={byQuantity}
                      layout="vertical"
                      margin={{ top: 4, right: 16, left: 16, bottom: 4 }}
                    >
                      <XAxis
                        type="number"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#8C7E6C', fontSize: 10 }}
                        tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}K`}
                      />
                      <YAxis
                        type="category"
                        dataKey="product"
                        width={118}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#E5D8C3', fontSize: 11 }}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(210,185,145,0.06)' }}
                        formatter={(val: number) => [val.toLocaleString(), 'Quantity Sold']}
                        contentStyle={{
                          backgroundColor: '#1D1A17',
                          borderColor: 'rgba(198,164,106,0.35)',
                          borderRadius: 12,
                          fontSize: 12,
                          color: '#F0E6D5',
                        }}
                      />
                      <Bar dataKey="quantity_sold" radius={[0, 6, 6, 0]} maxBarSize={18}>
                        {byQuantity.map((entry, idx) => (
                          <Cell
                            key={entry.product}
                            fill={barColors[(idx + 3) % barColors.length]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-4 divide-y divide-[#D2B991]/10 border-t border-[#D2B991]/12 pt-2">
                  {byQuantity.map((item, idx) => (
                    <div
                      key={item.product}
                      className="flex items-center justify-between py-2 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-5 text-[11px] text-[#8C7E6C]">#{idx + 1}</span>
                        <CoffeeProductThumb productName={item.product} />
                        <span className="font-medium text-[#F0E6D5]">{item.product}</span>
                      </div>
                      <span className="rounded-full bg-[#393027] px-2.5 py-0.5 font-semibold text-[#F0E6D5]">
                        {item.quantity_sold.toLocaleString()} units
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
