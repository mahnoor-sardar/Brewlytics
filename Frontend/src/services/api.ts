import type {
  AnalyticsBundle,
  CategoriesResponse,
  DashboardResponse,
  ForecastApiResponse,
  HealthResponse,
  HourlySalesResponse,
  LocationsResponse,
  MonthlySalesResponse,
  PaymentsResponse,
  ProductsResponse,
  WeeklySalesResponse,
} from '../types';

export const API_BASE_URL =
  ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://127.0.0.1:8000').replace(
    /\/+$/,
    '',
  );

export const API_ENDPOINTS = [
  '/api/health',
  '/api/dashboard',
  '/api/monthly-sales',
  '/api/products',
  '/api/locations',
  '/api/payments',
  '/api/hourly-sales',
  '/api/weekly-sales',
  '/api/categories',
  '/api/forecast',
] as const;

async function fetchJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    let detail = '';
    try {
      const text = await response.text();
      detail = text ? ` — ${text.slice(0, 140)}` : '';
    } catch {
      // ignore body read failures
    }
    throw new Error(`Request to ${path} failed (${response.status})${detail}`);
  }

  return (await response.json()) as T;
}

// Deduplicated in-flight & cached bundle to prevent redundant network requests across views
let cachedBundle: AnalyticsBundle | null = null;
let inFlightRequest: Promise<AnalyticsBundle> | null = null;
const forecastCache = new Map<number, ForecastApiResponse>();
const forecastInFlight = new Map<number, Promise<ForecastApiResponse>>();

export const FORECAST_MIN_HORIZON = 1;
export const FORECAST_MAX_HORIZON = 30;

export function clampForecastHorizon(horizon: number): number {
  if (!Number.isFinite(horizon)) return 7;
  return Math.max(FORECAST_MIN_HORIZON, Math.min(FORECAST_MAX_HORIZON, Math.round(horizon)));
}

export const brewlyticsApi = {
  baseUrl: API_BASE_URL,

  getHealth: (signal?: AbortSignal) => fetchJson<HealthResponse>('/api/health', signal),
  getDashboard: (signal?: AbortSignal) => fetchJson<DashboardResponse>('/api/dashboard', signal),
  getMonthlySales: (signal?: AbortSignal) =>
    fetchJson<MonthlySalesResponse>('/api/monthly-sales', signal),
  getProducts: (signal?: AbortSignal) => fetchJson<ProductsResponse>('/api/products', signal),
  getLocations: (signal?: AbortSignal) => fetchJson<LocationsResponse>('/api/locations', signal),
  getPayments: (signal?: AbortSignal) => fetchJson<PaymentsResponse>('/api/payments', signal),
  getHourlySales: (signal?: AbortSignal) =>
    fetchJson<HourlySalesResponse>('/api/hourly-sales', signal),
  getWeeklySales: (signal?: AbortSignal) =>
    fetchJson<WeeklySalesResponse>('/api/weekly-sales', signal),
  getCategories: (signal?: AbortSignal) =>
    fetchJson<CategoriesResponse>('/api/categories', signal),

  async getForecast(
    horizon = 7,
    options?: { force?: boolean; signal?: AbortSignal },
  ): Promise<ForecastApiResponse> {
    const safeHorizon = clampForecastHorizon(horizon);

    if (!options?.force && forecastCache.has(safeHorizon)) {
      return forecastCache.get(safeHorizon)!;
    }

    if (!options?.force && forecastInFlight.has(safeHorizon)) {
      return forecastInFlight.get(safeHorizon)!;
    }

    const request = fetchJson<ForecastApiResponse>(
      `/api/forecast?horizon=${safeHorizon}`,
      options?.signal,
    )
      .then((res) => {
        forecastCache.set(safeHorizon, res);
        return res;
      })
      .finally(() => {
        forecastInFlight.delete(safeHorizon);
      });

    forecastInFlight.set(safeHorizon, request);
    return request;
  },

  async fetchAllAnalytics(options?: { force?: boolean }): Promise<AnalyticsBundle> {
    if (!options?.force && cachedBundle) {
      return cachedBundle;
    }

    if (!options?.force && inFlightRequest) {
      return inFlightRequest;
    }

    const request = Promise.all([
      this.getHealth(),
      this.getDashboard(),
      this.getMonthlySales(),
      this.getProducts(),
      this.getLocations(),
      this.getPayments(),
      this.getHourlySales(),
      this.getWeeklySales(),
      this.getCategories(),
    ])
      .then(
        ([
          health,
          dashboard,
          monthlySales,
          products,
          locations,
          payments,
          hourlySales,
          weeklySales,
          categories,
        ]) => {
          const bundle: AnalyticsBundle = {
            health,
            dashboard,
            monthlySales,
            products,
            locations,
            payments,
            hourlySales,
            weeklySales,
            categories,
            fetchedAt: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            }),
          };
          cachedBundle = bundle;
          return bundle;
        },
      )
      .finally(() => {
        inFlightRequest = null;
      });

    inFlightRequest = request;
    return request;
  },

  clearCache() {
    cachedBundle = null;
    forecastCache.clear();
  },
};
