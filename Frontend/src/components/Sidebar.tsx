import React from 'react';
import {
  BarChart3,
  Home,
  MapPin,
  Package,
  Settings,
  Sparkles,
} from 'lucide-react';
import type { NavSection } from '../types';

interface SidebarProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'products', label: 'Products & Categories', icon: Package },
  { id: 'analytics', label: 'Sales & Hourly', icon: BarChart3 },
  { id: 'forecasting', label: 'Forecasting & Weekly', icon: Sparkles },
  { id: 'branches', label: 'City Locations', icon: MapPin },
  { id: 'settings', label: 'API & Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeNav, onSelectNav }) => {
  return (
    <>
      {/* Desktop Narrow Elegant Icon Rail (matches AURA ROAST sidebar silhouette) */}
      <aside
        aria-label="Primary Navigation"
        className="hidden w-[68px] shrink-0 flex-col items-center border-r border-[#D2B991]/10 bg-[#1B1917]/55 py-5 md:flex"
      >
        <nav className="flex flex-col items-center gap-3.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <div key={item.id} className="group relative flex items-center">
                <button
                  type="button"
                  onClick={() => onSelectNav(item.id)}
                  aria-label={item.label}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-200 ${
                    active
                      ? 'border border-[#C6A46A]/45 bg-[#2D2823] text-[#F0E6D5] shadow-[0_6px_18px_-6px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(225,198,152,0.22)]'
                      : 'border border-transparent text-[#8F8374] hover:border-[#D2B991]/18 hover:bg-[#2A2520]/80 hover:text-[#F0E6D5]'
                  }`}
                >
                  {active && (
                    <span className="absolute -left-[13px] h-5 w-[2.5px] rounded-r-full bg-[#C6A46A]" />
                  )}
                  <Icon className={`h-[19px] w-[19px] ${active ? 'text-[#C6A46A]' : ''}`} />
                </button>

                {/* Hover label tooltip */}
                <span className="pointer-events-none absolute left-14 z-50 whitespace-nowrap rounded-lg border border-[#D2B991]/25 bg-[#231F1B] px-2.5 py-1 text-xs font-medium text-[#F0E6D5] opacity-0 shadow-xl transition-all duration-150 group-hover:translate-x-0.5 group-hover:opacity-100">
                  {item.label}
                </span>
              </div>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-[#D2B991]/18 bg-[#1B1917]/95 px-2 py-2 backdrop-blur-md md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectNav(item.id)}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] transition ${
                active ? 'bg-[#2D2823] text-[#C6A46A]' : 'text-[#B9AA96]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="max-w-[54px] truncate">{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
