/**
 * Centralized Browser LocalStorage manager for PhishGuard AI scan history.
 * No database or backend is used; history is stored locally in the user's browser.
 */

const STORAGE_KEY = 'phishguard_scan_history_v1';
const DUPLICATE_WINDOW_MS = 3000;
const MAX_HISTORY_ITEMS = 500;

function getSafeStorage() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    const testKey = '__phishguard_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadScanHistory() {
  const storage = getSafeStorage();
  if (!storage) {
    return { items: [], warning: 'Browser LocalStorage is unavailable.' };
  }

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return { items: [], warning: null };
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { items: [], warning: 'Stored scan history was invalid and has been reset.' };
    }
    const validItems = parsed.filter(
      (item) => item && typeof item.id === 'string' && typeof item.normalizedUrl === 'string'
    );
    return { items: validItems, warning: null };
  } catch {
    return { items: [], warning: 'Corrupted scan history could not be parsed.' };
  }
}

function persistScanHistory(items) {
  const storage = getSafeStorage();
  if (!storage) {
    return { ok: false, error: 'Browser LocalStorage is unavailable.' };
  }

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(items));
    return { ok: true };
  } catch (err) {
    if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
      // Attempt trimming older records once
      try {
        const trimmed = items.slice(0, Math.max(10, Math.floor(items.length / 2)));
        storage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
        return {
          ok: true,
          warning: 'Storage quota reached; older scan records were trimmed automatically.',
        };
      } catch {
        return { ok: false, error: 'Browser storage quota exceeded. Please clear old scan history.' };
      }
    }
    return { ok: false, error: 'Failed to save scan history to LocalStorage.' };
  }
}

export function saveScanRecord(record) {
  const { items } = loadScanHistory();
  const nowMs = new Date(record.timestamp).getTime();

  // Prevent accidental duplicate records from repeated clicks on the same URL
  const recentDuplicate = items.find((item) => {
    if (item.normalizedUrl !== record.normalizedUrl) return false;
    const itemMs = new Date(item.timestamp).getTime();
    return Math.abs(nowMs - itemMs) <= DUPLICATE_WINDOW_MS;
  });

  if (recentDuplicate) {
    return { ok: true, record: recentDuplicate, deduplicated: true };
  }

  const next = [record, ...items].slice(0, MAX_HISTORY_ITEMS);
  const result = persistScanHistory(next);
  return { ...result, record };
}

export function getScanRecordById(id) {
  const { items } = loadScanHistory();
  return items.find((item) => item.id === id) || null;
}

export function deleteScanRecord(id) {
  const { items } = loadScanHistory();
  const next = items.filter((item) => item.id !== id);
  return persistScanHistory(next);
}

export function clearScanHistory() {
  const storage = getSafeStorage();
  if (!storage) {
    return { ok: false, error: 'Browser LocalStorage is unavailable.' };
  }
  try {
    storage.removeItem(STORAGE_KEY);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Failed to clear scan history.' };
  }
}

export function computeDashboardStats(items) {
  const counts = {
    total: items.length,
    high: 0,
    medium: 0,
    low: 0,
    uncertain: 0,
  };

  for (const item of items) {
    if (item.classification === 'High Risk') counts.high += 1;
    else if (item.classification === 'Medium Risk') counts.medium += 1;
    else if (item.classification === 'Low Risk') counts.low += 1;
    else counts.uncertain += 1;
  }

  return counts;
}
