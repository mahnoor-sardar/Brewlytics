import { BRANCHES, MOCK_DATA_NOTICE } from '../data/mockData';
import type { ApiMeta, BranchData, BranchId, DateRangeKey, ForecastSummary, ProductPerformanceItem } from '../types';

/**
 * REST API client prepared for future Python ML backend (FastAPI / Flask).
 * Set VITE_API_BASE_URL in `.env` to point to a live backend service.
 * When unset or unreachable, methods resolve cleanly with clearly marked mock data.
 */
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';

export const apiMeta: ApiMeta = {
  source: API_BASE_URL ? 'rest-api' : 'mock',
  endpointBase: API_BASE_URL || '/api/v1 (mock fallback active)',
  disclaimer: MOCK_DATA_NOTICE,
};

async function fetchJsonWithFallback<T>(path: string, fallback: () => T): Promise<T> {
  if (!API_BASE_URL) {
    return fallback();
  }
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return (await response.json()) as T;
  } catch {
    return fallback();
  }
}

export const brewlyticsApi = {
  getBranchSnapshot(branchId: BranchId): Promise<BranchData> {
    return fetchJsonWithFallback(`/api/v1/branches/${branchId}/overview`, () => BRANCHES[branchId]);
  },

  getRevenueSeries(branchId: BranchId, range: DateRangeKey) {
    return fetchJsonWithFallback(
      `/api/v1/branches/${branchId}/revenue?range=${range}`,
      () => BRANCHES[branchId].revenueByRange[range],
    );
  },

  getTopProducts(branchId: BranchId): Promise<ProductPerformanceItem[]> {
    return fetchJsonWithFallback(
      `/api/v1/branches/${branchId}/products/top`,
      () => BRANCHES[branchId].topProducts,
    );
  },

  getSalesForecast(branchId: BranchId): Promise<ForecastSummary> {
    return fetchJsonWithFallback(
      `/api/v1/branches/${branchId}/forecast`,
      () => BRANCHES[branchId].forecast,
    );
  },
};
