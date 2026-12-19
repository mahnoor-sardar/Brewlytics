import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CheckCheck,
  ChevronDown,
  Coffee,
  LogOut,
  MapPin,
  Search,
  Settings,
  User,
  X,
} from 'lucide-react';
import { BranchSelector } from './BranchSelector';
import type { BranchData, BranchId, NavSection, NotificationItem, ProductPerformanceItem } from '../types';

interface TopbarProps {
  selectedBranchId: BranchId;
  onSelectBranch: (id: BranchId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchResults: {
    products: ProductPerformanceItem[];
    branches: BranchData[];
  };
  notifications: NotificationItem[];
  unreadCount: number;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllRead: () => void;
  onNavigate: (nav: NavSection) => void;
}

/**
 * Custom coffee-bean-inspired overlapping emblem matching the AURA ROAST mark
 */
export const BrewlyticsLogo: React.FC<{ onClick?: () => void }> = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="group flex items-center gap-3 text-left focus:outline-none"
  >
    <svg
      width="34"
      height="34"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 transition-transform duration-300 group-hover:scale-105"
    >
      {/* Upper-left outlined coffee bean */}
      <g transform="translate(15 15) rotate(-32)">
        <ellipse
          cx="0"
          cy="0"
          rx="8.2"
          ry="11.2"
          fill="#2B241E"
          stroke="#C6A46A"
          strokeWidth="1.5"
        />
        <path
          d="M 0 -9.5 C 2.4 -3.8, -2.4 3.8, 0 9.5"
          stroke="#C6A46A"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>
      {/* Lower-right overlapping coffee bean */}
      <g transform="translate(24 23) rotate(24)">
        <ellipse
          cx="0"
          cy="0"
          rx="8.2"
          ry="11.2"
          fill="#241E1A"
          stroke="#E5D5BC"
          strokeWidth="1.5"
        />
        <path
          d="M 0 -9.5 C -2.2 -3.8, 2.2 3.8, 0 9.5"
          stroke="#E5D5BC"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>
    </svg>
    <span className="font-display text-[22px] font-medium tracking-[0.14em] text-[#F0E6D5] sm:text-[25px]">
      BREWLYTICS
    </span>
  </button>
);

export const Topbar: React.FC<TopbarProps> = ({
  selectedBranchId,
  onSelectBranch,
  searchQuery,
  onSearchChange,
  searchResults,
  notifications,
  unreadCount,
  onMarkNotificationRead,
  onMarkAllRead,
  onNavigate,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchFocused(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const hasSearchResults =
    searchResults.products.length > 0 || searchResults.branches.length > 0;

  return (
    <header className="relative z-30 flex flex-wrap items-center justify-between gap-4 border-b border-[#D2B991]/10 px-5 py-4 sm:px-7">
      {/* Brand Logo */}
      <BrewlyticsLogo onClick={() => onNavigate('overview')} />

      {/* Right Navigation Cluster: Search + Branch Flag + Bell + Profile */}
      <div className="flex flex-1 items-center justify-end gap-2.5 sm:gap-3.5">
        {/* Search Bar */}
        <div ref={searchRef} className="relative w-full max-w-[260px] lg:max-w-[310px]">
          <div
            className={`flex items-center gap-2.5 rounded-full border bg-[#29241F]/90 px-4 py-2 transition ${
              searchFocused
                ? 'border-[#C6A46A]/55 shadow-[0_0_0_2px_rgba(198,164,106,0.12)]'
                : 'border-[#D2B991]/15 hover:border-[#D2B991]/28'
            }`}
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-[#B9AA96]" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search sales, products..."
              className="w-full bg-transparent text-xs text-[#F0E6D5] placeholder-[#8C7E6C] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="text-[#8C7E6C] hover:text-[#F0E6D5]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Search Dropdown */}
          {searchFocused && searchQuery.trim().length > 0 && (
            <div className="absolute left-0 right-0 z-50 mt-2 max-h-80 overflow-y-auto rounded-2xl border border-[#D2B991]/22 bg-[#231F1B] p-2 shadow-2xl">
              {!hasSearchResults ? (
                <p className="px-3 py-4 text-center text-xs text-[#B9AA96]">
                  No products or branches match "{searchQuery}".
                </p>
              ) : (
                <div className="space-y-2">
                  {searchResults.products.length > 0 && (
                    <div>
                      <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#C6A46A]">
                        Products
                      </p>
                      {searchResults.products.map((prod) => (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => {
                            onNavigate('products');
                            setSearchFocused(false);
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition hover:bg-[#312B25]"
                        >
                          <div className="flex items-center gap-2">
                            <Coffee className="h-3.5 w-3.5 text-[#C6A46A]" />
                            <div>
                              <p className="text-xs font-medium text-[#F0E6D5]">{prod.name}</p>
                              <p className="text-[10px] text-[#B9AA96]">{prod.roastProfile}</p>
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-[#C6A46A]">
                            ${prod.revenue.toLocaleString()}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.branches.length > 0 && (
                    <div>
                      <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#C6A46A]">
                        Branches
                      </p>
                      {searchResults.branches.map((branch) => (
                        <button
                          key={branch.id}
                          type="button"
                          onClick={() => {
                            onSelectBranch(branch.id);
                            setSearchFocused(false);
                            onSearchChange('');
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition hover:bg-[#312B25]"
                        >
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 text-[#A97951]" />
                            <div>
                              <p className="text-xs font-medium text-[#F0E6D5]">{branch.name}</p>
                              <p className="text-[10px] text-[#B9AA96]">{branch.neighborhood}</p>
                            </div>
                          </div>
                          <span className="text-xs font-medium text-[#F0E6D5]">
                            ${branch.dailySales.toLocaleString()}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Branch Quick Selector Circular Icon (matches Flag circle button in reference) */}
        <BranchSelector
          selectedBranchId={selectedBranchId}
          onSelectBranch={onSelectBranch}
          variant="compact"
        />

        {/* Notification Bell & Interactive Dropdown */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#D2B991]/18 bg-[#2A2520] text-[#B9AA96] transition hover:border-[#C6A46A]/45 hover:text-[#F0E6D5]"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C6A46A] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#C6A46A]" />
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 z-50 mt-2.5 w-80 overflow-hidden rounded-2xl border border-[#D2B991]/22 bg-[#231F1B] shadow-2xl">
              <div className="wood-header flex items-center justify-between px-4 py-3">
                <span className="font-display text-sm font-semibold text-[#F0E6D5]">
                  Brewlytics Alerts
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="flex items-center gap-1 rounded-full bg-[#1B1917]/75 px-2.5 py-1 text-[10px] font-medium text-[#C6A46A] transition hover:text-[#F0E6D5]"
                  >
                    <CheckCheck className="h-3 w-3" />
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 divide-y divide-[#D2B991]/10 overflow-y-auto">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      onMarkNotificationRead(n.id);
                      onSelectBranch(n.branchId);
                    }}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-[#2E2823] ${
                      n.read ? 'opacity-70' : 'bg-[#2B251F]/65'
                    }`}
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        n.severity === 'gold'
                          ? 'bg-[#C6A46A]'
                          : n.severity === 'sage'
                          ? 'bg-[#78846F]'
                          : 'bg-[#A97951]'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-[#F0E6D5]">{n.title}</p>
                        <span className="shrink-0 text-[10px] text-[#8C7E6C]">{n.time}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[#B9AA96]">{n.detail}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Pill (matches Elara Vance profile pill in reference) */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((o) => !o)}
            className="flex items-center gap-2.5 rounded-full border border-[#D2B991]/18 bg-[#2A2520]/90 py-1 pl-1.5 pr-3 transition hover:border-[#C6A46A]/40"
          >
            {/* Crafted Coffeehouse Admin Avatar */}
            <div className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C6A46A]/50 bg-gradient-to-br from-[#524030] via-[#3A2C21] to-[#1F1813] text-[11px] font-semibold text-[#F0E6D5]">
              BA
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-medium leading-tight text-[#F0E6D5]">Brewlytics Admin</p>
              <p className="text-[10px] leading-tight text-[#B9AA96]">Head of Analytics</p>
            </div>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[#B9AA96] transition-transform ${
                profileOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 z-50 mt-2.5 w-56 overflow-hidden rounded-xl border border-[#D2B991]/22 bg-[#231F1B] p-1.5 shadow-2xl">
              <div className="border-b border-[#D2B991]/12 px-3 py-2">
                <p className="text-xs font-semibold text-[#F0E6D5]">Brewlytics Admin</p>
                <p className="text-[10px] text-[#B9AA96]">admin@brewlytics.cafe</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onNavigate('branches');
                  setProfileOpen(false);
                }}
                className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-[#B9AA96] transition hover:bg-[#312B25] hover:text-[#F0E6D5]"
              >
                <User className="h-3.5 w-3.5 text-[#C6A46A]" />
                Branch Overview
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('settings');
                  setProfileOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-[#B9AA96] transition hover:bg-[#312B25] hover:text-[#F0E6D5]"
              >
                <Settings className="h-3.5 w-3.5 text-[#C6A46A]" />
                API & ML Settings
              </button>
              <div className="my-1 border-t border-[#D2B991]/10" />
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-[#A97951] transition hover:bg-[#312B25]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Demo Session Active
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
