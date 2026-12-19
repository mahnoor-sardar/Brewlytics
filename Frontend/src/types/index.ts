export type NavSection =
  | 'overview'
  | 'products'
  | 'analytics'
  | 'forecasting'
  | 'branches'
  | 'settings';

export type DateRangeKey = 'today' | '7d' | '30d';

export type BranchId = 'astoria' | 'lower-manhattan' | 'hells-kitchen';

export interface RevenueBarPoint {
  slot: string;
  revenue: number;
  transactions: number;
  units: number;
  barVariant: 'sage' | 'cream' | 'mahogany' | 'gold' | 'bronze';
}

export interface ProductPerformanceItem {
  id: string;
  name: string;
  category: 'Espresso' | 'Milk Craft' | 'Cold Brew' | 'Bakery';
  roastProfile: string;
  unitsSold: number;
  revenue: number;
  avgPrice: number;
  trendPct: number;
  status: 'top' | 'steady' | 'rising';
  thumbnailVariant: 'latte' | 'cappuccino' | 'americano' | 'espresso' | 'mocha' | 'coldbrew' | 'flatwhite';
}

export interface ForecastPoint {
  label: string;
  actual: number | null;
  predicted: number;
  lowerBound: number;
  upperBound: number;
}

export interface ForecastSummary {
  predictedNextDay: number;
  previousWeekRevenue: number;
  predictionErrorMape: number;
  rmse: number;
  confidencePct: number;
  modelName: string;
  lastTrained: string;
  series: ForecastPoint[];
}

export interface MatrixSlotPoint {
  code: string;
  label: string;
  espressoIndex: number; // 0 to 100
  milkIndex: number; // 0 to 100
}

export interface BranchData {
  id: BranchId;
  name: string;
  shortName: string;
  neighborhood: string;
  manager: string;
  dailySales: number;
  peakHour: string;
  peakTempNote: string;
  espressoShotsToday: number;
  activeMachines: number;
  avgTicket: number;
  conversionRate: number;
  revenueByRange: Record<
    DateRangeKey,
    {
      totalRevenue: number;
      avgDailyRevenue: number;
      totalTransactions: number;
      unitsSold: number;
      statusLabel: string;
      series: RevenueBarPoint[];
    }
  >;
  topProducts: ProductPerformanceItem[];
  forecast: ForecastSummary;
  velocityMatrix: MatrixSlotPoint[];
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  branchId: BranchId;
  severity: 'gold' | 'sage' | 'caramel';
  read: boolean;
}

export interface ApiMeta {
  source: 'mock' | 'rest-api';
  endpointBase: string;
  disclaimer: string;
}
