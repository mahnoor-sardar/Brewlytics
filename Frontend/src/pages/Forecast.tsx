import React from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Cpu, Server } from 'lucide-react';
import { apiMeta } from '../services/api';
import type { BranchData } from '../types';

interface ForecastPageProps {
  branch: BranchData;
}

export const ForecastPage: React.FC<ForecastPageProps> = ({ branch }) => {
  const { forecast } = branch;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A46A]">{branch.name}</p>
          <h1 className="font-display text-3xl font-medium text-[#F0E6D5]">Sales Forecasting</h1>
          <p className="mt-1 text-xs text-[#B9AA96]">
            Predicted demand trajectories powered by external Python ML REST endpoints (mock preview active).
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-[#D2B991]/20 bg-[#2A2520] px-3.5 py-1.5 text-xs text-[#B9AA96]">
          <Cpu className="h-3.5 w-3.5 text-[#C6A46A]" />
          <span>Model: {forecast.modelName}</span>
        </div>
      </div>

      {/* Forecast Metric Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card-luxury rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#B9AA96]">Predicted Next-Day</p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#C6A46A]">
            ${forecast.predictedNextDay.toLocaleString()}
          </p>
        </div>
        <div className="card-luxury rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#B9AA96]">Previous Week</p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#F0E6D5]">
            ${forecast.previousWeekRevenue.toLocaleString()}
          </p>
        </div>
        <div className="card-luxury rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#B9AA96]">Prediction Error (MAPE)</p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#78846F]">
            {forecast.predictionErrorMape.toFixed(1)}%
          </p>
        </div>
        <div className="card-luxury rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#B9AA96]">Confidence Score</p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#F0E6D5]">
            {forecast.confidencePct.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Full Actual vs Predicted Confidence Chart */}
      <section className="card-luxury overflow-hidden rounded-[22px]">
        <div className="wood-header flex items-center justify-between px-5 py-3.5">
          <h2 className="font-display text-lg font-medium text-[#F0E6D5]">
            Actual vs. Predicted Revenue Trajectory
          </h2>
          <span className="rounded-full border border-[#D2B991]/20 bg-[#1D1916]/80 px-3 py-0.5 text-[11px] text-[#B9AA96]">
            Last trained: {forecast.lastTrained}
          </span>
        </div>

        <div className="h-[300px] p-5">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={forecast.series} margin={{ top: 12, right: 16, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="bandFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#C6A46A" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#C6A46A" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(210,185,145,0.08)" vertical={false} />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#B9AA96', fontSize: 11 }} />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#8C7E6C', fontSize: 10 }}
                domain={['dataMin - 400', 'dataMax + 350']}
                tickFormatter={(v: number) => `$${(v / 1000).toFixed(1)}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1D1A17',
                  borderColor: 'rgba(198,164,106,0.35)',
                  borderRadius: 12,
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="upperBound"
                name="Upper Confidence"
                stroke="none"
                fill="url(#bandFill)"
              />
              <Line
                type="monotone"
                dataKey="actual"
                name="Actual Revenue"
                stroke="#F0E6D5"
                strokeWidth={2.5}
                connectNulls={false}
                dot={{ r: 4, fill: '#F0E6D5' }}
              />
              <Line
                type="monotone"
                dataKey="predicted"
                name="Predicted Revenue"
                stroke="#C6A46A"
                strokeWidth={2.5}
                strokeDasharray="6 4"
                dot={{ r: 4, fill: '#C6A46A' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* REST API Architecture Readiness Banner */}
      <div className="card-luxury flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#393027] text-[#C6A46A]">
            <Server className="h-4 w-4" />
          </div>
          <div>
            <p className="font-medium text-[#F0E6D5]">Python ML REST API Integration Ready</p>
            <p className="text-[11px] text-[#B9AA96]">
              Endpoint: <code className="text-[#C6A46A]">GET /api/v1/branches/{branch.id}/forecast</code> · Source: {apiMeta.endpointBase}
            </p>
          </div>
        </div>
        <span className="rounded-full border border-[#78846F]/40 bg-[#78846F]/15 px-3 py-1 text-[11px] font-medium text-[#B9C5B1]">
          Frontend ML-Free Architecture
        </span>
      </div>
    </div>
  );
};
