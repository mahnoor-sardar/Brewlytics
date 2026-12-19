import React from 'react';
import { BranchSelector } from './BranchSelector';
import { formatPkrCompact, getCityCode } from '../utils/formatters';
import type { LocationItem, PaymentMethodItem } from '../types';

interface BranchMatrixCardProps {
  locations: LocationItem[];
  selectedCity: string;
  onSelectCity: (city: string) => void;
  payments: PaymentMethodItem[];
  currency: string;
  onOpenLocations: () => void;
}

/**
 * Bottom-left matrix card mirroring the AURA ROAST 'Lot blend matrix' card.
 * Displays the 5 Pakistani café cities and top city / payment channel mix from live FastAPI data.
 */
export const BranchMatrixCard: React.FC<BranchMatrixCardProps> = ({
  locations,
  selectedCity,
  onSelectCity,
  payments,
  currency,
  onOpenLocations,
}) => {
  const topLocation = locations[0];
  const topPayment = payments[0];

  return (
    <section className="card-luxury overflow-hidden rounded-[22px] p-5">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenLocations}
          className="font-display text-[19px] font-medium tracking-tight text-[#F0E6D5] transition hover:text-[#C6A46A]"
        >
          City network matrix
        </button>
        <BranchSelector
          locations={locations}
          selectedCity={selectedCity}
          onSelectCity={onSelectCity}
          currency={currency}
          variant="inline"
        />
      </div>

      {/* 5 Pakistani City Columns (ISB · LHE · KHI · ABT · PEW) */}
      <div className="mt-4 grid grid-cols-5 gap-1 text-center text-[10px] font-medium">
        {locations.map((loc) => {
          const isSelected = loc.city === selectedCity;
          return (
            <button
              key={loc.city}
              type="button"
              onClick={() => onSelectCity(loc.city)}
              className={`rounded-md py-0.5 transition ${
                isSelected ? 'text-[#C6A46A]' : 'text-[#8C7E6C] hover:text-[#F0E6D5]'
              }`}
            >
              {getCityCode(loc.city)}
            </button>
          );
        })}
      </div>

      {/* Vertical Hairline Matrix with Connected Nodes & Live Pills */}
      <div className="relative mt-3 h-[112px]">
        <div className="grid h-full grid-cols-5 gap-1">
          {locations.map((loc) => (
            <div key={loc.city} className="flex flex-col items-center justify-between">
              <div className="h-full w-[1px] bg-gradient-to-b from-[#D2B991]/28 via-[#D2B991]/12 to-transparent" />
              <span className="mt-1 text-[9px] text-[#8C7E6C]">
                {loc.revenue_percentage.toFixed(0)}%
              </span>
            </div>
          ))}
        </div>

        {/* Upper Track: Leading City */}
        {topLocation && (
          <div className="pointer-events-none absolute left-[8%] right-[14%] top-[20%] flex items-center">
            <span className="h-2 w-2 rounded-full bg-[#C6A46A] shadow-[0_0_8px_rgba(198,164,106,0.8)]" />
            <div className="h-[1px] flex-1 bg-[#D2B991]/35" />
            <span className="rounded-full border border-[#D2B991]/22 bg-[#323638]/92 px-2.5 py-0.5 text-[10px] font-medium text-[#F0E6D5] shadow-md">
              {topLocation.city} · {formatPkrCompact(topLocation.revenue, currency)}
            </span>
            <div className="h-[1px] flex-1 bg-[#D2B991]/35" />
            <span className="h-2 w-2 rounded-full bg-[#A97951]" />
          </div>
        )}

        {/* Lower Track: Top Payment Channel */}
        {topPayment && (
          <div className="pointer-events-none absolute left-[14%] right-[8%] top-[58%] flex items-center">
            <span className="h-2 w-2 rounded-full bg-[#A97951]" />
            <div className="h-[1px] flex-1 bg-[#D2B991]/30" />
            <span className="rounded-full border border-[#D2B991]/20 bg-[#3B332C]/92 px-2.5 py-0.5 text-[10px] font-medium text-[#E5D8C3] shadow-md">
              {topPayment.payment_method} · {topPayment.transaction_percentage.toFixed(1)}%
            </span>
            <div className="h-[1px] flex-1 bg-[#D2B991]/30" />
            <span className="h-2 w-2 rounded-full bg-[#C6A46A]" />
          </div>
        )}
      </div>
    </section>
  );
};
