import React from 'react';
import {
  Area,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ForecastPoint, ForecastSummary } from '../types';

interface ForecastCardProps {
  forecast: ForecastSummary;
  onOpenForecast: () => void;
}

interface ForecastTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ForecastPoint }>;
}

const ForecastTooltip: React.FC<ForecastTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#C6A46A]/35 bg-[#1D1A17]/95 px-3 py-2 text-[11px] shadow-2xl">
      <p className="font-display text-xs font-semibold text-[#F0E6D5]">{point.label}</p>
      <div className="mt-1 space-y-0.5">
        {point.actual !== null && (
          <div className="flex justify-between gap-3">
            <span className="text-[#B9AA96]">Actual</span>
            <span className="font-medium text-[#F0E6D5]">${point.actual.toLocaleString()}</span>
          </div>
        )}
        <div className="flex justify-between gap-3">
          <span className="text-[#B9AA96]">Predicted</span>
          <span className="font-semibold text-[#C6A46A]">${point.predicted.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};

export const ForecastCard: React.FC<ForecastCardProps> = ({ forecast, onOpenForecast }) => {
  return (
    <section className="card-luxury flex flex-col overflow-hidden rounded-[22px]">
      {/* Signature Dark Walnut Wood-Grain Header Bar (matches 'Profile optimizer') */}
      <div className="wood-header flex items-center justify-between px-5 py-3.5">
        <h2 className="font-display text-[20px] font-medium tracking-tight text-[#F0E6D5]">
          Sales Forecast
        </h2>
        <button
          type="button"
          onClick={onOpenForecast}
          className="rounded-full border border-[#D2B991]/22 bg-[#1D1916]/85 px-3 py-1 text-[11px] font-medium text-[#E5D8C3] transition hover:border-[#C6A46A]/50 hover:text-[#C6A46A]"
        >
          {forecast.modelName}
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        {/* Two-Column Spec Metrics matching 'Rotation speed / Drift coefficient' layout */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-[11px] text-[#B9AA96]">Predicted next-day</p>
            <p className="mt-0.5 text-[15px] font-semibold text-[#F0E6D5]">
              ${forecast.predictedNextDay.toLocaleString()}
            </p>
            <p className="mt-0.5 text-[10px] text-[#8C7E6C]">
              Prev wk: ${(forecast.previousWeekRevenue / 1000).toFixed(1)}k
            </p>
            <div className="mt-2 h-[1px] w-full bg-gradient-to-r from-[#D2B991]/35 to-transparent" />
          </div>

          <div className="text-right">
            <p className="text-[11px] text-[#B9AA96]">Prediction error</p>
            <p className="mt-0.5 text-[15px] font-semibold text-[#C6A46A]">
              {forecast.predictionErrorMape.toFixed(1)}% MAPE
            </p>
            <p className="mt-0.5 text-[10px] text-[#8C7E6C]">
              RMSE ${forecast.rmse.toFixed(0)} · {forecast.confidencePct}%
            </p>
            <div className="mt-2 h-[1px] w-full bg-gradient-to-l from-[#D2B991]/35 to-transparent" />
          </div>
        </div>

        {/* Corner-Bracketed Compact Actual vs Predicted Chart (matching Profile Optimizer viewport frame) */}
        <div
          onClick={onOpenForecast}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onOpenForecast()}
          className="relative mt-4 cursor-pointer rounded-xl bg-[#221E1A]/75 px-3 pb-2 pt-3 transition hover:bg-[#26211D]"
        >
          {/* Four Subtle Corner Brackets matching AURA ROAST Profile Optimizer */}
          <span className="pointer-events-none absolute left-1.5 top-1.5 h-3 w-3 rounded-tl-md border-l border-t border-[#C6A46A]/45" />
          <span className="pointer-events-none absolute right-1.5 top-1.5 h-3 w-3 rounded-tr-md border-r border-t border-[#C6A46A]/45" />
          <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-3 w-3 rounded-bl-md border-b border-l border-[#C6A46A]/45" />
          <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-3 w-3 rounded-br-md border-b border-r border-[#C6A46A]/45" />

          {/* Tiny Legend */}
          <div className="mb-1 flex items-center justify-between px-2 text-[10px] text-[#B9AA96]">
            <span>Actual vs Predicted</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-3 rounded-full bg-[#F0E6D5]" />
                Actual
              </span>
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-3 rounded-full bg-[#C6A46A]" />
                Forecast
              </span>
            </div>
          </div>

          <div className="h-[134px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={forecast.series} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="forecastGoldFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C6A46A" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#C6A46A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8C7E6C', fontSize: 10 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8C7E6C', fontSize: 9 }}
                  domain={['dataMin - 400', 'dataMax + 300']}
                  tickFormatter={(v: number) => `$${(v / 1000).toFixed(1)}k`}
                />
                <Tooltip content={<ForecastTooltip />} />
                <Area
                  type="monotone"
                  dataKey="predicted"
                  fill="url(#forecastGoldFill)"
                  stroke="#C6A46A"
                  strokeWidth={2}
                  strokeDasharray="4 3"
                  dot={{ r: 2.5, fill: '#C6A46A', strokeWidth: 0 }}
                  activeDot={{ r: 4, fill: '#F0E6D5', stroke: '#C6A46A', strokeWidth: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="actual"
                  stroke="#F0E6D5"
                  strokeWidth={2}
                  connectNulls={false}
                  dot={{ r: 2.5, fill: '#F0E6D5', strokeWidth: 0 }}
                  activeDot={{ r: 4, fill: '#C6A46A', stroke: '#F0E6D5', strokeWidth: 2 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
};
