import { describe, it, expect } from 'vitest';
import { buildPdfDocument, formatReportAsText } from '../src/utils/reportGenerator';
import { analyzeUrl } from '../src/ml/prediction';

describe('reportGenerator', () => {
  it('generates a valid PDF binary header and handles long URLs', () => {
    const longUrl = `http://192.168.45.12/secure-login/verify-account/${'segment/'.repeat(25)}update.php`;
    const report = analyzeUrl(longUrl);
    expect(report.ok).toBe(true);

    const doc = buildPdfDocument(report);
    const buffer = doc.output('arraybuffer');
    const header = new TextDecoder().decode(new Uint8Array(buffer).slice(0, 5));
    expect(header).toBe('%PDF-');
    expect(doc.getNumberOfPages()).toBeGreaterThanOrEqual(1);
  });

  it('formats plain-text report with disclaimer and classification', () => {
    const report = analyzeUrl('https://www.wikipedia.org');
    const text = formatReportAsText(report);
    expect(text).toContain('PhishGuard AI');
    expect(text).toContain(report.classification);
    expect(text).toContain(report.disclaimer);
  });
});
