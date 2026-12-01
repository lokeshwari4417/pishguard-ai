export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatPercent(decimalValue, digits = 2) {
  if (typeof decimalValue !== 'number' || Number.isNaN(decimalValue)) return '—';
  return `${(decimalValue * 100).toFixed(digits)}%`;
}

export function formatNumber(num) {
  if (typeof num !== 'number' || Number.isNaN(num)) return '—';
  return new Intl.NumberFormat('en-US').format(num);
}

export function truncateText(str, maxLength = 56) {
  if (typeof str !== 'string') return '';
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength - 3)}...`;
}
