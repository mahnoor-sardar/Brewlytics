import { useCallback, useEffect, useMemo, useState } from 'react';
import { brewlyticsApi, clampForecastHorizon } from '../services/api';
import { formatHour, formatPkrCompact } from '../utils/formatters';
import type {
  AnalyticsBundle,
  ForecastApiResponse,
  HourlySaleItem,
  LocationItem,
  NavSection,
  NotificationItem,
} from '../types';

export interface UnifiedProductRow {
  product: string;
  revenue: number | null;
  quantity_sold: number | null;
}

export function useDashboardState() {
  const [activeNav, setActiveNav] = useState<NavSection>('overview');
  const [data, setData] = useState<AnalyticsBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedCityName, setSelectedCityName] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [readNotificationIds, setReadNotificationIds] = useState<Record<string, boolean>>({});
  const [autoRotateMachine, setAutoRotateMachine] = useState(true);

  // Dedicated state for GET /api/forecast?horizon=N (1..30 days)
  const [forecastHorizon, setForecastHorizonState] = useState<number>(7);
  const [forecastData, setForecastData] = useState<ForecastApiResponse | null>(null);
  const [forecastLoading, setForecastLoading] = useState<boolean>(true);
  const [forecastError, setForecastError] = useState<string | null>(null);

  const loadForecast = useCallback(async (horizon: number, force = false) => {
    const safeHorizon = clampForecastHorizon(horizon);
    setForecastLoading(true);
    setForecastError(null);
    try {
      const res = await brewlyticsApi.getForecast(safeHorizon, { force });
      setForecastData(res);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load revenue forecast.';
      setForecastError(msg);
    } finally {
      setForecastLoading(false);
    }
  }, []);

  const setForecastHorizon = useCallback((nextHorizon: number) => {
    setForecastHorizonState(clampForecastHorizon(nextHorizon));
  }, []);

  useEffect(() => {
    void loadForecast(forecastHorizon, false);
  }, [forecastHorizon, loadForecast]);

  const loadAnalytics = useCallback(async (force = false) => {
    if (force) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const bundle = await brewlyticsApi.fetchAllAnalytics({ force });
      setData(bundle);
      setSelectedCityName((prev) => {
        if (prev && bundle.locations.locations.some((loc) => loc.city === prev)) {
          return prev;
        }
        return bundle.dashboard.top_city || bundle.locations.locations[0]?.city || '';
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load analytics from FastAPI.';
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics(false);
  }, [loadAnalytics]);

  const locations = useMemo(() => data?.locations.locations ?? [], [data]);

  const selectedLocation: LocationItem | null = useMemo(() => {
    if (!locations.length) return null;
    return locations.find((loc) => loc.city === selectedCityName) ?? locations[0];
  }, [locations, selectedCityName]);

  const cycleCity = useCallback(
    (direction: 1 | -1) => {
      if (!locations.length) return;
      const currentIdx = locations.findIndex((loc) => loc.city === selectedLocation?.city);
      const safeIdx = currentIdx >= 0 ? currentIdx : 0;
      const nextIdx = (safeIdx + direction + locations.length) % locations.length;
      setSelectedCityName(locations[nextIdx].city);
    },
    [locations, selectedLocation],
  );

  // Determine actual peak sales hour dynamically from /api/hourly-sales
  const peakHourItem: HourlySaleItem | null = useMemo(() => {
    const items = data?.hourlySales.hourly_sales ?? [];
    if (!items.length) return null;
    return items.reduce((best, cur) => (cur.revenue > best.revenue ? cur : best), items[0]);
  }, [data]);

  // Unified real product lookup combining /api/products revenue + quantity lists
  const unifiedProducts: UnifiedProductRow[] = useMemo(() => {
    if (!data) return [];
    const map = new Map<string, UnifiedProductRow>();

    for (const item of data.products.top_products_by_revenue) {
      map.set(item.product, {
        product: item.product,
        revenue: item.revenue,
        quantity_sold: null,
      });
    }
    for (const item of data.products.top_products_by_quantity) {
      const existing = map.get(item.product);
      if (existing) {
        existing.quantity_sold = item.quantity_sold;
      } else {
        map.set(item.product, {
          product: item.product,
          revenue: null,
          quantity_sold: item.quantity_sold,
        });
      }
    }
    return Array.from(map.values());
  }, [data]);

  // Data-driven notifications derived directly from live FastAPI metrics
  const notifications: NotificationItem[] = useMemo(() => {
    if (!data) return [];
    const currency = data.dashboard.currency || 'PKR';
    const topLoc = locations[0];
    const topPay = data.payments.payment_methods[0];
    const list: NotificationItem[] = [];

    if (peakHourItem) {
      list.push({
        id: 'peak-hour',
        title: `Peak Rush at ${formatHour(peakHourItem.hour)}`,
        detail: `${formatPkrCompact(peakHourItem.revenue, currency)} across ${peakHourItem.transactions.toLocaleString()} orders.`,
        time: 'Live',
        severity: 'gold',
        read: !!readNotificationIds['peak-hour'],
      });
    }

    if (topLoc) {
      list.push({
        id: 'top-city',
        title: `${topLoc.city} Leads Network (${topLoc.revenue_percentage.toFixed(2)}%)`,
        detail: `${formatPkrCompact(topLoc.revenue, currency)} from ${topLoc.transactions.toLocaleString()} transactions.`,
        time: 'Live',
        city: topLoc.city,
        severity: 'sage',
        read: !!readNotificationIds['top-city'],
      });
    }

    const topRevProduct = data.products.top_products_by_revenue[0];
    if (topRevProduct) {
      list.push({
        id: 'top-product',
        title: `Top Seller: ${topRevProduct.product}`,
        detail: `Generated ${formatPkrCompact(topRevProduct.revenue, currency)} in ${data.monthlySales.year} sales.`,
        time: 'Live',
        severity: 'caramel',
        read: !!readNotificationIds['top-product'],
      });
    }

    if (topPay) {
      list.push({
        id: 'top-payment',
        title: `${topPay.payment_method} Accounts for ${topPay.transaction_percentage.toFixed(1)}%`,
        detail: `${topPay.transactions.toLocaleString()} orders totaling ${formatPkrCompact(topPay.revenue, currency)}.`,
        time: 'Live',
        severity: 'gold',
        read: !!readNotificationIds['top-payment'],
      });
    }

    return list;
  }, [data, locations, peakHourItem, readNotificationIds]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const markNotificationRead = useCallback((id: string) => {
    setReadNotificationIds((prev) => ({ ...prev, [id]: true }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setReadNotificationIds((prev) => {
      const next = { ...prev };
      for (const n of notifications) {
        next[n.id] = true;
      }
      return next;
    });
  }, [notifications]);

  // Live search across real API products, Pakistani cities, categories, and payment methods
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !data) {
      return {
        products: [] as UnifiedProductRow[],
        locations: [] as LocationItem[],
      };
    }

    const matchedProducts = unifiedProducts.filter((p) => p.product.toLowerCase().includes(q));
    const matchedLocations = locations.filter((loc) => loc.city.toLowerCase().includes(q));

    return {
      products: matchedProducts,
      locations: matchedLocations,
    };
  }, [searchQuery, data, unifiedProducts, locations]);

  return {
    activeNav,
    setActiveNav,
    data,
    loading,
    refreshing,
    error,
    refresh: async () => {
      await Promise.all([loadAnalytics(true), loadForecast(forecastHorizon, true)]);
    },
    forecastHorizon,
    setForecastHorizon,
    forecastData,
    forecastLoading,
    forecastError,
    retryForecast: () => loadForecast(forecastHorizon, true),
    locations,
    selectedCityName,
    setSelectedCityName,
    selectedLocation,
    cycleCity,
    peakHourItem,
    unifiedProducts,
    searchQuery,
    setSearchQuery,
    searchResults,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    autoRotateMachine,
    setAutoRotateMachine,
  };
}
