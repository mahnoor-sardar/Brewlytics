import React from 'react';
import { Database, Rotate3d, Sliders } from 'lucide-react';
import { apiMeta } from '../services/api';
import { BRANCH_LIST } from '../data/mockData';
import type { BranchId, DateRangeKey } from '../types';

interface SettingsPageProps {
  selectedBranchId: BranchId;
  onSelectBranch: (id: BranchId) => void;
  dateRange: DateRangeKey;
  onDateRangeChange: (range: DateRangeKey) => void;
  autoRotateMachine: boolean;
  onToggleAutoRotate: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  selectedBranchId,
  onSelectBranch,
  dateRange,
  onDateRangeChange,
  autoRotateMachine,
  onToggleAutoRotate,
}) => {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A46A]">Platform Configuration</p>
        <h1 className="font-display text-3xl font-medium text-[#F0E6D5]">Settings</h1>
        <p className="mt-1 text-xs text-[#B9AA96]">
          Configure 3D showcase preferences, default analytics filters, and Python ML backend REST endpoints.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Experience & Display Preferences */}
        <section className="card-luxury overflow-hidden rounded-[22px]">
          <div className="wood-header flex items-center gap-2 px-5 py-3.5">
            <Sliders className="h-4 w-4 text-[#C6A46A]" />
            <h2 className="font-display text-lg font-medium text-[#F0E6D5]">Dashboard Preferences</h2>
          </div>

          <div className="space-y-5 p-5 text-xs">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-[#F0E6D5]">Default Active Branch</p>
                <p className="mt-0.5 text-[#B9AA96]">Synchronizes the 3D showcase and KPI cards.</p>
              </div>
              <select
                value={selectedBranchId}
                onChange={(e) => onSelectBranch(e.target.value as BranchId)}
                className="rounded-lg border border-[#D2B991]/25 bg-[#221E1B] px-3 py-1.5 text-xs text-[#F0E6D5] focus:border-[#C6A46A] focus:outline-none"
              >
                {BRANCH_LIST.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-[#D2B991]/10 pt-4">
              <div>
                <p className="font-medium text-[#F0E6D5]">Default Revenue Window</p>
                <p className="mt-0.5 text-[#B9AA96]">Initial horizon for the Revenue Performance chart.</p>
              </div>
              <select
                value={dateRange}
                onChange={(e) => onDateRangeChange(e.target.value as DateRangeKey)}
                className="rounded-lg border border-[#D2B991]/25 bg-[#221E1B] px-3 py-1.5 text-xs text-[#F0E6D5] focus:border-[#C6A46A] focus:outline-none"
              >
                <option value="today">Today (Hourly)</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
              </select>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-[#D2B991]/10 pt-4">
              <div className="flex items-start gap-2.5">
                <Rotate3d className="mt-0.5 h-4 w-4 text-[#C6A46A]" />
                <div>
                  <p className="font-medium text-[#F0E6D5]">3D Machine Idle Rotation</p>
                  <p className="mt-0.5 text-[#B9AA96]">
                    Restrained studio turntable rotation when not dragging.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleAutoRotate}
                className={`rounded-full px-3.5 py-1 text-[11px] font-semibold transition ${
                  autoRotateMachine
                    ? 'bg-[#C6A46A] text-[#1B1917]'
                    : 'border border-[#D2B991]/25 bg-[#221E1B] text-[#B9AA96]'
                }`}
              >
                {autoRotateMachine ? 'Enabled' : 'Paused'}
              </button>
            </div>
          </div>
        </section>

        {/* Backend REST API Contract */}
        <section className="card-luxury overflow-hidden rounded-[22px]">
          <div className="wood-header flex items-center gap-2 px-5 py-3.5">
            <Database className="h-4 w-4 text-[#C6A46A]" />
            <h2 className="font-display text-lg font-medium text-[#F0E6D5]">
              Python ML Backend REST API
            </h2>
          </div>

          <div className="space-y-4 p-5 text-xs">
            <div className="rounded-xl border border-[#D2B991]/18 bg-[#221E1B] p-3.5">
              <p className="text-[10px] uppercase tracking-wider text-[#C6A46A]">Active Data Source</p>
              <p className="mt-1 font-medium text-[#F0E6D5]">{apiMeta.endpointBase}</p>
              <p className="mt-1 text-[11px] text-[#B9AA96]">{apiMeta.disclaimer}</p>
            </div>

            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-wider text-[#B9AA96]">
                Configured REST Endpoints
              </p>
              {[
                'GET /api/v1/branches/:branchId/overview',
                'GET /api/v1/branches/:branchId/revenue?range=today|7d|30d',
                'GET /api/v1/branches/:branchId/products/top',
                'GET /api/v1/branches/:branchId/forecast',
              ].map((ep) => (
                <div
                  key={ep}
                  className="rounded-lg border border-[#D2B991]/12 bg-[#1E1B18] px-3 py-2 font-mono text-[11px] text-[#E5D8C3]"
                >
                  {ep}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
