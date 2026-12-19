import React from 'react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  CalendarDays,
  CreditCard,
  Info,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { EmptyDataState } from '../components/StateFeedback';
import { FORECAST_MAX_HORIZON, FORECAST_MIN_HORIZON } from '../services/api';
import { formatPkrAxis, formatPkrCompact, formatPkrExact } from '../utils/formatters';
import type {
  DailyWeekdayPerformanceItem,
  ForecastApiResponse,
  PaymentsResponse,
  RecursiveForecastItem,
  RollingHoldoutRecord,
  WeeklySalesResponse,
} from '../types';

interface ForecastPageProps {
  forecastData: ForecastApiResponse | null;
  forecastHorizon: number;
  onHorizonChange: (horizon: number) => void;
  forecastLoading: boolean;
  forecastError: string | null;
  onRetryForecast: () => void;
  weeklySales: WeeklySalesResponse;
  payments: PaymentsResponse;
}

const HORIZON_PRESETS = [1, 7, 14, 30] as const;

const RecursiveTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ payload: RecursiveForecastItem }>;
  currency: string;
}> = ({ active, payload, currency }) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#C6A46A]/35 bg-[#1D1A17]/95 px-3.5 py-2.5 text-xs shadow-2xl">
      <p className="font-display text-sm font-semibold text-[#F0E6D5]">
        {item.date} ({item.day_of_week})
      </p>
      <p className="text-[10px] text-[#8C7E6C]">Step +{item.step} · Recursive Multi-Day Forecast</p>
      <div className="mt-1.5 space-y-1 text-[11px]">
        <div className="flex justify-between gap-4">
          <span className="text-[#B9AA96]">Predicted Revenue</span>
          <span className="font-semibold text-[#C6A46A]">
            {formatPkrExact(item.predicted_revenue, currency, 2)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#B9AA96]">95% Lower Bound</span>
          <span className="text-[#F0E6D5]">{formatPkrExact(item.lower_bound_95, currency)}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#B9AA96]">95% Upper Bound</span>
          <span className="text-[#F0E6D5]">{formatPkrExact(item.upper_bound_95, currency)}</span>
        </div>
      </div>
    </div>
  );
};

const HoldoutTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ payload: RollingHoldoutRecord }>;
  currency: string;
}> = ({ active, payload, currency }) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#C6A46A]/35 bg-[#1D1A17]/95 px-3.5 py-2.5 text-xs shadow-2xl">
      <p className="font-display text-sm font-semibold text-[#F0E6D5]">
        {item.date} ({item.day_of_week})
      </p>
      <div className="mt-1.5 space-y-1 text-[11px]">
        <div className="flex justify-between gap-4">
          <span className="text-[#B9AA96]">Actual Revenue</span>
          <span className="font-medium text-[#F0E6D5]">
            {formatPkrExact(item.actual_revenue, currency)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#B9AA96]">OLS Predicted</span>
          <span className="font-semibold text-[#C6A46A]">
            {formatPkrExact(item.predicted_revenue, currency)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#B9AA96]">Naive Prev-Day</span>
          <span className="text-[#9BB08D]">
            {formatPkrExact(item.naive_previous_day_revenue, currency)}
          </span>
        </div>
        <div className="flex justify-between gap-4 border-t border-[#D2B991]/12 pt-1">
          <span className="text-[#8C7E6C]">Residual (Actual - Pred)</span>
          <span className="text-[#E5D8C3]">
            {item.residual >= 0 ? '+' : ''}
            {formatPkrExact(item.residual, currency)}
          </span>
        </div>
      </div>
    </div>
  );
};

const DayTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ payload: DailyWeekdayPerformanceItem }>;
  currency: string;
}> = ({ active, payload, currency }) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#C6A46A]/35 bg-[#1D1A17]/95 px-3.5 py-2.5 text-xs shadow-2xl">
      <p className="font-display text-sm font-semibold text-[#F0E6D5]">{item.day}</p>
      <div className="mt-1 space-y-0.5 text-[11px]">
        <div className="flex justify-between gap-4">
          <span className="text-[#B9AA96]">Total Revenue</span>
          <span className="font-semibold text-[#C6A46A]">
            {formatPkrExact(item.revenue, currency)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#B9AA96]">Avg Daily</span>
          <span className="font-medium text-[#F0E6D5]">
            {formatPkrExact(item.average_daily_revenue, currency, 2)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#B9AA96]">Transactions</span>
          <span className="font-medium text-[#F0E6D5]">{item.transactions.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};

export const ForecastPage: React.FC<ForecastPageProps> = ({
  forecastData,
  forecastHorizon,
  onHorizonChange,
  forecastLoading,
  forecastError,
  onRetryForecast,
  weeklySales,
  payments,
}) => {
  const currency = forecastData?.currency || weeklySales.currency || payments.currency || 'PKR';
  const dayColors = ['#78846F', '#E2D4BE', '#C6A46A', '#A97951', '#8C6E49', '#6B3424', '#B99A64'];
  const paymentColors = ['#C6A46A', '#78846F', '#A97951', '#E2D4BE'];

  const holdoutMetrics = forecastData?.evaluation_metrics.test_20pct_untouched_holdout;
  const trainMetrics = forecastData?.evaluation_metrics.training_80pct_dev;
  const cvMetrics = forecastData?.evaluation_metrics.validation_5fold_expanding_cv;
  const naiveMetrics = forecastData?.evaluation_metrics.naive_previous_day_baseline_holdout;
  const meanMetrics = forecastData?.evaluation_metrics.historical_mean_baseline_holdout;
  const residualDiag = forecastData?.evaluation_metrics.residual_diagnostics_holdout;
  const assessment = forecastData?.generalization_assessment;
  const futureList = forecastData?.recursive_future_forecast.forecasts ?? [];
  const holdoutRecords = forecastData?.rolling_one_day_ahead_evaluation.records ?? [];

  // Recharts stacked area helper: base = lower_bound_95, bandHeight = upper - lower
  const recursiveChartData = futureList.map((f) => ({
    ...f,
    shortDate: f.date.slice(5),
    bandBase: f.lower_bound_95,
    bandSpan: Math.max(0, f.upper_bound_95 - f.lower_bound_95),
  }));

  const formatReadinessLabel = (status: string) =>
    status
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

  return (
    <div className="space-y-6">
      {/* Header + Interactive Horizon Selector (1 to 30 Days) */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A46A]">
            OLS Linear Regression · Synthetic Data Experiment
          </p>
          <h1 className="font-display text-3xl font-medium text-[#F0E6D5]">
            Revenue Forecasting &amp; Weekly Analytics
          </h1>
          <p className="mt-1 text-xs text-[#B9AA96]">
            Live forecasts from <code className="text-[#C6A46A]">GET /api/forecast</code> with
            rolling 1-day-ahead holdout evaluation and recursive multi-day horizons (1–30 days).
          </p>
        </div>

        {/* Forecast Horizon Controls (1–30 days) */}
        <div className="card-luxury flex flex-wrap items-center gap-3 rounded-2xl px-4 py-2.5 text-xs">
          <span className="text-[11px] font-medium text-[#B9AA96]">Horizon:</span>
          <div className="flex items-center gap-1 rounded-lg border border-[#D2B991]/18 bg-[#1E1A17] p-0.5">
            {HORIZON_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onHorizonChange(preset)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                  forecastHorizon === preset
                    ? 'bg-[#393027] text-[#C6A46A]'
                    : 'text-[#B9AA96] hover:text-[#F0E6D5]'
                }`}
              >
                {preset}D
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="range"
              aria-label="Forecast horizon days"
              min={FORECAST_MIN_HORIZON}
              max={FORECAST_MAX_HORIZON}
              value={forecastHorizon}
              onChange={(e) => onHorizonChange(Number(e.target.value))}
              className="h-1.5 w-24 cursor-pointer accent-[#C6A46A]"
            />
            <input
              type="number"
              aria-label="Exact horizon days"
              min={FORECAST_MIN_HORIZON}
              max={FORECAST_MAX_HORIZON}
              value={forecastHorizon}
              onChange={(e) => {
                const parsed = parseInt(e.target.value, 10);
                if (!Number.isNaN(parsed)) onHorizonChange(parsed);
              }}
              className="w-12 rounded-md border border-[#D2B991]/22 bg-[#1E1A17] px-2 py-1 text-center text-xs font-semibold text-[#F0E6D5] focus:border-[#C6A46A] focus:outline-none"
            />
            <span className="text-[11px] text-[#8C7E6C]">days</span>
          </div>
        </div>
      </div>

      {/* Forecast Loading / Error / Content States */}
      {forecastLoading && !forecastData ? (
        <div className="space-y-4 animate-pulse">
          <div className="card-luxury h-24 rounded-2xl" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card-luxury h-24 rounded-2xl" />
            ))}
          </div>
          <div className="card-luxury h-[320px] rounded-[22px]" />
        </div>
      ) : forecastError && !forecastData ? (
        <div className="card-luxury overflow-hidden rounded-[22px]">
          <div className="wood-header flex items-center gap-2 px-5 py-3.5">
            <AlertTriangle className="h-4 w-4 text-[#C6A46A]" />
            <h2 className="font-display text-lg font-medium text-[#F0E6D5]">
              Unable to Load Forecast Endpoint
            </h2>
          </div>
          <div className="space-y-3 p-5 text-xs">
            <p className="text-[#B9AA96]">{forecastError}</p>
            <button
              type="button"
              onClick={onRetryForecast}
              className="caramel-pill-btn inline-flex items-center gap-2 rounded-lg px-4 py-1.5 text-xs font-medium text-[#F5ECDE]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry /api/forecast
            </button>
          </div>
        </div>
      ) : forecastData && holdoutMetrics && assessment ? (
        <>
          {/* Inline refresh indicator or error banner when updating horizon */}
          {forecastError && (
            <div className="flex items-center justify-between rounded-xl border border-[#A97951]/40 bg-[#2C221B] px-4 py-2.5 text-xs text-[#E8C9A5]">
              <span>Forecast update error: {forecastError}</span>
              <button
                type="button"
                onClick={onRetryForecast}
                className="font-semibold text-[#C6A46A] underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* Honest Model Status & Synthetic-Data Limitations Banner */}
          <section className="card-luxury rounded-2xl border-[#C6A46A]/30 p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#C6A46A]/35 bg-[#393027] text-[#C6A46A]">
                  <Info className="h-4 w-4" />
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-base font-semibold text-[#F0E6D5]">
                      {forecastData.model_info.model_name}
                    </span>
                    <span className="rounded-full border border-[#A97951]/50 bg-[#A97951]/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#E8C9A5]">
                      {formatReadinessLabel(assessment.readiness_status)}
                    </span>
                    <span className="rounded-full border border-[#D2B991]/20 bg-[#211D1A] px-2.5 py-0.5 text-[10px] text-[#B9AA96]">
                      {assessment.ready_for_real_world_production
                        ? 'Production Ready'
                        : 'Not for Real-World Forecasting'}
                    </span>
                  </div>
                  <p className="leading-relaxed text-[#B9AA96]">
                    {forecastData.synthetic_disclaimer}
                  </p>
                  <p className="leading-relaxed text-[#9C8D7B]">
                    {assessment.underfitting_and_signal_summary}
                  </p>
                </div>
              </div>

              {forecastLoading && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#24201C] px-3 py-1 text-[11px] text-[#C6A46A]">
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  Updating {forecastHorizon}D…
                </span>
              )}
            </div>
          </section>

          {/* 4 Live Holdout Evaluation Metric Cards (MAE, RMSE, R², MAPE) */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="card-luxury rounded-2xl p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#B9AA96]">Holdout MAE</p>
              <p className="mt-1.5 font-display text-2xl font-semibold text-[#F0E6D5]">
                {formatPkrExact(Math.round(holdoutMetrics.mae), currency)}
              </p>
              <p className="mt-1 text-[10px] text-[#8C7E6C]">
                vs. Naive {formatPkrExact(Math.round(naiveMetrics?.mae ?? 0), currency)}
              </p>
            </div>

            <div className="card-luxury rounded-2xl p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#B9AA96]">Holdout RMSE</p>
              <p className="mt-1.5 font-display text-2xl font-semibold text-[#C6A46A]">
                {formatPkrExact(Math.round(holdoutMetrics.rmse), currency)}
              </p>
              <p className="mt-1 text-[10px] text-[#9BB08D]">
                {assessment.rmse_improvement_vs_naive_pct >= 0 ? '+' : ''}
                {assessment.rmse_improvement_vs_naive_pct.toFixed(2)}% better than Naive Prev-Day
              </p>
            </div>

            <div className="card-luxury rounded-2xl p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#B9AA96]">Holdout R²</p>
              <p className="mt-1.5 font-display text-2xl font-semibold text-[#E5C9A8]">
                {holdoutMetrics.r2.toFixed(4)}
              </p>
              <p className="mt-1 text-[10px] text-[#8C7E6C]">
                Hist. Mean R²: {meanMetrics?.r2.toFixed(4)} (synthetic noise)
              </p>
            </div>

            <div className="card-luxury rounded-2xl p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#B9AA96]">Holdout MAPE</p>
              <p className="mt-1.5 font-display text-2xl font-semibold text-[#F0E6D5]">
                {holdoutMetrics.mape_pct.toFixed(2)}%
              </p>
              <p className="mt-1 text-[10px] text-[#8C7E6C]">
                {residualDiag
                  ? `${residualDiag.pct_within_10pct_error.toFixed(1)}% of days within ±10%`
                  : 'Untouched 20% holdout'}
              </p>
            </div>
          </div>

          {/* Recursive Multi-Day Future Forecast Chart + Daily Table (1–30 days) */}
          <section className="card-luxury overflow-hidden rounded-[22px]">
            <div className="wood-header flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#C6A46A]" />
                <h2 className="font-display text-lg font-medium text-[#F0E6D5]">
                  Recursive {forecastData.recursive_future_forecast.horizon_days}-Day Future
                  Revenue Forecast ({currency})
                </h2>
              </div>
              <span className="rounded-full border border-[#D2B991]/20 bg-[#1D1916]/85 px-3 py-0.5 text-[11px] text-[#C6A46A]">
                Origin: {forecastData.recursive_future_forecast.forecast_origin_date} · ±95% CI
              </span>
            </div>

            <div className="p-5">
              {recursiveChartData.length === 0 ? (
                <EmptyDataState title="No future forecast values returned" />
              ) : (
                <>
                  <p className="mb-3 text-[11px] text-[#B9AA96]">
                    {forecastData.recursive_future_forecast.method}
                  </p>
                  <div className="h-[270px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart
                        data={recursiveChartData}
                        margin={{ top: 12, right: 16, left: -6, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="rgba(210,185,145,0.08)"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="shortDate"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#B9AA96', fontSize: 10 }}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          domain={[145000, 225000]}
                          tick={{ fill: '#8C7E6C', fontSize: 10 }}
                          tickFormatter={formatPkrAxis}
                        />
                        <Tooltip content={<RecursiveTooltip currency={currency} />} />
                        {/* Shaded 95% Uncertainty Interval (stacked transparent base + span) */}
                        <Area
                          type="monotone"
                          dataKey="bandBase"
                          stackId="ci"
                          stroke="none"
                          fill="transparent"
                          isAnimationActive={false}
                        />
                        <Area
                          type="monotone"
                          dataKey="bandSpan"
                          stackId="ci"
                          stroke="none"
                          fill="#C6A46A"
                          fillOpacity={0.18}
                          name="95% Uncertainty Band"
                        />
                        <Line
                          type="monotone"
                          dataKey="predicted_revenue"
                          name="Predicted Revenue"
                          stroke="#C6A46A"
                          strokeWidth={2.5}
                          dot={{ r: futureList.length <= 14 ? 3.5 : 2, fill: '#F0E6D5', stroke: '#C6A46A', strokeWidth: 1.5 }}
                          activeDot={{ r: 5, fill: '#F0E6D5', stroke: '#C6A46A', strokeWidth: 2 }}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Predicted Daily Revenue Table */}
                  <div className="mt-5 max-h-[260px] overflow-y-auto border-t border-[#D2B991]/12 pt-3">
                    <table className="w-full text-left text-xs">
                      <thead className="sticky top-0 bg-[#26211D] text-[10px] uppercase tracking-wider text-[#B9AA96]">
                        <tr>
                          <th className="py-2 pr-3">Step</th>
                          <th className="px-3 py-2">Forecast Date</th>
                          <th className="px-3 py-2">Day</th>
                          <th className="px-3 py-2 text-right">Predicted Revenue</th>
                          <th className="px-3 py-2 text-right">95% Lower</th>
                          <th className="py-2 pl-3 text-right">95% Upper</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#D2B991]/10">
                        {futureList.map((row) => (
                          <tr key={row.date} className="hover:bg-[#322B25]/45">
                            <td className="py-2 pr-3 text-[#8C7E6C]">+{row.step}d</td>
                            <td className="px-3 py-2 font-mono text-[11px] text-[#F0E6D5]">
                              {row.date}
                            </td>
                            <td className="px-3 py-2 text-[#B9AA96]">{row.day_of_week}</td>
                            <td className="px-3 py-2 text-right font-semibold text-[#C6A46A]">
                              {formatPkrExact(row.predicted_revenue, currency, 2)}
                            </td>
                            <td className="px-3 py-2 text-right text-[#B9AA96]">
                              {formatPkrExact(row.lower_bound_95, currency)}
                            </td>
                            <td className="py-2 pl-3 text-right text-[#B9AA96]">
                              {formatPkrExact(row.upper_bound_95, currency)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </section>

          {/* Rolling 1-Day-Ahead Holdout Actual vs Predicted Chart + Benchmarks */}
          <section className="card-luxury overflow-hidden rounded-[22px]">
            <div className="wood-header flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
              <h2 className="font-display text-lg font-medium text-[#F0E6D5]">
                Rolling 1-Day-Ahead Holdout Evaluation (Actual vs. OLS Predicted)
              </h2>
              <span className="rounded-full border border-[#D2B991]/20 bg-[#1D1916]/80 px-3 py-0.5 text-[11px] text-[#E5D8C3]">
                {forecastData.model_info.split_info.holdout_start} →{' '}
                {forecastData.model_info.split_info.holdout_end} ({holdoutRecords.length} days)
              </span>
            </div>

            <div className="space-y-5 p-5">
              {holdoutRecords.length === 0 ? (
                <EmptyDataState title="No holdout evaluation records available" />
              ) : (
                <div className="h-[270px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={holdoutRecords}
                      margin={{ top: 10, right: 16, left: -6, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(210,185,145,0.08)"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="date"
                        axisLine={false}
                        tickLine={false}
                        interval={9}
                        tick={{ fill: '#B9AA96', fontSize: 10 }}
                        tickFormatter={(d: string) => d.slice(5)}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        domain={[150000, 220000]}
                        tick={{ fill: '#8C7E6C', fontSize: 10 }}
                        tickFormatter={formatPkrAxis}
                      />
                      <Tooltip content={<HoldoutTooltip currency={currency} />} />
                      <Line
                        type="monotone"
                        dataKey="actual_revenue"
                        name="Actual Revenue"
                        stroke="#F0E6D5"
                        strokeWidth={1.8}
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="predicted_revenue"
                        name="OLS Predicted"
                        stroke="#C6A46A"
                        strokeWidth={2.3}
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="naive_previous_day_revenue"
                        name="Naive Previous-Day"
                        stroke="#78846F"
                        strokeWidth={1.2}
                        strokeDasharray="3 3"
                        dot={false}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Train / CV / Holdout / Baselines Comparison Table */}
              <div className="overflow-x-auto border-t border-[#D2B991]/12 pt-4">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#B9AA96]">
                  Generalization &amp; Baseline Comparison (Algorithm:{' '}
                  {forecastData.model_info.algorithm})
                </p>
                <table className="w-full text-left text-xs">
                  <thead className="text-[10px] uppercase tracking-wider text-[#B9AA96]">
                    <tr>
                      <th className="py-2 pr-4">Evaluation Split / Baseline</th>
                      <th className="px-4 py-2 text-right">MAE ({currency})</th>
                      <th className="px-4 py-2 text-right">RMSE ({currency})</th>
                      <th className="px-4 py-2 text-right">R²</th>
                      <th className="py-2 pl-4 text-right">MAPE</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D2B991]/10">
                    {[
                      { label: 'Selected OLS — 80% Dev Train', m: trainMetrics, highlight: false },
                      { label: 'Selected OLS — 5-Fold Expanding CV Val', m: cvMetrics, highlight: false },
                      { label: 'Selected OLS — 20% Untouched Holdout', m: holdoutMetrics, highlight: true },
                      { label: 'Naive Previous-Day Baseline (Holdout)', m: naiveMetrics, highlight: false },
                      { label: 'Historical Training Mean Baseline (Holdout)', m: meanMetrics, highlight: false },
                    ].map(
                      (row) =>
                        row.m && (
                          <tr
                            key={row.label}
                            className={row.highlight ? 'bg-[#342C25]/70' : 'hover:bg-[#322B25]/40'}
                          >
                            <td
                              className={`py-2.5 pr-4 ${
                                row.highlight ? 'font-semibold text-[#C6A46A]' : 'text-[#F0E6D5]'
                              }`}
                            >
                              {row.label}
                            </td>
                            <td className="px-4 py-2.5 text-right text-[#F0E6D5]">
                              {row.m.mae.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                            </td>
                            <td className="px-4 py-2.5 text-right font-medium text-[#C6A46A]">
                              {row.m.rmse.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                            </td>
                            <td className="px-4 py-2.5 text-right text-[#E5D8C3]">
                              {row.m.r2.toFixed(4)}
                            </td>
                            <td className="py-2.5 pl-4 text-right text-[#B9AA96]">
                              {row.m.mape_pct.toFixed(2)}%
                            </td>
                          </tr>
                        ),
                    )}
                  </tbody>
                </table>
              </div>

              {/* Model Metadata & Features Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D2B991]/14 bg-[#221E1A] px-4 py-2.5 text-[11px] text-[#B9AA96]">
                <span>
                  <strong className="text-[#F0E6D5]">Features:</strong>{' '}
                  {forecastData.model_info.features.join(', ')}
                </span>
                <span>
                  <strong className="text-[#F0E6D5]">Overfitting Diagnosis:</strong>{' '}
                  {assessment.overfitting_summary}
                </span>
              </div>
            </div>
          </section>
        </>
      ) : (
        <EmptyDataState title="No forecast data available" />
      )}

      {/* ==================== PRESERVED WEEKLY & PAYMENT ANALYTICS ==================== */}
      <div className="border-t border-[#D2B991]/14 pt-6">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A46A]">
          Cadence &amp; Tender Mix
        </p>
        <h2 className="font-display text-2xl font-medium text-[#F0E6D5]">
          Weekly &amp; Payment Analytics
        </h2>
      </div>

      {/* Weekday vs Weekend Summary Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {weeklySales.weekday_vs_weekend.map((bucket) => {
          const isWeekday = bucket.day_type.toLowerCase() === 'weekday';
          return (
            <section
              key={bucket.day_type}
              className="card-luxury overflow-hidden rounded-[22px]"
            >
              <div className="wood-header flex items-center justify-between px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[#C6A46A]" />
                  <h3 className="font-display text-lg font-medium text-[#F0E6D5]">
                    {bucket.day_type} Performance
                  </h3>
                </div>
                <span className="rounded-full border border-[#D2B991]/20 bg-[#1D1916]/85 px-3 py-0.5 text-[11px] text-[#B9AA96]">
                  {bucket.number_of_days} days
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4 p-5 text-xs">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#8C7E6C]">
                    Total Revenue
                  </p>
                  <p className="mt-1 font-display text-xl font-semibold text-[#F0E6D5]">
                    {formatPkrCompact(bucket.revenue, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#8C7E6C]">
                    Avg Daily Rev
                  </p>
                  <p
                    className={`mt-1 font-display text-xl font-semibold ${
                      isWeekday ? 'text-[#C6A46A]' : 'text-[#78846F]'
                    }`}
                  >
                    {formatPkrCompact(bucket.average_daily_revenue, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#8C7E6C]">
                    Transactions
                  </p>
                  <p className="mt-1 font-display text-xl font-semibold text-[#F0E6D5]">
                    {bucket.transactions.toLocaleString()}
                  </p>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Day-of-Week Breakdown */}
      <section className="card-luxury overflow-hidden rounded-[22px]">
        <div className="wood-header flex items-center justify-between px-5 py-3.5">
          <h3 className="font-display text-lg font-medium text-[#F0E6D5]">
            Day-of-Week Revenue Breakdown (Monday – Sunday)
          </h3>
          <span className="rounded-full border border-[#D2B991]/20 bg-[#1D1916]/80 px-3 py-0.5 text-[11px] text-[#C6A46A]">
            {weeklySales.daily_weekday_performance.length} Days
          </span>
        </div>
        <div className="p-5">
          {weeklySales.daily_weekday_performance.length === 0 ? (
            <EmptyDataState title="No weekly data available" />
          ) : (
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={weeklySales.daily_weekday_performance}
                  margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(210,185,145,0.08)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#B9AA96', fontSize: 11 }}
                    tickFormatter={(d: string) => d.slice(0, 3)}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#8C7E6C', fontSize: 10 }}
                    domain={[9000000, 'dataMax + 150000']}
                    tickFormatter={formatPkrAxis}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(210,185,145,0.06)' }}
                    content={<DayTooltip currency={currency} />}
                  />
                  <Bar dataKey="revenue" radius={[7, 7, 0, 0]} maxBarSize={58}>
                    {weeklySales.daily_weekday_performance.map((entry, idx) => (
                      <Cell key={entry.day} fill={dayColors[idx % dayColors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Payment Analytics */}
      <section className="card-luxury overflow-hidden rounded-[22px]">
        <div className="wood-header flex items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-[#C6A46A]" />
            <h3 className="font-display text-lg font-medium text-[#F0E6D5]">
              Payment Method Analytics
            </h3>
          </div>
          <span className="rounded-full border border-[#D2B991]/20 bg-[#1D1916]/80 px-3 py-0.5 text-[11px] text-[#E5D8C3]">
            Cash · Card · JazzCash · Easypaisa
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-7">
            {payments.payment_methods.map((pm, idx) => (
              <div
                key={pm.payment_method}
                className="rounded-2xl border border-[#D2B991]/16 bg-[#24201C] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-lg font-medium text-[#F0E6D5]">
                    {pm.payment_method}
                  </span>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-[#1B1917]"
                    style={{ backgroundColor: paymentColors[idx % paymentColors.length] }}
                  >
                    {pm.transaction_percentage.toFixed(2)}%
                  </span>
                </div>
                <p className="mt-2 text-lg font-semibold text-[#C6A46A]">
                  {formatPkrCompact(pm.revenue, currency)}
                </p>
                <p className="mt-0.5 text-[11px] text-[#B9AA96]">
                  {formatPkrExact(pm.revenue, currency)} · {pm.transactions.toLocaleString()} orders
                </p>
              </div>
            ))}
          </div>

          <div className="h-[240px] lg:col-span-5">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={payments.payment_methods}
                margin={{ top: 10, right: 10, left: -12, bottom: 0 }}
              >
                <XAxis
                  dataKey="payment_method"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#B9AA96', fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8C7E6C', fontSize: 10 }}
                  tickFormatter={formatPkrAxis}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(210,185,145,0.06)' }}
                  formatter={(value: number) => [formatPkrExact(value, currency), 'Revenue']}
                  contentStyle={{
                    backgroundColor: '#1D1A17',
                    borderColor: 'rgba(198,164,106,0.35)',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="revenue" radius={[7, 7, 0, 0]} maxBarSize={56}>
                  {payments.payment_methods.map((pm, idx) => (
                    <Cell key={pm.payment_method} fill={paymentColors[idx % paymentColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
};
