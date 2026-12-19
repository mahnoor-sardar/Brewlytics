export type NavSection =
  | 'overview'
  | 'products'
  | 'analytics'
  | 'forecasting'
  | 'branches'
  | 'settings';

export interface HealthResponse {
  status: string;
  application: string;
  dataset_loaded: boolean;
  total_records: number;
}

export interface DashboardResponse {
  total_revenue: number;
  total_transactions: number;
  total_units_sold: number;
  average_transaction_value: number;
  total_locations: number;
  top_product: string;
  top_city: string;
  currency: string;
  data_source: string;
}

export interface MonthlySaleItem {
  month: string;
  month_number: number;
  revenue: number;
  transactions: number;
}

export interface MonthlySalesResponse {
  year: number;
  currency: string;
  monthly_sales: MonthlySaleItem[];
}

export interface ProductRevenueItem {
  product: string;
  revenue: number;
}

export interface ProductQuantityItem {
  product: string;
  quantity_sold: number;
}

export interface ProductsResponse {
  currency: string;
  top_products_by_revenue: ProductRevenueItem[];
  top_products_by_quantity: ProductQuantityItem[];
}

export interface LocationItem {
  city: string;
  revenue: number;
  transactions: number;
  revenue_percentage: number;
}

export interface LocationsResponse {
  currency: string;
  locations: LocationItem[];
}

export interface PaymentMethodItem {
  payment_method: string;
  revenue: number;
  transactions: number;
  transaction_percentage: number;
}

export interface PaymentsResponse {
  currency: string;
  payment_methods: PaymentMethodItem[];
}

export interface HourlySaleItem {
  hour: number;
  revenue: number;
  transactions: number;
}

export interface HourlySalesResponse {
  currency: string;
  hourly_sales: HourlySaleItem[];
}

export interface WeekdayVsWeekendItem {
  day_type: string;
  revenue: number;
  transactions: number;
  number_of_days: number;
  average_daily_revenue: number;
}

export interface DailyWeekdayPerformanceItem {
  day: string;
  revenue: number;
  transactions: number;
  number_of_days: number;
  average_daily_revenue: number;
}

export interface WeeklySalesResponse {
  currency: string;
  weekday_vs_weekend: WeekdayVsWeekendItem[];
  daily_weekday_performance: DailyWeekdayPerformanceItem[];
}

export interface CategoryItem {
  category: string;
  revenue: number;
  quantity_sold: number;
  transactions: number;
  revenue_percentage: number;
  average_revenue_per_transaction: number;
}

export interface CategoriesResponse {
  currency: string;
  categories: CategoryItem[];
}

export interface AnalyticsBundle {
  health: HealthResponse;
  dashboard: DashboardResponse;
  monthlySales: MonthlySalesResponse;
  products: ProductsResponse;
  locations: LocationsResponse;
  payments: PaymentsResponse;
  hourlySales: HourlySalesResponse;
  weeklySales: WeeklySalesResponse;
  categories: CategoriesResponse;
  fetchedAt: string;
}

export interface ForecastMetricSet {
  mae: number;
  mse: number;
  rmse: number;
  r2: number;
  mape_pct: number;
}

export interface ForecastResidualDiagnostics {
  mean_residual_pkr: number;
  std_residual_pkr: number;
  min_residual_pkr: number;
  max_residual_pkr: number;
  max_abs_error_pkr: number;
  residual_lag1_autocorr: number;
  pct_within_5pct_error: number;
  pct_within_10pct_error: number;
}

export interface ForecastModelParameters {
  intercept: number;
  coefficients: Record<string, number>;
}

export interface ForecastSplitInfo {
  total_daily_rows: number;
  usable_feature_rows_after_30d_warmup: number;
  feature_date_start: string;
  feature_date_end: string;
  dev_train_rows: number;
  dev_start: string;
  dev_end: string;
  holdout_test_rows: number;
  holdout_start: string;
  holdout_end: string;
  cv_strategy: string;
  deployment_model_refit_on_all_rows: number;
}

export interface ForecastModelInfo {
  model_name: string;
  algorithm: string;
  target: string;
  features: string[];
  deployment_parameters_100pct_refit: ForecastModelParameters;
  eval_parameters_80pct_dev: ForecastModelParameters;
  split_info: ForecastSplitInfo;
  trained_at_utc: string;
}

export interface ForecastGeneralizationAssessment {
  readiness_status: string;
  ready_for_real_world_production: boolean;
  beats_naive_previous_day_baseline: boolean;
  beats_historical_mean_baseline: boolean;
  positive_holdout_r2: boolean;
  rmse_improvement_vs_naive_pct: number;
  rmse_improvement_vs_historical_mean_pct: number;
  overfitting_summary: string;
  underfitting_and_signal_summary: string;
}

export interface RollingHoldoutRecord {
  date: string;
  day_of_week: string;
  actual_revenue: number;
  predicted_revenue: number;
  naive_previous_day_revenue: number;
  historical_mean_revenue: number;
  residual: number;
  evaluation_type: string;
}

export interface RecursiveForecastItem {
  step: number;
  date: string;
  day_of_week: string;
  predicted_revenue: number;
  lower_bound_95: number;
  upper_bound_95: number;
  forecast_type: string;
}

export interface ForecastApiResponse {
  currency: string;
  data_source: string;
  synthetic_disclaimer: string;
  model_info: ForecastModelInfo;
  generalization_assessment: ForecastGeneralizationAssessment;
  evaluation_metrics: {
    training_80pct_dev: ForecastMetricSet;
    validation_5fold_expanding_cv: ForecastMetricSet;
    test_20pct_untouched_holdout: ForecastMetricSet;
    naive_previous_day_baseline_holdout: ForecastMetricSet;
    historical_mean_baseline_holdout: ForecastMetricSet;
    residual_diagnostics_holdout: ForecastResidualDiagnostics;
  };
  rolling_one_day_ahead_evaluation: {
    method: string;
    record_count: number;
    records: RollingHoldoutRecord[];
  };
  recursive_future_forecast: {
    method: string;
    forecast_origin_date: string;
    horizon_days: number;
    next_day_predicted_revenue: number;
    forecasts: RecursiveForecastItem[];
  };
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  city?: string;
  severity: 'gold' | 'sage' | 'caramel';
  read: boolean;
}
