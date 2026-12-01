import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  clearScanHistory,
  computeDashboardStats,
  deleteScanRecord,
  loadScanHistory,
  saveScanRecord,
} from '../src/utils/storage';

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('saves, deduplicates rapid clicks, deletes, and clears records', () => {
    const now = new Date().toISOString();
    const rec1 = {
      id: 'id-1',
      normalizedUrl: 'https://example.com',
      domain: 'example.com',
      riskScore: 10,
      classification: 'Low Risk',
      timestamp: now,
    };

    const s1 = saveScanRecord(rec1);
    expect(s1.ok).toBe(true);

    // Rapid duplicate click within 3s should deduplicate
    const sDup = saveScanRecord({ ...rec1, id: 'id-2' });
    expect(sDup.deduplicated).toBe(true);
    expect(loadScanHistory().items).toHaveLength(1);

    const rec2 = {
      id: 'id-3',
      normalizedUrl: 'http://192.168.1.1/login',
      domain: '192.168.1.1',
      riskScore: 85,
      classification: 'High Risk',
      timestamp: now,
    };
    saveScanRecord(rec2);

    const stats = computeDashboardStats(loadScanHistory().items);
    expect(stats.total).toBe(2);
    expect(stats.low).toBe(1);
    expect(stats.high).toBe(1);

    deleteScanRecord('id-1');
    expect(loadScanHistory().items).toHaveLength(1);

    clearScanHistory();
    expect(loadScanHistory().items).toHaveLength(0);
  });

  it('handles corrupted JSON in LocalStorage gracefully', () => {
    localStorage.setItem('phishguard_scan_history_v1', '{bad-json');
    const res = loadScanHistory();
    expect(res.items).toEqual([]);
    expect(res.warning).toBeTruthy();
  });

  it('handles unavailable LocalStorage without throwing', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    const res = loadScanHistory();
    expect(res.items).toEqual([]);
    expect(res.warning).toBeTruthy();
    spy.mockRestore();
  });
});
