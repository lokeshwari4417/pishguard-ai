import { describe, it, expect } from 'vitest';
import { resolveCsvUrlColumn } from '../src/pages/BulkScanner';

describe('BulkScanner CSV column resolution', () => {
  it('rejects empty CSV and header-only CSV', () => {
    expect(resolveCsvUrlColumn([]).ok).toBe(false);
    expect(resolveCsvUrlColumn([['url']]).ok).toBe(false);
  });

  it('resolves single-column headerless CSVs', () => {
    const res = resolveCsvUrlColumn([['https://example.com'], ['https://github.com']]);
    expect(res.ok).toBe(true);
    expect(res.urlColIdx).toBe(0);
    expect(res.dataRows).toHaveLength(2);
  });

  it('resolves multi-column CSVs with url in a non-zero column', () => {
    const res = resolveCsvUrlColumn([
      ['id', 'website_url', 'notes'],
      ['1', 'https://example.com', 'test'],
    ]);
    expect(res.ok).toBe(true);
    expect(res.urlColIdx).toBe(1);
    expect(res.dataRows).toHaveLength(1);
  });

  it('rejects multi-column CSVs missing any URL column', () => {
    const res = resolveCsvUrlColumn([
      ['id', 'name', 'score'],
      ['1', 'Alice', '95'],
    ]);
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/Missing URL column/i);
  });
});
