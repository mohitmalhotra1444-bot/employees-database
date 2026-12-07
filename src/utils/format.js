// Date, time, number and percentage formatting helpers.

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

// Returns a YYYY-MM-DD string for a Date in the user's local timezone.
export function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayISO() {
  return toISODate(new Date());
}

// Parses YYYY-MM-DD as a local date (avoids UTC shifts from `new Date(string)`).
export function parseISODate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

// True only for real calendar dates in YYYY-MM-DD format (e.g. rejects 2026-02-31).
export function isValidISODate(iso) {
  if (typeof iso !== 'string' || !DATE_PATTERN.test(iso)) return false;
  return toISODate(parseISODate(iso)) === iso;
}

export function isValidTime(hhmm) {
  return typeof hhmm === 'string' && TIME_PATTERN.test(hhmm);
}

export function formatDate(iso) {
  if (!isValidISODate(iso)) return iso;
  return parseISODate(iso).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatLongDate(iso) {
  if (!isValidISODate(iso)) return iso;
  return parseISODate(iso).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

// Converts "09:05" into "09:05 AM".
export function formatTime(hhmm) {
  if (!isValidTime(hhmm)) return hhmm;
  const [hours, minutes] = hhmm.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 || 12;
  return `${String(hour12).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`;
}

export function formatPercent(value) {
  return value == null || !Number.isFinite(Number(value))
    ? 'N/A'
    : `${Number(value).toLocaleString('en-US', { maximumFractionDigits: 2 })}%`;
}

export function formatNumber(value) {
  return Number(value || 0).toLocaleString('en-IN');
}
