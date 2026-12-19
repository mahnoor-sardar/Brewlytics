import { useMemo, useState } from 'react';
import { BRANCHES, BRANCH_LIST, EXTRA_CATALOG_PRODUCTS, INITIAL_NOTIFICATIONS } from '../data/mockData';
import type { BranchId, DateRangeKey, NavSection, NotificationItem } from '../types';

export function useDashboardState() {
  const [activeNav, setActiveNav] = useState<NavSection>('overview');
  const [selectedBranchId, setSelectedBranchId] = useState<BranchId>('astoria');
  const [dateRange, setDateRange] = useState<DateRangeKey>('today');
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [autoRotateMachine, setAutoRotateMachine] = useState(true);

  const selectedBranch = BRANCHES[selectedBranchId];
  const revenueSnapshot = selectedBranch.revenueByRange[dateRange];

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const allProducts = useMemo(
    () => [...selectedBranch.topProducts, ...EXTRA_CATALOG_PRODUCTS],
    [selectedBranch],
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { products: [], branches: [] };

    const products = allProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.roastProfile.toLowerCase().includes(q),
    );

    const branches = BRANCH_LIST.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.neighborhood.toLowerCase().includes(q) ||
        b.manager.toLowerCase().includes(q),
    );

    return { products, branches };
  }, [searchQuery, allProducts]);

  const cycleBranch = (direction: 1 | -1) => {
    const idx = BRANCH_LIST.findIndex((b) => b.id === selectedBranchId);
    const nextIdx = (idx + direction + BRANCH_LIST.length) % BRANCH_LIST.length;
    setSelectedBranchId(BRANCH_LIST[nextIdx].id);
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return {
    activeNav,
    setActiveNav,
    selectedBranchId,
    setSelectedBranchId,
    selectedBranch,
    cycleBranch,
    dateRange,
    setDateRange,
    revenueSnapshot,
    searchQuery,
    setSearchQuery,
    searchResults,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    autoRotateMachine,
    setAutoRotateMachine,
    allProducts,
  };
}
