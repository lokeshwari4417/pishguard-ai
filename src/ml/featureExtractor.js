/**
 * Deterministic URL-only feature extraction for PhishGuard AI.
 * Mirrors training/feature_extraction.py 1-to-1 for exact Python/JS parity.
 */

export const FEATURE_NAMES = [
  'url_length',
  'hostname_length',
  'num_dots',
  'num_subdomains',
  'num_hyphens_hostname',
  'num_digits_hostname',
  'num_special_chars',
  'has_at_symbol',
  'has_ip_address',
  'is_https',
  'has_suspicious_keywords',
  'num_suspicious_keywords',
  'is_shortener',
  'has_encoded_chars',
  'excessive_path_depth',
  'has_unusual_port',
  'has_repeated_separators',
  'has_suspicious_hostname',
  'has_query_params',
  'query_length',
];

export const FEATURE_LABELS = {
  url_length: 'URL Length',
  hostname_length: 'Hostname Length',
  num_dots: 'Dot Count',
  num_subdomains: 'Subdomain Count',
  num_hyphens_hostname: 'Hyphens in Hostname',
  num_digits_hostname: 'Digits in Hostname',
  num_special_chars: 'Special Characters',
  has_at_symbol: 'Contains @ Symbol',
  has_ip_address: 'IP-Based Hostname',
  is_https: 'HTTPS Protocol',
  has_suspicious_keywords: 'Suspicious Keywords Present',
  num_suspicious_keywords: 'Suspicious Keyword Count',
  is_shortener: 'URL Shortener Domain',
  has_encoded_chars: 'Percent-Encoded Characters',
  excessive_path_depth: 'Excessive Path Depth (>=4)',
  has_unusual_port: 'Unusual Port Number',
  has_repeated_separators: 'Repeated Separators',
  has_suspicious_hostname: 'Suspicious Hostname Pattern',
  has_query_params: 'Query Parameters Present',
  query_length: 'Query String Length',
};

export const SUSPICIOUS_KEYWORDS = [
  'login',
  'signin',
  'verify',
  'secure',
  'account',
  'update',
  'banking',
  'paypal',
  'confirm',
  'password',
  'credential',
  'wallet',
  'suspend',
  'unlock',
  'webscr',
  'ebayisapi',
  'auth',
  'billing',
  'recover',
  'support',
];

export const URL_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  'goo.gl',
  't.co',
  'ow.ly',
  'is.gd',
  'buff.ly',
  'adf.ly',
  'bit.do',
  'rebrand.ly',
  'cutt.ly',
  'rb.gy',
  'shorturl.at',
  'tiny.cc',
]);

const SPECIAL_CHAR_RE = /[@?=&%_+~#;!$*,]/g;
const IPV4_RE = /^\d{1,3}(\.\d{1,3}){3}$/;
const ENCODED_RE = /%[0-9a-fA-F]{2}/;

export function normalizeUrlString(rawUrl) {
  if (typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (!trimmed.includes('://')) {
    return `http://${trimmed}`;
  }
  return trimmed;
}

export function extractFeatures(rawUrl) {
  const url = normalizeUrlString(rawUrl);
  if (!url) {
    return new Array(FEATURE_NAMES.length).fill(0);
  }

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return new Array(FEATURE_NAMES.length).fill(0);
  }

  const scheme = (parsed.protocol || '').replace(/:$/, '').toLowerCase();
  const hostname = (parsed.hostname || '').toLowerCase().replace(/^\.+|\.+$/g, '').replace(/^\[|\]$/g, '');
  const hostField = parsed.host || '';
  const path = parsed.pathname || '';
  const query = (parsed.search || '').replace(/^\?/, '');

  let port = null;
  if (parsed.port) {
    const p = Number(parsed.port);
    if (!Number.isNaN(p)) port = p;
  }

  const urlLower = url.toLowerCase();
  const urlLength = url.length;
  const hostnameLength = hostname.length;
  const numDots = (url.match(/\./g) || []).length;

  const isIpv4 = IPV4_RE.test(hostname);
  const isIpv6 = hostname.includes(':') || (hostField.includes('[') && hostField.includes(']'));
  const hasIpAddress = isIpv4 || isIpv6 ? 1 : 0;

  let numSubdomains = 0;
  if (!hasIpAddress && hostname) {
    const parts = hostname.split('.').filter(Boolean);
    numSubdomains = Math.max(0, parts.length - 2);
  }

  const numHyphensHostname = (hostname.match(/-/g) || []).length;
  const numDigitsHostname = (hostname.match(/[0-9]/g) || []).length;
  const numSpecialChars = (url.match(SPECIAL_CHAR_RE) || []).length;
  const hasAtSymbol = url.includes('@') ? 1 : 0;
  const isHttps = scheme === 'https' ? 1 : 0;

  const matchedKeywords = SUSPICIOUS_KEYWORDS.filter((kw) => urlLower.includes(kw));
  const numSuspiciousKeywords = matchedKeywords.length;
  const hasSuspiciousKeywords = numSuspiciousKeywords > 0 ? 1 : 0;

  const isShortener = URL_SHORTENERS.has(hostname) ? 1 : 0;
  const hasEncodedChars = ENCODED_RE.test(url) ? 1 : 0;

  const pathSegments = path.split('/').filter(Boolean);
  const excessivePathDepth = pathSegments.length >= 4 ? 1 : 0;

  const hasUnusualPort = port !== null && port !== 80 && port !== 443 ? 1 : 0;

  const afterScheme = url.includes('://') ? url.split('://').slice(1).join('://') : url;
  const hasRepeatedSeparators =
    afterScheme.includes('//') || url.includes('--') || url.includes('..') ? 1 : 0;

  const hasSuspiciousHostname =
    hostname.includes('xn--') || numHyphensHostname >= 3 || numDigitsHostname >= 5 ? 1 : 0;

  const hasQueryParams = query.length > 0 ? 1 : 0;
  const queryLength = query.length;

  return [
    urlLength,
    hostnameLength,
    numDots,
    numSubdomains,
    numHyphensHostname,
    numDigitsHostname,
    numSpecialChars,
    hasAtSymbol,
    hasIpAddress,
    isHttps,
    hasSuspiciousKeywords,
    numSuspiciousKeywords,
    isShortener,
    hasEncodedChars,
    excessivePathDepth,
    hasUnusualPort,
    hasRepeatedSeparators,
    hasSuspiciousHostname,
    hasQueryParams,
    queryLength,
  ];
}

export function extractFeatureMap(rawUrl) {
  const values = extractFeatures(rawUrl);
  const map = {};
  FEATURE_NAMES.forEach((name, idx) => {
    map[name] = values[idx];
  });
  return map;
}
