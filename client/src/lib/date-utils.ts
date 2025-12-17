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

/**
 * Parse a date string as a local date (not UTC).
 * YYYY-MM-DD strings are treated as local midnight, not UTC midnight.
 * This prevents timezone-related off-by-one day errors.
 */
function parseAsLocalDate(dateStr: string): Date {
  // Check if it's a date-only string (YYYY-MM-DD format)
  const dateOnlyMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnlyMatch) {
    const year = parseInt(dateOnlyMatch[1], 10);
    const month = parseInt(dateOnlyMatch[2], 10) - 1; // JavaScript months are 0-indexed
    const day = parseInt(dateOnlyMatch[3], 10);
    return new Date(year, month, day);
  }
  // For other formats (with time/timezone), use standard parsing
  return new Date(dateStr);
}

export function formatDateShort(dateStr: string | Date | null): string {
  if (!dateStr) return '-';
  
  const date = typeof dateStr === 'string' ? parseAsLocalDate(dateStr) : dateStr;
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
