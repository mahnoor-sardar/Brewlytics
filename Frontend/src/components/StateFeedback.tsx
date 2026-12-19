import React from 'react';
import { AlertTriangle, Coffee, RefreshCw } from 'lucide-react';
import { API_BASE_URL } from '../services/api';

export const DashboardLoadingState: React.FC = () => (
  <div className="space-y-5 animate-pulse">
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 xl:gap-6">
      <div className="flex flex-col gap-4 lg:col-span-5 xl:col-span-4">
        <div className="card-luxury h-[430px] rounded-[22px] p-5 xl:h-[465px]">
          <div className="mx-auto h-7 w-36 rounded-lg bg-[#393027]" />
          <div className="mt-12 flex flex-col items-center justify-center gap-3 text-center">
            <Coffee className="h-8 w-8 text-[#C6A46A]/60" />
            <p className="text-xs text-[#B9AA96]">Loading Brewlytics analytics from FastAPI…</p>
          </div>
        </div>
        <div className="card-luxury h-[180px] rounded-[22px] p-5" />
      </div>

      <div className="flex flex-col gap-5 lg:col-span-7 xl:col-span-8">
        <div className="card-luxury h-[320px] rounded-[22px] p-6">
          <div className="h-7 w-56 rounded-lg bg-[#393027]" />
          <div className="mt-3 h-3 w-72 rounded bg-[#342C25]" />
          <div className="mt-8 grid grid-cols-12 gap-4">
            <div className="col-span-4 space-y-3">
              <div className="h-10 w-40 rounded-lg bg-[#393027]" />
              <div className="h-12 w-full rounded-lg bg-[#2E2823]" />
            </div>
            <div className="col-span-8 flex items-end gap-2">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t-md bg-[#393027]"
                  style={{ height: `${80 + ((i * 29) % 105)}px` }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-5 md:grid-cols-2">
          <div className="card-luxury h-[310px] rounded-[22px]" />
          <div className="card-luxury h-[310px] rounded-[22px]" />
        </div>
      </div>
    </div>
  </div>
);

export const ApiErrorState: React.FC<{
  message: string;
  onRetry: () => void;
}> = ({ message, onRetry }) => (
  <div className="card-luxury mx-auto my-10 max-w-xl overflow-hidden rounded-[22px]">
    <div className="wood-header flex items-center gap-2.5 px-6 py-4">
      <AlertTriangle className="h-4 w-4 text-[#C6A46A]" />
      <h2 className="font-display text-lg font-medium text-[#F0E6D5]">
        Unable to Connect to Brewlytics API
      </h2>
    </div>
    <div className="space-y-4 p-6 text-xs">
      <p className="leading-relaxed text-[#B9AA96]">
        The dashboard could not fetch live analytics from{' '}
        <code className="rounded bg-[#211E1B] px-1.5 py-0.5 text-[#C6A46A]">{API_BASE_URL}</code>.
        Verify that the FastAPI server is running and accessible.
      </p>
      <div className="rounded-xl border border-[#A97951]/35 bg-[#1D1916] p-3 font-mono text-[11px] text-[#E5C9A8]">
        {message}
      </div>
      <div className="flex items-center justify-end gap-3 pt-1">
        <button
          type="button"
          onClick={onRetry}
          className="caramel-pill-btn inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium text-[#F5ECDE] transition active:scale-[0.98]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry Connection
        </button>
      </div>
    </div>
  </div>
);

export const EmptyDataState: React.FC<{
  title?: string;
  description?: string;
}> = ({
  title = 'No analytics records available',
  description = 'The API returned an empty result set for this view.',
}) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D2B991]/20 bg-[#211D1A]/60 px-6 py-10 text-center">
    <Coffee className="h-6 w-6 text-[#C6A46A]/70" />
    <p className="mt-2.5 font-display text-base font-medium text-[#F0E6D5]">{title}</p>
    <p className="mt-1 max-w-sm text-xs text-[#B9AA96]">{description}</p>
  </div>
);
