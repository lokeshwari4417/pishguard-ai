import { describe, it, expect } from 'vitest';
import { validateAndNormalizeUrl } from '../src/utils/urlValidator';

describe('urlValidator', () => {
  it('rejects empty and whitespace-only URLs', () => {
    expect(validateAndNormalizeUrl('').valid).toBe(false);
    expect(validateAndNormalizeUrl('   ').valid).toBe(false);
    expect(validateAndNormalizeUrl(null).valid).toBe(false);
  });

  it('rejects dangerous and unsupported protocols', () => {
    expect(validateAndNormalizeUrl('javascript:alert(1)').valid).toBe(false);
    expect(validateAndNormalizeUrl('data:text/html,<script>alert(1)</script>').valid).toBe(false);
    expect(validateAndNormalizeUrl('file:///etc/passwd').valid).toBe(false);
    expect(validateAndNormalizeUrl('ftp://example.com/file').valid).toBe(false);
  });

  it('rejects malformed hostnames and non-URL text', () => {
    expect(validateAndNormalizeUrl('not a url').valid).toBe(false);
    expect(validateAndNormalizeUrl('hello').valid).toBe(false);
    expect(validateAndNormalizeUrl('http://').valid).toBe(false);
    expect(validateAndNormalizeUrl('http://999.999.999.999/test').valid).toBe(false);
  });

  it('accepts normal HTTP, HTTPS, and scheme-less URLs', () => {
    const httpRes = validateAndNormalizeUrl('http://example.com/path');
    expect(httpRes.valid).toBe(true);
    expect(httpRes.scheme).toBe('http');

    const httpsRes = validateAndNormalizeUrl('https://www.wikipedia.org/wiki/Phishing');
    expect(httpsRes.valid).toBe(true);
    expect(httpsRes.domain).toBe('www.wikipedia.org');

    const noScheme = validateAndNormalizeUrl('github.com/login');
    expect(noScheme.valid).toBe(true);
    expect(noScheme.normalizedUrl).toBe('http://github.com/login');
  });

  it('accepts IP-based URLs, @ symbols, long URLs, unusual ports, Punycode/IDN, and multiple subdomains', () => {
    expect(validateAndNormalizeUrl('http://192.168.1.10/login').valid).toBe(true);
    expect(validateAndNormalizeUrl('http://user@example.com/verify').valid).toBe(true);
    expect(validateAndNormalizeUrl('https://a.b.c.d.example.com/test').valid).toBe(true);
    expect(validateAndNormalizeUrl('http://example.com:8443/auth%2Flogin').valid).toBe(true);
    expect(validateAndNormalizeUrl('https://bit.ly/3xSample').valid).toBe(true);

    const puny = validateAndNormalizeUrl('https://xn--bcher-kva.example');
    expect(puny.valid).toBe(true);
    expect(puny.isPunycode).toBe(true);

    const idn = validateAndNormalizeUrl('https://münchen.de');
    expect(idn.valid).toBe(true);
    expect(idn.isPunycode).toBe(true);

    expect(
      validateAndNormalizeUrl(`https://example.com/${'a'.repeat(300)}`).valid
    ).toBe(true);
    expect(
      validateAndNormalizeUrl(`https://example.com/${'a'.repeat(5000)}`).valid
    ).toBe(false);
  });
});
