import React from 'react';
import { CheckCircle2, Database, RefreshCw, Rotate3d, Sliders } from 'lucide-react';
import { API_BASE_URL, API_ENDPOINTS } from '../services/api';
import type { DashboardResponse, HealthResponse, LocationItem } from '../types';

interface SettingsPageProps {
  health: HealthResponse;
  dashboard: DashboardResponse;
  fetchedAt: string;
  locations: LocationItem[];
  selectedCity: string;
  onSelectCity: (city: string) => void;
  autoRotateMachine: boolean;
  onToggleAutoRotate: () => void;
  refreshing: boolean;
  onRefresh: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  health,
  dashboard,
  fetchedAt,
  locations,
  selectedCity,
  onSelectCity,
  autoRotateMachine,
  onToggleAutoRotate,
  refreshing,
  onRefresh,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A46A]">
          FastAPI Integration &amp; Controls
        </p>
        <h1 className="font-display text-3xl font-medium text-[#F0E6D5]">API &amp; Settings</h1>
        <p className="mt-1 text-xs text-[#B9AA96]">
          Live backend health diagnostics, active FastAPI endpoint status, and 3D showcase preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Display Preferences */}
        <section className="card-luxury overflow-hidden rounded-[22px]">
          <div className="wood-header flex items-center gap-2 px-5 py-3.5">
            <Sliders className="h-4 w-4 text-[#C6A46A]" />
            <h2 className="font-display text-lg font-medium text-[#F0E6D5]">
              Dashboard Preferences
            </h2>
          </div>

          <div className="space-y-5 p-5 text-xs">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-[#F0E6D5]">Focused Showcase City</p>
                <p className="mt-0.5 text-[#B9AA96]">
                  Selects which Pakistani city appears in the 3D espresso machine telemetry.
                </p>
              </div>
              <select
                value={selectedCity}
                onChange={(e) => onSelectCity(e.target.value)}
                className="rounded-lg border border-[#D2B991]/25 bg-[#221E1B] px-3 py-1.5 text-xs text-[#F0E6D5] focus:border-[#C6A46A] focus:outline-none"
              >
                {locations.map((loc) => (
                  <option key={loc.city} value={loc.city}>
                    {loc.city}
                  </option>
                ))}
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

            <div className="flex items-center justify-between gap-4 border-t border-[#D2B991]/10 pt-4">
              <div>
                <p className="font-medium text-[#F0E6D5]">Sync Backend Analytics</p>
                <p className="mt-0.5 text-[#B9AA96]">Last synced at {fetchedAt}</p>
              </div>
              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                className="caramel-pill-btn inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium text-[#F5ECDE] disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? 'Refreshing…' : 'Refresh Now'}
              </button>
            </div>
          </div>
        </section>

        {/* Live FastAPI Health & Endpoints */}
        <section className="card-luxury overflow-hidden rounded-[22px]">
          <div className="wood-header flex items-center justify-between px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-[#C6A46A]" />
              <h2 className="font-display text-lg font-medium text-[#F0E6D5]">
                FastAPI Backend Status
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#1D1916]/85 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#9BB08D]">
              <CheckCircle2 className="h-3 w-3" />
              {health.status}
            </span>
          </div>

          <div className="space-y-4 p-5 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#D2B991]/18 bg-[#221E1B] p-3.5">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#8C7E6C]">Base URL</p>
                <p className="mt-0.5 font-mono text-[11px] text-[#C6A46A]">{API_BASE_URL}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#8C7E6C]">Records Loaded</p>
                <p className="mt-0.5 font-semibold text-[#F0E6D5]">
                  {health.total_records.toLocaleString()} ({dashboard.data_source})
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#8C7E6C]">Application</p>
                <p className="mt-0.5 text-[#F0E6D5]">{health.application}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#8C7E6C]">Currency</p>
                <p className="mt-0.5 text-[#F0E6D5]">{dashboard.currency}</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-[10px] uppercase tracking-wider text-[#B9AA96]">
                Connected Endpoints ({API_ENDPOINTS.length})
              </p>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {API_ENDPOINTS.map((ep) => (
                  <div
                    key={ep}
                    className="flex items-center justify-between rounded-lg border border-[#D2B991]/12 bg-[#1E1B18] px-3 py-1.5 font-mono text-[11px] text-[#E5D8C3]"
                  >
                    <span>GET {ep}</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#78846F]" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
