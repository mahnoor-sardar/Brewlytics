import React from 'react';
import { BranchSelector } from './BranchSelector';
import type { BranchData, BranchId } from '../types';

interface BranchMatrixCardProps {
  branch: BranchData;
  selectedBranchId: BranchId;
  onSelectBranch: (id: BranchId) => void;
}

/**
 * Bottom-left matrix card mirroring the AURA ROAST 'Lot blend matrix' card.
 * Displays hourly Espresso vs Milk Craft demand velocity across the selected branch.
 */
export const BranchMatrixCard: React.FC<BranchMatrixCardProps> = ({
  branch,
  selectedBranchId,
  onSelectBranch,
}) => {
  const slots = branch.velocityMatrix;
  const maxEspressoIdx = slots.reduce(
    (best, cur, i) => (cur.espressoIndex > slots[best].espressoIndex ? i : best),
    0,
  );
  const maxMilkIdx = slots.reduce(
    (best, cur, i) => (cur.milkIndex > slots[best].milkIndex ? i : best),
    0,
  );

  return (
    <section className="card-luxury overflow-hidden rounded-[22px] p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-[19px] font-medium tracking-tight text-[#F0E6D5]">
          Branch demand matrix
        </h2>
        <BranchSelector
          selectedBranchId={selectedBranchId}
          onSelectBranch={onSelectBranch}
          variant="inline"
        />
      </div>

      {/* Column Headers (7a .. 6p matching B1..R3) */}
      <div className="mt-4 grid grid-cols-8 gap-1 text-center text-[10px] font-medium text-[#8C7E6C]">
        {slots.map((slot) => (
          <span key={slot.code}>{slot.code}</span>
        ))}
      </div>

      {/* Vertical Hairline Matrix with Connected Nodes & Floating Blend Pills */}
      <div className="relative mt-3 h-[112px]">
        {/* Vertical Grid Lines */}
        <div className="grid h-full grid-cols-8 gap-1">
          {slots.map((slot) => (
            <div key={slot.code} className="flex justify-center">
              <div className="h-full w-[1px] bg-gradient-to-b from-[#D2B991]/25 via-[#D2B991]/12 to-transparent" />
            </div>
          ))}
        </div>

        {/* Espresso Demand Band (Upper track) */}
        <div className="pointer-events-none absolute left-[18%] right-[12%] top-[24%] flex items-center">
          <span className="h-2 w-2 rounded-full bg-[#C6A46A] shadow-[0_0_8px_rgba(198,164,106,0.8)]" />
          <div className="h-[1px] flex-1 bg-[#D2B991]/35" />
          <span className="rounded-full border border-[#D2B991]/22 bg-[#323638]/90 px-2.5 py-0.5 text-[10px] font-medium text-[#F0E6D5] shadow-md">
            Espresso · {slots[maxEspressoIdx].code}
          </span>
          <div className="h-[1px] flex-1 bg-[#D2B991]/35" />
          <span className="h-2 w-2 rounded-full bg-[#A97951]" />
        </div>

        {/* Milk Craft Demand Band (Lower track) */}
        <div className="pointer-events-none absolute left-[8%] right-[24%] top-[64%] flex items-center">
          <span className="h-2 w-2 rounded-full bg-[#A97951]" />
          <div className="h-[1px] flex-1 bg-[#D2B991]/30" />
          <span className="rounded-full border border-[#D2B991]/20 bg-[#3B332C]/92 px-2.5 py-0.5 text-[10px] font-medium text-[#E5D8C3] shadow-md">
            Milk craft · {slots[maxMilkIdx].code}
          </span>
          <div className="h-[1px] flex-1 bg-[#D2B991]/30" />
          <span className="h-2 w-2 rounded-full bg-[#C6A46A]" />
        </div>
      </div>
    </section>
  );
};
