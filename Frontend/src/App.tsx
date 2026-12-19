import React from 'react';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { Dashboard } from './pages/Dashboard';
import { ProductsPage } from './pages/Products';
import { AnalyticsPage } from './pages/Analytics';
import { ForecastPage } from './pages/Forecast';
import { BranchesPage } from './pages/Branches';
import { SettingsPage } from './pages/Settings';
import { useDashboardState } from './hooks/useDashboardState';
import { MOCK_DATA_NOTICE } from './data/mockData';

export const App: React.FC = () => {
  const {
    activeNav,
    setActiveNav,
    selectedBranchId,
    setSelectedBranchId,
    selectedBranch,
    cycleBranch,
    dateRange,
    setDateRange,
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
  } = useDashboardState();

  return (
    <div className="min-h-screen bg-[#151210] p-0 sm:p-3 lg:p-5">
      {/* Main Framed Espresso Container matching AURA ROAST proportions */}
      <div className="app-shell mx-auto flex min-h-[calc(100vh-2.5rem)] max-w-[1440px] flex-col overflow-hidden border border-[#D2B991]/14 shadow-panel sm:rounded-[28px]">
        <Topbar
          selectedBranchId={selectedBranchId}
          onSelectBranch={setSelectedBranchId}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchResults={searchResults}
          notifications={notifications}
          unreadCount={unreadCount}
          onMarkNotificationRead={markNotificationRead}
          onMarkAllRead={markAllNotificationsRead}
          onNavigate={setActiveNav}
        />

        <div className="flex flex-1 pb-16 md:pb-0">
          <Sidebar activeNav={activeNav} onSelectNav={setActiveNav} />

          <main className="flex-1 overflow-x-hidden px-4 py-5 sm:px-6 lg:px-7">
            {activeNav === 'overview' && (
              <Dashboard
                branch={selectedBranch}
                selectedBranchId={selectedBranchId}
                onSelectBranch={setSelectedBranchId}
                onCycleBranch={cycleBranch}
                dateRange={dateRange}
                onDateRangeChange={setDateRange}
                autoRotateMachine={autoRotateMachine}
                onToggleAutoRotate={() => setAutoRotateMachine((v) => !v)}
                onNavigate={setActiveNav}
              />
            )}

            {activeNav === 'products' && (
              <ProductsPage
                branch={selectedBranch}
                products={allProducts}
                searchQuery={searchQuery}
              />
            )}

            {activeNav === 'analytics' && (
              <AnalyticsPage
                branch={selectedBranch}
                dateRange={dateRange}
                onDateRangeChange={setDateRange}
              />
            )}

            {activeNav === 'forecasting' && <ForecastPage branch={selectedBranch} />}

            {activeNav === 'branches' && (
              <BranchesPage
                selectedBranchId={selectedBranchId}
                onSelectBranch={setSelectedBranchId}
              />
            )}

            {activeNav === 'settings' && (
              <SettingsPage
                selectedBranchId={selectedBranchId}
                onSelectBranch={setSelectedBranchId}
                dateRange={dateRange}
                onDateRangeChange={setDateRange}
                autoRotateMachine={autoRotateMachine}
                onToggleAutoRotate={() => setAutoRotateMachine((v) => !v)}
              />
            )}

            {/* Subtle Footer Notice separating illustrative demo data */}
            <footer className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#D2B991]/10 pt-3 text-[10px] text-[#8C7E6C]">
              <span>BREWLYTICS · Coffee Sales Intelligence</span>
              <span>{MOCK_DATA_NOTICE}</span>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
};

export default App;
