import React from 'react';
import { CoffeeMachine3D } from '../components/CoffeeMachine3D';
import { BranchMatrixCard } from '../components/BranchMatrixCard';
import { RevenueCard } from '../components/RevenueCard';
import { ProductCard } from '../components/ProductCard';
import { ForecastCard } from '../components/ForecastCard';
import { formatPkrCompact, formatPkrExact } from '../utils/formatters';
import type {
  AnalyticsBundle,
  ForecastApiResponse,
  HourlySaleItem,
  LocationItem,
  NavSection,
} from '../types';

interface DashboardProps {
  data: AnalyticsBundle;
  forecastData: ForecastApiResponse | null;
  forecastLoading: boolean;
  forecastError: string | null;
  onRetryForecast: () => void;
  selectedLocation: LocationItem | null;
  selectedCity: string;
  onSelectCity: (city: string) => void;
  onCycleCity: (dir: 1 | -1) => void;
  peakHourItem: HourlySaleItem | null;
  autoRotateMachine: boolean;
  onToggleAutoRotate: () => void;
  onNavigate: (nav: NavSection) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  data,
  forecastData,
  forecastLoading,
  forecastError,
  onRetryForecast,
  selectedLocation,
  selectedCity,
  onSelectCity,
  onCycleCity,
  peakHourItem,
  autoRotateMachine,
  onToggleAutoRotate,
  onNavigate,
}) => {
  const currency = data.dashboard.currency || 'PKR';
  const locations = data.locations.locations;
  const payments = data.payments.payment_methods;
  const categories = data.categories.categories;
  const weekday = data.weeklySales.weekday_vs_weekend.find(
    (w) => w.day_type.toLowerCase() === 'weekday',
  );
  const weekend = data.weeklySales.weekday_vs_weekend.find(
    (w) => w.day_type.toLowerCase() === 'weekend',
  );

  return (
    <div className="space-y-6">
      {/* HERO ROW: Preserves exact AURA ROAST asymmetrical composition */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 xl:gap-6">
        {/* LEFT SECTION (~37%): 3D Espresso Machine + City Network Matrix */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-5 xl:col-span-4">
          <CoffeeMachine3D
            selectedLocation={selectedLocation}
            peakHourItem={peakHourItem}
            totalRecords={data.health.total_records}
            currency={currency}
            autoRotate={autoRotateMachine}
            onToggleAutoRotate={onToggleAutoRotate}
            onCycleCity={onCycleCity}
          />

          <BranchMatrixCard
            locations={locations}
            selectedCity={selectedCity}
            onSelectCity={onSelectCity}
            payments={payments}
            currency={currency}
            onOpenLocations={() => onNavigate('branches')}
          />
        </div>

        {/* RIGHT SECTION (~63%): Monthly Revenue Card over Products + Hourly Sales */}
        <div className="flex flex-col gap-5 lg:col-span-7 xl:col-span-8">
          <RevenueCard
            dashboard={data.dashboard}
            year={data.monthlySales.year}
            monthlySales={data.monthlySales.monthly_sales}
            onOpenAnalytics={() => onNavigate('analytics')}
          />

          <div className="grid flex-1 grid-cols-1 gap-5 md:grid-cols-2">
            <ProductCard
              topByRevenue={data.products.top_products_by_revenue}
              topByQuantity={data.products.top_products_by_quantity}
              currency={currency}
              onViewAllProducts={() => onNavigate('products')}
            />

            <ForecastCard
              forecastData={forecastData}
              forecastLoading={forecastLoading}
              forecastError={forecastError}
              onRetryForecast={onRetryForecast}
              hourlySales={data.hourlySales.hourly_sales}
              peakHourItem={peakHourItem}
              weekdayVsWeekend={data.weeklySales.weekday_vs_weekend}
              currency={currency}
              onOpenForecast={() => onNavigate('forecasting')}
              onOpenAnalytics={() => onNavigate('analytics')}
            />
          </div>
        </div>
      </div>

      {/* SECOND ROW: Locations (5 Cities), Payments (4 Methods), Weekly & Category Breakdown */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* 1. Location Performance (5 Pakistani Cities) */}
        <section className="card-luxury flex flex-col overflow-hidden rounded-[22px]">
          <div className="wood-header flex items-center justify-between px-5 py-3.5">
            <h2 className="font-display text-[19px] font-medium text-[#F0E6D5]">
              Location Performance
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('branches')}
              className="rounded-full border border-[#D2B991]/22 bg-[#1D1916]/85 px-3 py-0.5 text-[11px] font-medium text-[#C6A46A] transition hover:border-[#C6A46A]/50"
            >
              {locations.length} Cities
            </button>
          </div>
          <div className="space-y-3 p-5 text-xs">
            {locations.map((loc) => {
              const active = loc.city === selectedCity;
              return (
                <button
                  key={loc.city}
                  type="button"
                  onClick={() => onSelectCity(loc.city)}
                  className={`block w-full rounded-xl border p-2.5 text-left transition ${
                    active
                      ? 'border-[#C6A46A]/45 bg-[#342C25]'
                      : 'border-transparent bg-[#24201C]/70 hover:border-[#D2B991]/18 hover:bg-[#2C2621]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[#F0E6D5]">{loc.city}</span>
                    <span className="font-semibold text-[#C6A46A]">
                      {formatPkrCompact(loc.revenue, currency)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#191614]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#A97951] to-[#C6A46A]"
                      style={{ width: `${Math.min(100, loc.revenue_percentage * 3.4)}%` }}
                    />
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[10px] text-[#B9AA96]">
                    <span>{loc.transactions.toLocaleString()} orders</span>
                    <span>{loc.revenue_percentage.toFixed(2)}% share</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Payment Analytics (Cash, Card, JazzCash, Easypaisa) */}
        <section className="card-luxury flex flex-col overflow-hidden rounded-[22px]">
          <div className="wood-header flex items-center justify-between px-5 py-3.5">
            <h2 className="font-display text-[19px] font-medium text-[#F0E6D5]">
              Payment Analytics
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('forecasting')}
              className="rounded-full border border-[#D2B991]/22 bg-[#1D1916]/85 px-3 py-0.5 text-[11px] font-medium text-[#E5D8C3] transition hover:text-[#C6A46A]"
            >
              {payments.length} Channels
            </button>
          </div>
          <div className="flex flex-1 flex-col justify-between space-y-3.5 p-5 text-xs">
            {payments.map((pm, idx) => {
              const barGradients = [
                'from-[#C6A46A] to-[#E2C68B]',
                'from-[#78846F] to-[#A1AE97]',
                'from-[#A97951] to-[#CCA077]',
                'from-[#7E5D40] to-[#B69470]',
              ];
              return (
                <div key={pm.payment_method} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-[#F0E6D5]">{pm.payment_method}</span>
                    <span className="font-semibold text-[#E5D8C3]">
                      {formatPkrCompact(pm.revenue, currency)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#1C1815]">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${barGradients[idx % barGradients.length]}`}
                      style={{ width: `${Math.min(100, pm.transaction_percentage * 2.2)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-[#B9AA96]">
                    <span>{pm.transactions.toLocaleString()} transactions</span>
                    <span className="text-[#C6A46A]">{pm.transaction_percentage.toFixed(2)}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Weekly & Category Snapshot */}
        <section className="card-luxury flex flex-col overflow-hidden rounded-[22px]">
          <div className="wood-header flex items-center justify-between px-5 py-3.5">
            <h2 className="font-display text-[19px] font-medium text-[#F0E6D5]">
              Weekly &amp; Categories
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('forecasting')}
              className="rounded-full border border-[#D2B991]/22 bg-[#1D1916]/85 px-3 py-0.5 text-[11px] font-medium text-[#C6A46A] transition hover:border-[#C6A46A]/50"
            >
              Details
            </button>
          </div>
          <div className="flex flex-1 flex-col justify-between gap-4 p-5 text-xs">
            {/* Weekday vs Weekend */}
            <div className="grid grid-cols-2 gap-3">
              {weekday && (
                <div className="rounded-xl border border-[#D2B991]/16 bg-[#24201C] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-[#B9AA96]">Weekday</p>
                  <p className="mt-1 text-base font-semibold text-[#F0E6D5]">
                    {formatPkrCompact(weekday.revenue, currency)}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#C6A46A]">
                    Avg {formatPkrExact(Math.round(weekday.average_daily_revenue), currency)}/d
                  </p>
                </div>
              )}
              {weekend && (
                <div className="rounded-xl border border-[#D2B991]/16 bg-[#24201C] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-[#B9AA96]">Weekend</p>
                  <p className="mt-1 text-base font-semibold text-[#F0E6D5]">
                    {formatPkrCompact(weekend.revenue, currency)}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#78846F]">
                    Avg {formatPkrExact(Math.round(weekend.average_daily_revenue), currency)}/d
                  </p>
                </div>
              )}
            </div>

            {/* Category Breakdown (/api/categories) */}
            <div className="space-y-2 border-t border-[#D2B991]/12 pt-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#B9AA96]">
                Category Mix
              </p>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.category}
                    type="button"
                    onClick={() => onNavigate('products')}
                    className="rounded-lg border border-[#D2B991]/14 bg-[#221E1A] px-3 py-2 text-left transition hover:border-[#C6A46A]/40"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-[#F0E6D5]">{cat.category}</span>
                      <span className="text-[10px] font-semibold text-[#C6A46A]">
                        {cat.revenue_percentage.toFixed(1)}%
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10px] text-[#B9AA96]">
                      {formatPkrCompact(cat.revenue, currency)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
