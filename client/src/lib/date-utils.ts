const EUROPEAN_LOCALES = [
  'be', 'nl', 'de', 'fr', 'at', 'ch', 'lu', 'it', 'es', 'pt', 'pl', 
  'cz', 'sk', 'hu', 'ro', 'bg', 'hr', 'si', 'rs', 'ba', 'mk', 'al',
  'gr', 'tr', 'se', 'no', 'dk', 'fi', 'ee', 'lv', 'lt', 'ua', 'by'
];

function getUserLocale(): string {
  const browserLocale = navigator.language || 'en-US';
  return browserLocale;
}

function isEuropeanLocale(): boolean {
  const locale = getUserLocale().toLowerCase();
  const countryCode = locale.split('-')[1] || locale.split('-')[0];
  return EUROPEAN_LOCALES.includes(countryCode.toLowerCase());
}

export function formatDate(dateStr: string | Date | null): string {
  if (!dateStr) return '-';
  
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  const locale = getUserLocale();
  const useEuropean = isEuropeanLocale();
  
  return date.toLocaleString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: !useEuropean
  });
}

export function formatDateShort(dateStr: string | Date | null): string {
  if (!dateStr) return '-';
  
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  const locale = getUserLocale();
  
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function formatTime(dateStr: string | Date | null): string {
  if (!dateStr) return '-';
  
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  const locale = getUserLocale();
  const useEuropean = isEuropeanLocale();
  
  return date.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: !useEuropean
  });
}

export function formatRelativeDate(dateStr: string | Date | null): string {
  if (!dateStr) return '-';
  
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return formatDateShort(date);
}
