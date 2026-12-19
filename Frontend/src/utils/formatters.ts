/**
 * Currency, number, hour, and city code formatting helpers for Brewlytics (PKR).
 */

export function formatPkrCompact(value: number, currency = 'PKR'): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000_000) {
    return `${sign}${currency} ${(abs / 1_000_000_000).toFixed(2)}B`;
  }
  if (abs >= 1_000_000) {
    return `${sign}${currency} ${(abs / 1_000_000).toFixed(2)}M`;
  }
  if (abs >= 100_000) {
    return `${sign}${currency} ${(abs / 1_000).toFixed(1)}K`;
  }
  if (abs >= 10_000) {
    return `${sign}${currency} ${(abs / 1_000).toFixed(1)}K`;
  }
  return `${sign}${currency} ${Math.round(abs).toLocaleString('en-PK')}`;
}

export function formatPkrExact(value: number, currency = 'PKR', decimals = 0): string {
  return `${currency} ${value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatPkrAxis(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(0)}K`;
  }
  return `${value}`;
}

export function formatHour(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  const suffix = normalized >= 12 ? 'PM' : 'AM';
  const h12 = normalized % 12 === 0 ? 12 : normalized % 12;
  return `${h12}:00 ${suffix}`;
}

export function formatShortHour(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  const suffix = normalized >= 12 ? 'p' : 'a';
  const h12 = normalized % 12 === 0 ? 12 : normalized % 12;
  return `${h12}${suffix}`;
}

const CITY_CODES: Record<string, string> = {
  Islamabad: 'ISB',
  Lahore: 'LHE',
  Karachi: 'KHI',
  Abbottabad: 'ABT',
  Peshawar: 'PEW',
};

export function getCityCode(city: string): string {
  return CITY_CODES[city] ?? city.slice(0, 3).toUpperCase();
}
