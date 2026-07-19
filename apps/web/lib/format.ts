const RUPEE = '\u20B9';

export function formatPrice(paise: number, options?: { decimals?: number }): string {
  const decimals = options?.decimals ?? 0;
  return `${RUPEE}${(paise / 100).toFixed(decimals)}`;
}

export function formatPriceRange(lowPaise: number, highPaise: number): string {
  if (lowPaise === highPaise) return formatPrice(lowPaise);
  return `${formatPrice(lowPaise)} \u2014 ${formatPrice(highPaise)}`;
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
