import React from 'react';
import { CoffeeMachine3D } from '../components/CoffeeMachine3D';
import { BranchMatrixCard } from '../components/BranchMatrixCard';
import { RevenueCard } from '../components/RevenueCard';
import { ProductCard } from '../components/ProductCard';
import { ForecastCard } from '../components/ForecastCard';
import type { BranchData, BranchId, DateRangeKey, NavSection } from '../types';

interface DashboardProps {
  branch: BranchData;
  selectedBranchId: BranchId;
  onSelectBranch: (id: BranchId) => void;
  onCycleBranch: (dir: 1 | -1) => void;
  dateRange: DateRangeKey;
  onDateRangeChange: (range: DateRangeKey) => void;
  autoRotateMachine: boolean;
  onToggleAutoRotate: () => void;
  onNavigate: (nav: NavSection) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  branch,
  selectedBranchId,
  onSelectBranch,
  onCycleBranch,
  dateRange,
  onDateRangeChange,
  autoRotateMachine,
  onToggleAutoRotate,
  onNavigate,
}) => {
  const revenueData = branch.revenueByRange[dateRange];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 xl:gap-6">
      {/* LEFT SECTION (~37%): Prominent 3D Espresso Machine + Bottom-Left Demand Matrix */}
      <div className="flex flex-col justify-between gap-4 lg:col-span-5 xl:col-span-4">
        <CoffeeMachine3D
          branch={branch}
          autoRotate={autoRotateMachine}
          onToggleAutoRotate={onToggleAutoRotate}
          onCycleBranch={onCycleBranch}
        />

        <BranchMatrixCard
          branch={branch}
          selectedBranchId={selectedBranchId}
          onSelectBranch={onSelectBranch}
        />
      </div>

      {/* RIGHT SECTION (~63%): Large Revenue Card over Two Equal Bottom Cards */}
      <div className="flex flex-col gap-5 lg:col-span-7 xl:col-span-8">
        <RevenueCard
          totalRevenue={revenueData.totalRevenue}
          avgDailyRevenue={revenueData.avgDailyRevenue}
          totalTransactions={revenueData.totalTransactions}
          unitsSold={revenueData.unitsSold}
          series={revenueData.series}
          dateRange={dateRange}
          onDateRangeChange={onDateRangeChange}
          onOpenAnalytics={() => onNavigate('analytics')}
        />

        <div className="grid flex-1 grid-cols-1 gap-5 md:grid-cols-2">
          <ProductCard
            products={branch.topProducts}
            onViewAllProducts={() => onNavigate('products')}
          />

          <ForecastCard
            forecast={branch.forecast}
            onOpenForecast={() => onNavigate('forecasting')}
          />
        </div>
      </div>
    </div>
  );
};
