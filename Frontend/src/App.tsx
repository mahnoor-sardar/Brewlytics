import React from 'react';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { ApiErrorState, DashboardLoadingState } from './components/StateFeedback';
import { Dashboard } from './pages/Dashboard';
import { ProductsPage } from './pages/Products';
import { AnalyticsPage } from './pages/Analytics';
import { ForecastPage } from './pages/Forecast';
import { BranchesPage } from './pages/Branches';
import { SettingsPage } from './pages/Settings';
import { useDashboardState } from './hooks/useDashboardState';
import { API_BASE_URL } from './services/api';

export const App: React.FC = () => {
  const {
    activeNav,
    setActiveNav,
    data,
    loading,
    refreshing,
    error,
    refresh,
    forecastHorizon,
    setForecastHorizon,
    forecastData,
    forecastLoading,
    forecastError,
    retryForecast,
    locations,
    selectedCityName,
    setSelectedCityName,
    selectedLocation,
    cycleCity,
    peakHourItem,
    searchQuery,
    setSearchQuery,
    searchResults,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    autoRotateMachine,
    setAutoRotateMachine,
  } = useDashboardState();

  const currency = data?.dashboard.currency ?? 'PKR';
  const apiHealthy = data?.health.status === 'healthy' && data?.health.dataset_loaded === true;

  return (
    <div className="min-h-screen bg-[#151210] p-0 sm:p-3 lg:p-5">
      {/* Main Framed Espresso Container matching AURA ROAST proportions */}
      <div className="app-shell mx-auto flex min-h-[calc(100vh-2.5rem)] max-w-[1440px] flex-col overflow-hidden border border-[#D2B991]/14 shadow-panel sm:rounded-[28px]">
        <Topbar
          locations={locations}
          selectedCity={selectedCityName}
          onSelectCity={setSelectedCityName}
          currency={currency}
          apiHealthy={apiHealthy}
          refreshing={refreshing}
          onRefresh={() => void refresh()}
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
            {loading && !data ? (
              <DashboardLoadingState />
            ) : error && !data ? (
              <ApiErrorState message={error} onRetry={() => void refresh()} />
            ) : data ? (
              <>
                {error && (
                  <div className="mb-4 flex items-center justify-between rounded-xl border border-[#A97951]/40 bg-[#2C221B] px-4 py-2.5 text-xs text-[#E8C9A5]">
                    <span>Refresh failed: {error}</span>
                    <button
                      type="button"
                      onClick={() => void refresh()}
                      className="font-semibold text-[#C6A46A] underline"
                    >
                      Retry
                    </button>
                  </div>
                )}

                {activeNav === 'overview' && (
                  <Dashboard
                    data={data}
                    forecastData={forecastData}
                    forecastLoading={forecastLoading}
                    forecastError={forecastError}
                    onRetryForecast={() => void retryForecast()}
                    selectedLocation={selectedLocation}
                    selectedCity={selectedCityName}
                    onSelectCity={setSelectedCityName}
                    onCycleCity={cycleCity}
                    peakHourItem={peakHourItem}
                    autoRotateMachine={autoRotateMachine}
                    onToggleAutoRotate={() => setAutoRotateMachine((v) => !v)}
                    onNavigate={setActiveNav}
                  />
                )}

                {activeNav === 'products' && (
                  <ProductsPage
                    products={data.products}
                    categories={data.categories}
                    searchQuery={searchQuery}
                  />
                )}

                {activeNav === 'analytics' && (
                  <AnalyticsPage
                    dashboard={data.dashboard}
                    monthlySales={data.monthlySales}
                    hourlySales={data.hourlySales.hourly_sales}
                    peakHourItem={peakHourItem}
                    categories={data.categories}
                  />
                )}

                {activeNav === 'forecasting' && (
                  <ForecastPage
                    forecastData={forecastData}
                    forecastHorizon={forecastHorizon}
                    onHorizonChange={setForecastHorizon}
                    forecastLoading={forecastLoading}
                    forecastError={forecastError}
                    onRetryForecast={() => void retryForecast()}
                    weeklySales={data.weeklySales}
                    payments={data.payments}
                  />
                )}

                {activeNav === 'branches' && (
                  <BranchesPage
                    locations={locations}
                    selectedCity={selectedCityName}
                    onSelectCity={setSelectedCityName}
                    currency={currency}
                  />
                )}

                {activeNav === 'settings' && (
                  <SettingsPage
                    health={data.health}
                    dashboard={data.dashboard}
                    fetchedAt={data.fetchedAt}
                    locations={locations}
                    selectedCity={selectedCityName}
                    onSelectCity={setSelectedCityName}
                    autoRotateMachine={autoRotateMachine}
                    onToggleAutoRotate={() => setAutoRotateMachine((v) => !v)}
                    refreshing={refreshing}
                    onRefresh={() => void refresh()}
                  />
                )}
              </>
            ) : null}

            {/* Clean Live API Status Footer */}
            <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#D2B991]/10 pt-3 text-[10px] text-[#8C7E6C]">
              <span>BREWLYTICS · Coffee Sales Intelligence ({currency})</span>
              <span>
                {data
                  ? `Connected to ${API_BASE_URL} · ${data.health.total_records.toLocaleString()} records (${data.dashboard.data_source}) · Synced ${data.fetchedAt}`
                  : `API Endpoint: ${API_BASE_URL}`}
              </span>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
};

export default App;
