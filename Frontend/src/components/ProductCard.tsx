import React, { useEffect, useState } from 'react';
import { formatPkrCompact } from '../utils/formatters';
import { EmptyDataState } from './StateFeedback';
import type { ProductQuantityItem, ProductRevenueItem } from '../types';

interface ProductCardProps {
  topByRevenue: ProductRevenueItem[];
  topByQuantity: ProductQuantityItem[];
  currency: string;
  onViewAllProducts: () => void;
}

const PUBLIC_BASE = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

const resolveProductImage = (filename: string): string =>
  `${PUBLIC_BASE}images/products/${filename}`;

/**
 * Maps each real API product name to its dedicated studio product photograph.
 * Every product has its own unique photograph stored locally in /public/images/products/.
 */
const PRODUCT_IMAGE_MAP: Record<string, string> = {
  latte: resolveProductImage('latte.jpg'),
  cappuccino: resolveProductImage('cappuccino.jpg'),
  'iced latte': resolveProductImage('iced-latte.jpg'),
  'cold coffee': resolveProductImage('cold-coffee.jpg'),
  mocha: resolveProductImage('mocha.jpg'),
  americano: resolveProductImage('americano.jpg'),
  'doodh patti': resolveProductImage('doodh-patti.jpg'),
  'chicken sandwich': resolveProductImage('chicken-sandwich.jpg'),
  'karak chai': resolveProductImage('karak-chai.jpg'),
  'chocolate brownie': resolveProductImage('chocolate-brownie.jpg'),
  croissant: resolveProductImage('croissant.jpg'),
};

function getProductInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

/**
 * Square studio product photography thumbnail matching Brewlytics espresso & gold theme,
 * with graceful monogram fallback if an image fails to load.
 */
export const CoffeeProductThumb: React.FC<{ productName: string }> = ({ productName }) => {
  const normalized = productName.trim().toLowerCase().replace(/\s+/g, ' ');
  const imageSrc = PRODUCT_IMAGE_MAP[normalized];
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageSrc]);

  return (
    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-[#D2B991]/28 bg-[#1B1714] shadow-[0_6px_14px_-6px_rgba(0,0,0,0.85)]">
      {imageSrc && !imgFailed ? (
        <>
          <img
            src={imageSrc}
            alt={productName}
            decoding="async"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
          />
          {/* Subtle warm rim vignette so photos integrate seamlessly into dark walnut cards */}
          <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-[#F0E6D5]/10" />
        </>
      ) : (
        <div
          aria-label={productName}
          className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#393027] to-[#1D1916] font-display text-xs font-semibold tracking-wider text-[#C6A46A]"
        >
          {getProductInitials(productName)}
        </div>
      )}
    </div>
  );
};

export const ProductCard: React.FC<ProductCardProps> = ({
  topByRevenue,
  topByQuantity,
  currency,
  onViewAllProducts,
}) => {
  const [mode, setMode] = useState<'revenue' | 'quantity'>('revenue');

  const maxRev = topByRevenue[0]?.revenue ?? 1;
  const maxQty = topByQuantity[0]?.quantity_sold ?? 1;
  const hasItems = mode === 'revenue' ? topByRevenue.length > 0 : topByQuantity.length > 0;

  return (
    <section className="card-luxury flex flex-col overflow-hidden rounded-[22px]">
      {/* Signature Dark Walnut Wood-Grain Header Bar */}
      <div className="wood-header flex items-center justify-between gap-2 px-5 py-3.5">
        <button
          type="button"
          onClick={onViewAllProducts}
          className="font-display text-[20px] font-medium tracking-tight text-[#F0E6D5] transition hover:text-[#C6A46A]"
        >
          Product Performance
        </button>

        <div className="flex items-center rounded-full border border-[#D2B991]/22 bg-[#1D1916]/85 p-0.5 text-[10px] font-medium">
          <button
            type="button"
            onClick={() => setMode('revenue')}
            className={`rounded-full px-2.5 py-0.5 transition ${
              mode === 'revenue'
                ? 'bg-[#393027] text-[#C6A46A]'
                : 'text-[#B9AA96] hover:text-[#F0E6D5]'
            }`}
          >
            Revenue
          </button>
          <button
            type="button"
            onClick={() => setMode('quantity')}
            className={`rounded-full px-2.5 py-0.5 transition ${
              mode === 'quantity'
                ? 'bg-[#393027] text-[#C6A46A]'
                : 'text-[#B9AA96] hover:text-[#F0E6D5]'
            }`}
          >
            Quantity
          </button>
        </div>
      </div>

      {/* Scrollable Top 10 List styled cleanly to preserve flush bottom height */}
      <div className="max-h-[268px] flex-1 divide-y divide-[#D2B991]/10 overflow-y-auto px-5 py-2">
        {!hasItems ? (
          <EmptyDataState title="No products returned" />
        ) : mode === 'revenue' ? (
          topByRevenue.map((item, idx) => {
            const sharePct = Math.max(8, Math.round((item.revenue / maxRev) * 100));
            return (
              <div
                key={`rev-${item.product}`}
                onClick={onViewAllProducts}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onViewAllProducts()}
                className="group flex cursor-pointer items-center justify-between gap-3 py-2 transition hover:translate-x-0.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <CoffeeProductThumb productName={item.product} />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-[#F0E6D5] transition group-hover:text-[#C6A46A]">
                      {item.product}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <div className="h-1 w-20 overflow-hidden rounded-full bg-[#1E1A17]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#A97951] to-[#C6A46A]"
                          style={{ width: `${sharePct}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-[#8C7E6C]">#{idx + 1}</span>
                    </div>
                  </div>
                </div>

                <span className="shrink-0 text-xs font-semibold text-[#E5D8C3]">
                  {formatPkrCompact(item.revenue, currency)}
                </span>
              </div>
            );
          })
        ) : (
          topByQuantity.map((item, idx) => {
            const sharePct = Math.max(8, Math.round((item.quantity_sold / maxQty) * 100));
            return (
              <div
                key={`qty-${item.product}`}
                onClick={onViewAllProducts}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onViewAllProducts()}
                className="group flex cursor-pointer items-center justify-between gap-3 py-2 transition hover:translate-x-0.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <CoffeeProductThumb productName={item.product} />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-[#F0E6D5] transition group-hover:text-[#C6A46A]">
                      {item.product}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <div className="h-1 w-20 overflow-hidden rounded-full bg-[#1E1A17]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#78846F] to-[#C6A46A]"
                          style={{ width: `${sharePct}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-[#8C7E6C]">#{idx + 1}</span>
                    </div>
                  </div>
                </div>

                <span className="shrink-0 rounded-full border border-[#D2B991]/20 bg-[#393027] px-2.5 py-0.5 text-[11px] font-semibold text-[#E8D5B3]">
                  {item.quantity_sold.toLocaleString()}
                </span>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
