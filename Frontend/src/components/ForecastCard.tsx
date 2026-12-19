import React, { useMemo, useState } from 'react';
import {
  Area,
  ComposedChart,
  Line,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import {
  formatHour,
  formatPkrAxis,
  formatPkrCompact,
  formatPkrExact,
  formatShortHour,
} from '../utils/formatters';
import { EmptyDataState } from './StateFeedback';
import type { ForecastApiResponse, HourlySaleItem, WeekdayVsWeekendItem } from '../types';

interface ForecastCardProps {
  forecastData: ForecastApiResponse | null;
  forecastLoading: boolean;
  forecastError: string | null;
  onRetryForecast: () => void;
  hourlySales: HourlySaleItem[];
  peakHourItem: HourlySaleItem | null;
  weekdayVsWeekend: WeekdayVsWeekendItem[];
  currency: string;
  onOpenForecast: () => void;
  onOpenAnalytics: () => void;
}

interface CompactForecastPoint {
  date: string;
  shortLabel: string;
  actual: number | null;
  predicted: number;
  lower: number | null;
  upper: number | null;
  kind: 'holdout' | 'future';
}

interface ForecastChartTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: CompactForecastPoint }>;
  currency: string;
}

const CompactForecastTooltip: React.FC<ForecastChartTooltipProps> = ({
  active,
  payload,
  currency,
}) => {
  if (!active || !payload || !payload.length) return null;
  const pt = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#C6A46A]/35 bg-[#1D1A17]/95 px-3 py-2 text-[11px] shadow-2xl">
      <p className="font-display text-xs font-semibold text-[#F0E6D5]">
        {pt.date} ({pt.kind === 'future' ? 'Recursive Forecast' : 'Holdout 1-Day'})
      </p>
      <div className="mt-1 space-y-0.5">
        {pt.actual !== null && (
          <div className="flex justify-between gap-3">
            <span className="text-[#B9AA96]">Actual</span>
            <span className="font-medium text-[#F0E6D5]">
              {formatPkrExact(pt.actual, currency)}
            </span>
          </div>
        )}
        <div className="flex justify-between gap-3">
          <span className="text-[#B9AA96]">OLS Predicted</span>
          <span className="font-semibold text-[#C6A46A]">
            {formatPkrExact(pt.predicted, currency)}
          </span>
        </div>
        {pt.lower !== null && pt.upper !== null && (
          <div className="flex justify-between gap-3 text-[10px] text-[#8C7E6C]">
            <span>95% Band</span>
            <span>
              {formatPkrCompact(pt.lower, currency)} – {formatPkrCompact(pt.upper, currency)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

interface HourlyTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: HourlySaleItem }>;
  currency: string;
}

const HourlyTooltip: React.FC<HourlyTooltipProps> = ({ active, payload, currency }) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#C6A46A]/35 bg-[#1D1A17]/95 px-3 py-2 text-[11px] shadow-2xl">
      <p className="font-display text-xs font-semibold text-[#F0E6D5]">{formatHour(item.hour)}</p>
      <div className="mt-1 space-y-0.5">
        <div className="flex justify-between gap-3">
          <span className="text-[#B9AA96]">Revenue</span>
          <span className="font-semibold text-[#C6A46A]">
            {formatPkrExact(item.revenue, currency)}
          </span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-[#B9AA96]">Transactions</span>
          <span className="font-medium text-[#F0E6D5]">{item.transactions.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};

/**
 * Bottom-right luxury card preserving the walnut wood-grain header + two-column metric +
 * gold corner-bracketed viewport aesthetic, now connected to live GET /api/forecast
 * with a quick toggle to Hourly Sales.
 */
export const ForecastCard: React.FC<ForecastCardProps> = ({
  forecastData,
  forecastLoading,
  forecastError,
  onRetryForecast,
  hourlySales,
  peakHourItem,
  weekdayVsWeekend,
  currency,
  onOpenForecast,
  onOpenAnalytics,
}) => {
  const [viewMode, setViewMode] = useState<'forecast' | 'hourly'>('forecast');

  const weekday = weekdayVsWeekend.find((w) => w.day_type.toLowerCase() === 'weekday');
  const weekend = weekdayVsWeekend.find((w) => w.day_type.toLowerCase() === 'weekend');

  const combinedForecastSeries: CompactForecastPoint[] = useMemo(() => {
    if (!forecastData) return [];
    const recentHoldout = forecastData.rolling_one_day_ahead_evaluation.records
      .slice(-8)
      .map((rec) => ({
        date: rec.date,
        shortLabel: rec.date.slice(5),
        actual: rec.actual_revenue,
        predicted: rec.predicted_revenue,
        lower: null,
        upper: null,
        kind: 'holdout' as const,
      }));

    const futureSlice = forecastData.recursive_future_forecast.forecasts
      .slice(0, 7)
      .map((f) => ({
        date: f.date,
        shortLabel: f.date.slice(5),
        actual: null,
        predicted: f.predicted_revenue,
        lower: f.lower_bound_95,
        upper: f.upper_bound_95,
        kind: 'future' as const,
      }));

    return [...recentHoldout, ...futureSlice];
  }, [forecastData]);

  const holdoutMetrics = forecastData?.evaluation_metrics.test_20pct_untouched_holdout;
  const nextDayItem = forecastData?.recursive_future_forecast.forecasts[0];

  return (
    <section className="card-luxury flex flex-col overflow-hidden rounded-[22px]">
      {/* Signature Dark Walnut Wood-Grain Header Bar */}
      <div className="wood-header flex items-center justify-between gap-2 px-5 py-3.5">
        <button
          type="button"
          onClick={viewMode === 'forecast' ? onOpenForecast : onOpenAnalytics}
          className="font-display text-[20px] font-medium tracking-tight text-[#F0E6D5] transition hover:text-[#C6A46A]"
        >
          {viewMode === 'forecast' ? 'Sales Forecast' : 'Hourly Sales'}
        </button>

        <div className="flex items-center rounded-full border border-[#D2B991]/22 bg-[#1D1916]/85 p-0.5 text-[10px] font-medium">
          <button
            type="button"
            onClick={() => setViewMode('forecast')}
            className={`rounded-full px-2.5 py-0.5 transition ${
              viewMode === 'forecast'
                ? 'bg-[#393027] text-[#C6A46A]'
                : 'text-[#B9AA96] hover:text-[#F0E6D5]'
            }`}
          >
            OLS Forecast
          </button>
          <button
            type="button"
            onClick={() => setViewMode('hourly')}
            className={`rounded-full px-2.5 py-0.5 transition ${
              viewMode === 'hourly'
                ? 'bg-[#393027] text-[#C6A46A]'
                : 'text-[#B9AA96] hover:text-[#F0E6D5]'
            }`}
          >
            Hourly
          </button>
        </div>
      </div>

      {viewMode === 'forecast' ? (
        <div className="flex flex-1 flex-col justify-between p-5">
          {forecastLoading && !forecastData ? (
            <div className="flex flex-1 flex-col justify-between gap-4 animate-pulse">
              <div className="grid grid-cols-2 gap-4">
                <div className="h-12 rounded-lg bg-[#342C25]" />
                <div className="h-12 rounded-lg bg-[#342C25]" />
              </div>
              <div className="h-[155px] rounded-xl bg-[#24201C]" />
            </div>
          ) : forecastError && !forecastData ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2.5 py-6 text-center text-xs">
              <AlertTriangle className="h-5 w-5 text-[#A97951]" />
              <p className="font-medium text-[#F0E6D5]">Forecast endpoint unavailable</p>
              <p className="max-w-[240px] text-[11px] text-[#B9AA96]">{forecastError}</p>
              <button
                type="button"
                onClick={onRetryForecast}
                className="caramel-pill-btn mt-1 inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-[11px] font-medium text-[#F5ECDE]"
              >
                <RefreshCw className="h-3 w-3" /> Retry
              </button>
            </div>
          ) : forecastData && holdoutMetrics ? (
            <>
              {/* Two-Column Spec Metrics */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[11px] text-[#B9AA96]">Next-day predicted</p>
                  <p className="mt-0.5 text-[15px] font-semibold text-[#F0E6D5]">
                    {formatPkrCompact(
                      forecastData.recursive_future_forecast.next_day_predicted_revenue,
                      currency,
                    )}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#8C7E6C]">
                    {nextDayItem ? `${nextDayItem.date} · ${nextDayItem.day_of_week.slice(0, 3)}` : 'OLS Recursive'}
                  </p>
                  <div className="mt-2 h-[1px] w-full bg-gradient-to-r from-[#D2B991]/35 to-transparent" />
                </div>

                <div className="text-right">
                  <p className="text-[11px] text-[#B9AA96]">Holdout error (20%)</p>
                  <p className="mt-0.5 text-[15px] font-semibold text-[#C6A46A]">
                    {holdoutMetrics.mape_pct.toFixed(2)}% MAPE
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#8C7E6C]">
                    RMSE {formatPkrCompact(holdoutMetrics.rmse, currency)} · R²{' '}
                    {holdoutMetrics.r2.toFixed(3)}
                  </p>
                  <div className="mt-2 h-[1px] w-full bg-gradient-to-l from-[#D2B991]/35 to-transparent" />
                </div>
              </div>

              {/* Corner-Bracketed Compact Actual vs Predicted + Recursive Chart */}
              <div
                onClick={onOpenForecast}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onOpenForecast()}
                className="relative mt-4 cursor-pointer rounded-xl bg-[#221E1A]/75 px-3 pb-2 pt-3 transition hover:bg-[#26211D]"
              >
                <span className="pointer-events-none absolute left-1.5 top-1.5 h-3 w-3 rounded-tl-md border-l border-t border-[#C6A46A]/45" />
                <span className="pointer-events-none absolute right-1.5 top-1.5 h-3 w-3 rounded-tr-md border-r border-t border-[#C6A46A]/45" />
                <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-3 w-3 rounded-bl-md border-b border-l border-[#C6A46A]/45" />
                <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-3 w-3 rounded-br-md border-b border-r border-[#C6A46A]/45" />

                <div className="mb-1 flex items-center justify-between px-2 text-[10px] text-[#B9AA96]">
                  <span>Actual vs. OLS · Experimental</span>
                  <div className="flex items-center gap-2.5">
                    <span className="flex items-center gap-1">
                      <span className="h-1.5 w-2.5 rounded-full bg-[#F0E6D5]" />
                      Actual
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="h-1.5 w-2.5 rounded-full bg-[#C6A46A]" />
                      OLS
                    </span>
                  </div>
                </div>

                <div className="h-[134px] w-full">
                  {combinedForecastSeries.length === 0 ? (
                    <EmptyDataState title="No forecast series" />
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart
                        data={combinedForecastSeries}
                        margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="overviewForecastBand" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#C6A46A" stopOpacity={0.22} />
                            <stop offset="100%" stopColor="#C6A46A" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <XAxis
                          dataKey="shortLabel"
                          axisLine={false}
                          tickLine={false}
                          interval={2}
                          tick={{ fill: '#8C7E6C', fontSize: 9 }}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          domain={[150000, 220000]}
                          tick={{ fill: '#8C7E6C', fontSize: 9 }}
                          tickFormatter={formatPkrAxis}
                        />
                        <Tooltip content={<CompactForecastTooltip currency={currency} />} />
                        <Area
                          type="monotone"
                          dataKey="upper"
                          stroke="none"
                          fill="url(#overviewForecastBand)"
                          connectNulls={false}
                        />
                        <Line
                          type="monotone"
                          dataKey="actual"
                          stroke="#F0E6D5"
                          strokeWidth={1.8}
                          connectNulls={false}
                          dot={false}
                        />
                        <Line
                          type="monotone"
                          dataKey="predicted"
                          stroke="#C6A46A"
                          strokeWidth={2}
                          strokeDasharray="4 3"
                          dot={false}
                          activeDot={{ r: 4, fill: '#F0E6D5', stroke: '#C6A46A', strokeWidth: 2 }}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </>
          ) : (
            <EmptyDataState title="No forecast returned" />
          )}
        </div>
      ) : (
        <div className="flex flex-1 flex-col justify-between p-5">
          {/* Hourly Sales View */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[11px] text-[#B9AA96]">Peak hour revenue</p>
              <p className="mt-0.5 text-[15px] font-semibold text-[#F0E6D5]">
                {peakHourItem ? formatPkrCompact(peakHourItem.revenue, currency) : '—'}
              </p>
              <p className="mt-0.5 text-[10px] text-[#8C7E6C]">
                {peakHourItem
                  ? `${formatHour(peakHourItem.hour)} · ${peakHourItem.transactions.toLocaleString()} orders`
                  : '—'}
              </p>
              <div className="mt-2 h-[1px] w-full bg-gradient-to-r from-[#D2B991]/35 to-transparent" />
            </div>

            <div className="text-right">
              <p className="text-[11px] text-[#B9AA96]">Weekday avg / day</p>
              <p className="mt-0.5 text-[15px] font-semibold text-[#C6A46A]">
                {weekday ? formatPkrCompact(weekday.average_daily_revenue, currency) : '—'}
              </p>
              <p className="mt-0.5 text-[10px] text-[#8C7E6C]">
                {weekend
                  ? `Wknd: ${formatPkrCompact(weekend.average_daily_revenue, currency)}/d`
                  : '—'}
              </p>
              <div className="mt-2 h-[1px] w-full bg-gradient-to-l from-[#D2B991]/35 to-transparent" />
            </div>
          </div>

          <div
            onClick={onOpenAnalytics}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onOpenAnalytics()}
            className="relative mt-4 cursor-pointer rounded-xl bg-[#221E1A]/75 px-3 pb-2 pt-3 transition hover:bg-[#26211D]"
          >
            <span className="pointer-events-none absolute left-1.5 top-1.5 h-3 w-3 rounded-tl-md border-l border-t border-[#C6A46A]/45" />
            <span className="pointer-events-none absolute right-1.5 top-1.5 h-3 w-3 rounded-tr-md border-r border-t border-[#C6A46A]/45" />
            <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-3 w-3 rounded-bl-md border-b border-l border-[#C6A46A]/45" />
            <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-3 w-3 rounded-br-md border-b border-r border-[#C6A46A]/45" />

            <div className="mb-1 flex items-center justify-between px-2 text-[10px] text-[#B9AA96]">
              <span>Operating Hours (7 AM – 10 PM)</span>
              {peakHourItem && (
                <span className="flex items-center gap-1 text-[#C6A46A]">
                  <span className="h-2 w-2 rounded-full bg-[#C6A46A]" />
                  Peak {formatShortHour(peakHourItem.hour)}
                </span>
              )}
            </div>

            <div className="h-[134px] w-full">
              {hourlySales.length === 0 ? (
                <EmptyDataState title="No hourly records" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={hourlySales}
                    margin={{ top: 10, right: 8, left: -24, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="hourlyGoldFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#C6A46A" stopOpacity={0.34} />
                        <stop offset="100%" stopColor="#C6A46A" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="hour"
                      axisLine={false}
                      tickLine={false}
                      interval={2}
                      tick={{ fill: '#8C7E6C', fontSize: 10 }}
                      tickFormatter={(h: number) => formatShortHour(h)}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#8C7E6C', fontSize: 9 }}
                      tickFormatter={formatPkrAxis}
                    />
                    <Tooltip content={<HourlyTooltip currency={currency} />} />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      fill="url(#hourlyGoldFill)"
                      stroke="#C6A46A"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, fill: '#F0E6D5', stroke: '#C6A46A', strokeWidth: 2 }}
                    />
                    {peakHourItem && (
                      <ReferenceDot
                        x={peakHourItem.hour}
                        y={peakHourItem.revenue}
                        r={5}
                        fill="#F0E6D5"
                        stroke="#C6A46A"
                        strokeWidth={2.5}
                      />
                    )}
                  </ComposedChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
