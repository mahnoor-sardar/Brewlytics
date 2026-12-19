import React from 'react';
import { Check, TrendingUp } from 'lucide-react';
import type { ProductPerformanceItem } from '../types';

interface ProductCardProps {
  products: ProductPerformanceItem[];
  onViewAllProducts: () => void;
}

/**
 * Rich coffee-textured square thumbnail tiles matching the AURA ROAST 'Bean variety log' aesthetic
 */
export const CoffeeProductThumb: React.FC<{ variant: ProductPerformanceItem['thumbnailVariant'] }> = ({
  variant,
}) => {
  const palette: Record<
    ProductPerformanceItem['thumbnailVariant'],
    { bg: string; ring: string; center: string; swirl: string }
  > = {
    latte: { bg: '#3E2B1E', ring: '#C6A46A', center: '#DFC7A5', swirl: '#8B5E3C' },
    cappuccino: { bg: '#352419', ring: '#B99262', center: '#EADAC4', swirl: '#734B2D' },
    americano: { bg: '#241812', ring: '#8C623E', center: '#3B2316', swirl: '#A97951' },
    espresso: { bg: '#1D130E', ring: '#C6A46A', center: '#4B2A17', swirl: '#C69255' },
    mocha: { bg: '#2C1B16', ring: '#A97951', center: '#583426', swirl: '#D7B996' },
    coldbrew: { bg: '#1F1B18', ring: '#78846F', center: '#36271D', swirl: '#B9AA96' },
    flatwhite: { bg: '#37281D', ring: '#C6A46A', center: '#E5D4BD', swirl: '#9E7149' },
  };

  const c = palette[variant];

  return (
    <div
      className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#D2B991]/25 shadow-inner"
      style={{
        background: `radial-gradient(circle at 35% 30%, ${c.bg}, #16110D 95%)`,
      }}
    >
      <svg viewBox="0 0 44 44" className="h-full w-full">
        {/* Subtle coffee bean cluster texture + latte rosette */}
        <circle cx="22" cy="22" r="15" fill={c.center} fillOpacity="0.18" stroke={c.ring} strokeOpacity="0.55" strokeWidth="1" />
        <circle cx="22" cy="22" r="10.5" fill={c.center} fillOpacity="0.88" />
        <path
          d="M15 22 C18 16, 26 16, 29 22 C26 27, 18 27, 15 22 Z"
          fill={c.swirl}
          fillOpacity="0.55"
        />
        <path
          d="M22 14 C23.8 18.5, 20.2 25.5, 22 30"
          stroke="#24160E"
          strokeWidth="1.4"
          strokeLinecap="round"
          fill="none"
          opacity="0.7"
        />
      </svg>
    </div>
  );
};

export const ProductCard: React.FC<ProductCardProps> = ({ products, onViewAllProducts }) => {
  return (
    <section className="card-luxury flex flex-col overflow-hidden rounded-[22px]">
      {/* Signature Dark Walnut Wood-Grain Header Bar (matches 'Bean variety log') */}
      <div className="wood-header flex items-center justify-between px-5 py-3.5">
        <h2 className="font-display text-[20px] font-medium tracking-tight text-[#F0E6D5]">
          Product Performance
        </h2>
        <button
          type="button"
          onClick={onViewAllProducts}
          className="rounded-full border border-[#D2B991]/22 bg-[#1D1916]/85 px-3 py-1 text-[11px] font-medium text-[#E5D8C3] transition hover:border-[#C6A46A]/50 hover:text-[#C6A46A]"
        >
          {products.length} top items
        </button>
      </div>

      {/* Product List */}
      <div className="flex flex-1 flex-col justify-between divide-y divide-[#D2B991]/10 px-5 py-2.5">
        {products.map((product) => (
          <div
            key={product.id}
            onClick={onViewAllProducts}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onViewAllProducts()}
            className="group flex cursor-pointer items-center justify-between gap-3 py-2 transition first:pt-1 last:pb-1 hover:translate-x-0.5"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <CoffeeProductThumb variant={product.thumbnailVariant} />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-[#F0E6D5] transition group-hover:text-[#C6A46A]">
                  {product.name}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-[#B9AA96]">
                  {product.unitsSold} units ·{' '}
                  <span className="font-medium text-[#E2D4BE]">
                    ${product.revenue.toLocaleString()}
                  </span>
                </p>
              </div>
            </div>

            {/* Right Performance Indicator matching warm check circle & pill button from reference */}
            <div className="flex shrink-0 items-center gap-2">
              {product.status === 'rising' ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#C6A46A]/35 bg-[#393027] px-2.5 py-1 text-[10px] font-semibold text-[#E8D5B3]">
                  <TrendingUp className="h-3 w-3 text-[#C6A46A]" />
                  +{product.trendPct}%
                </span>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="hidden text-[11px] font-medium text-[#78846F] sm:inline">
                    +{product.trendPct}%
                  </span>
                  <span
                    title={`Trend +${product.trendPct}%`}
                    className="flex h-6 w-6 items-center justify-center rounded-full border border-[#C6A46A]/35 bg-[#8E6545]/85 text-[#1B1714] shadow-sm"
                  >
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
