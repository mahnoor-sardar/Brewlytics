import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, MapPin } from 'lucide-react';
import { BRANCH_LIST } from '../data/mockData';
import type { BranchId } from '../types';

interface BranchSelectorProps {
  selectedBranchId: BranchId;
  onSelectBranch: (id: BranchId) => void;
  variant?: 'compact' | 'pill' | 'inline';
}

export const BranchSelector: React.FC<BranchSelectorProps> = ({
  selectedBranchId,
  onSelectBranch,
  variant = 'inline',
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const current = BRANCH_LIST.find((b) => b.id === selectedBranchId) ?? BRANCH_LIST[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={ref} className="relative">
      {variant === 'compact' ? (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          title={`Branch: ${current.name}`}
          aria-label="Switch branch"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D2B991]/18 bg-[#2A2520] text-[#B9AA96] transition hover:border-[#C6A46A]/45 hover:text-[#F0E6D5]"
        >
          <MapPin className="h-4 w-4" />
        </button>
      ) : variant === 'pill' ? (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-2 rounded-full border border-[#D2B991]/20 bg-[#2A2520] px-3.5 py-1.5 text-xs font-medium text-[#F0E6D5] transition hover:border-[#C6A46A]/45"
        >
          <MapPin className="h-3.5 w-3.5 text-[#C6A46A]" />
          <span>{current.name}</span>
          <ChevronDown className={`h-3.5 w-3.5 text-[#B9AA96] transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1.5 text-xs font-medium text-[#B9AA96] transition hover:text-[#F0E6D5]"
        >
          <span>{current.shortName}</span>
          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      )}

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-xl border border-[#D2B991]/22 bg-[#231F1B] p-1.5 shadow-2xl backdrop-blur-md">
          <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#B9AA96]/80">
            Select Café Branch
          </div>
          {BRANCH_LIST.map((branch) => {
            const active = branch.id === selectedBranchId;
            return (
              <button
                key={branch.id}
                type="button"
                onClick={() => {
                  onSelectBranch(branch.id);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition ${
                  active
                    ? 'bg-[#393027] text-[#F0E6D5]'
                    : 'text-[#B9AA96] hover:bg-[#2D2823] hover:text-[#F0E6D5]'
                }`}
              >
                <div>
                  <p className="text-xs font-medium text-[#F0E6D5]">{branch.name}</p>
                  <p className="text-[10px] text-[#B9AA96]">
                    ${branch.dailySales.toLocaleString()}/day · Peak {branch.peakHour}
                  </p>
                </div>
                {active && <Check className="h-3.5 w-3.5 text-[#C6A46A]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
